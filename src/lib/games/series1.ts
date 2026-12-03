/**
 * NDL 2026 Series 1 — the official card set.
 *
 * Kept apart from the Doo Dollars packs in every way: its own odds, its own
 * storage, its own collection page. Packs are free and gated behind a
 * passcode rather than a price.
 */

export type S1Variant =
  | "base"
  | "holofoil"
  | "holo"
  | "gold"
  | "laser"
  | "shimmer"
  | "ice"
  | "ruby"
  | "special";

export interface S1Tier {
  key: S1Variant;
  label: string;
  /** Print run, or 0 when the parallel is not numbered. */
  run: number;
  /** Chance per holofoil slot. */
  chance: number;
  color: string;
}

/** The passcode that opens packs. */
export const PASSCODE = "school04";

/** Cards per pack, and how many of them are guaranteed holofoil slots. */
export const CARDS_PER_PACK = 5;
export const FOIL_SLOTS = 2;

/** Packs in a booster box. */
export const BOX_SIZE = 24;

/**
 * What a holofoil slot can become. One weighted draw against this table, so
 * each tier lands on exactly its stated rate — rolling them in sequence would
 * let the earlier checks eat into the later ones.
 */
export const TIERS: S1Tier[] = [
  { key: "holo", label: "Holographic", run: 0, chance: 1 / 3, color: "#8fd0ff" },
  { key: "gold", label: "Gold", run: 0, chance: 1 / 5, color: "#d6a640" },
  { key: "laser", label: "Laser", run: 50, chance: 1 / 20, color: "#7fd8ff" },
  { key: "shimmer", label: "Shimmer", run: 20, chance: 1 / 30, color: "#b9a6ff" },
  { key: "ice", label: "Cracked Ice", run: 10, chance: 1 / 40, color: "#c3cad8" },
  { key: "ruby", label: "Ruby", run: 5, chance: 1 / 50, color: "#e8798c" },
  { key: "special", label: "1 of 1", run: 0, chance: 1 / 75, color: "#f0c674" },
];

export const FOIL_FLOOR: S1Tier = {
  key: "holofoil",
  label: "Holofoil",
  run: 0,
  chance: 0,
  color: "#9aa3b5",
};

export const BASE_TIER: S1Tier = {
  key: "base",
  label: "Base",
  run: 0,
  chance: 0,
  color: "#6f7a8d",
};

export function tierFor(key: S1Variant): S1Tier {
  if (key === "base") return BASE_TIER;
  if (key === "holofoil") return FOIL_FLOOR;
  return TIERS.find((tier) => tier.key === key) ?? BASE_TIER;
}

/** The one-of-ones, in the order their templates appear. */
export const SPECIALS = [
  "Patch 1/1",
  "Auto 1/1",
  "David Anderegg · Captain 1/1",
  "Ashton Anderegg · Captain 1/1",
  "Ashton Anderegg · The River King 1/1",
  "King of Rack 1/1",
];

export interface S1Player {
  team: string;
  name: string;
  NAME: string;
  TEAM: string;
  color: string;
  photo: string;
  pos: string;
  sw: number;
  num: string;
  cap?: boolean;
  rc?: boolean;
}

export interface S1Card {
  id: string;
  variant: S1Variant;
  /** Set for every card but a one-of-one. */
  playerId?: string;
  /** Index into SPECIALS, for a one-of-one. */
  special?: number;
  serial?: string;
  at: number;
}

type Rng = () => number;

/** One weighted draw per holofoil slot. */
export function rollFoilSlot(rng: Rng = Math.random): S1Tier {
  const ticket = rng();
  let seen = 0;
  for (const tier of TIERS) {
    seen += tier.chance;
    if (ticket < seen) return tier;
  }
  return FOIL_FLOOR;
}

export function serialFor(run: number, rng: Rng = Math.random): string | undefined {
  if (!run) return undefined;
  const n = 1 + Math.floor(rng() * run);
  return `${run >= 10 ? String(n).padStart(2, "0") : String(n)}/${run}`;
}

let counter = 0;
function newId(): string {
  counter += 1;
  return `${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Open one pack: three base cards, then the two holofoil slots. */
export function openSeries1Pack(playerNums: string[], rng: Rng = Math.random): S1Card[] {
  const pickPlayer = () => playerNums[Math.floor(rng() * playerNums.length)];
  const cards: S1Card[] = [];
  const now = Date.now();

  for (let i = 0; i < CARDS_PER_PACK - FOIL_SLOTS; i++) {
    cards.push({ id: newId(), variant: "base", playerId: pickPlayer(), at: now });
  }

  for (let i = 0; i < FOIL_SLOTS; i++) {
    const tier = rollFoilSlot(rng);
    if (tier.key === "special") {
      cards.push({
        id: newId(),
        variant: "special",
        special: Math.floor(rng() * SPECIALS.length),
        at: now,
      });
    } else {
      cards.push({
        id: newId(),
        variant: tier.key,
        playerId: pickPlayer(),
        serial: serialFor(tier.run, rng),
        at: now,
      });
    }
  }

  return cards;
}

export function openSeries1Box(playerNums: string[], rng: Rng = Math.random): S1Card[][] {
  return Array.from({ length: BOX_SIZE }, () => openSeries1Pack(playerNums, rng));
}

/** How a card ranks for "best pull" — lower is rarer. */
export function rarityRank(variant: S1Variant): number {
  const order: S1Variant[] = [
    "special", "ruby", "ice", "shimmer", "laser", "gold", "holo", "holofoil", "base",
  ];
  const i = order.indexOf(variant);
  return i === -1 ? order.length : i;
}
