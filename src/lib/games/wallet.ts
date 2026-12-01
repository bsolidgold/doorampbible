"use client";

import type { PulledCard, Variant } from "@/lib/games/packs";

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
  playerId: string;
  variant: Variant;
  /** When it was pulled, so the collection can show the newest first. */
  at: number;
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
}

const EMPTY: Wallet = { balance: 0, cards: [], claimed: [], ledger: [], packsOpened: 0 };
const LEDGER_LIMIT = 30;

export function readWallet(): Wallet {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Wallet>;
    return {
      balance: typeof parsed.balance === "number" ? parsed.balance : 0,
      cards: Array.isArray(parsed.cards) ? parsed.cards : [],
      claimed: Array.isArray(parsed.claimed) ? parsed.claimed : [],
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
      packsOpened: typeof parsed.packsOpened === "number" ? parsed.packsOpened : 0,
    };
  } catch {
    return EMPTY;
  }
}

function writeWallet(wallet: Wallet) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(wallet));
  } catch {
    // Storage full or blocked. The session still works, it just will not save.
  }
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
    ...pulled.map((card) => ({ playerId: card.playerId, variant: card.variant, at: now })),
    ...wallet.cards,
  ];
  wallet.packsOpened += 1;
  writeWallet(wallet);
}

/** How many of each variant of a player are owned. */
export function countsFor(cards: OwnedCard[], playerId: string): Record<Variant, number> {
  const counts: Record<Variant, number> = { normal: 0, holo: 0, gold: 0 };
  for (const card of cards) {
    if (card.playerId === playerId) counts[card.variant] += 1;
  }
  return counts;
}

/** Wipe everything. Used by the reset button, which asks first. */
export function resetWallet() {
  writeWallet({ ...EMPTY });
}
