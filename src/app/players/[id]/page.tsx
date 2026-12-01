import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { players } from "@/data/players";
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

function Splits({ title, totals }: { title: string; totals: StatLine }) {
  if (totals.games === 0) return null;

  const cells: [string, string][] = [
    ["GP", String(totals.games)],
    ["PTS", String(totals.points)],
    ["PPG", perGame(totals.points, totals.games)],
    ["1PT", `${totals.onePtMade}/${totals.onePtAtt}`],
    ["1PT%", pct(totals.onePtMade, totals.onePtAtt)],
    ["2PT", `${totals.twoPtMade}/${totals.twoPtAtt}`],
    ["3PT", `${totals.threePtMade}/${totals.threePtAtt}`],
    ["FT", `${totals.ftMade}/${totals.ftAtt}`],
    ["AST", String(totals.assists)],
    ["BLK/STL", String(totals.blocks)],
    ["REB", String(totals.rebounds)],
  ];

  return (
    <div className="mb-8">
      <h3 className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-gold mb-3">
        {title}
      </h3>
      <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2">
        {cells.map(([label, value]) => (
          <div key={label} className="bg-ndl-secondary border border-ndl-surface rounded px-2 py-2 text-center">
            <p className="text-[9px] font-heading font-semibold uppercase tracking-widest text-ndl-muted">
              {label}
            </p>
            <p className="font-heading font-black text-sm text-ndl-text tabular-nums mt-1">{value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const player = players.find((p) => p.id === id);
  if (!player) notFound();

  const log = appearances(player.id);
  const regular = totalsFor(player.id, "regular");
  const playoff = totalsFor(player.id, "playoff");
  const allstar = totalsFor(player.id, "allstar");
  const best = log.reduce<number>((max, a) => Math.max(max, a.points), 0);

  const facts: [string, string][] = [
    ["Team", player.team ?? "Free agent"],
    ["Status", player.injured ? "Injured" : player.status === "retired" ? "Retired" : "Active"],
    ["Nicknames", player.nicknames],
    ["Accolades", player.accolades],
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <Link
        href="/stats"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-text transition-colors"
      >
        ← Back to Stats
      </Link>

      {/* Header */}
      <header className="mt-6 mb-10 flex flex-col sm:flex-row gap-6 items-start">
        <Image
          src={player.photo}
          alt={player.name}
          width={160}
          height={160}
          className="w-32 h-32 sm:w-40 sm:h-40 rounded-lg object-cover border-2 border-ndl-surface bg-ndl-primary flex-shrink-0"
        />

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading font-black text-3xl sm:text-5xl uppercase tracking-wide text-ndl-text leading-none">
              {player.name}
            </h1>
            {player.isCaptain && (
              <span className="text-[10px] font-heading font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-ndl-accent/20 text-ndl-accent">
                Captain
              </span>
            )}
            {player.injured && (
              <span className="text-xs font-heading font-black uppercase tracking-wider px-3 py-1 rounded-full bg-ndl-accent/25 text-ndl-accent border border-ndl-accent/60">
                ✚ Injured
              </span>
            )}
          </div>

          <p className="mt-2 text-ndl-muted text-sm">
            {player.team ?? "Free agent"} &middot; {log.length} career game
            {log.length === 1 ? "" : "s"}
            {best > 0 && <> &middot; career high {best}</>}
          </p>

          {player.description && player.description !== "---" && (
            <p className="mt-4 text-ndl-text text-sm leading-relaxed max-w-prose">
              {player.description}
            </p>
          )}

          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted">
                  {label}
                </dt>
                <dd className="text-ndl-text">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <SectionHeader title="Career Splits" subtitle="Built from every box score on the site." />
      <Splits title="Regular season" totals={regular} />
      <Splits title="Playoffs" totals={playoff} />
      <Splits title="All-Star" totals={allstar} />
      {regular.games + playoff.games + allstar.games === 0 && (
        <p className="text-ndl-muted text-sm mb-8">No games played yet.</p>
      )}

      <SectionHeader title="Game Log" />
      {log.length === 0 ? (
        <p className="text-ndl-muted text-sm">Nothing to show until this player takes the court.</p>
      ) : (
        <div className="rounded-lg border border-ndl-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ndl-surface text-left">
                {["Date", "Opponent", "Result", "PTS", "1PT", "2PT", "3PT", "FT", "AST", "BLK", "REB"].map(
                  (head) => (
                    <th
                      key={head}
                      className="px-3 py-2.5 font-heading text-[10px] uppercase tracking-widest text-ndl-muted whitespace-nowrap"
                    >
                      {head}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {log.map((a, i) => (
                <tr key={`${a.game.id}-${i}`} className="border-t border-ndl-surface/50">
                  <td className="px-3 py-2.5 text-ndl-muted whitespace-nowrap">{a.game.date}</td>
                  <td className="px-3 py-2.5 text-ndl-text whitespace-nowrap">
                    {a.opponent}
                    {a.game.isPlayoff && (
                      <span className="ml-2 text-[9px] font-heading font-bold uppercase tracking-wider text-ndl-gold">
                        Playoff
                      </span>
                    )}
                    {a.game.isAllStar && (
                      <span className="ml-2 text-[9px] font-heading font-bold uppercase tracking-wider text-ndl-accent">
                        All-Star
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {a.teamScore === null ? (
                      <span className="text-ndl-muted">—</span>
                    ) : (
                      <span className={a.won ? "text-ndl-gold" : "text-ndl-muted"}>
                        {a.won ? "W" : "L"} {a.teamScore}–{a.opponentScore}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-center font-heading font-black text-ndl-text tabular-nums">
                    {pointsOf(a.line)}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.onePtMade ?? 0}/{a.line.onePtAtt ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.twoPtMade ?? 0}/{a.line.twoPtAtt ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.threePtMade ?? 0}/{a.line.threePtAtt ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.ftMade ?? 0}/{a.line.ftAtt ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.assists ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.blocks ?? 0}
                  </td>
                  <td className="px-3 py-2.5 text-center text-ndl-muted tabular-nums">
                    {a.line.rebounds ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
