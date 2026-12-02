"use client";

import { GRADING_PRICE, rollGrade, type PulledCard, type Variant } from "@/lib/games/packs";
import { timeToSellMs, valueOf } from "@/lib/games/market";

/**
 * The Doo Dollar wallet and card collection.
 *
 * This lives in the browser's own storage. There are no accounts on the site,
 * so a balance belongs to one browser on one device: clear your site data and
 * it is gone, and it does not follow you to your phone. It is also editable by
 * anyone who opens dev tools, which is fine for a backyard league but means
 * the collection is for fun, not for settling arguments.
 */

const KEY = "dooramp-wallet-v1";
const EVENT = "dooramp-wallet-change";

export interface OwnedCard {
  /** Unique per copy, so a grade belongs to one card and not to a duplicate. */
  id: string;
  playerId: string;
  variant: Variant;
  /** When it was pulled, so the collection can show the newest first. */
  at: number;
  /** 1 to 10, once the card has been graded. */
  grade?: number;
  /** Kept back: never included in Sell All, and warned about individually. */
  favorite?: boolean;
}

export interface LedgerEntry {
  amount: number;
  reason: string;
  at: number;
}

/** A card you have put up for sale. It leaves the collection while listed. */
export interface Listing {
  id: string;
  card: OwnedCard;
  price: number;
  listedAt: number;
}

/** A listing that has since been bought. */
export interface Sale {
  id: string;
  playerId: string;
  variant: Variant;
  grade?: number;
  price: number;
  soldAt: number;
}

export interface Wallet {
  balance: number;
  cards: OwnedCard[];
  /** Keys of one-off payouts already collected, e.g. "wordle-31". */
  claimed: string[];
  /** Most recent earnings, newest first, capped. */
  ledger: LedgerEntry[];
  packsOpened: number;
  cardsGraded: number;
  listings: Listing[];
  /** Sales the seller has not been shown yet. */
  sales: Sale[];
  /** Traders' offers already bought, so the shelf does not re-offer them. */
  boughtOffers: string[];
}

const EMPTY: Wallet = {
  balance: 0,
  cards: [],
  claimed: [],
  ledger: [],
  packsOpened: 0,
  cardsGraded: 0,
  listings: [],
  sales: [],
  boughtOffers: [],
};

let idCounter = 0;

function newCardId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter.toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}
const LEDGER_LIMIT = 30;

export function readWallet(): Wallet {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Wallet>;
    const stored = Array.isArray(parsed.cards) ? parsed.cards : [];

    // Cards pulled before grading existed have no id. Give them one — and save
    // it straight back, because an id that changed on every read would never
    // match the card being sent off to be graded.
    let migrated = false;
    const cards = stored.map((card) => {
      if (card.id) return card;
      migrated = true;
      return { ...card, id: newCardId() };
    });

    const wallet: Wallet = {
      balance: typeof parsed.balance === "number" ? parsed.balance : 0,
      cards,
      claimed: Array.isArray(parsed.claimed) ? parsed.claimed : [],
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
      packsOpened: typeof parsed.packsOpened === "number" ? parsed.packsOpened : 0,
      cardsGraded: typeof parsed.cardsGraded === "number" ? parsed.cardsGraded : 0,
      listings: Array.isArray(parsed.listings) ? parsed.listings : [],
      sales: Array.isArray(parsed.sales) ? parsed.sales : [],
      boughtOffers: Array.isArray(parsed.boughtOffers) ? parsed.boughtOffers : [],
    };

    if (migrated) persist(wallet);

    return wallet;
  } catch {
    return EMPTY;
  }
}

/** Save without announcing a change — used by the id migration on read. */
function persist(wallet: Wallet) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(wallet));
  } catch {
    // Storage full or blocked. The session still works, it just will not save.
  }
}

function writeWallet(wallet: Wallet) {
  persist(wallet);
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(EVENT));
}

/** Subscribe to balance and collection changes. Returns an unsubscribe. */
export function onWalletChange(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, listener);
  // Another tab of the same site changing storage counts too.
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

/**
 * Pay out Doo Dollars. When `once` is given, the payout only lands the first
 * time that key is used — that is what stops a daily puzzle paying twice.
 * Returns the amount actually added.
 */
export function award(amount: number, reason: string, once?: string): number {
  if (amount <= 0) return 0;
  const wallet = readWallet();
  if (once && wallet.claimed.includes(once)) return 0;

  wallet.balance += amount;
  if (once) wallet.claimed.push(once);
  wallet.ledger = [{ amount, reason, at: Date.now() }, ...wallet.ledger].slice(0, LEDGER_LIMIT);
  writeWallet(wallet);
  return amount;
}

export function hasClaimed(key: string): boolean {
  return readWallet().claimed.includes(key);
}

/** Spend Doo Dollars. Returns false and changes nothing if the balance is short. */
export function spend(amount: number): boolean {
  const wallet = readWallet();
  if (wallet.balance < amount) return false;
  wallet.balance -= amount;
  writeWallet(wallet);
  return true;
}

/** File opened cards into the collection. */
export function addCards(pulled: PulledCard[]) {
  const wallet = readWallet();
  const now = Date.now();
  wallet.cards = [
    ...pulled.map((card) => ({
      id: newCardId(),
      playerId: card.playerId,
      variant: card.variant,
      at: now,
    })),
    ...wallet.cards,
  ];
  wallet.packsOpened += 1;
  writeWallet(wallet);
}

/** How many of each variant of a player are owned. */
export function countsFor(cards: OwnedCard[], playerId: string): Record<Variant, number> {
  const counts: Record<Variant, number> = {
    normal: 0,
    holo: 0,
    gold: 0,
    diamond: 0,
    oil: 0,
  };
  for (const card of cards) {
    if (card.playerId === playerId) counts[card.variant] += 1;
  }
  return counts;
}

/**
 * Send one card off to be graded. Costs the grading fee, and only works on a
 * card that has not been graded already. Returns the grade, or null if the
 * balance was short or the card was not found.
 */
export function gradeCard(cardId: string): number | null {
  const wallet = readWallet();
  const card = wallet.cards.find((entry) => entry.id === cardId);
  if (!card || card.grade !== undefined) return null;
  if (wallet.balance < GRADING_PRICE) return null;

  const grade = rollGrade();
  wallet.balance -= GRADING_PRICE;
  card.grade = grade;
  wallet.cardsGraded += 1;
  writeWallet(wallet);
  return grade;
}

/* ------------------------------------------------------------- the market */

/** Put a card up for sale. It leaves the collection until sold or pulled back. */
export function listCard(cardId: string, price: number): boolean {
  const wallet = readWallet();
  const index = wallet.cards.findIndex((card) => card.id === cardId);
  if (index === -1 || price < 1) return false;

  const [card] = wallet.cards.splice(index, 1);
  wallet.listings.push({ id: card.id, card, price: Math.round(price), listedAt: Date.now() });
  writeWallet(wallet);
  return true;
}

/** Star a card so a bulk sell never touches it. Returns the new state. */
export function toggleFavorite(cardId: string): boolean {
  const wallet = readWallet();
  const card = wallet.cards.find((entry) => entry.id === cardId);
  if (!card) return false;
  card.favorite = !card.favorite;
  writeWallet(wallet);
  return card.favorite === true;
}

/**
 * Everything a bulk sell would put up: the spare copies of each card, at the
 * going rate, never a favourite and never your last copy of anything.
 */
export function spareCards(cards: OwnedCard[]): OwnedCard[] {
  const byKind = new Map<string, OwnedCard[]>();
  for (const card of cards) {
    const key = `${card.playerId}|${card.variant}|${card.grade ?? "-"}`;
    const list = byKind.get(key);
    if (list) list.push(card);
    else byKind.set(key, [card]);
  }

  const spares: OwnedCard[] = [];
  for (const group of byKind.values()) {
    // Keep one copy. Favourites are kept first, then whichever is left.
    const keepable = group.filter((card) => card.favorite);
    const keeper = keepable[0] ?? group[0];
    for (const card of group) {
      if (card.id !== keeper.id && !card.favorite) spares.push(card);
    }
  }
  return spares;
}

/** List several identical cards at the same price in one go. */
export function listCards(cardIds: string[], price: number): number {
  const wallet = readWallet();
  if (price < 1) return 0;

  let listed = 0;
  for (const cardId of cardIds) {
    const index = wallet.cards.findIndex((card) => card.id === cardId);
    if (index === -1) continue;
    const [card] = wallet.cards.splice(index, 1);
    wallet.listings.push({ id: card.id, card, price: Math.round(price), listedAt: Date.now() });
    listed += 1;
  }

  if (listed > 0) writeWallet(wallet);
  return listed;
}

/**
 * Put every spare up at the going rate. Keeps one of each card and skips
 * anything starred. Returns how many went up and what they are worth.
 */
export function sellAllSpares(): { count: number; total: number } {
  const wallet = readWallet();
  const spares = spareCards(wallet.cards);
  if (spares.length === 0) return { count: 0, total: 0 };

  const now = Date.now();
  let total = 0;
  const spareIds = new Set(spares.map((card) => card.id));

  for (const card of spares) {
    const price = valueOf(card.variant, card.grade);
    total += price;
    wallet.listings.push({ id: card.id, card, price, listedAt: now });
  }

  wallet.cards = wallet.cards.filter((card) => !spareIds.has(card.id));
  writeWallet(wallet);
  return { count: spares.length, total };
}

/** Take a listing down. The card goes back into the collection. */
export function unlistCard(listingId: string): boolean {
  const wallet = readWallet();
  const index = wallet.listings.findIndex((listing) => listing.id === listingId);
  if (index === -1) return false;

  const [listing] = wallet.listings.splice(index, 1);
  wallet.cards = [listing.card, ...wallet.cards];
  writeWallet(wallet);
  return true;
}

/**
 * Work out which listings have been bought while you were away and pay for
 * them. Called whenever the market is looked at. Returns the new sales.
 */
export function settleListings(now = Date.now()): Sale[] {
  const wallet = readWallet();
  const fresh: Sale[] = [];
  const still: Listing[] = [];

  for (const listing of wallet.listings) {
    const value = valueOf(listing.card.variant, listing.card.grade);
    if (now - listing.listedAt >= timeToSellMs(listing.price, value)) {
      fresh.push({
        id: listing.id,
        playerId: listing.card.playerId,
        variant: listing.card.variant,
        grade: listing.card.grade,
        price: listing.price,
        soldAt: now,
      });
      wallet.balance += listing.price;
    } else {
      still.push(listing);
    }
  }

  if (fresh.length === 0) return [];

  wallet.listings = still;
  wallet.sales = [...fresh, ...wallet.sales].slice(0, 30);
  wallet.ledger = [
    ...fresh.map((sale) => ({
      amount: sale.price,
      reason: "Card sold on the market",
      at: sale.soldAt,
    })),
    ...wallet.ledger,
  ].slice(0, 30);
  writeWallet(wallet);
  return fresh;
}

/** Buy a card off the traders' shelf. */
export function buyOffer(
  offerId: string,
  playerId: string,
  variant: Variant,
  price: number,
  grade?: number,
): boolean {
  const wallet = readWallet();
  if (wallet.balance < price || wallet.boughtOffers.includes(offerId)) return false;

  wallet.balance -= price;
  wallet.boughtOffers.push(offerId);
  wallet.cards = [
    { id: newCardId(), playerId, variant, at: Date.now(), grade },
    ...wallet.cards,
  ];
  writeWallet(wallet);
  return true;
}

/** Wipe everything. Used by the reset button, which asks first. */
export function resetWallet() {
  writeWallet({ ...EMPTY });
}
