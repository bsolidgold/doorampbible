"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { games, type Game, type GamePlayerStats } from "@/data/games";
import { players } from "@/data/players";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";
import { TeamLogo } from "@/components/ndl/TeamLogo";
import { pointsOf } from "@/lib/stats";

function shots(made: number | null | undefined, att: number | null | undefined): string {
  if (made === null || made === undefined) return "—";
  return att === null || att === undefined ? String(made) : `${made}/${att}`;
}

function BoxScore({ lines }: { lines: GamePlayerStats[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[34rem] border-collapse text-[0.9375rem] tabular-nums">
        <thead>
          <tr className="border-b border-ndl-surface text-sm text-ndl-muted">
            <th scope="col" className="py-2 pr-3 text-left font-semibold">Player</th>
            {["PTS", "1PT", "2PT", "3PT", "FT", "AST", "BLK", "REB"].map((label) => (
              <th key={label} scope="col" className="px-2 py-2 text-center font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const player = players.find((p) => p.id === line.playerId);
            const name = player?.name ?? line.playerId;
            return (
              <tr key={line.playerId} className="border-b border-ndl-surface last:border-0">
                <th scope="row" className="py-2 pr-3 text-left font-semibold">
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <PlayerPhoto
                      player={player}
                      name={name}
                      sizes="32px"
                      className="h-8 w-8 rounded-full text-sm"
                    />
                    {player && !player.hidden ? (
                      <Link href={`/players/${player.id}`} className="hover:text-ndl-accent hover:underline">
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                  </span>
                </th>
                <td className="px-2 text-center font-bold">
                  {line.onePtMade === null ? "—" : pointsOf(line)}
                </td>
                <td className="px-2 text-center">{shots(line.onePtMade, line.onePtAtt)}</td>
                <td className="px-2 text-center">{shots(line.twoPtMade, line.twoPtAtt)}</td>
                <td className="px-2 text-center">{shots(line.threePtMade, line.threePtAtt)}</td>
                <td className="px-2 text-center">{shots(line.ftMade, line.ftAtt)}</td>
                <td className="px-2 text-center">{line.assists ?? "—"}</td>
                <td className="px-2 text-center">{line.blocks ?? "—"}</td>
                <td className="px-2 text-center">{line.rebounds ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function kindOf(game: Game): string | null {
  if (game.isAllStar) return "All-Star Game";
  if (game.isPlayoff) return "Playoffs";
  if (game.isForfeit) return "Forfeit";
  return null;
}

function GameRow({ game }: { game: Game }) {
  const [open, setOpen] = useState(false);
  const [a, b] = game.teams;
  const kind = kindOf(game);
  const panel = `box-${game.id}`;

  const side = (team: Game["teams"][number], mirrored: boolean) => {
    const won = game.winner === team.name;
    return (
      <span
        className={`flex min-w-0 items-center gap-2 sm:gap-3 ${
          mirrored ? "flex-row-reverse text-right" : ""
        } ${won ? "text-ndl-text" : "text-ndl-muted"}`}
      >
        <span className="max-sm:hidden">
          <TeamLogo name={team.name} size={48} />
        </span>
        <span className="sm:hidden">
          <TeamLogo name={team.name} size={34} />
        </span>
        <span className="font-display text-base leading-[1.05] sm:text-xl">{team.name}</span>
      </span>
    );
  };

  return (
    <li className="border-b border-ndl-surface">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panel}
        className="group grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-1 py-3 text-left transition-colors hover:bg-snow sm:gap-x-6 sm:px-3 sm:py-4"
      >
        <span className="col-span-4 flex flex-wrap items-center justify-center gap-x-3 text-sm text-ndl-muted">
          <span>{game.date}</span>
          {kind && (
            <span className={`font-semibold ${game.isForfeit ? "" : "text-ndl-accent"}`}>
              {game.round ?? kind}
            </span>
          )}
        </span>
        {side(a, true)}
        <span className="whitespace-nowrap font-display text-2xl tabular-nums sm:text-4xl">
          {a.score === null && b.score === null ? (
            <span className="text-base text-ndl-muted sm:text-lg">
              {game.isForfeit ? "Forfeit" : "No score"}
            </span>
          ) : (
            <>
              <span className={game.winner === a.name ? "" : "text-ndl-muted"}>{a.score ?? "?"}</span>
              <span className="mx-1 text-ndl-surface">–</span>
              <span className={game.winner === b.name ? "" : "text-ndl-muted"}>{b.score ?? "?"}</span>
            </>
          )}
        </span>
        {side(b, false)}
        <ChevronDown
          size={20}
          aria-hidden="true"
          className={`text-ndl-muted transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div id={panel} className="space-y-6 bg-snow px-3 py-5 sm:px-6 sm:py-6">
          <p className="font-semibold">
            {game.winner} win
            {game.isForfeit ? " by forfeit" : ""}
          </p>
          {game.notes && <p className="max-w-3xl leading-relaxed">{game.notes}</p>}

          {game.teams.some((team) => team.players.length > 0) &&
            game.teams.map((team) => (
              <div key={team.name}>
                <h4 className="mb-1 font-display text-xl">
                  {team.name}
                  {game.winner === team.name && <span className="text-ndl-accent">, winners</span>}
                </h4>
                <BoxScore lines={team.players} />
              </div>
            ))}

          {game.sharedPlayers && (
            <div>
              <h4 className="mb-1 font-display text-xl">{game.sharedPlayers.label}</h4>
              {game.sharedPlayers.note && (
                <p className="mb-2 max-w-3xl text-ndl-muted">{game.sharedPlayers.note}</p>
              )}
              <BoxScore lines={game.sharedPlayers.players} />
            </div>
          )}

          {game.newsSlug && (
            <Link
              href={`/news/${game.newsSlug}`}
              className="inline-block font-semibold text-ndl-accent underline-offset-4 hover:underline"
            >
              Read the recap
            </Link>
          )}
        </div>
      )}
    </li>
  );
}

const byDate = (a: Game, b: Game) =>
  Date.parse(b.date) - Date.parse(a.date) || b.gameNumber - a.gameNumber;

/** Every game on record, newest first, each opening into its full box score. */
export function GameArchive() {
  const seasons = [...new Set(games.map((game) => game.season))].sort(
    (a, b) => Number(b) - Number(a),
  );

  if (games.length === 0) return <p className="text-ndl-muted">No games have been recorded yet.</p>;

  return (
    <div className="space-y-10">
      {seasons.map((season) => {
        const all = games.filter((game) => game.season === season).sort(byDate);
        const counted = all.filter((game) => !game.isAllStar).length;
        return (
          <div key={season}>
            <h3 className="font-semibold text-ndl-muted">
              {season} season: {counted} game{counted === 1 ? "" : "s"}
              {counted !== all.length && " and the All-Star Game"}
            </h3>
            <ul className="mt-2 border-t-2 border-navy">
              {all.map((game) => (
                <GameRow key={game.id} game={game} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
