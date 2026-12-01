/**
 * Doo Dollars, player packs and card variants.
 *
 * Pure logic only — nothing in here touches the browser, so the pull odds can
 * be tested directly.
 */

export type Variant = "normal" | "holo" | "gold";

export const VARIANT_LABEL: Record<Variant, string> = {
  normal: "Normal",
  holo: "Holo",
  gold: "Gold",
};

/** What a pack costs in Doo Dollars. */
export const PACK_PRICE = 150;

/** Cards per pack: two ordinary slots plus the guaranteed hit. */
export const CARDS_PER_PACK = 3;

/** An ordinary slot comes back holo this often. */
export const COMMON_HOLO_CHANCE = 1 / 5;

/** The hit is always at least holo, and upgrades to gold this often. */
export const HIT_GOLD_CHANCE = 1 / 10;

export interface PulledCard {
  playerId: string;
  variant: Variant;
  /** The third card: always holo or better. */
  isHit: boolean;
}

export type Rng = () => number;

function pickPlayer(roster: string[], rng: Rng): string {
  return roster[Math.floor(rng() * roster.length)];
}

/**
 * Open one pack.
 *
 * Two ordinary cards, each with a 1-in-5 shot at holo, then the hit: holo
 * guaranteed, with a 1-in-10 chance it lands gold instead. The hit comes last
 * so the reveal builds.
 */
export function openPack(roster: string[], rng: Rng = Math.random): PulledCard[] {
  if (roster.length === 0) return [];

  const cards: PulledCard[] = [];

  for (let i = 0; i < CARDS_PER_PACK - 1; i++) {
    cards.push({
      playerId: pickPlayer(roster, rng),
      variant: rng() < COMMON_HOLO_CHANCE ? "holo" : "normal",
      isHit: false,
    });
  }

  cards.push({
    playerId: pickPlayer(roster, rng),
    variant: rng() < HIT_GOLD_CHANCE ? "gold" : "holo",
    isHit: true,
  });

  return cards;
}

/* ------------------------------------------------------------ earning rate */

export interface Payout {
  amount: number;
  reason: string;
}

/** Wordle: the fewer guesses, the better it pays. Once per puzzle. */
export function wordlePayout(guesses: number, won: boolean): Payout {
  if (!won) return { amount: 10, reason: "Played today's Wordle" };
  const table = [100, 80, 65, 50, 40, 30];
  return {
    amount: table[Math.min(guesses, table.length) - 1] ?? 30,
    reason: `Solved Wordle in ${guesses}`,
  };
}

/** Krillion: ten Doo Dollars for every point scored. Once per round. */
export const KRILLION_PER_POINT = 10;

export function krillionPayout(score: number): Payout {
  return { amount: score * KRILLION_PER_POINT, reason: "Krillion round" };
}

/** Guess the Dooramper: same shape as Wordle. Once per day. */
export function mysteryPayout(guesses: number, won: boolean): Payout {
  if (!won) return { amount: 10, reason: "Played Guess the Dooramper" };
  const table = [100, 80, 65, 50, 40, 30];
  return {
    amount: table[Math.min(guesses, table.length) - 1] ?? 30,
    reason: `Named the dooramper in ${guesses}`,
  };
}

/** Stat Duel pays per correct answer, so a long streak is worth chasing. */
export const DUEL_PER_CORRECT = 5;

/** Winning a game of Dooramp Online. */
export const ONLINE_WIN_PAYOUT = 40;
