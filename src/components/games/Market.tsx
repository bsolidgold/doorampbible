"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CollectibleCard, type CardFace } from "@/components/games/CollectibleCard";
import { DooBalance } from "@/components/games/DooBalance";
import { VARIANT_LABEL, gradeLabel, secretById } from "@/lib/games/packs";
import {
  PACK_REFERENCE,
  marketDay,
  offersForDay,
  priceRange,
  speedLabel,
  valueOf,
  type Offer,
} from "@/lib/games/market";
import {
  buyOffer,
  listCards,
  sellAllSpares,
  spareCards,
  toggleFavorite,
  onWalletChange,
  readWallet,
  settleListings,
  unlistCard,
  type Listing,
  type OwnedCard,
  type Sale,
} from "@/lib/games/wallet";

interface Props {
  roster: CardFace[];
}

type Tab = "buy" | "sell" | "listings";

export function Market({ roster }: Props) {
  const [wallet, setWallet] = useState(() => readWallet());
  const [tab, setTab] = useState<Tab>("buy");
  /** The stack being sold from, keyed by player + variant + grade. */
  const [pickedKey, setPickedKey] = useState<string | null>(null);
  const [price, setPrice] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [dupesOnly, setDupesOnly] = useState(true);
  const [confirmSellAll, setConfirmSellAll] = useState(false);
  const [justSold, setJustSold] = useState<Sale[]>([]);
  const [notice, setNotice] = useState("");

  const refresh = () => setWallet(readWallet());

  useEffect(() => onWalletChange(refresh), []);

  // Settle anything that sold while the page was closed, then keep checking.
  useEffect(() => {
    const run = () => {
      const sold = settleListings();
      if (sold.length > 0) setJustSold((previous) => [...sold, ...previous].slice(0, 8));
    };
    run();
    const timer = window.setInterval(run, 5000);
    return () => window.clearInterval(timer);
  }, []);

  const faceOf = (playerId: string): CardFace => {
    const secret = secretById(playerId);
    if (secret) return secret;
    return (
      roster.find((entry) => entry.playerId === playerId) ?? {
        playerId,
        name: playerId,
        photo: "/logos/dooSilhouette.png",
        team: "Unknown",
      }
    );
  };

  const offers = offersForDay(
    roster.map((entry) => entry.playerId),
    marketDay(),
  ).filter((offer) => !wallet.boughtOffers.includes(offer.id));

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  }

  function doBuy(offer: Offer) {
    if (buyOffer(offer.id, offer.playerId, offer.variant, offer.price, offer.grade)) {
      refresh();
      flash(`Bought ${faceOf(offer.playerId).name} for Ð${offer.price}.`);
    } else {
      flash("Not enough Doo Dollars.");
    }
  }

  /** Identical cards — same player, variant and grade — stack together. */
  const stacks = (() => {
    const map = new Map<string, { key: string; cards: OwnedCard[] }>();
    for (const card of wallet.cards) {
      const key = `${card.playerId}|${card.variant}|${card.grade ?? "-"}`;
      const existing = map.get(key);
      if (existing) existing.cards.push(card);
      else map.set(key, { key, cards: [card] });
    }
    return [...map.values()].sort((a, b) => {
      // Stacks with spares first, then by what they are worth.
      if ((b.cards.length > 1 ? 1 : 0) !== (a.cards.length > 1 ? 1 : 0)) {
        return (b.cards.length > 1 ? 1 : 0) - (a.cards.length > 1 ? 1 : 0);
      }
      const av = valueOf(a.cards[0].variant, a.cards[0].grade);
      const bv = valueOf(b.cards[0].variant, b.cards[0].grade);
      return bv - av;
    });
  })();

  const dupeStacks = stacks.filter((stack) => stack.cards.length > 1);
  const shownStacks = dupesOnly ? dupeStacks : stacks;
  const picked = stacks.find((stack) => stack.key === pickedKey) ?? null;
  /** Starred copies are never offered for sale. */
  const sellable = picked ? picked.cards.filter((card) => !card.favorite) : [];
  const starred = picked ? picked.cards.length - sellable.length : 0;
  const spares = Math.max(0, sellable.length - (starred > 0 ? 0 : 1));

  const allSpares = spareCards(wallet.cards);
  const allSpareValue = allSpares.reduce(
    (sum, card) => sum + valueOf(card.variant, card.grade),
    0,
  );

  function choose(stack: { key: string; cards: OwnedCard[] }) {
    setPickedKey(stack.key);
    setPrice(String(valueOf(stack.cards[0].variant, stack.cards[0].grade)));
    const free = stack.cards.filter((card) => !card.favorite).length;
    const keepOne = stack.cards.length === free ? 1 : 0;
    setQuantity(Math.max(1, free - keepOne));
  }

  function doList() {
    if (!picked) return;
    const asking = Number(price);
    if (!Number.isFinite(asking) || asking < 1) {
      flash("Set a price first.");
      return;
    }
    const ids = sellable.slice(0, quantity).map((card) => card.id);
    const listed = listCards(ids, asking);
    if (listed > 0) {
      refresh();
      setPickedKey(null);
      setPrice("");
      setTab("listings");
      flash(listed === 1 ? "Listed." : `Listed ${listed} cards.`);
    }
  }

  const pickedValue = picked ? valueOf(picked.cards[0].variant, picked.cards[0].grade) : 0;
  const asking = Number(price);
  const showSpeed = picked && Number.isFinite(asking) && asking >= 1;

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

      {notice && (
        <p className="rounded border border-ndl-accent/60 bg-ndl-secondary px-4 py-2.5 text-sm text-ndl-text">
          {notice}
        </p>
      )}

      {justSold.length > 0 && (
        <div className="rounded-lg border border-green-600/60 bg-ndl-secondary p-4 space-y-1">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-green-500">
            Sold while you were out
          </p>
          {justSold.map((sale) => (
            <p key={`${sale.id}-${sale.soldAt}`} className="text-sm text-ndl-text">
              {faceOf(sale.playerId).name}{" "}
              <span className="text-ndl-muted">({VARIANT_LABEL[sale.variant]})</span> —{" "}
              <span className="text-ndl-gold font-semibold">+Ð{sale.price}</span>
            </p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {([
          ["buy", `Shelf (${offers.length})`],
          ["sell", "Sell a card"],
          ["listings", `Your listings (${wallet.listings.length})`],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`text-xs px-4 py-2 rounded-full border font-heading font-semibold uppercase tracking-widest transition-colors ${
              tab === key
                ? "border-ndl-accent text-ndl-accent"
                : "border-ndl-surface text-ndl-muted hover:text-ndl-text"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ------------------------------------------------------------ buy */}
      {tab === "buy" && (
        <div className="space-y-4">
          <p className="text-ndl-muted text-sm">
            What the league&apos;s traders have out today. A fresh shelf arrives
            at midnight UTC. For reference, a pack is Ð{PACK_REFERENCE}.
          </p>

          {offers.length === 0 ? (
            <p className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6 text-center text-ndl-muted text-sm">
              You have cleared the shelf. Come back tomorrow.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {offers.map((offer) => (
                <div key={offer.id} className="space-y-2">
                  <CollectibleCard
                    face={faceOf(offer.playerId)}
                    variant={offer.variant}
                    grade={offer.grade}
                  />
                  <p className="text-[10px] text-ndl-muted truncate">{offer.trader}</p>
                  <button
                    type="button"
                    onClick={() => doBuy(offer)}
                    disabled={wallet.balance < offer.price}
                    className="w-full px-3 py-2 rounded font-heading font-bold text-[11px] uppercase tracking-widest bg-ndl-accent text-white disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
                  >
                    Buy · Ð{offer.price}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ----------------------------------------------------------- sell */}
      {tab === "sell" && (
        <div className="space-y-4">
          {wallet.cards.length === 0 ? (
            <p className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6 text-center text-ndl-muted text-sm">
              Nothing to sell yet.{" "}
              <Link href="/games/packs" className="text-ndl-accent hover:underline">
                Open a pack
              </Link>
              .
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-ndl-muted text-sm">
                  Identical cards stack. Price it at or under what it is worth
                  and it goes quickly; ask far above and it will sit.
                </p>
                <div className="flex flex-wrap gap-2">
                {allSpares.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setConfirmSellAll(true)}
                    className="text-xs px-4 py-2 rounded-full border border-ndl-gold text-ndl-gold font-heading font-semibold uppercase tracking-widest hover:bg-ndl-gold hover:text-ndl-primary transition-colors"
                  >
                    Sell all spares ({allSpares.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDupesOnly((on) => !on);
                    setPickedKey(null);
                  }}
                  className={`text-xs px-4 py-2 rounded-full border font-heading font-semibold uppercase tracking-widest transition-colors ${
                    dupesOnly
                      ? "border-ndl-accent text-ndl-accent"
                      : "border-ndl-surface text-ndl-muted hover:text-ndl-text"
                  }`}
                >
                  Duplicates only ({dupeStacks.length})
                </button>
                </div>
              </div>

              {confirmSellAll && (
                <div className="rounded-lg border border-ndl-gold bg-ndl-secondary p-5 space-y-3">
                  <p className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-text">
                    List {allSpares.length} spare card{allSpares.length === 1 ? "" : "s"}?
                  </p>
                  <p className="text-ndl-muted text-sm leading-relaxed">
                    All at the going rate, about{" "}
                    <span className="text-ndl-gold font-semibold">
                      Ð{allSpareValue.toLocaleString()}
                    </span>{" "}
                    together, which sells within a few minutes. One copy of
                    every card stays with you, and starred cards are left alone.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const result = sellAllSpares();
                        setConfirmSellAll(false);
                        setPickedKey(null);
                        refresh();
                        setTab("listings");
                        flash(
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

              {shownStacks.length === 0 ? (
                <p className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6 text-center text-ndl-muted text-sm">
                  No duplicates right now — every card you hold is your only
                  copy.{" "}
                  <button
                    type="button"
                    onClick={() => setDupesOnly(false)}
                    className="text-ndl-accent hover:underline"
                  >
                    Show everything
                  </button>
                  .
                </p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                  {shownStacks.map((stack) => {
                    const card = stack.cards[0];
                    const face = faceOf(card.playerId);
                    const chosen = pickedKey === stack.key;
                    const extra = stack.cards.length - 1;
                    return (
                      <button
                        key={stack.key}
                        type="button"
                        onClick={() => choose(stack)}
                        className={`relative rounded border-2 p-2 text-left transition-colors ${
                          chosen
                            ? "border-ndl-accent bg-ndl-secondary"
                            : "border-ndl-surface/60 hover:border-ndl-surface bg-ndl-secondary/60"
                        }`}
                      >
                        {stack.cards.length > 1 && (
                          <span className="absolute top-1.5 right-1.5 rounded-full bg-ndl-accent px-1.5 py-0.5 text-[9px] font-heading font-bold text-white">
                            ×{stack.cards.length}
                          </span>
                        )}
                        <p className="text-[11px] font-heading font-bold uppercase tracking-wider text-ndl-text truncate pr-6">
                          {face.name}
                        </p>
                        <p
                          className={`text-[10px] ${
                            card.variant === "normal" ? "text-ndl-muted" : "text-ndl-gold"
                          }`}
                        >
                          {VARIANT_LABEL[card.variant]}
                          {card.grade !== undefined && ` · graded ${card.grade}`}
                        </p>
                        <p className="text-[10px] text-ndl-muted mt-0.5">
                          {extra > 0 ? `${extra} spare` : "only copy"} · Ð
                          {valueOf(card.variant, card.grade)} each
                        </p>
                        {stack.cards.some((entry) => entry.favorite) && (
                          <p className="text-[10px] text-ndl-gold mt-0.5">
                            ★ {stack.cards.filter((entry) => entry.favorite).length} kept back
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {picked && (
                <div className="rounded-lg border border-ndl-accent bg-ndl-secondary p-5 space-y-4">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="w-28 flex-shrink-0">
                      <CollectibleCard
                        face={faceOf(picked.cards[0].playerId)}
                        variant={picked.cards[0].variant}
                        grade={picked.cards[0].grade}
                        duplicates={picked.cards.length - 1}
                      />
                    </div>
                    <div className="flex-1 min-w-[12rem] space-y-3">
                      <p className="text-ndl-muted text-sm">
                        You hold{" "}
                        <span className="text-ndl-text font-semibold">
                          {picked.cards.length}
                        </span>
                        . Worth about{" "}
                        <span className="text-ndl-gold font-heading font-bold">
                          Ð{pickedValue}
                        </span>{" "}
                        each
                        {picked.cards[0].grade !== undefined && (
                          <span>
                            {" "}
                            as a {gradeLabel(picked.cards[0].grade)}{" "}
                            {picked.cards[0].grade}
                          </span>
                        )}
                        .
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-heading font-bold uppercase tracking-[0.2em] text-ndl-muted">
                          Sell
                        </span>
                        {Array.from({ length: Math.max(sellable.length, 1) }, (_, i) => i + 1).map((n) => (
                          <button
                            key={n}
                            type="button"
                            onClick={() => setQuantity(n)}
                            className={`h-8 min-w-8 px-2 rounded border text-xs font-heading font-bold transition-colors ${
                              quantity === n
                                ? "border-ndl-accent text-ndl-accent"
                                : "border-ndl-surface text-ndl-muted hover:text-ndl-text"
                            }`}
                          >
                            {n}
                          </button>
                        ))}
                        <span className="text-xs text-ndl-muted">
                          {quantity >= picked.cards.length
                            ? "keeps none"
                            : `keeps ${picked.cards.length - quantity}`}
                          {spares > 0 && quantity === spares && " · just the spares"}
                          {starred > 0 && ` · ★ ${starred} kept back`}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            toggleFavorite(picked.cards[0].id);
                            refresh();
                          }}
                          className={`text-base leading-none transition-colors ${
                            picked.cards[0].favorite
                              ? "text-ndl-gold"
                              : "text-ndl-surface hover:text-ndl-muted"
                          }`}
                          title="Keep one copy back from bulk sells"
                        >
                          {picked.cards[0].favorite ? "★" : "☆"}
                        </button>
                      </div>

                      <div className="flex gap-2">
                        <label htmlFor="market-price" className="sr-only">
                          Asking price
                        </label>
                        <input
                          id="market-price"
                          type="number"
                          min={1}
                          max={priceRange(picked.cards[0].variant, picked.cards[0].grade).max}
                          value={price}
                          onChange={(event) => setPrice(event.target.value)}
                          className="w-36 bg-ndl-primary border border-ndl-surface rounded px-3 py-2.5 text-ndl-text focus:outline-none focus:border-ndl-accent transition-colors"
                        />
                        <button
                          type="button"
                          onClick={doList}
                          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
                        >
                          {quantity === 1 ? "List it" : `List ${quantity}`}
                        </button>
                      </div>

                      {showSpeed && (
                        <p className="text-xs text-ndl-muted">
                          {speedLabel(asking, pickedValue)}
                          {quantity > 1 && (
                            <span>
                              {" "}
                              · Ð{Math.round(asking) * quantity} if all {quantity} sell
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ------------------------------------------------------- listings */}
      {tab === "listings" && (
        <div className="space-y-3">
          {wallet.listings.length === 0 ? (
            <p className="rounded-lg border border-ndl-surface bg-ndl-secondary p-6 text-center text-ndl-muted text-sm">
              Nothing listed. Cards you put up appear here until somebody takes
              them.
            </p>
          ) : (
            wallet.listings.map((listing: Listing) => {
              const face = faceOf(listing.card.playerId);
              const value = valueOf(listing.card.variant, listing.card.grade);
              return (
                <div
                  key={listing.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ndl-surface bg-ndl-secondary px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-heading font-bold text-sm uppercase tracking-wider text-ndl-text">
                      {face.name}
                    </p>
                    <p className="text-xs text-ndl-muted">
                      {VARIANT_LABEL[listing.card.variant]}
                      {listing.card.grade !== undefined && ` · graded ${listing.card.grade}`} ·
                      worth about Ð{value}
                    </p>
                    <p className="text-xs text-ndl-muted mt-0.5">
                      {speedLabel(listing.price, value)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-heading font-black text-ndl-gold">Ð{listing.price}</span>
                    <button
                      type="button"
                      onClick={() => {
                        unlistCard(listing.id);
                        refresh();
                        flash("Taken down.");
                      }}
                      className="text-[10px] px-3 py-1.5 rounded font-heading font-bold uppercase tracking-widest border border-ndl-surface text-ndl-muted hover:text-ndl-accent hover:border-ndl-accent transition-colors"
                    >
                      Take down
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <p className="text-ndl-muted text-xs leading-relaxed border-t border-ndl-surface/50 pt-4">
        The market runs entirely in this browser. The site has no accounts and
        no server, so there is no one else&apos;s collection to trade against —
        the traders here are part of the game rather than people logging in. A
        real player-to-player market would need the league to add a database.
      </p>
    </div>
  );
}
