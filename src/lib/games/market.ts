import { PACK_PRICE, type Variant } from "@/lib/games/packs";

/**
 * The auction house.
 *
 * Everything here runs in the one browser — the site has no accounts and no
 * server, so there is nobody else's collection to trade against. What this
 * gives you instead is a working market: price a card and league traders buy
 * it, cheaper listings going faster, and a shelf of cards you can buy with
 * Doo Dollars. The traders are part of the game, not people logging in.
 */

/** Roughly what a card is worth before condition is taken into account. */
const BASE_VALUE: Record<Variant, number> = {
  normal: 40,
  holo: 110,
  gold: 420,
  oil: 1400,
  diamond: 4500,
};

/** A graded card is worth more, and a 10 is worth a lot more. */
export function gradeMultiplier(grade: number | undefined): number {
  if (grade === undefined) return 1;
  if (grade === 10) return 3;
  if (grade === 9) return 1.9;
  if (grade === 8) return 1.45;
  if (grade === 7) return 1.15;
  if (grade >= 5) return 0.95;
  return 0.75;
}

/** What the market reckons a card is worth, in Doo Dollars. */
export function valueOf(variant: Variant, grade?: number): number {
  return Math.max(5, Math.round(BASE_VALUE[variant] * gradeMultiplier(grade)));
}

/** The widest price the listing form will take. */
export function priceRange(variant: Variant, grade?: number) {
  const value = valueOf(variant, grade);
  return { min: 1, max: value * 10, suggested: value };
}

/**
 * How long a listing takes to sell.
 *
 * Price it at or under what it is worth and somebody takes it within a few
 * minutes. Ask for far more and it can sit for days, which is the point —
 * the price is the decision.
 */
export function timeToSellMs(price: number, value: number): number {
  const ratio = price / Math.max(1, value);
  if (ratio <= 0.6) return 45_000;
  if (ratio <= 1) return 3 * 60_000;
  // Beyond the going rate it climbs steeply.
  const minutes = 6 * Math.pow(ratio, 3.2);
  return Math.min(minutes, 60 * 24 * 7) * 60_000;
}

/** A human description of how fast a price should move. */
export function speedLabel(price: number, value: number): string {
  const ratio = price / Math.max(1, value);
  if (ratio <= 0.6) return "Gone in a minute";
  if (ratio <= 1) return "Should sell quickly";
  if (ratio <= 1.5) return "A bit above the going rate";
  if (ratio <= 3) return "Patient money";
  return "Nobody is paying that";
}

/* --------------------------------------------------------- traders' shelf */

/** Handles for the traders. Flavour, not people — the page says as much. */
const TRADERS = [
  "tramp_room_trader",
  "doo_hoarder",
  "towelwatcher",
  "grounded_again",
  "three_from_the_mark",
  "binder_full_of_doo",
  "bobble_merchant",
  "the_float_player",
];

export interface Offer {
  id: string;
  playerId: string;
  variant: Variant;
  grade?: number;
  price: number;
  trader: string;
}

/** Deterministic shuffle so the shelf is the same all day for everyone. */
function seeded(seed: number): () => number {
  let state = (seed * 2654435761) % 4294967296;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

const EPOCH = Date.UTC(2026, 10, 1);
const DAY_MS = 86_400_000;

export function marketDay(now: Date = new Date()): number {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.floor((today - EPOCH) / DAY_MS)) + 1;
}

/**
 * The cards on offer today. Mostly ordinary ones at sensible money, with the
 * occasional gold, so the shelf is worth checking but will not hand you a set.
 */
export function offersForDay(playerIds: string[], day: number, count = 12): Offer[] {
  if (playerIds.length === 0) return [];
  const rng = seeded(day);
  const offers: Offer[] = [];

  for (let i = 0; i < count; i++) {
    const roll = rng();
    const variant: Variant = roll < 0.6 ? "normal" : roll < 0.9 ? "holo" : "gold";
    const playerId = playerIds[Math.floor(rng() * playerIds.length)];
    const graded = rng() < 0.3;
    const grade = graded ? 5 + Math.floor(rng() * 6) : undefined;
    const value = valueOf(variant, grade);
    // Traders ask somewhere between a fair price and half as much again.
    const price = Math.round(value * (0.85 + rng() * 0.65));

    offers.push({
      id: `d${day}-${i}`,
      playerId,
      variant,
      grade,
      price,
      trader: TRADERS[Math.floor(rng() * TRADERS.length)],
    });
  }

  return offers;
}

/** Shown on the page so the pack price is something to measure against. */
export const PACK_REFERENCE = PACK_PRICE;
