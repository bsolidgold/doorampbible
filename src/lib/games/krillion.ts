import { games, type GamePlayerStats } from "@/data/games";
import { players, teamOrder, type Player } from "@/data/players";
import { standings } from "@/data/standings";
import { appearances, totalsFor } from "@/lib/stats";

/**
 * Dooramp Krillion — seven prompts a day. Every correct answer scores, but the
 * obvious ones score least: name the league's leading scorer and you get ten
 * points, dig out a player who appeared once off the bench and you get a
 * hundred. Rarity is not a guess — it is computed from the player's own
 * footprint in the record books, so it moves as the season does.
 */

export interface KrillionAnswer {
  /** How the answer is displayed once revealed. */
  label: string;
  points: number;
  tier: string;
  /** Normalized strings that count as this answer. */
  aliases: string[];
}

export interface KrillionPrompt {
  id: string;
  question: string;
  /** Where the answer set comes from, shown after the prompt is scored. */
  note: string;
  answers: KrillionAnswer[];
}

export interface KrillionPuzzle {
  number: number;
  prompts: KrillionPrompt[];
  /** Score you would get by finding the rarest answer to all seven. */
  maxScore: number;
}

const TIERS: { points: number; tier: string }[] = [
  { points: 10, tier: "Everyone said that" },
  { points: 20, tier: "Common" },
  { points: 35, tier: "Decent pull" },
  { points: 50, tier: "Deep cut" },
  { points: 75, tier: "Rare" },
  { points: 100, tier: "One in a krillion" },
];

export const PROMPTS_PER_DAY = 7;
export const SECONDS_PER_PROMPT = 20;

export function normalize(input: string): string {
  return input.toLowerCase().replace(/[^a-z]/g, "");
}

/**
 * How well known a player is, from the record books rather than from opinion:
 * every point they have scored, plus a bonus per appearance. Someone who has
 * played a lot and scored a lot is an obvious answer; someone with one quiet
 * game is not.
 */
function fame(player: Player): number {
  const totals = totalsFor(player.id);
  return totals.points * 2 + appearances(player.id).length * 3;
}

/** Aliases a guess can use for a player: full name, surname, and first name. */
function playerAliases(player: Player, pool: Player[]): string[] {
  const aliases = new Set<string>([normalize(player.name), normalize(player.id)]);
  const parts = player.name.split(" ");
  const surname = parts[parts.length - 1];
  const first = parts[0];

  // A bare surname or first name only counts when it is unambiguous in this
  // prompt's answer set — two Anderseggs in the pool means "anderegg" is not
  // enough to identify one.
  const sameSurname = pool.filter((p) => p.name.split(" ").pop() === surname);
  if (sameSurname.length === 1) aliases.add(normalize(surname));

  const sameFirst = pool.filter((p) => p.name.split(" ")[0] === first);
  if (sameFirst.length === 1) aliases.add(normalize(first));

  return [...aliases];
}

/**
 * Spread an answer set across the rarity tiers: most famous answer lands in the
 * cheapest tier, least famous in the dearest.
 */
function tierize<T>(
  items: T[],
  famerank: (item: T) => number,
  label: (item: T) => string,
  aliases: (item: T) => string[],
): KrillionAnswer[] {
  const sorted = [...items].sort((a, b) => famerank(b) - famerank(a));

  return sorted.map((item, index) => {
    const fraction = sorted.length <= 1 ? 0 : index / (sorted.length - 1);
    const tier = TIERS[Math.min(TIERS.length - 1, Math.round(fraction * (TIERS.length - 1)))];
    return {
      label: label(item),
      points: tier.points,
      tier: tier.tier,
      aliases: aliases(item),
    };
  });
}

function fromPlayers(
  id: string,
  question: string,
  note: string,
  pool: Player[],
): KrillionPrompt | null {
  if (pool.length < 2) return null;
  return {
    id,
    question,
    note,
    answers: tierize(
      pool,
      fame,
      (p) => p.name,
      (p) => playerAliases(p, pool),
    ),
  };
}

/** Everyone who may be used as an answer — hidden players are never picked. */
const listablePlayers = players.filter((p) => !p.hidden);

/** Players who recorded at least one of a given stat, across all competitions. */
function playersWith(pick: (line: GamePlayerStats) => boolean): Player[] {
  return players.filter(
    (player) =>
      !player.hidden &&
      appearances(player.id).some((entry) => pick(entry.line)),
  );
}

function num(value: number | null | undefined): number {
  return typeof value === "number" ? value : 0;
}

function allPrompts(): KrillionPrompt[] {
  const candidates: (KrillionPrompt | null)[] = [];

  // One prompt per team roster.
  for (const team of teamOrder) {
    const roster = listablePlayers.filter((p) => p.team === team && p.status === "active");
    candidates.push(
      fromPlayers(
        `roster-${normalize(team)}`,
        `Name a player on the ${team}`,
        "Current roster. The deeper down the bench, the more it pays.",
        roster,
      ),
    );
  }

  candidates.push(
    fromPlayers(
      "captains",
      "Name a team captain",
      "The captains who draft and run the five rosters.",
      listablePlayers.filter((p) => p.isCaptain),
    ),
    fromPlayers(
      "retired",
      "Name a retired dooramper",
      "Players who have hung it up.",
      listablePlayers.filter((p) => p.status === "retired"),
    ),
    fromPlayers(
      "freeagents",
      "Name a current free agent",
      "Unsigned players waiting on next year's draft.",
      listablePlayers.filter((p) => !p.team && p.status === "active"),
    ),
    fromPlayers(
      "threes",
      "Name a player who has made a three-pointer",
      "Taken from every box score on record.",
      playersWith((line) => num(line.threePtMade) > 0),
    ),
    fromPlayers(
      "freethrows",
      "Name a player who has made a free throw",
      "Taken from every box score on record.",
      playersWith((line) => num(line.ftMade) > 0),
    ),
    fromPlayers(
      "defense",
      "Name a player with a recorded block or steal",
      "Taken from every box score on record.",
      playersWith((line) => num(line.blocks) > 0),
    ),
    fromPlayers(
      "rebounds",
      "Name a player who has grabbed a rebound",
      "Taken from every box score on record.",
      playersWith((line) => num(line.rebounds) > 0),
    ),
    fromPlayers(
      "playoffs",
      "Name a player who has appeared in a playoff game",
      "Postseason appearances only.",
      listablePlayers.filter((p) => appearances(p.id, "playoff").length > 0),
    ),
    fromPlayers(
      "allstar",
      "Name a player who has played in an All-Star game",
      "Includes the float player.",
      listablePlayers.filter((p) => appearances(p.id, "allstar").length > 0),
    ),
  );

  // Teams, rarity by how much league action they have seen.
  const teamPool = standings.map((team) => team.name);
  if (teamPool.length >= 2) {
    candidates.push({
      id: "teams",
      question: "Name a team in the NDL",
      note: "Rarity follows how many games the team has played.",
      answers: tierize(
        teamPool,
        (name) => {
          const row = standings.find((t) => t.name === name);
          return row ? row.wins * 2 + row.losses : 0;
        },
        (name) => name,
        (name) => {
          const aliases = new Set([normalize(name)]);
          for (const word of name.split(" ")) {
            if (word.length > 3) aliases.add(normalize(word));
          }
          return [...aliases];
        },
      ),
    });
  }

  // One prompt per recorded game that has a box score.
  for (const game of games) {
    const lineup = game.teams.flatMap((team) => team.players.map((p) => p.playerId));
    const pool = listablePlayers.filter((p) => lineup.includes(p.id));
    const label = game.gameNumber ? `Game ${game.gameNumber}` : game.date;
    candidates.push(
      fromPlayers(
        `game-${normalize(label)}`,
        `Name a player who played in ${label}`,
        `${game.date}. Everyone in the box score counts.`,
        pool,
      ),
    );
  }

  return candidates.filter((prompt): prompt is KrillionPrompt => prompt !== null);
}

/** Deterministic shuffle, so everyone gets the same seven prompts on a day. */
function seededOrder<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let state = seed * 2654435761 % 4294967296;
  for (let i = copy.length - 1; i > 0; i--) {
    state = (state * 1664525 + 1013904223) % 4294967296;
    const j = state % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const EPOCH = Date.UTC(2026, 10, 1); // 1 November 2026
const DAY_MS = 86_400_000;

export function krillionNumber(now: Date = new Date()): number {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.floor((today - EPOCH) / DAY_MS)) + 1;
}

export function dailyKrillion(now: Date = new Date()): KrillionPuzzle {
  const number = krillionNumber(now);
  const prompts = seededOrder(allPrompts(), number).slice(0, PROMPTS_PER_DAY);
  const maxScore = prompts.reduce(
    (sum, prompt) => sum + Math.max(...prompt.answers.map((a) => a.points)),
    0,
  );
  return { number, prompts, maxScore };
}
