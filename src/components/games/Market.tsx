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
  listCard,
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
  const [picked, setPicked] = useState<OwnedCard | null>(null);
  const [price, setPrice] = useState("");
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

  function doList() {
    if (!picked) return;
    const asking = Number(price);
    if (!Number.isFinite(asking) || asking < 1) {
      flash("Set a price first.");
      return;
    }
    if (listCard(picked.id, asking)) {
      refresh();
      setPicked(null);
      setPrice("");
      setTab("listings");
      flash("Listed.");
    }
  }

  const pickedValue = picked ? valueOf(picked.variant, picked.grade) : 0;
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
              <p className="text-ndl-muted text-sm">
                Pick a card, name your price. Price it at or under what it is
                worth and it goes quickly; ask far above and it will sit.
              </p>

              <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-7 gap-2">
                {wallet.cards.map((card) => {
                  const face = faceOf(card.playerId);
                  const chosen = picked?.id === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => {
                        setPicked(card);
                        setPrice(String(valueOf(card.variant, card.grade)));
                      }}
                      className={`rounded border-2 p-1.5 text-left transition-colors ${
                        chosen ? "border-ndl-accent" : "border-transparent hover:border-ndl-surface"
                      }`}
                    >
                      <p className="text-[10px] font-heading font-bold uppercase tracking-wider text-ndl-text truncate">
                        {face.name}
                      </p>
                      <p
                        className={`text-[10px] ${
                          card.variant === "normal" ? "text-ndl-muted" : "text-ndl-gold"
                        }`}
                      >
                        {VARIANT_LABEL[card.variant]}
                        {card.grade !== undefined && ` · ${card.grade}`}
                      </p>
                    </button>
                  );
                })}
              </div>

              {picked && (
                <div className="rounded-lg border border-ndl-accent bg-ndl-secondary p-5 space-y-4">
                  <div className="flex flex-wrap items-start gap-4">
                    <div className="w-28 flex-shrink-0">
                      <CollectibleCard
                        face={faceOf(picked.playerId)}
                        variant={picked.variant}
                        grade={picked.grade}
                      />
                    </div>
                    <div className="flex-1 min-w-[12rem] space-y-3">
                      <p className="text-ndl-muted text-sm">
                        Worth about{" "}
                        <span className="text-ndl-gold font-heading font-bold">
                          Ð{pickedValue}
                        </span>
                        {picked.grade !== undefined && (
                          <span> as a {gradeLabel(picked.grade)} {picked.grade}</span>
                        )}
                        .
                      </p>

                      <div className="flex gap-2">
                        <label htmlFor="market-price" className="sr-only">
                          Asking price
                        </label>
                        <input
                          id="market-price"
                          type="number"
                          min={1}
                          max={priceRange(picked.variant, picked.grade).max}
                          value={price}
                          onChange={(event) => setPrice(event.target.value)}
                          className="w-36 bg-ndl-primary border border-ndl-surface rounded px-3 py-2.5 text-ndl-text focus:outline-none focus:border-ndl-accent transition-colors"
                        />
                        <button
                          type="button"
                          onClick={doList}
                          className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
                        >
                          List it
                        </button>
                      </div>

                      {showSpeed && (
                        <p className="text-xs text-ndl-muted">
                          {speedLabel(asking, pickedValue)}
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
