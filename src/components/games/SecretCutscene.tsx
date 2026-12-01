"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { oddsLabel, type SecretCard } from "@/lib/games/packs";

type Stage = "rumble" | "break" | "reveal";

interface Props {
  /** Whichever secret was pulled. */
  card: SecretCard;
  onDone: () => void;
}

/**
 * What happens when the 1-in-1000 diamond turns up. The screen goes dark, the
 * room shakes, the card breaks through, and only then does it say what it is.
 */
export function SecretCutscene({ card, onDone }: Props) {
  const [stage, setStage] = useState<Stage>("rumble");
  const timers = useRef<number[]>([]);

  useEffect(() => {
    timers.current.push(window.setTimeout(() => setStage("break"), 1100));
    timers.current.push(window.setTimeout(() => setStage("reveal"), 1750));
    const pending = timers.current;
    return () => pending.forEach((id) => window.clearTimeout(id));
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] cutscene-veil bg-ndl-primary/95 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-label="Secret card pulled"
    >
      {/* Rays behind everything. */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden flex items-center justify-center">
        <div className="cutscene-rays h-[180vmax] w-[180vmax] opacity-60" />
      </div>

      {stage === "break" && (
        <div className="pointer-events-none absolute h-72 w-72 rounded-full bg-cyan-200 blur-2xl cutscene-flash" />
      )}

      {/* Shards drifting up once it has broken through. */}
      {stage === "reveal" && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="cutscene-shard"
              style={{
                left: `${6 + i * 6.6}%`,
                bottom: "18%",
                animationDelay: `${(i % 7) * 260}ms`,
              }}
            />
          ))}
        </div>
      )}

      <div
        className={`relative flex flex-col items-center gap-5 text-center ${
          stage === "rumble" ? "cutscene-rumble" : ""
        }`}
      >
        {stage === "rumble" ? (
          <p className="font-heading font-black text-lg sm:text-2xl uppercase tracking-[0.4em] text-cyan-200">
            Something else is in here
          </p>
        ) : (
          <>
            <div
              className={`cutscene-card relative w-48 sm:w-56 rounded-lg border-2 bg-ndl-secondary p-3 ${
                card.variant === "oil" ? "card-oil" : "card-diamond"
              }`}
            >
              <div className="relative aspect-[3/4] w-full rounded overflow-hidden bg-ndl-primary">
                <Image
                  src={card.photo}
                  alt={card.name}
                  fill
                  sizes="224px"
                  className="object-cover"
                  priority
                />
              </div>
              <p className="relative z-10 mt-2 font-heading font-bold text-sm uppercase tracking-wider text-ndl-text">
                {card.name}
              </p>
              <p
                className={`relative z-10 text-[10px] font-heading font-bold uppercase tracking-[0.25em] mt-0.5 ${
                  card.variant === "oil" ? "text-amber-50" : "text-cyan-200"
                }`}
              >
                {card.variant === "oil" ? "Oil Slick" : "Diamond"}
              </p>
            </div>

            {stage === "reveal" && (
              <>
                <p
                  className={`cutscene-title font-heading font-black text-2xl sm:text-4xl uppercase ${
                    card.variant === "oil"
                      ? "text-amber-50 drop-shadow-[0_0_18px_rgba(255,255,255,0.8)]"
                      : "text-cyan-200 drop-shadow-[0_0_18px_rgba(165,243,252,0.8)]"
                  }`}
                >
                  Secret Rarity
                </p>
                <p className="cutscene-sub text-ndl-text text-sm sm:text-base">
                  <span className="font-heading font-black text-ndl-gold">
                    {oddsLabel(card.chance)}
                  </span>{" "}
                  packs. You just pulled one.
                </p>
                <button
                  type="button"
                  onClick={onDone}
                  className={`cutscene-sub mt-2 px-7 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest text-ndl-primary hover:opacity-90 transition-opacity ${
                    card.variant === "oil" ? "bg-amber-50" : "bg-cyan-200"
                  }`}
                >
                  Unbelievable
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
