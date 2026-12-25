"use client";

import Link from "next/link";
import { useState } from "react";
import type { Player, PlayerStats } from "@/data/players";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";

export interface StatRow {
  player: Player;
  stats: PlayerStats;
  games: number;
}

/** Stats are stored as text, with "---" for anything never recorded. */
function num(value: string | undefined): number | null {
  const parsed = Number(value);
  return value === undefined || value === "" || Number.isNaN(parsed) ? null : parsed;
}

function pointsIn(s: PlayerStats): number | null {
  const ones = num(s.onePtMade);
  if (ones === null) return null;
  return ones + (num(s.twoPtMade) ?? 0) * 2 + (num(s.threePtMade) ?? 0) * 3 + (num(s.ftMade) ?? 0);
}

interface Column {
  key: string;
  label: string;
  /** The heading spelled out, for the sort menu and screen readers. */
  long: string;
  value: (s: PlayerStats) => number | null;
  attempts?: (s: PlayerStats) => number | null;
}

export const statColumns: Column[] = [
  { key: "pts", label: "PTS", long: "Points", value: pointsIn },
  { key: "one", label: "1PT", long: "One-pointers", value: (s) => num(s.onePtMade), attempts: (s) => num(s.onePtAtt) },
  { key: "two", label: "2PT", long: "Two-pointers", value: (s) => num(s.twoPtMade), attempts: (s) => num(s.twoPtAtt) },
  { key: "three", label: "3PT", long: "Three-pointers", value: (s) => num(s.threePtMade), attempts: (s) => num(s.threePtAtt) },
  { key: "ft", label: "FT", long: "Free throws", value: (s) => (num(s.ftAtt) ? num(s.ftMade) : null), attempts: (s) => num(s.ftAtt) },
  { key: "ast", label: "AST", long: "Assists", value: (s) => num(s.assists) },
  { key: "blk", label: "BLK/STL", long: "Blocks and steals", value: (s) => num(s.blocks) },
  { key: "reb", label: "REB", long: "Rebounds", value: (s) => num(s.rebounds) },
];

/** What a column shows for a row, as a number, so sorting matches the display. */
export function statValue(row: StatRow, key: string, averages: boolean): number | null {
  const column = statColumns.find((c) => c.key === key);
  const value = column?.value(row.stats) ?? null;
  if (value === null || row.games === 0) return null;
  return averages ? value / row.games : value;
}

function show(value: number | null): string {
  if (value === null) return "—";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

const GRID =
  "lg:grid-cols-[minmax(15rem,2.1fr)_3rem_minmax(3.5rem,0.8fr)_repeat(4,minmax(4.75rem,1fr))_repeat(3,minmax(3.75rem,0.8fr))]";

function InjuredButton({ player }: { player: Player }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${player.name} is injured. See the details.`}
        className="inline-flex min-h-8 items-center rounded bg-flag px-2.5 text-sm font-semibold text-white transition-colors hover:bg-flag-dark"
      >
        Injured
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-6 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-3xl font-extrabold leading-none">
              {player.injuryNote ?? "Injured"}
            </DialogTitle>
          </DialogHeader>
          <p className="font-semibold">{player.name}</p>
          <p className="text-base leading-relaxed text-ndl-muted">
            {player.injuryDetail ?? "No further detail has been given. The league lists this player as out."}
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}

interface PlayerTableProps {
  rows: StatRow[];
  averages: boolean;
  onOpen: (player: Player) => void;
  /** Name each player's team, for lists that mix them. */
  showTeam?: boolean;
  label: string;
}

/**
 * A stat sheet. On a wide screen it is one row a player; on a phone each player
 * becomes a small block of labelled figures, so nothing hides off the side.
 */
export function PlayerTable({ rows, averages, onOpen, showTeam, label }: PlayerTableProps) {
  return (
    <div role="table" aria-label={label}>
      <div
        role="row"
        className={`hidden border-b border-ndl-surface py-2.5 text-sm font-semibold text-ndl-muted lg:grid ${GRID}`}
      >
        <span role="columnheader">Player</span>
        <span role="columnheader" className="text-center">GP</span>
        {statColumns.map((column) => (
          <span key={column.key} role="columnheader" title={column.long} className="text-center">
            {column.label}
          </span>
        ))}
      </div>

      {rows.map((row) => {
        const { player, stats, games } = row;
        const played = games > 0 && num(stats.onePtAtt) !== null;
        return (
          <div
            key={player.id}
            role="row"
            className={`grid grid-cols-4 items-start gap-y-3 border-b border-ndl-surface py-3.5 lg:items-center lg:gap-y-0 lg:py-2.5 ${GRID}`}
          >
            <div role="cell" className="col-span-4 flex items-center gap-3 lg:col-span-1">
              <button
                type="button"
                onClick={() => onOpen(player)}
                aria-label={`Open ${player.name}'s profile`}
                className="group relative flex-shrink-0 rounded"
              >
                <PlayerPhoto
                  player={player}
                  sizes="64px"
                  className="h-16 w-16 rounded text-2xl transition-opacity group-hover:opacity-85 lg:h-14 lg:w-14"
                />
              </button>
              <div className="min-w-0">
                <Link
                  href={`/players/${player.id}`}
                  className="font-display text-xl leading-[1.05] hover:text-ndl-accent hover:underline"
                >
                  {player.name}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ndl-muted">
                  {showTeam && <span>{player.team ?? "Unsigned"}</span>}
                  {player.isCaptain && <span className="font-semibold text-ndl-text">Captain</span>}
                  <span className="lg:hidden">
                    {games} {games === 1 ? "game" : "games"}
                  </span>
                  {player.injured && <InjuredButton player={player} />}
                </div>
              </div>
            </div>

            <span role="cell" className="hidden text-center tabular-nums text-ndl-muted lg:block">
              {games}
            </span>

            {played ? (
              statColumns.map((column) => {
                const value = statValue(row, column.key, averages);
                const attempts = column.attempts?.(stats);
                const made = column.value(stats);
                return (
                  <div key={column.key} role="cell" className="text-center tabular-nums">
                    <span className="block text-[0.8125rem] font-medium text-ndl-muted lg:hidden">
                      {column.label}
                    </span>
                    <span
                      className={`block leading-tight ${
                        column.key === "pts"
                          ? "font-display text-2xl max-lg:-mt-0.5"
                          : "text-lg font-medium"
                      }`}
                    >
                      {show(value)}
                    </span>
                    {attempts ? (
                      <span className="block text-[0.8125rem] leading-tight text-ndl-muted">
                        {made}/{attempts}
                        <span className="block">{Math.round(((made ?? 0) / attempts) * 100)}%</span>
                      </span>
                    ) : null}
                  </div>
                );
              })
            ) : (
              <span role="cell" className="col-span-4 text-ndl-muted lg:col-span-8 lg:pl-4">
                No games played
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
