import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";
import { TeamLogo } from "@/components/ndl/TeamLogo";
import { players } from "@/data/players";
import { getTeam } from "@/data/teams";
import { appearances, pct, perGame, pointsOf, totalsFor, type StatLine } from "@/lib/stats";

export function generateStaticParams() {
  return players.map((player) => ({ id: player.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const player = players.find((p) => p.id === id);
  return { title: player ? `${player.name} — NDL Dooramp` : "Player — NDL Dooramp" };
}

/** One competition's career line: the three figures that matter, then the rest. */
function Splits({ title, totals }: { title: string; totals: StatLine }) {
  if (totals.games === 0) return null;

  const big: [string, string][] = [
    ["Games", String(totals.games)],
    ["Points", String(totals.points)],
    ["Points a game", perGame(totals.points, totals.games)],
  ];
  const cells: [string, string, string?][] = [
    ["1PT", `${totals.onePtMade}/${totals.onePtAtt}`, pct(totals.onePtMade, totals.onePtAtt)],
    ["2PT", `${totals.twoPtMade}/${totals.twoPtAtt}`, pct(totals.twoPtMade, totals.twoPtAtt)],
    ["3PT", `${totals.threePtMade}/${totals.threePtAtt}`, pct(totals.threePtMade, totals.threePtAtt)],
    ["FT", `${totals.ftMade}/${totals.ftAtt}`, pct(totals.ftMade, totals.ftAtt)],
    ["AST", String(totals.assists)],
    ["BLK/STL", String(totals.blocks)],
    ["REB", String(totals.rebounds)],
  ];

  return (
    <section className="grid items-start gap-x-10 gap-y-5 border-t-2 border-navy py-6 lg:grid-cols-[11rem_minmax(0,1fr)_minmax(0,1.5fr)]">
      <h3 className="font-display text-2xl leading-none">{title}</h3>
      <dl className="grid grid-cols-3 gap-4">
        {big.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-ndl-muted">{label}</dt>
            <dd className="font-display text-5xl leading-none tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-7">
        {cells.map(([label, value, share]) => (
          <div key={label} className="flex flex-col-reverse justify-end">
            <dt className="text-sm text-ndl-muted">
              {label}
              {share && share !== "---" && <span className="block">{share}</span>}
            </dt>
            <dd className="text-xl font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const present = (value: string | undefined) => Boolean(value) && value !== "---";

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = players.find((p) => p.id === id);
  if (!player) notFound();

  const log = appearances(player.id);
  const regular = totalsFor(player.id, "regular");
  const playoff = totalsFor(player.id, "playoff");
  const allstar = totalsFor(player.id, "allstar");
  const best = log.reduce<number>((max, a) => Math.max(max, a.points), 0);
  const team = getTeam(player.team);
  const retired = player.status === "retired";
  const status = player.injured ? "Injured" : retired ? "Retired" : "Active";

  return (
    <>
      <header className="text-white" style={{ backgroundColor: team?.color ?? "#0a1d4d" }}>
        <div className="shell py-8 sm:py-12">
          <Link
            href="/stats"
            className="font-semibold text-white/85 underline-offset-4 hover:underline focus-visible:outline-white"
          >
            All players
          </Link>
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-10">
            <PlayerPhoto
              player={player}
              priority
              sizes="(min-width: 640px) 288px, 192px"
              className="h-48 w-48 rounded border-4 border-white text-7xl sm:h-64 sm:w-64 lg:h-72 lg:w-72"
            />
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-5xl leading-[0.92] sm:text-7xl lg:text-8xl">
                {player.name}
              </h1>
              <p className="mt-4 text-lg text-white/90">
                {player.team ?? (retired ? "Retired" : "2027 draft applicant")}
                {player.isCaptain && ", captain"}
              </p>
              <p className="text-lg text-white/90">
                {log.length} career game{log.length === 1 ? "" : "s"}
                {best > 0 && <>, career high {best}</>}
              </p>
            </div>
            {team && <TeamLogo name={team.name} size={208} className="max-lg:hidden" />}
          </div>
        </div>
      </header>

      <div className="shell py-10 sm:py-14">
        {player.injured && (
          <div className="mb-10 rounded bg-flag px-5 py-5 text-white sm:px-7">
            <p className="font-display text-3xl leading-none">
              Injured{player.injuryNote ? `: ${player.injuryNote}` : ""}
            </p>
            {player.injuryDetail && (
              <p className="mt-2 max-w-3xl leading-relaxed">{player.injuryDetail}</p>
            )}
          </div>
        )}

        <div className={present(player.description) ? "grid gap-x-14 gap-y-8 lg:grid-cols-[1.4fr_1fr]" : ""}>
          {present(player.description) && (
            <p className="max-w-2xl text-xl leading-relaxed">{player.description}</p>
          )}
          <dl
            className={
              present(player.description) ? "space-y-4" : "grid gap-x-10 gap-y-4 sm:grid-cols-[auto_auto_1fr]"
            }
          >
            {(
              [
                ["Status", status],
                ["Nicknames", player.nicknames],
                ["Accolades", player.accolades],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt className="text-ndl-muted">{label}</dt>
                <dd className="font-semibold">{present(value) ? value : "None yet"}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-14">
          <SectionHeader title="Career splits" subtitle="Built from every box score on the site." />
          <Splits title="Regular season" totals={regular} />
          <Splits title="Playoffs" totals={playoff} />
          <Splits title="All-Star" totals={allstar} />
          {regular.games + playoff.games + allstar.games === 0 && (
            <p className="text-ndl-muted">No games played yet.</p>
          )}
        </div>

        <div className="mt-14">
          <SectionHeader title="Game log" />
          {log.length === 0 ? (
            <p className="text-ndl-muted">Nothing to show until this player takes the court.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[46rem] border-collapse tabular-nums">
                <thead>
                  <tr className="border-b-2 border-navy text-left text-sm text-ndl-muted">
                    <th scope="col" className="py-2.5 pr-3 font-semibold">Opponent</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold">Result</th>
                    {["PTS", "1PT", "2PT", "3PT", "FT", "AST", "BLK", "REB"].map((label) => (
                      <th key={label} scope="col" className="px-2 py-2.5 text-center font-semibold">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {log.map((a, i) => (
                    <tr key={`${a.game.id}-${i}`} className="border-b border-ndl-surface">
                      <td className="py-2.5 pr-3">
                        <span className="flex items-center gap-3">
                          <TeamLogo name={a.opponent} size={44} />
                          <span>
                            <span className="block whitespace-nowrap font-semibold">{a.opponent}</span>
                            <span className="block whitespace-nowrap text-sm text-ndl-muted">
                              {a.game.date}
                              {a.game.isPlayoff && ", playoffs"}
                              {a.game.isAllStar && ", All-Star Game"}
                            </span>
                          </span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5">
                        {a.teamScore === null ? (
                          <span className="text-ndl-muted">—</span>
                        ) : (
                          <span className={a.won ? "font-semibold" : "text-ndl-muted"}>
                            {a.won ? "Won" : "Lost"} {a.teamScore}–{a.opponentScore}
                          </span>
                        )}
                      </td>
                      <td className="px-2 text-center font-display text-2xl">{pointsOf(a.line)}</td>
                      {[
                        `${a.line.onePtMade ?? 0}/${a.line.onePtAtt ?? 0}`,
                        `${a.line.twoPtMade ?? 0}/${a.line.twoPtAtt ?? 0}`,
                        `${a.line.threePtMade ?? 0}/${a.line.threePtAtt ?? 0}`,
                        `${a.line.ftMade ?? 0}/${a.line.ftAtt ?? 0}`,
                        String(a.line.assists ?? 0),
                        String(a.line.blocks ?? 0),
                        String(a.line.rebounds ?? 0),
                      ].map((value, column) => (
                        <td key={column} className="px-2 text-center">
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
