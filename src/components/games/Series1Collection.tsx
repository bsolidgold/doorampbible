"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Series1Card } from "@/components/games/Series1Card";
import {
  SPECIALS,
  rarityRank,
  tierFor,
  type S1Card,
  type S1Player,
  type S1Variant,
} from "@/lib/games/series1";
import { onBinderChange, readBinder, resetBinder } from "@/lib/games/series1Binder";

interface Props {
  players: S1Player[];
}

const FILTERS: { key: "all" | S1Variant; label: string }[] = [
  { key: "all", label: "All" },
  { key: "base", label: "Base" },
  { key: "holofoil", label: "Holofoil" },
  { key: "holo", label: "Holographic" },
  { key: "gold", label: "Gold" },
  { key: "laser", label: "Laser" },
  { key: "shimmer", label: "Shimmer" },
  { key: "ice", label: "Cracked Ice" },
  { key: "ruby", label: "Ruby" },
  { key: "special", label: "1 of 1" },
];

export function Series1Collection({ players }: Props) {
  const [cards, setCards] = useState<S1Card[]>(() => readBinder().cards);
  const [filter, setFilter] = useState<"all" | S1Variant>("all");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => onBinderChange(() => setCards(readBinder().cards)), []);

  const playerFor = (card: S1Card) => players.find((p) => p.num === card.playerId);

  const shown = (filter === "all" ? cards : cards.filter((c) => c.variant === filter))
    .slice()
    .sort((a, b) => rarityRank(a.variant) - rarityRank(b.variant) || b.at - a.at);

  const counts = cards.reduce<Record<string, number>>((acc, card) => {
    acc[card.variant] = (acc[card.variant] ?? 0) + 1;
    return acc;
  }, {});

  const playersFound = new Set(cards.filter((c) => c.playerId).map((c) => c.playerId)).size;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-ndl-muted">
          <span>
            <b className="text-ndl-text font-heading">{cards.length}</b> cards
          </span>
          <span>
            <b className="text-ndl-text font-heading">{playersFound}</b>/{players.length} players
          </span>
          <span>
            <b className="text-ndl-gold font-heading">{counts.special ?? 0}</b> one of ones
          </span>
        </div>
        <Link
          href="/games/series1"
          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
        >
          Open a pack
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map(({ key, label }) => {
          const n = key === "all" ? cards.length : (counts[key] ?? 0);
          return (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`text-xs px-3 py-1.5 rounded-full border font-heading font-semibold uppercase tracking-widest transition-colors ${
                filter === key
                  ? "border-ndl-accent text-ndl-accent"
                  : "border-ndl-surface text-ndl-muted hover:text-ndl-text"
              }`}
            >
              {label} {n > 0 && <span className="opacity-70">{n}</span>}
            </button>
          );
        })}
      </div>

      {shown.length === 0 ? (
        <p className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6 text-center text-ndl-muted text-sm">
          Nothing here yet.{" "}
          <Link href="/games/series1" className="text-ndl-accent hover:underline">
            Open a Series 1 pack
          </Link>
          .
        </p>
      ) : (
        <div className="flex flex-wrap gap-4">
          {shown.map((card) => (
            <div key={card.id} className="flex flex-col items-center gap-2">
              <Series1Card card={card} player={playerFor(card)} scale={0.52} />
              <p className="text-[10px] font-heading font-bold uppercase tracking-widest text-ndl-muted text-center max-w-[11rem]">
                {card.variant === "special"
                  ? SPECIALS[card.special ?? 0]
                  : (playerFor(card)?.name ?? "—")}
                <br />
                <span style={{ color: tierFor(card.variant).color }}>
                  {tierFor(card.variant).label}
                  {card.serial ? ` ${card.serial}` : ""}
                </span>
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-ndl-surface/50 text-center space-y-2">
        <p className="text-ndl-muted text-xs leading-relaxed max-w-xl mx-auto">
          Your Series 1 binder is saved in this browser only, separately from the
          Doo Dollars collection. It will not follow you to another device, and
          clearing your site data clears it.
        </p>
        {confirmReset ? (
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                resetBinder();
                setConfirmReset(false);
              }}
              className="text-xs px-4 py-2 rounded font-heading font-bold uppercase tracking-widest bg-ndl-accent text-white"
            >
              Yes, wipe the binder
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="text-xs px-4 py-2 rounded font-heading font-bold uppercase tracking-widest border border-ndl-surface text-ndl-muted"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
          >
            Reset Series 1 binder
          </button>
        )}
      </div>
    </div>
  );
}
