"use client";

import { useState } from "react";
import { site, videoKey } from "@/content/site";
import type { Photo } from "@/content/site";
import { Lightbox } from "@/components/gallery/lightbox";
import { VideoCard } from "@/components/videos/video-card";
import { EventMosaic } from "@/components/creatives/event-mosaic";
import { PhotoShelf } from "@/components/creatives/photo-shelf";
import { SectionNav, type SectionNavItem } from "@/components/creatives/section-nav";

type PhotoSet = "events" | "places";

const PHOTO_SETS: Record<PhotoSet, Photo[]> = {
  events: site.eventPhotos,
  places: site.photos,
};

const SECTIONS: SectionNavItem[] = [
  { id: "creatives-events", label: "Events" },
  { id: "creatives-places", label: "People & Places" },
  { id: "creatives-films", label: "Films" },
];

function SectionHeader({ title, detail }: { title: string; detail: string }) {
  return (
    <header className="mb-8 flex items-baseline justify-between gap-4">
      <h3 className="text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.1] tracking-[-0.02em] text-foreground">
        {title}
      </h3>
      <span className="text-sm text-muted">{detail}</span>
    </header>
  );
}

/**
 * The Creatives page body, shared by the homepage overlay and `/gallery`:
 * event coverage first, then places, then films, with a sticky section
 * switcher and one lightbox for whichever photo set is open.
 */
export function CreativesShowcase({
  eyebrow,
  description,
  accent,
}: {
  eyebrow: string;
  description: string;
  accent?: string;
}) {
  const [open, setOpen] = useState<{ set: PhotoSet; index: number } | null>(null);

  return (
    <div className="mx-auto w-full max-w-6xl px-6 pb-24 pt-20 sm:px-8 sm:pb-32 sm:pt-28">
      <div className="max-w-3xl">
        <p
          className="text-eyebrow text-xs font-bold tracking-[0.2em] text-accent"
          style={accent ? { color: accent } : undefined}
        >
          {eyebrow}
        </p>
        <h2 className="mt-4 text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.05] tracking-[-0.025em] text-foreground">
          Visual Stories &amp; Media
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-[1.5] text-muted">
          {description}
        </p>
      </div>

      {/* Direct child of the page container so it stays stuck the whole way. */}
      <SectionNav items={SECTIONS} className="mt-12" />

      <div className="mt-14 space-y-24 sm:space-y-32">
        <section id={SECTIONS[0].id} className="scroll-mt-36">
          <SectionHeader title="Events" detail={`${site.eventPhotos.length} photos`} />
          <EventMosaic
            photos={site.eventPhotos}
            onOpen={(index) => setOpen({ set: "events", index })}
          />
        </section>

        <section id={SECTIONS[1].id} className="scroll-mt-36">
          <SectionHeader title="People & Places" detail={`${site.photos.length} photos`} />
          <PhotoShelf
            photos={site.photos}
            onOpen={(index) => setOpen({ set: "places", index })}
          />
        </section>

        <section id={SECTIONS[2].id} className="scroll-mt-36">
          <SectionHeader title="Films" detail={`${site.videos.length} videos`} />
          <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2">
            {site.videos.map((video) => (
              <li key={videoKey(video)}>
                <VideoCard video={video} variant="plain" />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Lightbox
        photos={open ? PHOTO_SETS[open.set] : []}
        currentIndex={open?.index ?? null}
        onClose={() => setOpen(null)}
        onNavigate={(index) => setOpen((prev) => (prev ? { ...prev, index } : prev))}
      />
    </div>
  );
}
