"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import type { Photo } from "@/content/site";
import { cn } from "@/lib/utils";

/** Each arrow press advances by this share of the visible shelf. */
const PAGE_FRACTION = 0.85;
/** Pixels of slack before an edge counts as reached (sub-pixel rounding). */
const EDGE_EPSILON = 4;

interface PhotoShelfProps {
  photos: Photo[];
  onOpen: (index: number) => void;
}

function ShelfArrow({
  direction,
  disabled,
  onClick,
}: {
  direction: "prev" | "next";
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Scroll photos back" : "Scroll photos forward"}
      className="press flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.1] text-foreground transition-[background-color,opacity] duration-200 hover:bg-white/[0.18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:pointer-events-none disabled:opacity-30"
    >
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={direction === "prev" ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
        />
      </svg>
    </button>
  );
}

/**
 * Horizontal shelf of photos. Native scrolling keeps touch and trackpad
 * drags 1:1 with the finger, with real momentum and snap points; the arrow
 * buttons are a convenience for mouse users.
 */
export function PhotoShelf({ photos, onOpen }: PhotoShelfProps) {
  const trackRef = useRef<HTMLUListElement>(null);
  const reduceMotion = useReducedMotion();
  const [edges, setEdges] = useState({ atStart: true, atEnd: false });

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setEdges({
      atStart: track.scrollLeft <= EDGE_EPSILON,
      atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - EDGE_EPSILON,
    });
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [updateEdges]);

  const page = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth * PAGE_FRACTION,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  return (
    <div>
      <div className="mb-5 flex justify-end gap-2">
        <ShelfArrow direction="prev" disabled={edges.atStart} onClick={() => page(-1)} />
        <ShelfArrow direction="next" disabled={edges.atEnd} onClick={() => page(1)} />
      </div>

      <ul
        ref={trackRef}
        onScroll={updateEdges}
        className="hide-scrollbar -mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 pb-6 sm:-mx-8 sm:scroll-px-8 sm:px-8"
      >
        {photos.map((photo, index) => (
          <li key={photo.src} className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => onOpen(index)}
              aria-label={`View photo: ${photo.alt}`}
              className="press group block focus-visible:outline-none"
            >
              <span
                className={cn(
                  "relative block h-[22rem] overflow-hidden rounded-[20px] bg-card-bg sm:h-[26rem]",
                  "aspect-[4/5] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]",
                  "ring-accent ring-offset-4 ring-offset-background group-focus-visible:ring-2",
                )}
              >
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  loading="lazy"
                  sizes="(max-width: 640px) 80vw, 340px"
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.03]"
                />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
