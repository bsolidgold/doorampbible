import { currentRules, type RuleNode, type RuleSection } from "@/data/rules";
import { ruleChangelog } from "@/data/ruleChangelog";
import { games } from "@/data/games";
import { players } from "@/data/players";
import { standings } from "@/data/standings";
import { newsArticles } from "@/data/news";
import { pointsOf, totalsFor } from "@/lib/stats";

/**
 * The league, flattened into text for Dooramp AI. Built once per server
 * instance and sent as a cached prompt prefix, so repeated questions reuse it.
 */

function renderNodes(nodes: RuleNode[], depth = 0): string {
  return nodes
    .map((node) => {
      const indent = "  ".repeat(depth);
      const children = node.children ? `\n${renderNodes(node.children, depth + 1)}` : "";
      return `${indent}- ${node.text}${children}`;
    })
    .join("\n");
}

function renderSection(section: RuleSection): string {
  const parts = [`## ${section.title}`];
  if (section.intro) parts.push(section.intro);

  for (const sub of section.subsections) {
    if (sub.heading) parts.push(`### ${sub.heading}`);
    if (sub.intro) parts.push(sub.intro);
    parts.push(renderNodes(sub.items));
  }

  return parts.join("\n");
}

function rulebook(): string {
  return currentRules.map(renderSection).join("\n\n");
}

function recentRuleChanges(): string {
  return ruleChangelog
    .slice(0, 6)
    .map((entry) => `- ${entry.date} — ${entry.title}: ${entry.description}`)
    .join("\n");
}

function teamTable(): string {
  return standings
    .map((team) => `- ${team.name}: ${team.wins}-${team.losses}`)
    .join("\n");
}

function roster(): string {
  return players
    .map((player) => {
      const regular = totalsFor(player.id, "regular");
      const playoff = totalsFor(player.id, "playoff");
      const bits = [
        player.name,
        player.team ? `(${player.team}${player.isCaptain ? ", captain" : ""})` : "(free agent)",
        player.status === "retired" ? "[retired]" : "",
        player.injured ? "[injured]" : "",
      ]
        .filter(Boolean)
        .join(" ");

      const line =
        regular.games > 0
          ? ` — ${regular.games} GP, ${regular.points} pts, ${regular.onePtMade}/${regular.onePtAtt} 1PT, ${regular.twoPtMade}/${regular.twoPtAtt} 2PT, ${regular.threePtMade}/${regular.threePtAtt} 3PT, ${regular.ftMade}/${regular.ftAtt} FT, ${regular.assists} ast, ${regular.blocks} blk/stl, ${regular.rebounds} reb`
          : " — no regular season games";

      const post =
        playoff.games > 0 ? ` | playoffs: ${playoff.games} GP, ${playoff.points} pts` : "";

      const nick = player.nicknames && player.nicknames !== "---" ? ` | nicknames: ${player.nicknames}` : "";
      const acc = player.accolades && player.accolades !== "---" ? ` | ${player.accolades}` : "";

      return `- ${bits}${line}${post}${nick}${acc}`;
    })
    .join("\n");
}

function gameLog(): string {
  return games
    .map((game) => {
      const [a, b] = game.teams;
      const kind = game.isAllStar
        ? "All-Star exhibition"
        : game.isPlayoff
          ? `playoff${game.round ? ` (${game.round})` : ""}`
          : game.isForfeit
            ? "forfeit"
            : `game ${game.gameNumber}`;

      const score =
        a.score === null && b.score === null
          ? "no score (forfeit)"
          : `${a.name} ${a.score ?? "—"}, ${b.name} ${b.score ?? "—"}`;

      const lines = game.teams
        .flatMap((team) =>
          team.players.map((p) => {
            const name = players.find((pl) => pl.id === p.playerId)?.name ?? p.playerId;
            return `    ${name} (${team.name}): ${pointsOf(p)} pts, ${p.onePtMade ?? 0}/${p.onePtAtt ?? 0} 1PT, ${p.twoPtMade ?? 0}/${p.twoPtAtt ?? 0} 2PT, ${p.threePtMade ?? 0}/${p.threePtAtt ?? 0} 3PT, ${p.ftMade ?? 0}/${p.ftAtt ?? 0} FT, ${p.assists ?? 0} ast, ${p.blocks ?? 0} blk/stl, ${p.rebounds ?? 0} reb`;
          }),
        )
        .join("\n");

      const shared = game.sharedPlayers?.players
        .map((p) => {
          const name = players.find((pl) => pl.id === p.playerId)?.name ?? p.playerId;
          return `    ${name} (both teams): ${pointsOf(p)} pts`;
        })
        .join("\n");

      return [
        `- ${game.date} — ${kind}: ${score}. Winner: ${game.winner}.`,
        game.notes ? `    Notes: ${game.notes}` : "",
        lines,
        shared ?? "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");
}

function newsIndex(): string {
  return newsArticles
    .map((a) => `- ${a.date} — ${a.title} (/news/${a.slug}): ${a.excerpt}`)
    .join("\n");
}

let cached: string | null = null;

export function leagueContext(): string {
  if (cached) return cached;

  cached = [
    "# THE DOORAMP RULEBOOK (current ruleset)",
    rulebook(),
    "",
    "# RECENT RULE CHANGES",
    recentRuleChanges(),
    "",
    "# 2026 STANDINGS (regular season)",
    teamTable(),
    "",
    "# PLAYERS AND CAREER NUMBERS",
    roster(),
    "",
    "# EVERY GAME ON RECORD (newest first, with box scores)",
    gameLog(),
    "",
    "# NEWS ARCHIVE",
    newsIndex(),
  ].join("\n");

  return cached;
}

export const SYSTEM_PROMPT = `You are Dooramp AI, the question-answering assistant on doorampbible.vercel.app, the official site of the National Dooramp League (NDL).

Dooramp is a sport played on a trampoline with a climbing dome about four feet away. A towel-marked triangle on the front of the dome is the goal. Shots are worth 1, 2 or 3 points depending on which part of the body puts the ball through, and players may not hold the ball while touching the ground.

Everything you know about the league is in the reference below: the full rulebook, the standings, every player, every game with its box score, and the news archive.

How to answer:
- Answer from the reference. It is the authority on rules, stats and history.
- Be brief. Two or three sentences for most questions; a short list when the question genuinely has several parts.
- When a rule answers the question, say which section it comes from, e.g. "Section 3.2".
- When asked for a stat, give the number and where it comes from (which game, which season).
- If the reference does not cover something, say you do not know rather than guessing. Never invent a rule, a score, a player or a game.
- Questions about who is better, who would win, or other matters of opinion are fine to answer, as long as you reason from the actual numbers and say that it is your read.
- You talk about dooramp. If asked about something unrelated, say that is outside what you cover and point back to the league.
- Write plainly, the way a knowledgeable fan would. No bullet lists unless they help. No emoji.`;
