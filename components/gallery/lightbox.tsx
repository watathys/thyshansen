"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type PanInfo } from "framer-motion";
import type { Photo } from "@/content/site";

/** Enter "materializes" the photo: scale and blur resolve together. */
const MATERIALIZE_SPRING = { type: "spring", bounce: 0, duration: 0.4 } as const;
/** Scroll-view deceleration rate used to project where a flick would land. */
const DECELERATION_RATE = 0.998;
/** A swipe whose projected landing passes this share of the width pages. */
const SWIPE_PAGE_FRACTION = 0.2;
/** Resistance while dragging the photo (rubber-banding, never a hard stop). */
const DRAG_ELASTIC = 0.55;

/** Distance (px) momentum would carry a release velocity (px/s). */
function projectMomentum(velocity: number): number {
  return ((velocity / 1000) * DECELERATION_RATE) / (1 - DECELERATION_RATE);
}

interface LightboxProps {
  photos: Photo[];
  currentIndex: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}

function LightboxImage({ photo }: { photo: Photo }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-white/70">
        <svg
          className="h-16 w-16 text-white/30"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        <p className="mt-4 text-lg font-medium text-white">{photo.alt}</p>
        <p className="mt-1 text-xs text-white/50">
          Image placeholder: upload file to <code>/public{photo.src}</code>
        </p>
      </div>
    );
  }

  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes="(max-width: 1280px) 100vw, 1280px"
      className="pointer-events-none select-none object-contain"
      priority
      onError={() => setHasError(true)}
    />
  );
}

export function Lightbox({
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  const isOpen = currentIndex !== null && currentIndex >= 0 && currentIndex < photos.length;
  const photo = isOpen ? photos[currentIndex] : null;

  const handlePrev = useCallback(() => {
    if (currentIndex === null) return;
    const prevIndex = (currentIndex - 1 + photos.length) % photos.length;
    onNavigate(prevIndex);
  }, [currentIndex, photos.length, onNavigate]);

  const handleNext = useCallback(() => {
    if (currentIndex === null) return;
    const nextIndex = (currentIndex + 1) % photos.length;
    onNavigate(nextIndex);
  }, [currentIndex, photos.length, onNavigate]);

  // Keyboard navigation & body scroll lock
  useEffect(() => {
    if (!isOpen) return;

    const originalStyle = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalStyle;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, handlePrev, handleNext]);

  // Swipe between photos: project the release velocity forward and page if
  // the flick would carry the photo far enough, so a short fast flick and a
  // long slow drag both work.
  const handleDragEnd = (_event: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) => {
    const landing = info.offset.x + projectMomentum(info.velocity.x);
    const threshold = window.innerWidth * SWIPE_PAGE_FRACTION;
    if (landing <= -threshold) handleNext();
    else if (landing >= threshold) handlePrev();
  };

  if (!isOpen || !photo) return null;

  return (
    <div
      data-lightbox
      role="dialog"
      aria-modal="true"
      aria-label="Photo Lightbox"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md transition-opacity"
      onClick={onClose}
    >
      {/* Lightbox Modal Content */}
      <div
        className="relative flex h-full w-full max-w-6xl flex-col justify-between p-4 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between text-white/80">
          <span className="text-xs font-medium tracking-widest uppercase">
            {currentIndex + 1} / {photos.length}
          </span>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Central Image View */}
        <div className="relative my-auto flex flex-1 items-center justify-center py-4">
          {/* Previous Arrow */}
          {photos.length > 1 ? (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous photo"
              className="absolute left-2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:left-4"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
          ) : null}

          {/* Image Display: draggable for swipe paging, keyed so each photo
           * materializes in as the current one changes. */}
          <motion.div
            key={photo.src}
            drag={photos.length > 1 ? "x" : false}
            dragSnapToOrigin
            dragElastic={DRAG_ELASTIC}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={handleDragEnd}
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, filter: "blur(8px)" }
            }
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={reduceMotion ? { duration: 0.2 } : MATERIALIZE_SPRING}
            className="relative h-[65vh] w-full max-w-4xl cursor-grab touch-pan-y overflow-hidden rounded-[20px] bg-zinc-900/50 active:cursor-grabbing sm:h-[75vh]"
          >
            <LightboxImage photo={photo} />
          </motion.div>

          {/* Next Arrow */}
          {photos.length > 1 ? (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next photo"
              className="absolute right-2 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:right-4"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          ) : null}
        </div>

        {/* Footer Caption */}
        {photo.caption ? (
          <div className="text-center text-white/90">
            <p className="text-sm font-medium">{photo.caption}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
