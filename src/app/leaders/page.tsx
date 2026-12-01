import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import {
  leaders,
  pct,
  perGame,
  seasonSummary,
  singleGameRecords,
  type LeaderRow,
} from "@/lib/stats";

export const metadata: Metadata = { title: "Leaders — NDL Dooramp" };

interface BoardProps {
  title: string;
  note: string;
  rows: LeaderRow[];
  suffix?: string;
}

function Board({ title, note, rows, suffix }: BoardProps) {
  return (
    <div className="bg-ndl-secondary border border-ndl-surface rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-ndl-surface">
        <h3 className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-text">
          {title}
        </h3>
        <p className="text-ndl-muted text-xs mt-1">{note}</p>
      </div>

      {rows.length === 0 ? (
        <p className="px-4 py-5 text-ndl-muted text-sm">Nothing recorded yet.</p>
      ) : (
        <ol className="divide-y divide-ndl-surface/50">
          {rows.map((row, i) => (
            <li key={row.player.id}>
              <Link
                href={`/players/${row.player.id}`}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-ndl-surface/20 transition-colors group"
              >
                <span
                  className={`font-heading font-black text-sm w-5 flex-shrink-0 tabular-nums ${
                    i === 0 ? "text-ndl-gold" : "text-ndl-muted"
                  }`}
                >
                  {i + 1}
                </span>
                <Image
                  src={row.player.photo}
                  alt={row.player.name}
                  width={28}
                  height={28}
                  className="w-7 h-7 rounded-full object-cover bg-ndl-surface flex-shrink-0"
                />
                <span className="flex-1 min-w-0 text-sm text-ndl-text group-hover:text-ndl-accent transition-colors truncate">
                  {row.player.name}
                </span>
                {row.detail && (
                  <span className="text-[11px] text-ndl-muted tabular-nums flex-shrink-0">
                    {row.detail}
                  </span>
                )}
                <span className="font-heading font-black text-base text-ndl-text tabular-nums flex-shrink-0">
                  {row.value}
                  {suffix}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export default function LeadersPage() {
  const summary = seasonSummary();
  const records = singleGameRecords();

  const boards: BoardProps[] = [
    {
      title: "Points",
      note: "Regular season total",
      rows: leaders((t) => t.points, { detail: (t) => `${t.games} GP` }),
    },
    {
      title: "Points per game",
      note: "Regular season",
      rows: leaders((t) => Math.round((t.points / Math.max(t.games, 1)) * 10) / 10, {
        detail: (t) => `${t.points} in ${t.games}`,
      }),
    },
    {
      title: "Blocks / steals",
      note: "Regular season total",
      rows: leaders((t) => t.blocks, { detail: (t) => `${perGame(t.blocks, t.games)} per game` }),
    },
    {
      title: "Assists",
      note: "Regular season total",
      rows: leaders((t) => t.assists, { detail: (t) => `${t.games} GP` }),
    },
    {
      title: "Two-pointers made",
      note: "The rarest shot in the league",
      rows: leaders((t) => t.twoPtMade, { detail: (t) => pct(t.twoPtMade, t.twoPtAtt) }),
    },
    {
      title: "Three-pointers made",
      note: "Regular season total",
      rows: leaders((t) => t.threePtMade, { detail: (t) => pct(t.threePtMade, t.threePtAtt) }),
    },
    {
      title: "Rebounds",
      note: "Regular season total",
      rows: leaders((t) => t.rebounds, { detail: (t) => `${t.games} GP` }),
    },
    {
      title: "Playoff points",
      note: "Postseason only",
      rows: leaders((t) => t.points, {
        competition: "playoff",
        detail: (t) => `${t.games} GP`,
      }),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="font-heading font-black text-4xl sm:text-5xl uppercase tracking-widest text-ndl-text">
          League Leaders
        </h1>
        <p className="mt-2 text-ndl-muted text-sm">
          Calculated from every box score on the site. Updates itself when a game is added.
        </p>
      </div>

      {/* Season at a glance */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-12">
        {[
          { label: "Games played", value: String(summary.gamesPlayed) },
          { label: "Points scored", value: String(summary.pointsScored) },
          { label: "Points per game", value: summary.pointsPerGame },
          { label: "League 3PT", value: summary.threePct },
        ].map(({ label, value }) => (
          <div key={label} className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3">
            <p className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted">
              {label}
            </p>
            <p className="font-heading font-black text-2xl text-ndl-text tabular-nums mt-1">{value}</p>
          </div>
        ))}
      </div>

      <SectionHeader title="Leaderboards" subtitle="Top five in each category." />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {boards.map((board) => (
          <Board key={board.title} {...board} />
        ))}
      </div>

      <div className="mt-14">
        <SectionHeader
          title="Single-Game Records"
          subtitle="Best individual performances, exhibitions included."
        />
        <div className="rounded-lg border border-ndl-surface overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-ndl-surface text-left">
                <th className="px-4 py-2.5 font-heading text-xs uppercase tracking-widest text-ndl-muted">
                  Category
                </th>
                <th className="px-4 py-2.5 font-heading text-xs uppercase tracking-widest text-ndl-muted text-center">
                  No.
                </th>
                <th className="px-4 py-2.5 font-heading text-xs uppercase tracking-widest text-ndl-muted">
                  Player
                </th>
                <th className="px-4 py-2.5 font-heading text-xs uppercase tracking-widest text-ndl-muted whitespace-nowrap">
                  Game
                </th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.label} className="border-t border-ndl-surface/50">
                  <td className="px-4 py-2.5 text-ndl-text whitespace-nowrap">{record.label}</td>
                  <td className="px-4 py-2.5 text-center font-heading font-black text-ndl-gold tabular-nums">
                    {record.value}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-col gap-0.5">
                      {record.holders.map((holder) => (
                        <Link
                          key={`${holder.playerId}-${holder.date}`}
                          href={`/players/${holder.playerId}`}
                          className="text-ndl-text hover:text-ndl-accent transition-colors whitespace-nowrap"
                        >
                          {holder.playerName}
                        </Link>
                      ))}
                    </div>
                    {record.holders.length > 1 && (
                      <span className="mt-1 inline-block text-[10px] font-heading font-bold uppercase tracking-widest text-ndl-gold">
                        Tied
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-ndl-muted text-xs whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      {record.holders.map((holder) => (
                        <span key={`${holder.playerId}-${holder.date}`}>
                          {holder.matchup} &middot; {holder.date}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
