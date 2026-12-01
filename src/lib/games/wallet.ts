"use client";

import { GRADING_PRICE, rollGrade, type PulledCard, type Variant } from "@/lib/games/packs";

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
}

export interface LedgerEntry {
  amount: number;
  reason: string;
  at: number;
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
}

const EMPTY: Wallet = {
  balance: 0,
  cards: [],
  claimed: [],
  ledger: [],
  packsOpened: 0,
  cardsGraded: 0,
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

/** Wipe everything. Used by the reset button, which asks first. */
export function resetWallet() {
  writeWallet({ ...EMPTY });
}
