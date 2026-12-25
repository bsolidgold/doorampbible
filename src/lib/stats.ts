import { games, type Game, type GamePlayerStats } from "@/data/games";
import { players, type Player } from "@/data/players";

/**
 * Everything here is derived from the box scores in `games.ts`, so leaderboards
 * and records stay in step with the games without being maintained by hand.
 */

export interface StatLine {
  onePtMade: number;
  onePtAtt: number;
  twoPtMade: number;
  twoPtAtt: number;
  threePtMade: number;
  threePtAtt: number;
  ftMade: number;
  ftAtt: number;
  assists: number;
  blocks: number;
  rebounds: number;
  points: number;
  games: number;
}

export interface GameAppearance {
  game: Game;
  team: string;
  opponent: string;
  teamScore: number | null;
  opponentScore: number | null;
  won: boolean;
  line: GamePlayerStats;
  points: number;
}

export type Competition = "regular" | "playoff" | "allstar";

const ZERO: StatLine = {
  onePtMade: 0, onePtAtt: 0,
  twoPtMade: 0, twoPtAtt: 0,
  threePtMade: 0, threePtAtt: 0,
  ftMade: 0, ftAtt: 0,
  assists: 0, blocks: 0, rebounds: 0,
  points: 0, games: 0,
};

function n(value: number | null | undefined): number {
  return typeof value === "number" ? value : 0;
}

export function pointsOf(line: GamePlayerStats): number {
  return n(line.onePtMade) + n(line.twoPtMade) * 2 + n(line.threePtMade) * 3 + n(line.ftMade);
}

export function competitionOf(game: Game): Competition {
  if (game.isAllStar) return "allstar";
  if (game.isPlayoff) return "playoff";
  return "regular";
}

/** Every appearance a player made, newest game first. */
export function appearances(playerId: string, competition?: Competition): GameAppearance[] {
  const out: GameAppearance[] = [];

  for (const game of games) {
    if (competition && competitionOf(game) !== competition) continue;

    const [a, b] = game.teams;
    const sides = [
      { team: a, other: b },
      { team: b, other: a },
    ];

    for (const { team, other } of sides) {
      const line = team.players.find((p) => p.playerId === playerId);
      if (!line) continue;
      out.push({
        game,
        team: team.name,
        opponent: other.name,
        teamScore: team.score,
        opponentScore: other.score,
        won: game.winner === team.name,
        line,
        points: pointsOf(line),
      });
    }

    const shared = game.sharedPlayers?.players.find((p) => p.playerId === playerId);
    if (shared) {
      out.push({
        game,
        team: game.sharedPlayers?.label ?? "Both teams",
        opponent: `${a.name} / ${b.name}`,
        teamScore: null,
        opponentScore: null,
        won: false,
        line: shared,
        points: pointsOf(shared),
      });
    }
  }

  return out;
}

export function totalsFrom(lines: GamePlayerStats[]): StatLine {
  return lines.reduce<StatLine>(
    (sum, line) => ({
      onePtMade: sum.onePtMade + n(line.onePtMade),
      onePtAtt: sum.onePtAtt + n(line.onePtAtt),
      twoPtMade: sum.twoPtMade + n(line.twoPtMade),
      twoPtAtt: sum.twoPtAtt + n(line.twoPtAtt),
      threePtMade: sum.threePtMade + n(line.threePtMade),
      threePtAtt: sum.threePtAtt + n(line.threePtAtt),
      ftMade: sum.ftMade + n(line.ftMade),
      ftAtt: sum.ftAtt + n(line.ftAtt),
      assists: sum.assists + n(line.assists),
      blocks: sum.blocks + n(line.blocks),
      rebounds: sum.rebounds + n(line.rebounds),
      points: sum.points + pointsOf(line),
      games: sum.games + 1,
    }),
    { ...ZERO },
  );
}

export function totalsFor(playerId: string, competition?: Competition): StatLine {
  return totalsFrom(appearances(playerId, competition).map((a) => a.line));
}

export function pct(made: number, att: number): string {
  if (!att) return "---";
  return `${Math.round((made / att) * 100)}%`;
}

export function perGame(value: number, games: number): string {
  if (!games) return "---";
  const result = value / games;
  return Number.isInteger(result) ? String(result) : result.toFixed(1);
}

export interface LeaderRow {
  player: Player;
  value: number;
  detail?: string;
}

function activeRoster(): Player[] {
  return players;
}

/** Players ranked by a derived figure, highest first, zeros dropped. */
export function leaders(
  pick: (totals: StatLine) => number,
  options: { competition?: Competition; detail?: (totals: StatLine) => string; limit?: number } = {},
): LeaderRow[] {
  const { competition = "regular", detail, limit = 5 } = options;

  return activeRoster()
    .map((player) => {
      const totals = totalsFor(player.id, competition);
      return { player, value: pick(totals), detail: detail?.(totals), totals };
    })
    .filter((row) => row.totals.games > 0 && row.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
    .map(({ player, value, detail: d }) => ({ player, value, detail: d }));
}

/** One performance that matches a record. A record can have several. */
export interface RecordHolder {
  playerName: string;
  playerId: string;
  date: string;
  matchup: string;
}

export interface SingleGameRecord {
  label: string;
  value: number;
  /** Everyone level on the record, oldest performance first. */
  holders: RecordHolder[];
}

/** Best single-game figures across every game, exhibitions included. */
export function singleGameRecords(): SingleGameRecord[] {
  const categories: { label: string; pick: (line: GamePlayerStats) => number }[] = [
    { label: "Points", pick: pointsOf },
    { label: "One-pointers made", pick: (l) => n(l.onePtMade) },
    { label: "Two-pointers made", pick: (l) => n(l.twoPtMade) },
    { label: "Three-pointers made", pick: (l) => n(l.threePtMade) },
    { label: "Free throws made", pick: (l) => n(l.ftMade) },
    { label: "Blocks / steals", pick: (l) => n(l.blocks) },
    { label: "Assists", pick: (l) => n(l.assists) },
    { label: "Rebounds", pick: (l) => n(l.rebounds) },
    { label: "Shots attempted", pick: (l) => n(l.onePtAtt) + n(l.twoPtAtt) + n(l.threePtAtt) },
  ];

  return categories
    .map(({ label, pick }) => {
      let best = 0;
      let holders: RecordHolder[] = [];

      for (const game of games) {
        const entries = [
          ...game.teams.flatMap((team) => team.players),
          ...(game.sharedPlayers?.players ?? []),
        ];
        for (const line of entries) {
          const value = pick(line);
          if (value <= 0 || value < best) continue;

          // A new best clears the list; an equal one joins it, so a shared
          // record shows everybody who holds it rather than whoever the loop
          // happened to reach first.
          if (value > best) {
            best = value;
            holders = [];
          }

          const player = players.find((p) => p.id === line.playerId);
          holders.push({
            playerName: player?.name ?? line.playerId,
            playerId: line.playerId,
            date: game.date,
            matchup: `${game.teams[0].name} vs ${game.teams[1].name}`,
          });
        }
      }

      // Games are stored newest first; a record reads better oldest first.
      holders.reverse();

      return holders.length > 0 ? { label, value: best, holders } : null;
    })
    .filter((record): record is SingleGameRecord => record !== null);
}

/** Played games only — forfeits and exhibitions are not part of the count. */
export function seasonSummary() {
  const played = games.filter(
    (game) => !game.isForfeit && game.teams.some((team) => team.players.length > 0),
  );
  const regular = played.filter((game) => competitionOf(game) === "regular");
  const playoff = played.filter((game) => competitionOf(game) === "playoff");

  const allLines = regular.flatMap((game) => [
    ...game.teams.flatMap((team) => team.players),
    ...(game.sharedPlayers?.players ?? []),
  ]);
  const totals = totalsFrom(allLines);

  const pointsScored = regular.reduce(
    (sum, game) => sum + game.teams.reduce((s, team) => s + (team.score ?? 0), 0),
    0,
  );

  return {
    gamesPlayed: played.length,
    regularSeasonGames: regular.length,
    playoffGames: playoff.length,
    pointsScored,
    pointsPerGame: regular.length ? (pointsScored / regular.length).toFixed(1) : "---",
    threePct: pct(totals.threePtMade, totals.threePtAtt),
    twosMade: totals.twoPtMade,
  };
}

export function latestGame(): Game | undefined {
  return games.find((game) => game.teams.some((team) => team.players.length > 0));
}

export interface TeamResult {
  game: Game;
  opponent: string;
  won: boolean;
  scored: number | null;
  allowed: number | null;
}

/** A team's regular season results, newest first. Forfeits count. */
export function teamResults(name: string): TeamResult[] {
  return games
    .filter(
      (game) =>
        competitionOf(game) === "regular" && game.teams.some((team) => team.name === name),
    )
    .sort(
      (a, b) =>
        Date.parse(b.date) - Date.parse(a.date) || b.gameNumber - a.gameNumber,
    )
    .map((game) => {
      const us = game.teams[0].name === name ? game.teams[0] : game.teams[1];
      const them = game.teams[0].name === name ? game.teams[1] : game.teams[0];
      return {
        game,
        opponent: them.name,
        won: game.winner === name,
        scored: us.score,
        allowed: them.score,
      };
    });
}

export interface TeamForm {
  scored: number;
  allowed: number;
  /** "Won 3", "Lost 2", or null before a first game. */
  streak: string | null;
  recent: TeamResult[];
}

export function teamForm(name: string): TeamForm {
  const results = teamResults(name);
  const first = results[0];
  let run = 0;
  while (first && results[run]?.won === first.won) run += 1;

  return {
    scored: results.reduce((sum, r) => sum + n(r.scored), 0),
    allowed: results.reduce((sum, r) => sum + n(r.allowed), 0),
    streak: first ? `${first.won ? "Won" : "Lost"} ${run}` : null,
    recent: results.slice(0, 5),
  };
}
