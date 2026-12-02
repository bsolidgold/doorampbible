"use client";

import { useState } from "react";

interface Props {
  /** The YouTube id — the bit after watch?v= or /shorts/. */
  id: string;
  title: string;
  /** Shorts are shot vertical; everything else is widescreen. */
  orientation?: "landscape" | "portrait";
  /** Shown over the poster before the video is started. */
  label?: string;
}

/**
 * A YouTube video that does not load until it is asked for.
 *
 * A bare embed pulls the best part of a megabyte and a pile of tracking the
 * moment the page opens, which is a poor trade on a page nobody has pressed
 * play on. This shows a poster instead and only mounts the player on a click,
 * and uses the no-cookie host so idle visitors are not followed around.
 */
export function VideoEmbed({ id, title, orientation = "landscape", label }: Props) {
  const [playing, setPlaying] = useState(false);
  const ratio = orientation === "portrait" ? "9 / 16" : "16 / 9";

  return (
    <div
      className="relative w-full overflow-hidden rounded-lg border border-ndl-surface bg-ndl-primary"
      style={{ aspectRatio: ratio }}
    >
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play ${title}`}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-ndl-surface/70 via-ndl-secondary to-ndl-primary"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-ndl-accent/90 shadow-lg transition-transform group-hover:scale-110">
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-white" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="px-4 text-center font-heading text-xs font-bold uppercase tracking-[0.25em] text-ndl-text">
            {label ?? title}
          </span>
        </button>
      )}
    </div>
  );
}
