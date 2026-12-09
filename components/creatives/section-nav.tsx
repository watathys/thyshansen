"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface SectionNavItem {
  id: string;
  label: string;
}

/** Critically damped: settles without overshoot (Apple's default UI spring). */
const INDICATOR_SPRING = { type: "spring", bounce: 0, duration: 0.35 } as const;

/** A section counts as current once its top passes this band of the viewport. */
const ACTIVE_BAND = "-35% 0px -60% 0px";

/**
 * Sticky, translucent segmented control for wayfinding: it shows where the
 * visitor is on the page and jumps between sections. Works inside the
 * Creatives overlay's own scroll container as well as on the window.
 */
export function SectionNav({
  items,
  className,
}: {
  items: SectionNavItem[];
  className?: string;
}) {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveId(visible.target.id);
      },
      { rootMargin: ACTIVE_BAND },
    );
    items.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [items]);

  const jumpTo = (id: string) => {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <nav
      aria-label="Creatives sections"
      className={cn(
        "material-bar sticky top-16 z-20 -mx-6 px-6 py-3 sm:-mx-8 sm:px-8",
        className,
      )}
    >
      <ul className="mx-auto flex w-fit gap-1 rounded-full bg-white/[0.08] p-1">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => jumpTo(item.id)}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "press relative rounded-full px-4 py-1.5 text-sm font-medium tracking-[0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  isActive ? "text-accent-foreground" : "text-muted hover:text-foreground",
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="creatives-nav-indicator"
                    transition={reduceMotion ? { duration: 0 } : INDICATOR_SPRING}
                    className="absolute inset-0 rounded-full bg-accent shadow-sm"
                  />
                ) : null}
                <span className="relative">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
