"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  type AnimationPlaybackControlsWithThen,
  type MotionValue,
  type AnimationSequence,
} from "framer-motion";
import { site } from "@/content/site";
import { HERO_EASE } from "@/components/projects/hero-slide";
import { PreloaderTitle } from "@/components/preloader/preloader-title";
import {
  hasPreloaderPlayed,
  markPreloaderPlayed,
} from "@/components/preloader/preloader-state";

/**
 * Page-load intro. It is NOT a full-screen cover: it is a dark layer that
 * sits *between* the hero's text/background and the hero's media cards
 * (z-15, see `HeroSlider`). So the cards the visitor sees during the intro
 * are the hero's real cards, running a conveyor (`HeroMediaStage`), and they
 * are never wiped — only this layer is.
 *
 *  1. LOAD   — the hollow name (top-left) rises in; a thin bar on the left
 *              edge grows bottom → top while the name fills bottom → top in
 *              lockstep. `onStart` fires so the cards start their glide.
 *  2. REVEAL — the layer is clipped away left → right, uncovering the hero
 *              underneath while the cards settle into their resting slot.
 *              `onReveal` fires as it starts.
 *  3. DONE   — the layer unmounts. `onDone` fires.
 *
 * Click / Escape / Enter fast-forwards it. Reduced-motion users skip it.
 */

/** Dramatic ease-out for entrances (≈ GSAP power4.out). */
const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
/** Weighty ease for the reveal (≈ GSAP power3.inOut / the hero's own ease). */
const EASE_WIPE = HERO_EASE;
/** Even, deliberate load-bar fill. */
const EASE_FILL: [number, number, number, number] = [0.45, 0, 0.25, 1];

const LOAD_DURATION = 2.3;
const REVEAL_DURATION = 1;
const FAST_FORWARD = 3.5;
const FONT_WAIT_MS = 1200;

const LAYER_SHOWN = "inset(0% 0% 0% 0%)";
const LAYER_GONE = "inset(0% 0% 0% 100%)";

type Phase = "intro" | "reveal" | "done";

type Props = {
  /** The first hero slide's accent — the name and the load bar. */
  accent: string;
  /**
   * 0 → 1 load progress, owned by the hero so its media column can run the
   * conveyor in lockstep with the bar.
   */
  progress: MotionValue<number>;
  /** Load phase begins (fonts ready): the cards should start gliding. */
  onStart: () => void;
  /** The layer starts wiping away: the hero should begin its entrance. */
  onReveal: () => void;
  /** The intro is finished (or skipped). */
  onDone: () => void;
};

/**
 * `useAnimate`'s scoped `animate` resolves selector strings with
 * `scope.current.querySelectorAll` and throws once that node is gone — it
 * does not fall back to `document`. Resolve against the live root and pass
 * real elements to the global `animate` instead.
 */
function resolveSequence(
  root: ParentNode | null,
  sequence: AnimationSequence,
): AnimationSequence | null {
  if (!root) return null;
  const resolved: AnimationSequence = [];
  for (const segment of sequence) {
    if (!Array.isArray(segment) || typeof segment[0] !== "string") {
      resolved.push(segment);
      continue;
    }
    const elements = Array.from(root.querySelectorAll(segment[0]));
    if (elements.length === 0) continue;
    const [, keyframes, options] = segment;
    resolved.push(
      (options
        ? [elements, keyframes, options]
        : [elements, keyframes]) as AnimationSequence[number],
    );
  }
  return resolved.length > 0 ? resolved : null;
}

export function Preloader({
  accent,
  progress,
  onStart,
  onReveal,
  onDone,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Decided once per mount: only a full page load (module state fresh)
  // plays the intro.
  const [shouldPlay] = useState(() => !hasPreloaderPlayed());
  const [phase, setPhase] = useState<Phase>(shouldPlay ? "intro" : "done");

  const callbacks = useRef({ onStart, onReveal, onDone });
  useEffect(() => {
    callbacks.current = { onStart, onReveal, onDone };
  });

  useEffect(() => {
    if (!shouldPlay) return;
    const html = document.documentElement;

    const release = () => {
      html.classList.remove("overflow-hidden");
      delete html.dataset.intro;
    };

    const finish = () => {
      progress.set(1);
      release();
      markPreloaderPlayed();
      callbacks.current.onReveal();
      callbacks.current.onDone();
      setPhase("done");
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    html.classList.add("overflow-hidden");
    html.dataset.intro = "";

    let cancelled = false;
    let speed = 1;
    let fontTimer: ReturnType<typeof setTimeout> | undefined;
    const live = new Set<AnimationPlaybackControlsWithThen>();
    const alive = () => !cancelled && !!rootRef.current?.isConnected;

    const track = (controls: AnimationPlaybackControlsWithThen) => {
      controls.speed = speed;
      live.add(controls);
      return controls
        .then(
          () => undefined,
          () => undefined,
        )
        .finally(() => live.delete(controls));
    };

    const run = (sequence: AnimationSequence): Promise<unknown> => {
      const resolved = resolveSequence(rootRef.current, sequence);
      if (!alive() || !resolved) return Promise.resolve();
      try {
        return track(animate(resolved));
      } catch {
        return Promise.resolve();
      }
    };

    const play = async () => {
      try {
        // Give the display serif a moment so the outline doesn't reflow
        // mid-animation (bounded — never blocks the intro for long).
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => {
            fontTimer = setTimeout(resolve, FONT_WAIT_MS);
          }),
        ]);
        if (cancelled) return;
        if (!alive()) {
          finish();
          return;
        }

        // Stage 1: load.
        callbacks.current.onStart();
        await Promise.all([
          run([
            [
              "[data-pl=line]",
              { y: ["110%", "0%"] },
              { duration: 1, ease: EASE_OUT, at: 0 },
            ],
            [
              "[data-pl=meta]",
              { opacity: 1, y: 0 },
              { duration: 0.8, ease: EASE_OUT, at: 0.35 },
            ],
            [
              "[data-pl=caption]",
              { opacity: 1, y: 0, scale: 1 },
              { duration: 0.8, ease: EASE_OUT, at: 0.6 },
            ],
          ]),
          track(
            animate(progress, 1, { duration: LOAD_DURATION, ease: EASE_FILL }),
          ),
        ]);
        if (!alive()) return;

        // Stage 2: reveal — the layer peels away left → right.
        setPhase("reveal");
        delete html.dataset.intro;
        callbacks.current.onReveal();
        await run([
          [
            "[data-pl=layer]",
            { clipPath: [LAYER_SHOWN, LAYER_GONE] },
            { duration: REVEAL_DURATION, ease: EASE_WIPE },
          ],
        ]);
        if (!alive()) return;

        release();
        markPreloaderPlayed();
        callbacks.current.onDone();
        setPhase("done");
      } catch {
        if (!cancelled) finish();
      }
    };

    play();

    const skip = () => {
      speed = FAST_FORWARD;
      live.forEach((controls) => {
        controls.speed = FAST_FORWARD;
      });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") skip();
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", onKey);

    return () => {
      cancelled = true;
      if (fontTimer) clearTimeout(fontTimer);
      live.forEach((controls) => controls.stop());
      release();
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", onKey);
    };
  }, [shouldPlay, progress]);

  if (phase === "done") return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      role="status"
      aria-live="polite"
      className={
        phase === "reveal"
          ? "pointer-events-none fixed inset-0 z-[15]"
          : "fixed inset-0 z-[15]"
      }
    >
      <span className="sr-only">{site.preloader.label}</span>

      <motion.div
        data-pl="layer"
        aria-hidden="true"
        initial={{ clipPath: LAYER_SHOWN }}
        className="absolute inset-0 overflow-hidden bg-preloader text-foreground"
      >
        <PreloaderTitle progress={progress} color={accent} />

        {/* Left-edge load bar: grows bottom → top with the progress. Once
            the layer is gone, the hero's own accent strip takes its place. */}
        <motion.div
          className="absolute inset-y-0 left-0 w-1.5 origin-bottom"
          style={{ background: accent, scaleY: progress }}
        />

        <motion.p
          data-pl="caption"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          className="absolute bottom-8 left-8 max-w-[17rem] rounded-2xl bg-white/[0.06] px-4 py-3 text-xs leading-snug text-zinc-300 italic md:bottom-10 md:left-12 lg:left-16"
        >
          {site.preloader.caption}
        </motion.p>
      </motion.div>

      {/* No-JS: never trap the page behind the layer. */}
      <noscript>
        <style>{"[data-preloader]{display:none!important}"}</style>
      </noscript>
    </div>
  );
}
