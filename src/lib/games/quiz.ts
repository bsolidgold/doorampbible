import { players, type Player } from "@/data/players";
import { appearances, totalsFor } from "@/lib/stats";

/**
 * Shared data prep for the two guessing games. Both are built on the server so
 * the browser only receives the handful of numbers it needs, not the whole
 * league.
 */

/* ---------------------------------------------------------------- stat duel */

export interface DuelStat {
  key: string;
  /** How the stat reads in the question. */
  label: string;
  /** Short unit for the reveal, e.g. "pts". */
  unit: string;
}

export const DUEL_STATS: DuelStat[] = [
  { key: "points", label: "more career points", unit: "pts" },
  { key: "games", label: "played more games", unit: "games" },
  { key: "threePtMade", label: "made more three-pointers", unit: "3PT" },
  { key: "twoPtMade", label: "made more two-pointers", unit: "2PT" },
  { key: "assists", label: "more assists", unit: "ast" },
  { key: "blocks", label: "more blocks and steals", unit: "blk" },
  { key: "rebounds", label: "more rebounds", unit: "reb" },
];

export interface DuelCard {
  id: string;
  name: string;
  photo: string;
  team: string;
  stats: Record<string, number>;
}

/** Everyone with enough of a record to be worth asking about. */
export function duelRoster(): DuelCard[] {
  return players
    .filter((player) => appearances(player.id).length > 0)
    .map((player) => {
      const totals = totalsFor(player.id);
      return {
        id: player.id,
        name: player.name,
        photo: player.photo,
        team: player.team ?? (player.status === "retired" ? "Retired" : "Free agent"),
        stats: {
          points: totals.points,
          games: totals.games,
          threePtMade: totals.threePtMade,
          twoPtMade: totals.twoPtMade,
          assists: totals.assists,
          blocks: totals.blocks,
          rebounds: totals.rebounds,
        },
      };
    });
}

/* --------------------------------------------------------- guess the player */

export interface MysteryClue {
  label: string;
  value: string;
}

/** One player to be guessed, with the clues that give them away. */
export interface MysteryEntry {
  answer: { id: string; name: string; photo: string };
  clues: MysteryClue[];
}

export interface MysteryPuzzle {
  /** The day number, used for the daily save and the shared result. */
  number: number;
  /** The player for the first round of the day. */
  daily: MysteryEntry;
  /** Every player who can turn up on a replay, today's included. */
  pool: MysteryEntry[];
  /** Every name a guess can be chosen from. */
  roster: { id: string; name: string }[];
}

const EPOCH = Date.UTC(2026, 10, 1); // 1 November 2026
const DAY_MS = 86_400_000;

function dayNumber(now: Date): number {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.floor((today - EPOCH) / DAY_MS)) + 1;
}

/** Clues from vaguest to most specific, so the early guesses are the brave ones. */
function cluesFor(player: Player): MysteryClue[] {
  const totals = totalsFor(player.id);
  const playoff = totalsFor(player.id, "playoff");
  const clues: MysteryClue[] = [
    {
      label: "Status",
      value:
        player.status === "retired"
          ? "Retired from the league"
          : player.team
            ? "On a roster right now"
            : "Currently a free agent",
    },
    { label: "Games played", value: `${totals.games}` },
    { label: "Career points", value: `${totals.points}` },
    {
      label: "Shooting",
      value: `${totals.twoPtMade} two-pointers, ${totals.threePtMade} threes`,
    },
  ];

  if (playoff.games > 0) {
    clues.push({
      label: "Postseason",
      value: `${playoff.games} playoff game${playoff.games === 1 ? "" : "s"}, ${playoff.points} points`,
    });
  } else {
    clues.push({ label: "Postseason", value: "Has never played a playoff game" });
  }

  if (player.nicknames && player.nicknames !== "---") {
    clues.push({ label: "Known as", value: player.nicknames });
  }
  if (player.accolades && player.accolades !== "---") {
    clues.push({ label: "Accolades", value: player.accolades });
  }

  clues.push({
    label: "Team",
    value: player.team ?? (player.status === "retired" ? "Retired" : "No team"),
  });

  return clues;
}

function entryFor(player: Player): MysteryEntry {
  return {
    answer: { id: player.id, name: player.name, photo: player.photo },
    clues: cluesFor(player),
  };
}

export function dailyMystery(now: Date = new Date()): MysteryPuzzle {
  const number = dayNumber(now);

  // Only players with a real record, so the clues say something.
  const eligible = players
    .filter((player) => !player.hidden && appearances(player.id).length > 0)
    .sort((a, b) => a.id.localeCompare(b.id));

  const featured = eligible[(number * 7) % eligible.length];

  return {
    number,
    daily: entryFor(featured),
    pool: eligible.map(entryFor),
    roster: players
      .map((p) => ({ id: p.id, name: p.name }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}

/* ---------------------------------------------------------------- packs */

export interface CardFaceData {
  playerId: string;
  name: string;
  photo: string;
  team: string;
}

/**
 * Every dooramper who can appear on a card. That is the whole league rather
 * than the active roster, minus anyone explicitly taken off the set.
 */
export function cardRoster(): CardFaceData[] {
  return players
    .filter((player) => player.onCard !== false && !player.hidden)
    .map((player) => ({
      playerId: player.id,
      name: player.name,
      photo: player.photo,
      team:
        player.team ??
        (player.status === "retired" ? "Retired" : "Free agent"),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
