"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CollectibleCard, type CardFace } from "@/components/games/CollectibleCard";
import { DooBalance } from "@/components/games/DooBalance";
import {
  CARDS_PER_PACK,
  COMMON_GOLD_CHANCE,
  COMMON_HOLO_CHANCE,
  HIT_GOLD_CHANCE,
  PACK_PRICE,
  secretById,
  openPack,
  type PulledCard,
} from "@/lib/games/packs";
import { SecretCutscene } from "@/components/games/SecretCutscene";
import { addCards, countsFor, onWalletChange, readWallet, spend } from "@/lib/games/wallet";

interface Props {
  roster: CardFace[];
}

type Phase = "shop" | "opening" | "opened";

export function PackShop({ roster }: Props) {
  const [balance, setBalance] = useState<number>(() => readWallet().balance);
  const [phase, setPhase] = useState<Phase>("shop");
  const [pulled, setPulled] = useState<PulledCard[]>([]);
  const [revealed, setRevealed] = useState(0);
  /** Players that were missing from the collection before this pack. */
  const [newOnes, setNewOnes] = useState<Set<string>>(new Set());
  /** The secret pull takes over the screen before the card is shown. */
  const [cutscene, setCutscene] = useState<string | null>(null);

  useEffect(() => onWalletChange(() => setBalance(readWallet().balance)), []);

  const faceOf = (playerId: string) =>
    secretById(playerId) ?? roster.find((entry) => entry.playerId === playerId) ?? roster[0];

  function buy() {
    if (!spend(PACK_PRICE)) return;

    const before = readWallet().cards;
    const cards = openPack(roster.map((entry) => entry.playerId));

    // Work out which pulls are first-time variants before filing them away.
    const fresh = new Set<string>();
    for (const card of cards) {
      if (countsFor(before, card.playerId)[card.variant] === 0) {
        fresh.add(`${card.playerId}-${card.variant}`);
      }
    }

    addCards(cards);
    setNewOnes(fresh);
    setPulled(cards);
    setRevealed(0);
    setPhase("opening");
  }

  function revealNext() {
    const next = revealed + 1;
    // The secret card gets its own cutscene before it lands on the table.
    const card = pulled[next - 1];
    if (card?.isSecret) {
      setCutscene(card.playerId);
    }
    setRevealed(next);
    if (next >= pulled.length) setPhase("opened");
  }

  const canAfford = balance >= PACK_PRICE;

  if (phase === "shop") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DooBalance asLink={false} />
          <Link
            href="/games/collection"
            className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
          >
            Your collection →
          </Link>
        </div>

        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            <div className="relative w-36 h-48 flex-shrink-0 rounded-lg border-2 border-ndl-gold bg-gradient-to-br from-ndl-surface to-ndl-primary flex items-center justify-center card-gold pack-idle">
              <span className="relative font-heading font-black text-ndl-gold text-center text-sm uppercase tracking-widest leading-tight px-2">
                NDL
                <br />
                Player
                <br />
                Pack
              </span>
            </div>

            <div className="flex-1 space-y-3 text-center sm:text-left">
              <h2 className="font-heading font-black text-2xl uppercase tracking-wider text-ndl-text">
                Player Pack
              </h2>
              <p className="text-ndl-muted text-sm leading-relaxed">
                Three cards. Every dooramper in the league can show up, in{" "}
                <span className="text-ndl-text">normal</span>,{" "}
                <span className="text-sky-300">holo</span> or{" "}
                <span className="text-ndl-gold">gold</span>.
              </p>
              <ul className="text-ndl-muted text-sm space-y-1">
                <li>
                  · Two ordinary cards, each a{" "}
                  <span className="text-sky-300">1 in 5</span> shot at holo and a{" "}
                  <span className="text-ndl-gold">1 in {Math.round(1 / COMMON_GOLD_CHANCE)}</span>{" "}
                  shot at gold
                </li>
                <li>
                  · One guaranteed hit — always holo, with a{" "}
                  <span className="text-ndl-gold">1 in 10</span> chance of gold
                </li>
              </ul>

              <button
                type="button"
                onClick={buy}
                disabled={!canAfford}
                className="mt-2 px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              >
                Open a pack — Ð{PACK_PRICE}
              </button>

              {!canAfford && (
                <p className="text-ndl-muted text-xs">
                  You need Ð{(PACK_PRICE - balance).toLocaleString()} more.{" "}
                  <Link href="/games" className="text-ndl-accent hover:underline">
                    Play a game to earn some.
                  </Link>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {cutscene && secretById(cutscene) && (
        <SecretCutscene card={secretById(cutscene)!} onDone={() => setCutscene(null)} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <DooBalance asLink={false} />
        <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted">
          {phase === "opening"
            ? `Card ${Math.min(revealed + 1, CARDS_PER_PACK)} of ${CARDS_PER_PACK}`
            : "Pack opened"}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {pulled.map((card, index) => {
          const face = faceOf(card.playerId);
          const isShown = index < revealed;
          return (
            <div key={index}>
              {isShown ? (
                <CollectibleCard
                  face={face}
                  variant={card.variant}
                  flip
                  hit={card.isHit}
                  badge={
                    card.isSecret
                      ? "Secret"
                      : newOnes.has(`${card.playerId}-${card.variant}`)
                        ? "New"
                        : card.isHit
                          ? "Hit"
                          : undefined
                  }
                />
              ) : (
                <div
                  className={`rounded-lg border-2 border-ndl-surface bg-gradient-to-br from-ndl-surface to-ndl-primary aspect-[3/4.35] flex items-center justify-center ${
                    index === revealed ? "pack-idle border-ndl-gold/60" : ""
                  }`}
                >
                  <span className="font-heading font-black text-ndl-muted text-xs uppercase tracking-widest">
                    NDL
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 justify-center">
        {phase === "opening" ? (
          <button
            type="button"
            onClick={revealNext}
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            {revealed === CARDS_PER_PACK - 1 ? "Reveal the hit" : "Flip next card"}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setPhase("shop")}
              className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
            >
              Back to the shop
            </button>
            <Link
              href="/games/collection"
              className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
            >
              See your collection
            </Link>
          </>
        )}
      </div>

      <p className="text-ndl-muted text-xs text-center">
        Odds per card: an ordinary card is holo {Math.round(COMMON_HOLO_CHANCE * 100)}% of the
        time and gold {Math.round(COMMON_GOLD_CHANCE * 1000) / 10}%; the hit is gold{" "}
        {Math.round(HIT_GOLD_CHANCE * 100)}% of the time. Any of the three can be gold, but the
        hit has much the best shot at it.
      </p>
    </div>
  );
}
