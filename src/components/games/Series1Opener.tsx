"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Series1Card } from "@/components/games/Series1Card";
import {
  BOX_SIZE,
  PASSCODE,
  SPECIALS,
  TIERS,
  FOIL_FLOOR,
  openSeries1Box,
  openSeries1Pack,
  rarityRank,
  tierFor,
  type S1Card,
  type S1Player,
} from "@/lib/games/series1";
import { fileBox, fileCards, onBinderChange, readBinder, setUnlocked } from "@/lib/games/series1Binder";

interface Props {
  players: S1Player[];
}

type Mode = "idle" | "pack" | "box" | "boxdone";

export function Series1Opener({ players }: Props) {
  // Safe as lazy initializers: this component only ever renders on the client.
  const [unlocked, setUnlockedState] = useState(() => readBinder().unlocked);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [mode, setMode] = useState<Mode>("idle");
  const [pack, setPack] = useState<S1Card[]>([]);
  const [box, setBox] = useState<S1Card[][]>([]);
  const [boxAt, setBoxAt] = useState(0);
  const [stats, setStats] = useState(() => {
    const binder = readBinder();
    return { packs: binder.packsOpened, boxes: binder.boxesOpened, cards: binder.cards.length };
  });
  const rail = useRef<HTMLDivElement>(null);

  const refresh = () => {
    const binder = readBinder();
    setStats({ packs: binder.packsOpened, boxes: binder.boxesOpened, cards: binder.cards.length });
  };

  useEffect(() => onBinderChange(refresh), []);

  const nums = players.map((p) => p.num);
  const playerFor = (card: S1Card) => players.find((p) => p.num === card.playerId);

  function submitCode(event: React.FormEvent) {
    event.preventDefault();
    if (code.trim().toLowerCase() === PASSCODE) {
      setUnlocked(true);
      setUnlockedState(true);
      setCodeError("");
    } else {
      setCodeError("That is not the passcode.");
    }
  }

  function doPack() {
    const cards = openSeries1Pack(nums);
    fileCards(cards);
    setPack(cards);
    setMode("pack");
    rail.current?.scrollTo({ left: 0 });
  }

  function doBox() {
    const packs = openSeries1Box(nums);
    fileBox(packs);
    setBox(packs);
    setBoxAt(0);
    setPack(packs[0]);
    setMode("box");
  }

  function nextBoxPack() {
    const next = boxAt + 1;
    if (next >= box.length) {
      setMode("boxdone");
      return;
    }
    setBoxAt(next);
    setPack(box[next]);
    rail.current?.scrollTo({ left: 0, behavior: "smooth" });
  }

  const best = pack.length
    ? pack.reduce((a, b) => (rarityRank(b.variant) < rarityRank(a.variant) ? b : a))
    : null;

  const boxHits = box
    .flatMap((p, i) => p.map((card) => ({ card, pack: i + 1 })))
    .filter(({ card }) => card.variant !== "base" && card.variant !== "holofoil")
    .sort((a, b) => rarityRank(a.card.variant) - rarityRank(b.card.variant));

  /* ----------------------------------------------------------- locked */
  if (!unlocked) {
    return (
      <div className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6 sm:p-8 max-w-xl">
        <h2 className="font-heading font-bold text-lg uppercase tracking-wider text-ndl-text">
          Passcode required
        </h2>
        <p className="mt-2 text-ndl-muted text-sm leading-relaxed">
          Series 1 packs are free, but they are not open to everyone yet. Ask a
          captain for the passcode.
        </p>
        <form onSubmit={submitCode} className="mt-5 flex flex-col sm:flex-row gap-2">
          <label htmlFor="s1-code" className="sr-only">
            Passcode
          </label>
          <input
            id="s1-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="off"
            placeholder="Passcode"
            className="flex-1 min-w-0 bg-ndl-primary border border-ndl-surface rounded px-4 py-3 text-ndl-text placeholder:text-ndl-muted focus:outline-none focus:border-ndl-accent transition-colors"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Unlock
          </button>
        </form>
        {codeError && <p className="mt-3 text-sm text-ndl-accent">{codeError}</p>}
      </div>
    );
  }

  /* ------------------------------------------------------------ open */
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-ndl-muted">
          <span>
            <b className="text-ndl-text font-heading">{stats.packs}</b> packs opened
          </span>
          <span>
            <b className="text-ndl-text font-heading">{stats.boxes}</b> boxes
          </span>
          <span>
            <b className="text-ndl-text font-heading">{stats.cards}</b> cards held
          </span>
        </div>
        <Link
          href="/games/series1/collection"
          className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
        >
          Your Series 1 binder →
        </Link>
      </div>

      {mode === "boxdone" ? (
        <div className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6">
          <h2 className="font-heading font-bold text-xl uppercase tracking-wider text-ndl-text">
            Box finished
          </h2>
          <p className="mt-1 text-ndl-muted text-sm">
            {BOX_SIZE} packs, {BOX_SIZE * 5} cards, {boxHits.length} above Holofoil.
          </p>
          <ul className="mt-4 space-y-1.5">
            {boxHits.map(({ card, pack: packNo }) => (
              <li
                key={card.id}
                className="flex items-center justify-between gap-4 border-b border-ndl-surface/50 pb-1.5 text-sm"
              >
                <span className="text-ndl-text">
                  {card.variant === "special"
                    ? SPECIALS[card.special ?? 0]
                    : (playerFor(card)?.name ?? "—")}
                </span>
                <span
                  className="font-heading font-bold text-xs uppercase tracking-widest"
                  style={{ color: tierFor(card.variant).color }}
                >
                  {tierFor(card.variant).label}
                  {card.serial ? ` ${card.serial}` : ""}
                  <span className="text-ndl-muted font-normal"> · pack {packNo}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        mode !== "idle" && (
          <div>
            {mode === "box" && (
              <p className="mb-3 text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-gold">
                Pack {boxAt + 1} of {BOX_SIZE}
              </p>
            )}
            <div
              ref={rail}
              tabIndex={0}
              aria-label="The cards in this pack"
              className="flex gap-4 overflow-x-auto pb-3"
              style={{ scrollSnapType: "x mandatory" }}
            >
              {pack.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col items-center gap-2 flex-none"
                  style={{ scrollSnapAlign: "center" }}
                >
                  <Series1Card card={card} player={playerFor(card)} scale={0.62} />
                  <p className="text-[10px] font-heading font-bold uppercase tracking-widest text-ndl-muted text-center">
                    {card.variant === "special"
                      ? SPECIALS[card.special ?? 0]
                      : (playerFor(card)?.name ?? "—")}{" "}
                    ·{" "}
                    <span style={{ color: tierFor(card.variant).color }}>
                      {tierFor(card.variant).label}
                      {card.serial ? ` ${card.serial}` : ""}
                    </span>
                  </p>
                </div>
              ))}
            </div>
            {best && (
              <p className="mt-2 text-xs text-ndl-muted">
                Best pull:{" "}
                <span style={{ color: tierFor(best.variant).color }} className="font-semibold">
                  {tierFor(best.variant).label}
                  {best.serial ? ` ${best.serial}` : ""}
                </span>{" "}
                — press and drag a card to move it in the light.
              </p>
            )}
          </div>
        )
      )}

      <div className="flex flex-wrap gap-3">
        {mode === "box" ? (
          <button
            type="button"
            onClick={nextBoxPack}
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            {boxAt + 1 >= BOX_SIZE ? "Finish the box" : `Next pack · ${boxAt + 2} of ${BOX_SIZE}`}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={doPack}
              className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
            >
              {mode === "idle" ? "Open a pack · free" : "Open another pack"}
            </button>
            <button
              type="button"
              onClick={doBox}
              className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-gold text-ndl-gold hover:bg-ndl-gold hover:text-ndl-primary transition-colors"
            >
              Open a booster box · {BOX_SIZE} packs
            </button>
          </>
        )}
      </div>

      <div className="rounded-lg border border-ndl-surface bg-ndl-secondary p-5">
        <h2 className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-text mb-3">
          Holofoil slot odds
        </h2>
        <p className="text-ndl-muted text-xs mb-3 leading-relaxed">
          Three base cards, then two guaranteed Holofoil slots. Each rolls once
          against this table.
        </p>
        <table className="w-full text-xs tabular-nums">
          <tbody>
            {[...TIERS].reverse().map((tier) => (
              <tr key={tier.key}>
                <td className="py-1 text-ndl-muted">
                  <span
                    className="inline-block w-2 h-2 rounded-sm mr-2 align-middle"
                    style={{ background: tier.color }}
                  />
                  {tier.label}
                  {tier.run ? ` /${tier.run}` : ""}
                </td>
                <td className="py-1 text-right text-ndl-text font-bold">
                  1 in {Math.round(1 / tier.chance)}
                </td>
              </tr>
            ))}
            <tr>
              <td className="py-1 text-ndl-muted">
                <span
                  className="inline-block w-2 h-2 rounded-sm mr-2 align-middle"
                  style={{ background: FOIL_FLOOR.color }}
                />
                Holofoil floor
              </td>
              <td className="py-1 text-right text-ndl-text font-bold">otherwise</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
