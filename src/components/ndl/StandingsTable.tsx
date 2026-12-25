import { Team } from "@/data/standings";
import { TeamLogo } from "@/components/ndl/TeamLogo";
import { teamForm } from "@/lib/stats";

interface StandingsTableProps {
  teams: Team[];
  /** The short version for the home page: record and points only. */
  compact?: boolean;
}

function hasPlayed(team: Team): boolean {
  return team.wins + team.losses > 0;
}

function points(team: Team): number {
  return team.wins * 2 - team.losses;
}

function signed(value: number): string {
  if (value > 0) return `+${value}`;
  return value < 0 ? `−${Math.abs(value)}` : "0";
}

export function sortStandings(teams: Team[]): Team[] {
  const rank = (team: Team) => (hasPlayed(team) ? points(team) : -Infinity);
  return [...teams].sort((a, b) => rank(b) - rank(a));
}

function winPct(team: Team): string {
  if (!hasPlayed(team)) return "—";
  return (team.wins / (team.wins + team.losses)).toFixed(3).replace(/^0/, "");
}

export function StandingsTable({ teams, compact = false }: StandingsTableProps) {
  const sorted = sortStandings(teams);
  const head = "pb-3 px-1.5 sm:px-3 text-center text-sm font-semibold text-ndl-muted";
  const cell = "px-1.5 sm:px-3 text-center tabular-nums";
  const wide = compact ? "hidden" : "hidden md:table-cell";

  return (
    <table className="w-full border-collapse">
      <thead>
        <tr className="border-b-2 border-navy">
          <th scope="col" className={`${head} pl-0 text-left sm:pl-0`}>
            Team
          </th>
          <th scope="col" className={head}>
            <abbr title="Wins" className="no-underline">W</abbr>
          </th>
          <th scope="col" className={head}>
            <abbr title="Losses" className="no-underline">L</abbr>
          </th>
          <th scope="col" className={compact ? "hidden" : `${head} hidden sm:table-cell`}>
            Win %
          </th>
          <th scope="col" className={`${head} ${wide}`}>Scored</th>
          <th scope="col" className={`${head} ${wide}`}>Allowed</th>
          <th scope="col" className={`${head} ${wide}`}>Streak</th>
          <th scope="col" className={`${head} pr-0 text-right sm:pr-0`}>Points</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((team, i) => {
          const form = teamForm(team.name);
          return (
            <tr key={team.name} className="border-b border-ndl-surface">
              <th scope="row" className={`text-left ${compact ? "py-2" : "py-3 sm:py-4"}`}>
                <span className="flex items-center gap-2.5 sm:gap-4">
                  <span className="w-4 flex-shrink-0 text-center font-semibold tabular-nums text-ndl-muted">
                    {i + 1}
                  </span>
                  {!compact && (
                    <span className="max-sm:hidden">
                      <TeamLogo name={team.name} size={88} />
                    </span>
                  )}
                  <span className={compact ? "" : "sm:hidden"}>
                    <TeamLogo name={team.name} size={compact ? 52 : 60} />
                  </span>
                  <span
                    className={`font-display leading-[1.02] ${
                      compact ? "text-xl sm:text-2xl" : "text-xl sm:text-3xl"
                    }`}
                  >
                    {team.name}
                  </span>
                </span>
              </th>
              <td className={`${cell} text-lg font-semibold sm:text-xl`}>{team.wins}</td>
              <td className={`${cell} text-lg text-ndl-muted sm:text-xl`}>{team.losses}</td>
              <td className={compact ? "hidden" : `${cell} hidden text-lg text-ndl-muted sm:table-cell`}>
                {winPct(team)}
              </td>
              <td className={`${cell} ${wide} text-lg text-ndl-muted`}>{form.scored}</td>
              <td className={`${cell} ${wide} text-lg text-ndl-muted`}>{form.allowed}</td>
              <td className={`${cell} ${wide} whitespace-nowrap text-ndl-muted`}>
                {form.streak ?? "—"}
              </td>
              <td className={`${cell} pr-0 text-right sm:pr-0`}>
                <span className={`font-display ${compact ? "text-2xl" : "text-3xl sm:text-4xl"}`}>
                  {hasPlayed(team) ? signed(points(team)) : "—"}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
