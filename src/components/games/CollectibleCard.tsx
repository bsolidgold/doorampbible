"use client";

import Image from "next/image";
import { gradeLabel, type Variant } from "@/lib/games/packs";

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
  /** Plays the reveal animation used when a pack is opened. */
  flip?: boolean;
  /** Marks this as the pack's guaranteed hit, which gets a burst behind it. */
  hit?: boolean;
  /** 1 to 10 once graded. */
  grade?: number;
  /** Plays the stamp animation, for a grade awarded just now. */
  gradeJustAwarded?: boolean;
  onClick?: () => void;
  /** Extra copies beyond the first. */
  duplicates?: number;
  badge?: string;
  /** Position in the 99-card set, shown on the card. */
  number?: number;
  /** Starred: shows a star and is left out of bulk sells. */
  favorite?: boolean;
}

const VARIANT_CLASS: Record<Variant, string> = {
  normal: "border-ndl-surface",
  holo: "card-holo",
  gold: "card-gold",
  diamond: "card-diamond",
  oil: "card-oil",
};

const VARIANT_TEXT: Record<Variant, string> = {
  normal: "text-ndl-muted",
  holo: "text-sky-300",
  gold: "text-ndl-gold",
  diamond: "text-cyan-200",
  oil: "text-amber-50",
};

export function CollectibleCard({
  face,
  variant,
  locked = false,
  flip = false,
  hit = false,
  grade,
  gradeJustAwarded = false,
  onClick,
  duplicates = 0,
  badge,
  number,
  favorite = false,
}: Props) {
  const Tag = onClick ? "button" : "div";

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`relative block w-full text-left rounded-lg border-2 bg-ndl-secondary p-3 ${
        locked ? "border-ndl-surface/40 opacity-40" : VARIANT_CLASS[variant]
      } ${flip ? "card-reveal card-flash" : ""} ${
        flip && hit
          ? variant === "diamond"
            ? "hit-burst diamond-burst"
            : variant === "oil"
              ? "hit-burst oil-burst"
              : variant === "gold"
                ? "hit-burst gold-burst"
                : "hit-burst"
          : ""
      } ${onClick ? "cursor-pointer hover:border-ndl-accent transition-colors" : ""}`}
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

      {number !== undefined && (
        <p className="mt-2 text-[9px] font-heading font-bold tracking-[0.2em] text-ndl-muted">
          #{String(number).padStart(3, "0")}
        </p>
      )}

      <p className="mt-0.5 font-heading font-bold text-xs uppercase tracking-wider text-ndl-text leading-tight">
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
        <span
          className={`absolute rounded-full bg-ndl-primary/90 border border-ndl-surface px-1.5 py-0.5 text-[10px] font-bold text-ndl-text ${
            favorite ? "top-2 right-7" : "top-2 right-2"
          }`}
        >
          ×{duplicates + 1}
        </span>
      )}

      {badge && (
        <span className="absolute top-2 left-2 rounded-full bg-ndl-accent px-2 py-0.5 text-[9px] font-heading font-bold uppercase tracking-widest text-white">
          {badge}
        </span>
      )}

      {favorite && !locked && (
        <span
          className="absolute top-2 right-2 z-10 text-ndl-gold text-sm leading-none drop-shadow-[0_0_6px_rgba(212,175,55,0.9)]"
          title="Kept back — never sold in a bulk sell"
          aria-label="Favourite"
        >
          ★
        </span>
      )}

      {grade !== undefined && !locked && (
        <span
          className={`absolute -bottom-2 -right-2 z-10 flex flex-col items-center justify-center rounded-md border-2 px-2 py-1 ${
            grade === 10
              ? "border-ndl-gold bg-ndl-primary grade-gem"
              : grade >= 8
                ? "border-sky-300 bg-ndl-primary"
                : "border-ndl-surface bg-ndl-primary"
          } ${gradeJustAwarded ? "grade-stamp" : ""}`}
          title={`${gradeLabel(grade)} — graded ${grade} of 10`}
        >
          <span
            className={`font-heading font-black leading-none text-lg ${
              grade === 10 ? "text-ndl-gold" : grade >= 8 ? "text-sky-300" : "text-ndl-text"
            }`}
          >
            {grade}
          </span>
          <span className="text-[7px] font-heading font-bold uppercase tracking-widest text-ndl-muted">
            Grade
          </span>
        </span>
      )}
    </Tag>
  );
}
