"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { Player, PlayerStats, blankStats, teamOrder } from "@/data/players";
import { standings } from "@/data/standings";
import { getTeam } from "@/data/teams";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";
import { PlayerTable, statColumns, statValue, type StatRow } from "@/components/ndl/PlayerTable";
import { PlayerProfileModal } from "@/components/ndl/PlayerProfileModal";
import { TeamLogo } from "@/components/ndl/TeamLogo";

type TabKey = "averages" | "totals" | "alltime" | "playoffs";

const tabLabels: Record<TabKey, string> = {
  averages: "Game averages",
  totals: "Season totals",
  alltime: "All-time totals",
  playoffs: "Playoffs",
};

function rowFor(player: Player, tab: TabKey): StatRow {
  if (tab === "alltime") {
    return { player, stats: player.allTimeTotals, games: player.allTimeGamesPlayed };
  }
  if (tab === "playoffs") {
    const stats: PlayerStats = player.playoffTotals ?? blankStats;
    return { player, stats, games: player.playoffGamesPlayed ?? 0 };
  }
  return { player, stats: player.seasonTotals, games: player.seasonGamesPlayed };
}

function Segments<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full flex-wrap gap-2">
      {(Object.keys(options) as T[]).map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`h-11 rounded-full border px-4 text-[0.9375rem] font-semibold transition-colors ${
            value === key
              ? "border-navy bg-navy text-white"
              : "border-ndl-surface bg-white text-ndl-text hover:border-navy"
          }`}
        >
          {options[key]}
        </button>
      ))}
    </div>
  );
}

interface PlayerListProps {
  players: Player[];
  /** The retired list: no teams and no draft, just the players. */
  retired?: boolean;
}

export function PlayerList({ players, retired = false }: PlayerListProps) {
  const [tab, setTab] = useState<TabKey>(retired ? "alltime" : "averages");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("team");
  const [playoffView, setPlayoffView] = useState<"totals" | "averages">("totals");
  const [selected, setSelected] = useState<Player | null>(null);

  const averages = tab === "averages" || (tab === "playoffs" && playoffView === "averages");
  const query = search.trim().toLowerCase();
  const rows = players
    .filter((player) => player.name.toLowerCase().includes(query))
    .map((player) => rowFor(player, tab))
    .filter((row) => tab !== "playoffs" || row.games > 0);

  // Players with no team are applying for the draft, not free agents.
  const signed = rows.filter((row) => row.player.team);
  const applicants = rows.filter((row) => !row.player.team);
  const byCaptain = (a: StatRow, b: StatRow) =>
    Number(b.player.isCaptain ?? false) - Number(a.player.isCaptain ?? false);

  const ranked =
    sort === "team"
      ? []
      : rows
          .filter((row) => statValue(row, sort, averages) !== null)
          .sort(
            (a, b) =>
              (statValue(b, sort, averages) ?? 0) - (statValue(a, sort, averages) ?? 0),
          );

  const id = retired ? "retired" : "active";
  const table = { averages, onOpen: setSelected };

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Segments label="Which stats to show" options={tabLabels} value={tab} onChange={setTab} />
        <div className="grid grid-cols-2 gap-3 lg:flex">
          <label className="relative block">
            <span className="sr-only">Search players</span>
            <Search
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ndl-muted"
            />
            <input
              id={`player-search-${id}`}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search players"
              className="h-11 w-full rounded border border-input bg-white pl-10 pr-2 text-base placeholder:text-ndl-muted lg:w-52"
            />
          </label>
          <label className="block">
            <span className="sr-only">Order players by</span>
            <select
              id={`player-sort-${id}`}
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-11 w-full rounded border border-input bg-white px-3 text-base lg:w-auto"
            >
              <option value="team">{retired ? "In order" : "By team"}</option>
              {statColumns.map((column) => (
                <option key={column.key} value={column.key}>
                  Most {column.long.toLowerCase()}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {tab === "playoffs" && (
        <div className="mt-3">
          <Segments
            label="Playoff totals or averages"
            options={{ totals: "Totals", averages: "Averages" }}
            value={playoffView}
            onChange={setPlayoffView}
          />
        </div>
      )}

      {rows.length === 0 ? (
        <p className="py-10 text-lg">
          {tab === "playoffs" && !query ? "No playoff games played yet." : "No players found."}
        </p>
      ) : sort !== "team" ? (
        <div className="mt-8 border-t-2 border-navy">
          {ranked.length > 0 ? (
            <PlayerTable rows={ranked} showTeam label="Players in order" {...table} />
          ) : (
            <p className="py-8">Nobody has one of those yet.</p>
          )}
        </div>
      ) : retired ? (
        <div className="mt-6 border-t-2 border-navy">
          <PlayerTable rows={rows} label="Retired players" {...table} />
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {teamOrder.map((team) => {
            const roster = signed.filter((row) => row.player.team === team).sort(byCaptain);
            const record = standings.find((entry) => entry.name === team);
            if (roster.length === 0) return null;
            return (
              <section key={team} aria-label={team}>
                <div
                  className="flex items-center gap-4 rounded px-4 py-2 text-white sm:px-6"
                  style={{ backgroundColor: getTeam(team)?.color }}
                >
                  <TeamLogo name={team} size={76} className="-my-1" />
                  <h3 className="font-display text-3xl leading-none sm:text-4xl">{team}</h3>
                  {record && (
                    <p className="ml-auto whitespace-nowrap font-display text-2xl tabular-nums sm:text-3xl">
                      {record.wins}–{record.losses}
                    </p>
                  )}
                </div>
                <PlayerTable rows={roster} label={`${team} stats`} {...table} />
              </section>
            );
          })}
        </div>
      )}

      {!retired && sort === "team" && (
        <section className="mt-16 rounded bg-snow p-5 sm:p-8">
          <h3 className="font-display text-3xl leading-none sm:text-4xl">2027 Draft Applicants</h3>
          <p className="mt-3 max-w-3xl leading-relaxed text-ndl-muted">
            Draft applicants are players who have put their hand up to be drafted. The players listed
            here are aiming for the 2027 draft, though they can join sooner if the league agrees to
            let them in early. To apply, talk to a dooramper and have one of the captains notified so
            they can add you to the list.
          </p>
          {applicants.length === 0 ? (
            <p className="mt-6 font-medium">
              {query || tab === "playoffs"
                ? "No draft applicants match what you have picked above."
                : "No draft applicants at this time."}
            </p>
          ) : (
            <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
              {applicants.map(({ player, games }) => (
                <li key={player.id}>
                  <button
                    type="button"
                    onClick={() => setSelected(player)}
                    aria-label={`Open ${player.name}'s profile`}
                    className="group block w-full rounded"
                  >
                    <PlayerPhoto
                      player={player}
                      sizes="(min-width: 1024px) 280px, 50vw"
                      className="aspect-square w-full rounded text-7xl transition-opacity group-hover:opacity-85"
                    />
                  </button>
                  <Link
                    href={`/players/${player.id}`}
                    className="mt-3 inline-block font-display text-2xl leading-none hover:text-ndl-accent hover:underline"
                  >
                    {player.name}
                  </Link>
                  {games > 0 && (
                    <p className="mt-1 text-ndl-muted">
                      {games} {games === 1 ? "game" : "games"} played
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <PlayerProfileModal
        player={selected}
        open={selected !== null}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
