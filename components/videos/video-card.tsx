"use client";

import { useState } from "react";
import Image from "next/image";
import type { HostedVideo, Video, YouTubeVideo } from "@/content/site";
import { cn } from "@/lib/utils";

type VideoCardVariant = "card" | "plain";

interface VideoCardProps {
  video: Video;
  /**
   * `card` is the bordered panel used across the site; `plain` drops the
   * panel so the footage carries the tile and the caption sits beneath it
   * (the Creatives showcase).
   */
  variant?: VideoCardVariant;
}

function PlayBadge({ label }: { label: string }) {
  return (
    <>
      <div className="absolute inset-0 bg-black/25 transition-colors duration-300 group-hover/btn:bg-black/35" />
      <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full bg-white/80 text-zinc-900 shadow-lg backdrop-blur-xl backdrop-saturate-[1.8] transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/btn:scale-105">
        <svg className="ml-1 h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
      <span className="sr-only">{label}</span>
    </>
  );
}

function YouTubeMedia({ video }: { video: YouTubeVideo }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [thumbnailError, setThumbnailError] = useState(false);

  // Try maxresdefault first, fallback to hqdefault
  const thumbnailUrl = !thumbnailError
    ? `https://img.youtube.com/vi/${video.youtubeId}/maxresdefault.jpg`
    : `https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`;

  if (isPlaying) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1`}
        title={video.title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 h-full w-full"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`Play video: ${video.title}`}
      className="press group/btn relative flex h-full w-full items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
    >
      <Image
        src={thumbnailUrl}
        alt=""
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/btn:scale-[1.03]"
        onError={() => setThumbnailError(true)}
      />
      <PlayBadge label="Play" />
    </button>
  );
}

/**
 * Self-hosted footage. A vertical short is framed inside the same 16:9 tile as
 * every other video, over a blurred copy of its own poster, so it sits in the
 * grid without standing out. `preload="none"` keeps the file from downloading
 * until a visitor presses play.
 */
function HostedMedia({ video }: { video: HostedVideo }) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <>
      {video.isVertical ? (
        <Image
          src={video.poster}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="scale-110 object-cover opacity-60 blur-2xl"
        />
      ) : null}

      {isPlaying ? (
        <video
          src={video.src}
          poster={video.poster}
          controls
          autoPlay
          playsInline
          preload="none"
          aria-label={video.title}
          className="absolute inset-0 h-full w-full object-contain"
        />
      ) : (
        <button
          type="button"
          onClick={() => setIsPlaying(true)}
          aria-label={`Play video: ${video.title}`}
          className="press group/btn relative flex h-full w-full items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        >
          <span
            className={cn(
              "absolute overflow-hidden",
              video.isVertical
                ? "inset-y-0 left-1/2 aspect-[9/16] -translate-x-1/2 shadow-2xl"
                : "inset-0",
            )}
          >
            <Image
              src={video.poster}
              alt=""
              fill
              sizes="(max-width: 768px) 60vw, 25vw"
              className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/btn:scale-[1.03]"
            />
          </span>
          <PlayBadge label="Play" />
        </button>
      )}
    </>
  );
}

export function VideoCard({ video, variant = "card" }: VideoCardProps) {
  const isPlain = variant === "plain";

  return (
    <figure
      className={cn(
        "group flex flex-col",
        isPlain
          ? ""
          : "overflow-hidden rounded-2xl border border-border bg-card-bg transition-colors hover:border-accent/40",
      )}
    >
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden bg-zinc-900",
          isPlain && "rounded-[20px] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.45)]",
        )}
      >
        {video.kind === "hosted" ? (
          <HostedMedia video={video} />
        ) : (
          <YouTubeMedia video={video} />
        )}
      </div>

      <figcaption className={cn("flex flex-1 flex-col", isPlain ? "pt-4" : "p-5")}>
        {video.category ? (
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-accent">
            {video.category}
          </span>
        ) : null}
        <h3
          className={cn(
            "mt-1 text-foreground",
            isPlain
              ? "font-sans text-lg font-semibold leading-snug tracking-[-0.01em]"
              : "text-base font-semibold",
          )}
        >
          {video.title}
        </h3>
        {video.description ? (
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {video.description}
          </p>
        ) : null}
      </figcaption>
    </figure>
  );
}
