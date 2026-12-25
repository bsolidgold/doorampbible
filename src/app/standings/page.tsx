import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ndl/PageHeader";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { StandingsTable, sortStandings } from "@/components/ndl/StandingsTable";
import { TeamLogo } from "@/components/ndl/TeamLogo";
import { players } from "@/data/players";
import { standings } from "@/data/standings";
import { getTeam } from "@/data/teams";
import { teamForm } from "@/lib/stats";

export const metadata: Metadata = { title: "Standings — NDL Dooramp" };

export default function StandingsPage() {
  return (
    <>
      <PageHeader title="2026 NDL season" intro="Team standings for the current season." />

      <div className="shell py-10 sm:py-14">
        <h2 className="sr-only">Team standings</h2>
        <StandingsTable teams={standings} />
        <p className="mt-4 text-ndl-muted">
          A win is worth two points and a loss takes one away. Forfeits count as results.
        </p>

        <div className="mt-16">
          <SectionHeader title="The teams" subtitle="Rosters, captains and the last five results." />
          <div className="grid gap-5 md:grid-cols-2">
            {sortStandings(standings).map((team, i) => {
              const roster = players
                .filter((p) => p.team === team.name && !p.hidden && p.status === "active")
                .sort((a, b) => Number(b.isCaptain ?? false) - Number(a.isCaptain ?? false));
              const { recent } = teamForm(team.name);
              return (
                <section
                  key={team.name}
                  className={`flex flex-col rounded p-6 text-white sm:p-7 ${i === 0 ? "md:col-span-2" : ""}`}
                  style={{ backgroundColor: getTeam(team.name)?.color }}
                >
                  <div className="flex items-center gap-5">
                    <TeamLogo name={team.name} size={128} />
                    <div>
                      <h3 className="font-display text-3xl leading-[0.98] sm:text-4xl">{team.name}</h3>
                      <p className="mt-1 font-display text-2xl tabular-nums text-white/85">
                        {team.wins}–{team.losses}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-5 grid flex-1 content-start gap-x-6 sm:grid-cols-2">
                    {roster.map((player) => (
                      <li key={player.id}>
                        <Link
                          href={`/players/${player.id}`}
                          className="inline-block py-1.5 font-semibold underline-offset-4 hover:underline focus-visible:outline-white"
                        >
                          {player.name}
                          {player.isCaptain && (
                            <span className="font-normal text-white/85">, captain</span>
                          )}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {recent.length > 0 && (
                    <ul className="mt-5 border-t border-white/30 pt-4 text-[0.9375rem]">
                      {recent.map(({ game, opponent, won, scored, allowed }) => (
                        <li key={game.id} className="flex justify-between gap-4 py-0.5">
                          <span>
                            {won ? "Beat" : "Lost to"} {opponent}
                          </span>
                          <span className="whitespace-nowrap font-semibold tabular-nums">
                            {scored === null || allowed === null
                              ? game.isForfeit
                                ? "Forfeit"
                                : "No score"
                              : `${scored}–${allowed}`}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
