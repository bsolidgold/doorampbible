"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CollectibleCard, type CardFace } from "@/components/games/CollectibleCard";
import { EmptySlot } from "@/components/games/EmptySlot";
import { valueOf } from "@/lib/games/market";
import { DooBalance } from "@/components/games/DooBalance";
import {
  GRADING_PRICE,
  SECRET_CARDS,
  secretById,
  VARIANT_LABEL,
  gradeLabel,
  gradeOdds,
  type Variant,
} from "@/lib/games/packs";
import {
  gradeCard,
  sellAllSpares,
  spareCards,
  toggleFavorite,
  onWalletChange,
  readWallet,
  resetWallet,
  type OwnedCard,
} from "@/lib/games/wallet";

interface Props {
  roster: CardFace[];
}

const VARIANTS: Variant[] = ["normal", "holo", "gold"];

export function Collection({ roster }: Props) {
  const [cards, setCards] = useState<OwnedCard[]>(() => readWallet().cards);
  const [packs, setPacks] = useState<number>(() => readWallet().packsOpened);
  const [filter, setFilter] = useState<"all" | Variant>("all");
  const [confirmReset, setConfirmReset] = useState(false);
  const [balance, setBalance] = useState<number>(() => readWallet().balance);
  const [graded, setGraded] = useState<number>(() => readWallet().cardsGraded);
  /** The player whose individual copies are open below the grid. */
  const [openPlayer, setOpenPlayer] = useState<string | null>(null);
  /** Card currently in the grading machine, and the grade it just got. */
  const [grading, setGrading] = useState<string | null>(null);
  const [justGraded, setJustGraded] = useState<{ id: string; grade: number } | null>(null);
  const [confirmSellAll, setConfirmSellAll] = useState(false);
  const [soldNotice, setSoldNotice] = useState("");

  useEffect(
    () =>
      onWalletChange(() => {
        const wallet = readWallet();
        setCards(wallet.cards);
        setPacks(wallet.packsOpened);
        setBalance(wallet.balance);
        setGraded(wallet.cardsGraded);
      }),
    [],
  );

  // The set: every player in all three variants, numbered 001 upward with a
  // player's three sitting together.
  const setEntries = roster.flatMap((face, playerIndex) =>
    VARIANTS.map((variant, variantIndex) => {
      const copies = cards.filter(
        (card) => card.playerId === face.playerId && card.variant === variant,
      );
      const grades = copies
        .map((card) => card.grade)
        .filter((grade): grade is number => grade !== undefined);
      return {
        number: playerIndex * VARIANTS.length + variantIndex + 1,
        face,
        variant,
        count: copies.length,
        topGrade: grades.length > 0 ? Math.max(...grades) : undefined,
        favorite: copies.some((card) => card.favorite),
      };
    }),
  );

  // Each secret gets its own slot after the set, blacked out until pulled.
  const secretSlots = SECRET_CARDS.map((secret, index) => {
    const copies = cards.filter((card) => card.playerId === secret.playerId);
    const grades = copies
      .map((card) => card.grade)
      .filter((grade): grade is number => grade !== undefined);
    return {
      secret,
      number: roster.length * VARIANTS.length + index + 1,
      copies,
      topGrade: grades.length > 0 ? Math.max(...grades) : undefined,
    };
  });

  const owned = roster.filter((face) =>
    cards.some((card) => card.playerId === face.playerId),
  ).length;
  const possible = setEntries.length + secretSlots.length;
  const distinct =
    setEntries.filter((entry) => entry.count > 0).length +
    secretSlots.filter((slot) => slot.copies.length > 0).length;

  const shown =
    filter === "all" ? setEntries : setEntries.filter((entry) => entry.variant === filter);

  const spares = spareCards(cards);
  const spareValue = spares.reduce(
    (sum, card) => sum + valueOf(card.variant, card.grade),
    0,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <DooBalance />
        <div className="flex gap-2">
          <Link
            href="/games/packs"
            className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Open a pack
          </Link>
          <Link
            href="/games/market"
            className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Auction house
          </Link>
          {spares.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmSellAll(true)}
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-gold text-ndl-gold hover:bg-ndl-gold hover:text-ndl-primary transition-colors"
            >
              Sell all spares ({spares.length})
            </button>
          )}
        </div>
      </div>

      {soldNotice && (
        <p className="rounded border border-ndl-gold/60 bg-ndl-secondary px-4 py-2.5 text-sm text-ndl-text">
          {soldNotice}
        </p>
      )}

      {confirmSellAll && (
        <div className="rounded-lg border border-ndl-gold bg-ndl-secondary p-5 space-y-3">
          <p className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-text">
            Sell {spares.length} spare card{spares.length === 1 ? "" : "s"}?
          </p>
          <p className="text-ndl-muted text-sm leading-relaxed">
            They go up at the going rate, about{" "}
            <span className="text-ndl-gold font-semibold">Ð{spareValue.toLocaleString()}</span>{" "}
            all told, and sell within a few minutes. One copy of every card
            stays with you, and anything you have starred is left alone.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const result = sellAllSpares();
                setConfirmSellAll(false);
                setSoldNotice(
                  `Listed ${result.count} card${result.count === 1 ? "" : "s"} for about Ð${result.total.toLocaleString()}.`,
                );
              }}
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-gold text-ndl-primary hover:opacity-90 transition-opacity"
            >
              List them all
            </button>
            <button
              type="button"
              onClick={() => setConfirmSellAll(false)}
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-muted hover:text-ndl-text transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: "Players found", value: `${owned}/${roster.length}` },
          { label: "Variants", value: `${distinct}/${possible}` },
          { label: "Cards held", value: cards.length },
          { label: "Packs opened", value: packs },
          { label: "Cards graded", value: graded },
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

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {shown.map((entry) =>
          entry.count > 0 ? (
            <CollectibleCard
              key={entry.number}
              number={entry.number}
              face={entry.face}
              variant={entry.variant}
              grade={entry.topGrade}
              favorite={entry.favorite}
              duplicates={entry.count - 1}
              onClick={() =>
                setOpenPlayer((current) =>
                  current === entry.face.playerId ? null : entry.face.playerId,
                )
              }
            />
          ) : (
            <EmptySlot
              key={entry.number}
              number={entry.number}
              name={entry.face.name}
              variant={entry.variant}
            />
          ),
        )}

        {filter === "all" &&
          secretSlots.map((slot) =>
            slot.copies.length > 0 ? (
              <CollectibleCard
                key={slot.secret.playerId}
                number={slot.number}
                face={slot.secret}
                variant={slot.secret.variant}
                grade={slot.topGrade}
                duplicates={slot.copies.length - 1}
                badge="Secret"
                onClick={() =>
                  setOpenPlayer((current) =>
                    current === slot.secret.playerId ? null : slot.secret.playerId,
                  )
                }
              />
            ) : (
              <EmptySlot
                key={slot.secret.playerId}
                number={slot.number}
                name="???"
                variant={slot.secret.variant}
                mystery
              />
            ),
          )}
      </div>

      {openPlayer && (
        <GradingPanel
          face={secretById(openPlayer) ?? roster.find((entry) => entry.playerId === openPlayer)!}
          copies={cards.filter((card) => card.playerId === openPlayer)}
          balance={balance}
          grading={grading}
          justGraded={justGraded}
          onClose={() => setOpenPlayer(null)}
          onStar={(cardId) => {
            toggleFavorite(cardId);
          }}
          onGrade={(cardId) => {
            if (grading) return;
            setGrading(cardId);
            // A short spin so the result lands rather than blinking into place.
            window.setTimeout(() => {
              const grade = gradeCard(cardId);
              setGrading(null);
              if (grade !== null) setJustGraded({ id: cardId, grade });
            }, 1100);
          }}
        />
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

interface GradingPanelProps {
  face: CardFace;
  copies: OwnedCard[];
  balance: number;
  grading: string | null;
  justGraded: { id: string; grade: number } | null;
  onGrade: (cardId: string) => void;
  onStar: (cardId: string) => void;
  onClose: () => void;
}

function GradingPanel({
  face,
  copies,
  balance,
  grading,
  justGraded,
  onGrade,
  onStar,
  onClose,
}: GradingPanelProps) {
  const ungraded = copies.filter((card) => card.grade === undefined).length;

  return (
    <div className="bg-ndl-secondary border border-ndl-accent rounded-lg p-5 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-heading font-bold text-lg uppercase tracking-wider text-ndl-text">
            {face.name}
          </h3>
          <p className="text-ndl-muted text-xs mt-0.5">
            {copies.length} card{copies.length === 1 ? "" : "s"} · {ungraded} ungraded
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
        >
          Close
        </button>
      </div>

      <ul className="space-y-2">
        {copies.map((card) => {
          const isGrading = grading === card.id;
          const fresh = justGraded?.id === card.id;
          return (
            <li
              key={card.id}
              className="flex items-center justify-between gap-3 rounded border border-ndl-surface px-3 py-2"
            >
              <span className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStar(card.id)}
                  title={card.favorite ? "Starred — kept out of bulk sells" : "Keep this copy back"}
                  className={`text-base leading-none transition-colors ${
                    card.favorite ? "text-ndl-gold" : "text-ndl-surface hover:text-ndl-muted"
                  }`}
                >
                  {card.favorite ? "★" : "☆"}
                </button>
              <span
                className={`text-xs font-heading font-bold uppercase tracking-widest ${
                  card.variant === "diamond"
                    ? "text-cyan-200"
                    : card.variant === "oil"
                      ? "text-amber-50"
                    : card.variant === "gold"
                      ? "text-ndl-gold"
                      : card.variant === "holo"
                        ? "text-sky-300"
                        : "text-ndl-muted"
                }`}
              >
                {VARIANT_LABEL[card.variant]}
              </span>
              </span>

              {isGrading ? (
                <span className="flex items-center gap-2 text-xs text-ndl-muted">
                  <span className="grading-spin inline-block h-5 w-5 rounded border-2 border-ndl-gold" />
                  Grading…
                </span>
              ) : card.grade !== undefined ? (
                <span className="flex items-center gap-2">
                  <span className="text-xs text-ndl-muted">{gradeLabel(card.grade)}</span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded border-2 font-heading font-black ${
                      card.grade === 10
                        ? "border-ndl-gold text-ndl-gold grade-gem"
                        : card.grade >= 8
                          ? "border-sky-300 text-sky-300"
                          : "border-ndl-surface text-ndl-text"
                    } ${fresh ? "grade-stamp" : ""}`}
                  >
                    {card.grade}
                  </span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onGrade(card.id)}
                  disabled={balance < GRADING_PRICE || grading !== null}
                  className="text-[10px] px-3 py-1.5 rounded font-heading font-bold uppercase tracking-widest bg-ndl-accent text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                >
                  Grade · Ð{GRADING_PRICE}
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {balance < GRADING_PRICE && ungraded > 0 && (
        <p className="text-ndl-muted text-xs">
          Grading costs Ð{GRADING_PRICE}. You have Ð{balance}.
        </p>
      )}

      <div>
        <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted mb-2">
          Grade odds
        </p>
        <div className="flex flex-wrap gap-1.5">
          {gradeOdds().map((row) => (
            <span
              key={row.grade}
              className={`text-[10px] px-2 py-1 rounded border ${
                row.grade === 10
                  ? "border-ndl-gold text-ndl-gold"
                  : "border-ndl-surface text-ndl-muted"
              }`}
            >
              {row.grade} · {row.percent}%
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
