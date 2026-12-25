import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";
import {
  leaders,
  pct,
  perGame,
  seasonSummary,
  singleGameRecords,
  type LeaderRow,
} from "@/lib/stats";

interface BoardProps {
  title: string;
  note: string;
  rows: LeaderRow[];
}

/** First place gets the photograph, everyone chasing gets a line and a bar. */
export function LeaderBoard({ title, note, rows, large }: BoardProps & { large?: boolean }) {
  const [first, ...rest] = rows;

  return (
    <section>
      <h3 className={`font-display leading-none ${large ? "text-3xl sm:text-4xl" : "text-2xl"}`}>
        {title}
      </h3>
      <p className="mt-1 text-[0.9375rem] text-ndl-muted">{note}</p>

      {!first ? (
        <p className="mt-4 border-t-2 border-navy pt-4 text-ndl-muted">Nothing recorded yet.</p>
      ) : (
        <div className="mt-3 border-t-2 border-navy">
          <Link
            href={`/players/${first.player.id}`}
            className="group flex items-center gap-4 py-4"
          >
            <PlayerPhoto
              player={first.player}
              sizes="96px"
              className="h-20 w-20 rounded text-4xl sm:h-24 sm:w-24"
            />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-2xl leading-[1.05] group-hover:text-ndl-accent">
                {first.player.name}
              </span>
              {first.detail && (
                <span className="mt-1 block text-[0.9375rem] text-ndl-muted">{first.detail}</span>
              )}
            </span>
            <span className="font-display text-5xl leading-none tabular-nums sm:text-6xl">
              {first.value}
            </span>
          </Link>
          <ol start={2}>
            {rest.map((row, i) => (
              <li key={row.player.id} className="border-t border-ndl-surface">
                <Link
                  href={`/players/${row.player.id}`}
                  className="group grid min-h-11 grid-cols-[1.25rem_minmax(0,1fr)_auto_2.75rem] items-center gap-x-3 py-2"
                >
                  <span className="font-semibold tabular-nums text-ndl-muted">{i + 2}</span>
                  <span className="truncate font-medium group-hover:text-ndl-accent">
                    {row.player.name}
                  </span>
                  <span className="text-sm tabular-nums text-ndl-muted">{row.detail}</span>
                  <span className="text-right font-display text-xl tabular-nums">{row.value}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

/**
 * The leaderboards and single-game records, shared by the Leaders page and the
 * bottom of the Stats page so the two can never drift apart.
 */
export function LeagueLeaders({ showSummary = false }: { showSummary?: boolean }) {
  const summary = seasonSummary();
  const records = singleGameRecords();
  const boards: BoardProps[] = [
    {
      title: "Points",
      note: "Regular season total",
      rows: leaders((t) => t.points, { detail: (t) => `${t.games} games` }),
    },
    {
      title: "Points per game",
      note: "Regular season",
      rows: leaders((t) => Math.round((t.points / Math.max(t.games, 1)) * 10) / 10, {
        detail: (t) => `${t.points} in ${t.games}`,
      }),
    },
    {
      title: "Blocks and steals",
      note: "Regular season total",
      rows: leaders((t) => t.blocks, { detail: (t) => `${perGame(t.blocks, t.games)} per game` }),
    },
    {
      title: "Assists",
      note: "Regular season total",
      rows: leaders((t) => t.assists, { detail: (t) => `${t.games} games` }),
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
      rows: leaders((t) => t.rebounds, { detail: (t) => `${t.games} games` }),
    },
    {
      title: "Playoff points",
      note: "Postseason only",
      rows: leaders((t) => t.points, {
        competition: "playoff",
        detail: (t) => `${t.games} games`,
      }),
    },
  ];

  return (
    <>
      {showSummary && (
        <dl className="mb-14 grid grid-cols-2 gap-y-6 border-b border-ndl-surface pb-10 sm:grid-cols-4">
          {[
            { label: "Games played", value: String(summary.gamesPlayed) },
            { label: "Points scored", value: String(summary.pointsScored) },
            { label: "Points per game", value: summary.pointsPerGame },
            { label: "League 3PT", value: summary.threePct },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-ndl-muted">{label}</dt>
              <dd className="font-display text-5xl leading-none tabular-nums sm:text-6xl">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <SectionHeader title="Leaderboards" subtitle="Top five in each category." />
      <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 xl:grid-cols-3">
        {boards.map((board) => (
          <LeaderBoard key={board.title} {...board} />
        ))}
      </div>

      <div className="mt-16">
        <SectionHeader
          title="Single-game records"
          subtitle="Best individual performances, exhibitions included."
        />
        <ul className="border-t-2 border-navy">
          {records.map((record) => (
            <li
              key={record.label}
              className="grid grid-cols-[4rem_minmax(0,1fr)] items-start gap-x-4 border-b border-ndl-surface py-4 sm:grid-cols-[5rem_14rem_minmax(0,1fr)] sm:items-center"
            >
              <span className="row-span-2 font-display text-5xl leading-none tabular-nums text-ndl-accent sm:row-span-1">
                {record.value}
              </span>
              <span className="font-semibold">
                {record.label}
                {record.holders.length > 1 && (
                  <span className="font-normal text-ndl-muted"> (tied)</span>
                )}
              </span>
              <ul className="mt-1 space-y-1 sm:mt-0">
                {record.holders.map((holder) => (
                  <li key={`${holder.playerId}-${holder.date}`}>
                    <Link
                      href={`/players/${holder.playerId}`}
                      className="font-semibold underline-offset-4 hover:text-ndl-accent hover:underline"
                    >
                      {holder.playerName}
                    </Link>{" "}
                    <span className="text-[0.9375rem] text-ndl-muted">
                      {holder.matchup}, {holder.date}
                    </span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
