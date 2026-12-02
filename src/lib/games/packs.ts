/**
 * Doo Dollars, player packs and card variants.
 *
 * Pure logic only — nothing in here touches the browser, so the pull odds can
 * be tested directly.
 */

export type Variant = "normal" | "holo" | "gold" | "diamond" | "oil";

export const VARIANT_LABEL: Record<Variant, string> = {
  normal: "Normal",
  holo: "Holo",
  gold: "Gold",
  diamond: "Diamond",
  oil: "Oil Slick",
};

/**
 * The secret cards. None of them are part of the 99-card set, and none are
 * named anywhere on the site until somebody pulls one. Listed rarest first,
 * which is also the order they are rolled in.
 */
export interface SecretCard {
  playerId: string;
  name: string;
  photo: string;
  team: string;
  variant: Variant;
  /** Chance per pack that this one takes the hit slot. */
  chance: number;
}

export const SECRET_CARDS: SecretCard[] = [
  {
    playerId: "jollybendyman",
    name: "jollybendyman",
    photo: "/images/cards/jollybendyman.png",
    team: "Secret rarity",
    variant: "diamond",
    chance: 1 / 1000,
  },
  {
    playerId: "diddy-daniel",
    name: "diddy daniel",
    photo: "/images/cards/diddy-daniel.jpg",
    team: "Secret rarity",
    variant: "oil",
    chance: 1 / 100,
  },
];

export function secretById(playerId: string): SecretCard | undefined {
  return SECRET_CARDS.find((card) => card.playerId === playerId);
}

export function isSecretId(playerId: string): boolean {
  return SECRET_CARDS.some((card) => card.playerId === playerId);
}

/** "1 in 1,000" — derived, so wording can never drift from the rate. */
export function oddsLabel(chance: number): string {
  return `1 in ${Math.round(1 / chance).toLocaleString()}`;
}

/** What a pack costs in Doo Dollars. */
export const PACK_PRICE = 150;

/** Cards per pack: two ordinary slots plus the guaranteed hit. */
export const CARDS_PER_PACK = 3;

/** An ordinary slot comes back holo this often. */
export const COMMON_HOLO_CHANCE = 1 / 5;

/**
 * An ordinary slot can also come back gold, though far less often than the
 * hit does — the hit is already holo, so it is the one with a real shot at it.
 */
export const COMMON_GOLD_CHANCE = 1 / 40;

/** The hit is always at least holo, and upgrades to gold this often. */
export const HIT_GOLD_CHANCE = 1 / 10;

export interface PulledCard {
  playerId: string;
  variant: Variant;
  /** The third card: always holo or better. */
  isHit: boolean;
  /** One of the secret cards. */
  isSecret?: boolean;
}

export type Rng = () => number;

function pickPlayer(roster: string[], rng: Rng): string {
  return roster[Math.floor(rng() * roster.length)];
}

/**
 * Open one pack.
 *
 * Two ordinary cards, each with a 1-in-40 shot at gold and otherwise a 1-in-5
 * shot at holo, then the hit: holo guaranteed, with a 1-in-10 chance it lands
 * gold instead. Any of the three can be gold, but the hit is four times as
 * likely to be, since it starts as a holo. The hit comes last so the reveal
 * builds.
 */
export function openPack(roster: string[], rng: Rng = Math.random): PulledCard[] {
  if (roster.length === 0) return [];

  const cards: PulledCard[] = [];

  for (let i = 0; i < CARDS_PER_PACK - 1; i++) {
    // Gold first, then holo, so the rarer result is not shadowed by the commoner one.
    const roll = rng();
    const variant: Variant =
      roll < COMMON_GOLD_CHANCE ? "gold" : rng() < COMMON_HOLO_CHANCE ? "holo" : "normal";
    cards.push({ playerId: pickPlayer(roster, rng), variant, isHit: false });
  }

  // One roll per secret, rarest first. The first to land takes the hit slot,
  // so a pack is always three cards and never holds two secrets.
  for (const card of SECRET_CARDS) {
    if (rng() < card.chance) {
      cards.push({
        playerId: card.playerId,
        variant: card.variant,
        isHit: true,
        isSecret: true,
      });
      return cards;
    }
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

/** Krillion: one Doo Dollar per point, and only the first round of the day pays. */
export const KRILLION_PER_POINT = 1;

export function krillionPayout(score: number): Payout {
  return { amount: score * KRILLION_PER_POINT, reason: "Krillion round" };
}

/** Guess the Dooramper: a flat prize for naming them, as often as you like. */
export const MYSTERY_PAYOUT = 20;

export function mysteryPayout(guesses: number, won: boolean): Payout {
  if (!won) return { amount: 0, reason: "Did not get it" };
  return {
    amount: MYSTERY_PAYOUT,
    reason: `Named the dooramper in ${guesses}`,
  };
}

/** Stat Duel pays per correct answer, so a long streak is worth chasing. */
export const DUEL_PER_CORRECT = 5;

/** Winning a game of Dooramp Online. */
export const ONLINE_WIN_PAYOUT = 40;

/* --------------------------------------------------------------- grading */

/** What it costs to send one card off to be graded. */
export const GRADING_PRICE = 100;

/**
 * Grade weights, out of 100. Most cards come back somewhere in the sevens and
 * eights; a perfect 10 lands about one time in twelve, and a really poor grade
 * is rare enough to be funny rather than annoying.
 */
const GRADE_WEIGHTS: { grade: number; weight: number }[] = [
  { grade: 1, weight: 2 },
  { grade: 2, weight: 3 },
  { grade: 3, weight: 4 },
  { grade: 4, weight: 6 },
  { grade: 5, weight: 9 },
  { grade: 6, weight: 13 },
  { grade: 7, weight: 19 },
  { grade: 8, weight: 21 },
  { grade: 9, weight: 15 },
  { grade: 10, weight: 8 },
];

export const GRADE_TOTAL_WEIGHT = GRADE_WEIGHTS.reduce((sum, row) => sum + row.weight, 0);

/** Roll a grade from 1 to 10. */
export function rollGrade(rng: Rng = Math.random): number {
  let ticket = rng() * GRADE_TOTAL_WEIGHT;
  for (const row of GRADE_WEIGHTS) {
    ticket -= row.weight;
    if (ticket < 0) return row.grade;
  }
  return GRADE_WEIGHTS[GRADE_WEIGHTS.length - 1].grade;
}

/** The label a grade earns, in the style of a grading house. */
export function gradeLabel(grade: number): string {
  if (grade === 10) return "Gem Mint";
  if (grade === 9) return "Mint";
  if (grade === 8) return "Near Mint";
  if (grade === 7) return "Excellent";
  if (grade >= 5) return "Very Good";
  if (grade >= 3) return "Good";
  return "Poor";
}

/** Chance of each grade, for showing the odds honestly on the page. */
export function gradeOdds(): { grade: number; percent: number }[] {
  return GRADE_WEIGHTS.map((row) => ({
    grade: row.grade,
    percent: Math.round((row.weight / GRADE_TOTAL_WEIGHT) * 100),
  }));
}
