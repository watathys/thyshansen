import Image from "next/image";
import type { Photo } from "@/content/site";
import { cn } from "@/lib/utils";

/**
 * Desktop column spans (out of 12) that repeat down the mosaic: wide/narrow,
 * narrow/wide, then an even pair. Alternating gives the grid rhythm instead
 * of a uniform wall of equal tiles.
 */
const SPAN_PATTERN = [
  "lg:col-span-8",
  "lg:col-span-4",
  "lg:col-span-4",
  "lg:col-span-8",
  "lg:col-span-6",
  "lg:col-span-6",
];

interface EventMosaicProps {
  photos: Photo[];
  onOpen: (index: number) => void;
}

/** Editorial mosaic for event coverage; each tile opens the lightbox. */
export function EventMosaic({ photos, onOpen }: EventMosaicProps) {
  return (
    <ul className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-12">
      {photos.map((photo, index) => (
        <li
          key={photo.src}
          className={cn(SPAN_PATTERN[index % SPAN_PATTERN.length])}
        >
          <button
            type="button"
            onClick={() => onOpen(index)}
            aria-label={`View photo: ${photo.alt}`}
            className="press group block w-full text-left focus-visible:outline-none"
          >
            <span className="relative block aspect-[3/2] overflow-hidden rounded-[20px] bg-card-bg shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)] ring-accent ring-offset-4 ring-offset-background group-focus-visible:ring-2 lg:aspect-auto lg:h-[24rem]">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 66vw"
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-[1.03]"
              />
            </span>
            {photo.caption ? (
              <span className="mt-3 block text-sm leading-snug text-muted">
                {photo.caption}
              </span>
            ) : null}
          </button>
        </li>
      ))}
    </ul>
  );
}
