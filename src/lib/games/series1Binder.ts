"use client";

import type { S1Card } from "@/lib/games/series1";

/**
 * Where Series 1 cards live.
 *
 * A separate store from the Doo Dollars collection, so the two sets never mix
 * and clearing one leaves the other alone. Browser storage, like the rest of
 * the games: one device, no account, and the page says so.
 */

const KEY = "ndl-series1-binder-v1";
const EVENT = "ndl-series1-change";

export interface Binder {
  cards: S1Card[];
  packsOpened: number;
  boxesOpened: number;
  /** Remembered so the passcode is asked for once per browser. */
  unlocked: boolean;
}

const EMPTY: Binder = { cards: [], packsOpened: 0, boxesOpened: 0, unlocked: false };

export function readBinder(): Binder {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Binder>;
    return {
      cards: Array.isArray(parsed.cards) ? parsed.cards : [],
      packsOpened: typeof parsed.packsOpened === "number" ? parsed.packsOpened : 0,
      boxesOpened: typeof parsed.boxesOpened === "number" ? parsed.boxesOpened : 0,
      unlocked: parsed.unlocked === true,
    };
  } catch {
    return EMPTY;
  }
}

function write(binder: Binder) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(binder));
  } catch {
    // Storage blocked or full — the session still works, it just will not save.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function onBinderChange(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(EVENT, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(EVENT, listener);
    window.removeEventListener("storage", listener);
  };
}

export function setUnlocked(unlocked: boolean) {
  const binder = readBinder();
  binder.unlocked = unlocked;
  write(binder);
}

/** File an opened pack away. */
export function fileCards(cards: S1Card[], opts: { box?: boolean } = {}) {
  const binder = readBinder();
  binder.cards = [...cards, ...binder.cards];
  binder.packsOpened += 1;
  if (opts.box) binder.boxesOpened += 1;
  write(binder);
}

/** File a whole box at once, counting every pack in it. */
export function fileBox(packs: S1Card[][]) {
  const binder = readBinder();
  binder.cards = [...packs.flat(), ...binder.cards];
  binder.packsOpened += packs.length;
  binder.boxesOpened += 1;
  write(binder);
}

export function resetBinder() {
  write({ ...EMPTY });
}
