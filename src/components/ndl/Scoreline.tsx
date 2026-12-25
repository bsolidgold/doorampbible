import type { Game } from "@/data/games";
import { TeamLogo } from "@/components/ndl/TeamLogo";

/** One finished game, set like a scoreboard. */
export function Scoreline({ game }: { game: Game }) {
  const [a, b] = game.teams;
  const played = a.score !== null || b.score !== null;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
      {[a, b].map((team, i) => (
        <div
          key={team.name}
          className={`flex flex-col items-center gap-2 text-center ${i === 1 ? "order-3" : "order-1"}`}
        >
          <span className="max-sm:hidden">
            <TeamLogo name={team.name} size={132} />
          </span>
          <span className="sm:hidden">
            <TeamLogo name={team.name} size={84} />
          </span>
          <span
            className={`font-display text-lg leading-none sm:text-2xl ${
              game.winner === team.name ? "" : "text-ndl-muted"
            }`}
          >
            {team.name}
          </span>
        </div>
      ))}
      <p className="order-2 font-display text-5xl leading-none tabular-nums sm:text-8xl">
        {played ? (
          <>
            <span className={game.winner === a.name ? "" : "text-ndl-muted"}>{a.score ?? "—"}</span>
            <span className="mx-1.5 text-ndl-surface sm:mx-3">–</span>
            <span className={game.winner === b.name ? "" : "text-ndl-muted"}>{b.score ?? "—"}</span>
          </>
        ) : (
          <span className="text-3xl">Forfeit</span>
        )}
      </p>
    </div>
  );
}
