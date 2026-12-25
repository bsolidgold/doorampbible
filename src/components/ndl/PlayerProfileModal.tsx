"use client";

import { useRef } from "react";
import Link from "next/link";
import { Player } from "@/data/players";
import { getTeam } from "@/data/teams";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";

interface PlayerProfileModalProps {
  player: Player | null;
  open: boolean;
  onClose: () => void;
}

export function PlayerProfileModal({ player, open, onClose }: PlayerProfileModalProps) {
  const title = useRef<HTMLHeadingElement>(null);

  if (!player) return null;

  const retired = player.status === "retired";
  const team = player.team ?? (retired ? "Retired" : "2027 draft applicant");
  const blank = (value: string) => !value || value === "---";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      {/*
       * The dialog's own default caps it at sm:max-w-sm, so the width has to be
       * set at the same breakpoint to take effect — a plain max-w-* is ignored
       * on anything wider than a phone.
       */}
      <DialogContent
        // Start at the name, or the browser scrolls down to the link at the end.
        initialFocus={title}
        className="block max-h-[92svh] overflow-y-auto p-0 sm:max-w-3xl">
        <DialogHeader
          className="flex flex-col gap-5 p-5 text-white sm:flex-row sm:items-end sm:gap-7 sm:p-8"
          style={{ backgroundColor: getTeam(player.team)?.color ?? "#0a1d4d" }}
        >
          <PlayerPhoto
            player={player}
            sizes="224px"
            className="h-40 w-40 rounded border-4 border-white text-6xl sm:h-56 sm:w-56"
          />
          <div className="min-w-0 text-left">
            <DialogTitle
              ref={title}
              tabIndex={-1}
              className="font-display text-4xl font-extrabold leading-[0.98] outline-none sm:text-6xl"
            >
              {player.name}
            </DialogTitle>
            <p className="mt-3 text-lg text-white/85">
              {team}
              {player.isCaptain && ", captain"}
            </p>
            <p className="text-lg text-white/85">
              {player.allTimeGamesPlayed} {player.allTimeGamesPlayed === 1 ? "game" : "games"} played
            </p>
          </div>
        </DialogHeader>

        <div className="space-y-6 p-5 sm:p-8">
          {player.injured && (
            <div className="rounded bg-flag px-5 py-4 text-white">
              <p className="font-display text-2xl leading-none">
                Injured{player.injuryNote ? `: ${player.injuryNote}` : ""}
              </p>
              {player.injuryDetail && (
                <p className="mt-2 text-base leading-relaxed">{player.injuryDetail}</p>
              )}
            </div>
          )}
          {[
            { label: "Nicknames", value: player.nicknames },
            { label: "About", value: player.description },
            { label: "Accolades", value: player.accolades },
          ].map(({ label, value }) => (
            <div key={label}>
              <h3 className="font-display text-2xl leading-none">{label}</h3>
              <p className="mt-2 text-base leading-relaxed text-ndl-muted">
                {blank(value) ? "Nothing on record yet." : value}
              </p>
            </div>
          ))}
          <Link
            href={`/players/${player.id}`}
            className="inline-flex h-11 items-center rounded bg-navy px-5 text-base font-semibold text-white transition-colors hover:bg-navy-soft"
          >
            Game log and career splits
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
