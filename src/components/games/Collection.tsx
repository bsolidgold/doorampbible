"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CollectibleCard, type CardFace } from "@/components/games/CollectibleCard";
import { DooBalance } from "@/components/games/DooBalance";
import { VARIANT_LABEL, type Variant } from "@/lib/games/packs";
import {
  countsFor,
  onWalletChange,
  readWallet,
  resetWallet,
  type OwnedCard,
} from "@/lib/games/wallet";

interface Props {
  roster: CardFace[];
}

const VARIANTS: Variant[] = ["normal", "holo", "gold"];

/** The best variant owned decides which version of a player the grid shows. */
function bestVariant(counts: Record<Variant, number>): Variant | null {
  if (counts.gold > 0) return "gold";
  if (counts.holo > 0) return "holo";
  if (counts.normal > 0) return "normal";
  return null;
}

export function Collection({ roster }: Props) {
  const [cards, setCards] = useState<OwnedCard[]>(() => readWallet().cards);
  const [packs, setPacks] = useState<number>(() => readWallet().packsOpened);
  const [filter, setFilter] = useState<"all" | Variant>("all");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(
    () =>
      onWalletChange(() => {
        const wallet = readWallet();
        setCards(wallet.cards);
        setPacks(wallet.packsOpened);
      }),
    [],
  );

  const rows = roster.map((face) => {
    const counts = countsFor(cards, face.playerId);
    return { face, counts, best: bestVariant(counts) };
  });

  const owned = rows.filter((row) => row.best !== null).length;
  const possible = roster.length * VARIANTS.length;
  const distinct = rows.reduce(
    (sum, row) => sum + VARIANTS.filter((v) => row.counts[v] > 0).length,
    0,
  );

  const shown =
    filter === "all" ? rows : rows.filter((row) => row.counts[filter] > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DooBalance />
        <Link
          href="/games/packs"
          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
        >
          Open a pack
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Players found", value: `${owned}/${roster.length}` },
          { label: "Variants", value: `${distinct}/${possible}` },
          { label: "Cards held", value: cards.length },
          { label: "Packs opened", value: packs },
        ].map((tile) => (
          <div
            key={tile.label}
            className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3"
          >
            <p className="text-[10px] font-heading font-bold uppercase tracking-[0.2em] text-ndl-muted">
              {tile.label}
            </p>
            <p className="font-heading font-black text-2xl text-ndl-text mt-1">{tile.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", ...VARIANTS] as const).map((key) => (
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
            {key === "all" ? "All" : VARIANT_LABEL[key]}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="text-ndl-muted text-sm bg-ndl-secondary border border-ndl-surface rounded-lg p-6 text-center">
          Nothing here yet.{" "}
          <Link href="/games/packs" className="text-ndl-accent hover:underline">
            Open a pack
          </Link>{" "}
          to start the collection.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {shown.map(({ face, counts, best }) => {
            const variant = filter === "all" ? best : filter;
            const total = VARIANTS.reduce((sum, v) => sum + counts[v], 0);
            return (
              <div key={face.playerId} className="space-y-1">
                <CollectibleCard
                  face={face}
                  variant={variant ?? "normal"}
                  locked={variant === null}
                  duplicates={
                    variant === null ? 0 : Math.max(0, (filter === "all" ? total : counts[filter]) - 1)
                  }
                />
                {variant !== null && (
                  <p className="text-[10px] text-center text-ndl-muted">
                    {VARIANTS.filter((v) => counts[v] > 0)
                      .map((v) => `${VARIANT_LABEL[v]} ×${counts[v]}`)
                      .join(" · ")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-4 border-t border-ndl-surface/50 text-center space-y-2">
        <p className="text-ndl-muted text-xs leading-relaxed max-w-lg mx-auto">
          Your Doo Dollars and cards are saved in this browser only. They are not
          tied to an account, so they will not follow you to another device, and
          clearing your site data clears them.
        </p>
        {confirmReset ? (
          <div className="flex gap-2 justify-center">
            <button
              type="button"
              onClick={() => {
                resetWallet();
                setConfirmReset(false);
              }}
              className="text-xs px-4 py-2 rounded font-heading font-bold uppercase tracking-widest bg-ndl-accent text-white"
            >
              Yes, wipe it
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
            Reset collection
          </button>
        )}
      </div>
    </div>
  );
}
