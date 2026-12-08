"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { imageFitClass, initials } from "@/lib/media";
import { isOverlayPath } from "@/lib/history-state";
import { cn } from "@/lib/utils";
import {
  HERO_EASE,
  HERO_SLIDE_DURATION,
  type HeroSlideData,
} from "@/components/projects/hero-slide";
import {
  bentCardClipPath,
  loadOffset,
  stageGeometry,
  type PoseName,
} from "@/components/projects/hero-media-geometry";

/**
 * The hero's media column: one rigid column of wide, square-cornered cards,
 * posed in 3D like a WebGL scene (geometry in `hero-media-geometry.ts`).
 *
 *   stage  — full-viewport, owns `perspective` (the camera), measured so all
 *            geometry is in px for the current viewport
 *   pose   — three nested elements applying translate + rotateZ → rotateY →
 *            rotateX, so the rotation order matches the scene exactly
 *   load   — the intro conveyor offset, tied to the load progress
 *   track  — the slide glide: translates so the active card sits at origin
 *
 * Poses: `loading` (laid back like a ramp) during the page-load intro, `rest`
 * (turned away, leaning back) on the homepage, `flat` while the quick
 * navigator is open. Off-focus cards go greyscale and translucent.
 */

/** Soft but responsive spring for the mouse-parallax tilt. */
const PARALLAX_SPRING = { stiffness: 150, damping: 22, mass: 0.6 };
/** Max tilt (deg) applied when the cursor reaches a card's edge. */
const MAX_TILT = 5;
/** Loading → rest swing when the intro hands over. */
const POSE_TRANSITION = {
  duration: 0.82,
  ease: [0.4, 0, 0.3, 1] as [number, number, number, number],
};
/** When the intro's skeletons start resolving, and the gap between cards. */
const SKELETON_START = 0.4;
const SKELETON_STAGGER = 0.12;

/**
 * The page-load intro's stage, as the hero slider tracks it:
 *  - `none`    — no intro this mount (client navigation / already played)
 *  - `pending` — intro mounted, waiting for fonts: cards hidden
 *  - `load`    — conveyor running with the load progress, skeletons resolve
 *  - `reveal`  — intro layer wiping away; column swings to its rest pose
 *  - `done`    — intro finished
 */
export type IntroStage = "none" | "pending" | "load" | "reveal" | "done";

type HeroMediaCardProps = {
  slide: HeroSlideData;
  width: number;
  height: number;
  /** Bend in px: the outline arches and flares (see `bentCardClipPath`). */
  bend: number;
  /** Offset from the column origin to this card's center. */
  top: number;
  /** Strong dim while the navigator scrubs past other cards. */
  dull: boolean;
  /** Greyscale + translucent: not the focused card on the homepage. */
  muted: boolean;
  idle: boolean;
  /**
   * Framer re-measures a `layoutId` card only when this value changes. The
   * cards' parents are always mid-animation (slide glide, navigator scrub,
   * pose swing); measuring on every render makes Framer mistake that for the
   * card's own layout changing and counter-animate it, so cards jump back and
   * slide again. Only the case-study overlay opening/closing needs a fresh
   * measurement, so it is keyed to that.
   */
  layoutKey: string;
  /** Intro skeleton: absent when no intro plays this mount. */
  skeletonDelay?: number;
  skeletonShown?: boolean;
  onOpen?: (slide: HeroSlideData) => void;
};

function HeroMediaCard({
  slide,
  width,
  height,
  bend,
  top,
  dull,
  muted,
  idle,
  layoutKey,
  skeletonDelay,
  skeletonShown = false,
  onOpen,
}: HeroMediaCardProps) {
  const monogram = initials(slide.title);
  const reduceMotion = useReducedMotion();

  // Parallax tilt — motion values spring back to rest when the cursor pauses.
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, PARALLAX_SPRING);
  const springY = useSpring(rotateY, PARALLAX_SPRING);

  // Project slides, intro (Thys Hansen), and featured teasers (Creatives /
  // Work Experience) open the transition overlay; others navigate to their target.
  const hasOverlay = isOverlayPath(slide.href);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateY.set(px * -MAX_TILT);
    rotateX.set(py * MAX_TILT);
  };
  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onOpen?.(slide);
    }
  };

  return (
    <motion.div
      data-media-card
      layoutId={`project-media-${slide.slug}`}
      role="button"
      tabIndex={0}
      aria-label={hasOverlay ? `Open ${slide.title}` : `Go to ${slide.title}`}
      onClick={() => onOpen?.(slide)}
      onKeyDown={onKeyDown}
      initial={false}
      layoutDependency={layoutKey}
      style={{
        backgroundColor: slide.cardBackground,
        width: width + bend,
        height: height + bend,
        left: -(width + bend) / 2,
        top: top - height / 2,
        clipPath: bentCardClipPath(width, height, bend),
      }}
      className={cn(
        "absolute cursor-pointer overflow-hidden bg-white transition-[filter] duration-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        muted && "media-card-muted",
        dull && "media-card-dull",
      )}
    >
      {/* Mouse-parallax tilt layer */}
      <motion.div
        aria-hidden="true"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: springX,
          rotateY: springY,
          transformPerspective: 1600,
        }}
        className="absolute inset-0 will-change-transform"
      >
        {/* Idle float: a slow bob. The wrapper bleeds past the card's edges
            so the oscillation never exposes the card background. */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={
            reduceMotion ? undefined : idle ? { y: [-3, 3, -3] } : { y: 0 }
          }
          transition={
            idle && !reduceMotion
              ? { duration: 4, ease: "easeInOut", repeat: Infinity }
              : { duration: 0.35, ease: "easeOut" }
          }
          className="absolute -inset-4 will-change-transform"
        >
          {slide.video ? (
            <video
              src={slide.video}
              poster={slide.image}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              className={cn("h-full w-full", imageFitClass(slide.imageFit))}
            />
          ) : slide.hasImage && slide.image ? (
            <Image
              src={slide.image}
              alt={`${slide.title} preview`}
              fill
              sizes="50vw"
              className={imageFitClass(slide.imageFit)}
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-zinc-100 p-8 text-center">
              <span className="text-4xl font-bold text-zinc-400">
                {monogram}
              </span>
              <span className="text-eyebrow text-[10px] text-zinc-500">
                {slide.eyebrow}
              </span>
            </div>
          )}
        </motion.div>
      </motion.div>

      {skeletonDelay !== undefined && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: skeletonShown ? 1 : 0 }}
          transition={
            skeletonShown
              ? { duration: 0 }
              : { duration: 0.6, ease: "easeOut", delay: skeletonDelay }
          }
          className="pointer-events-none absolute inset-0 bg-zinc-800"
        />
      )}
    </motion.div>
  );
}

/** Measures an element's size (0 × 0 until mounted). */
function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

type HeroMediaStageProps = {
  slides: HeroSlideData[];
  activeIndex: number;
  /** While scrubbing, which card should sit in the focal center. */
  scrubIndex?: number | null;
  /** Squares the column to the viewer when the quick-navigator opens. */
  flattened?: boolean;
  /** Enables the idle float/bob (paused during transitions / overlay). */
  idle?: boolean;
  /** Page-load intro stage — drives the pose, conveyor and skeletons. */
  intro?: IntroStage;
  /** 0 → 1 page-load progress (the intro's load bar). */
  progress: MotionValue<number>;
  /** Slug of the case study open over the hero, if any (see `layoutKey`). */
  openedSlug?: string | null;
  onOpen?: (slide: HeroSlideData) => void;
};

export function HeroMediaStage({
  slides,
  activeIndex,
  scrubIndex,
  flattened,
  idle = true,
  intro = "none",
  progress,
  openedSlug,
  onOpen,
}: HeroMediaStageProps) {
  const [stageRef, size] = useElementSize<HTMLDivElement>();
  const geometry = stageGeometry(size.width, size.height, slides.length);

  const focusIndex = scrubIndex ?? activeIndex;
  const scrubbing = scrubIndex != null;
  const introLoading = intro === "pending" || intro === "load";

  // Conveyor: the column travels in with the load progress (`loadOffset`).
  const travel = useMotionValue(geometry.loadTravel);
  useEffect(() => {
    travel.set(geometry.loadTravel);
  }, [travel, geometry.loadTravel]);
  const loadY = useTransform([progress, travel], ([p, t]) =>
    loadOffset(p as number, t as number),
  );

  const poseName: PoseName = flattened
    ? "flat"
    : introLoading
      ? "loading"
      : "rest";
  const pose = geometry.poses[poseName];
  const slideTransition = scrubbing
    ? { duration: 0.3, ease: HERO_EASE }
    : { duration: HERO_SLIDE_DURATION, ease: HERO_EASE };
  const poseTransition = introLoading
    ? { duration: 0 }
    : intro === "reveal"
      ? POSE_TRANSITION
      : slideTransition;

  const hasSkeletons = intro !== "none";
  const lastIndex = slides.length - 1;

  return (
    <div
      ref={stageRef}
      className={cn("absolute inset-0", size.height === 0 && "invisible")}
      style={{
        perspective: geometry.perspective,
        perspectiveOrigin: "50% 50%",
      }}
    >
      {/* Pose: translate + rotateZ → rotateY → rotateX, one element each. */}
      <motion.div
        initial={false}
        animate={{
          x: pose.x,
          z: pose.z,
          rotateZ: pose.rotateZ,
          scale: pose.scale,
        }}
        transition={poseTransition}
        className="absolute top-1/2 left-1/2"
        style={{ transformStyle: "preserve-3d" }}
      >
        <motion.div
          initial={false}
          animate={{ rotateY: pose.rotateY }}
          transition={poseTransition}
          style={{ transformStyle: "preserve-3d" }}
        >
          <motion.div
            initial={false}
            animate={{ rotateX: pose.rotateX }}
            transition={poseTransition}
            style={{ transformStyle: "preserve-3d" }}
          >
            <motion.div style={{ y: loadY }}>
              <motion.div
                initial={false}
                animate={{ y: -focusIndex * geometry.pitch }}
                transition={slideTransition}
              >
                {slides.map((slide, i) => (
                  <HeroMediaCard
                    key={slide.slug}
                    slide={slide}
                    width={geometry.cardWidth}
                    height={geometry.cardHeight}
                    bend={geometry.bend}
                    top={i * geometry.pitch}
                    dull={scrubbing && i !== focusIndex}
                    muted={!introLoading && !scrubbing && i !== focusIndex}
                    idle={idle}
                    layoutKey={openedSlug ?? "home"}
                    skeletonDelay={
                      hasSkeletons
                        ? SKELETON_START + (lastIndex - i) * SKELETON_STAGGER
                        : undefined
                    }
                    skeletonShown={intro === "pending"}
                    onOpen={onOpen}
                  />
                ))}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
