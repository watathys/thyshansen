"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { site } from "@/content/site";

type Props = {
  /** 0 → 1 load progress; drives the bottom-up fill of the name. */
  progress: MotionValue<number>;
  /** Fill + outline color — the first hero slide's accent. */
  color: string;
};

/**
 * The intro's identity header, pinned top-left: the name on one line as
 * hollow outlined type, with a filled copy on top that rises bottom → top in
 * step with the load progress (the same value that grows the left-edge bar).
 * The timeline in `preloader.tsx` drives the `data-pl` entrance hooks.
 */
export function PreloaderTitle({ progress, color }: Props) {
  const fillClip = useTransform(
    progress,
    (p) => `inset(${(1 - p) * 100}% 0% -0.2em 0%)`,
  );

  return (
    <div className="absolute top-[7dvh] left-8 md:left-12 lg:left-16">
      <span className="block overflow-hidden pb-[0.14em] font-serif text-[clamp(2.75rem,6.5vw,6rem)] leading-[0.95] font-bold tracking-tight whitespace-nowrap">
        <motion.span
          data-pl="line"
          initial={{ y: "110%" }}
          className="relative block"
        >
          <span
            className="block text-transparent"
            style={{ WebkitTextStroke: `1px ${color}` }}
          >
            {site.name}
          </span>
          <motion.span
            aria-hidden="true"
            className="absolute inset-0 block"
            style={{ color, clipPath: fillClip }}
          >
            {site.name}
          </motion.span>
        </motion.span>
      </span>

      <motion.p
        data-pl="meta"
        initial={{ opacity: 0, y: 12 }}
        className="text-eyebrow mt-4 font-sans text-[0.7rem] leading-none font-semibold tracking-[0.2em] text-foreground sm:text-xs"
      >
        {site.preloader.role}
      </motion.p>
    </div>
  );
}
