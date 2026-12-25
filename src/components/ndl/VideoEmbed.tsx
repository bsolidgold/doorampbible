"use client";

import { useState } from "react";
import { DomeLines } from "@/components/ndl/DomeLines";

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
  const portrait = orientation === "portrait";

  return (
    <div
      className={`relative w-full overflow-hidden bg-ice ${
        // A tall poster would fill a phone before anyone has pressed play.
        portrait ? (playing ? "aspect-[9/16]" : "aspect-[5/4] md:aspect-[9/16]") : "aspect-video"
      }`}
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
          className="group absolute inset-0 overflow-hidden bg-ice text-left text-navy focus-visible:outline-offset-[-6px]"
        >
          {/* The dome out in the snow, waiting for somebody to press play. */}
          <span className="absolute inset-x-0 bottom-0 h-[24%] bg-white" />
          <DomeLines
            className={`absolute left-1/2 -translate-x-1/2 text-navy ${
              portrait
                ? "bottom-[14%] w-[80%] max-w-none max-md:left-[62%] md:bottom-[20%] md:w-[128%]" : "bottom-[20%] h-[64%] w-auto max-w-none"
            }`}
          />
          <span className="absolute inset-x-0 top-0 p-4 font-display text-3xl leading-[1] sm:p-5">
            {label ?? title}
          </span>
          <span className="absolute bottom-4 left-4 flex items-center gap-3 font-semibold sm:bottom-5 sm:left-5">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-flag transition-transform group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-white" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            Watch
          </span>
        </button>
      )}
    </div>
  );
}
