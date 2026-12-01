"use client";

import Image from "next/image";
import type { Variant } from "@/lib/games/packs";

export interface CardFace {
  playerId: string;
  name: string;
  photo: string;
  team: string;
}

interface Props {
  face: CardFace;
  variant: Variant;
  /** Dims the card and hides the sheen — used for players not yet pulled. */
  locked?: boolean;
  /** Plays the reveal flip. */
  flip?: boolean;
  /** Extra copies beyond the first. */
  duplicates?: number;
  badge?: string;
}

const VARIANT_CLASS: Record<Variant, string> = {
  normal: "border-ndl-surface",
  holo: "card-holo",
  gold: "card-gold",
};

const VARIANT_TEXT: Record<Variant, string> = {
  normal: "text-ndl-muted",
  holo: "text-sky-300",
  gold: "text-ndl-gold",
};

export function CollectibleCard({
  face,
  variant,
  locked = false,
  flip = false,
  duplicates = 0,
  badge,
}: Props) {
  return (
    <div
      className={`relative rounded-lg border-2 bg-ndl-secondary p-3 ${
        locked ? "border-ndl-surface/40 opacity-40" : VARIANT_CLASS[variant]
      } ${flip ? "card-flip" : ""}`}
    >
      <div className="relative aspect-[3/4] w-full rounded overflow-hidden bg-ndl-primary">
        <Image
          src={face.photo}
          alt={face.name}
          fill
          sizes="(max-width: 640px) 45vw, 180px"
          className={`object-cover ${locked ? "grayscale" : ""}`}
        />
      </div>

      <p className="mt-2 font-heading font-bold text-xs uppercase tracking-wider text-ndl-text leading-tight">
        {face.name}
      </p>
      <p className="text-[10px] text-ndl-muted mt-0.5 truncate">{face.team}</p>

      <p
        className={`mt-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] ${
          locked ? "text-ndl-muted" : VARIANT_TEXT[variant]
        }`}
      >
        {locked ? "Not pulled" : variant}
      </p>

      {duplicates > 0 && (
        <span className="absolute top-2 right-2 rounded-full bg-ndl-primary/90 border border-ndl-surface px-1.5 py-0.5 text-[10px] font-bold text-ndl-text">
          ×{duplicates + 1}
        </span>
      )}

      {badge && (
        <span className="absolute top-2 left-2 rounded-full bg-ndl-accent px-2 py-0.5 text-[9px] font-heading font-bold uppercase tracking-widest text-white">
          {badge}
        </span>
      )}
    </div>
  );
}
