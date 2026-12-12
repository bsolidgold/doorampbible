"use client";

import Image from "next/image";
import { Player } from "@/data/players";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PlayerProfileModalProps {
  player: Player | null;
  open: boolean;
  onClose: () => void;
}

export function PlayerProfileModal({ player, open, onClose }: PlayerProfileModalProps) {
  if (!player) return null;

  const facts: { label: string; value: string }[] = [
    { label: "Team", value: player.team ?? "2027 draft applicant" },
    { label: "Games played", value: String(player.allTimeGamesPlayed) },
  ];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      {/*
       * The dialog's own default caps it at sm:max-w-sm, so the width has to be
       * set at the same breakpoint to take effect — a plain max-w-* is ignored
       * on anything wider than a phone.
       */}
      <DialogContent className="bg-ndl-secondary border-ndl-surface text-ndl-text sm:max-w-3xl p-6 sm:p-8">
        <DialogHeader>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-7">
            <Image
              src={player.photo}
              alt={player.name}
              width={176}
              height={176}
              className="h-32 w-32 sm:h-44 sm:w-44 rounded-xl border-2 border-ndl-surface object-cover flex-shrink-0"
            />
            <div className="min-w-0">
              <DialogTitle className="font-heading font-black text-3xl sm:text-5xl uppercase tracking-wide text-ndl-text leading-none">
                {player.name}
              </DialogTitle>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span
                  className={`text-xs font-heading font-semibold uppercase tracking-wider px-3 py-1 rounded-full ${
                    player.status === "active"
                      ? "bg-green-900/50 text-green-400"
                      : "bg-red-900/50 text-ndl-accent"
                  }`}
                >
                  {player.status}
                </span>
                {player.isCaptain && (
                  <span className="text-xs font-heading font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-ndl-gold/20 text-ndl-gold border border-ndl-gold/50">
                    Captain
                  </span>
                )}
                {player.injured && (
                  <span className="text-xs font-heading font-black uppercase tracking-wider px-3 py-1 rounded-full bg-ndl-accent/25 text-ndl-accent border border-ndl-accent/60">
                    ✚ Injured{player.injuryNote ? ` — ${player.injuryNote}` : ""}
                  </span>
                )}
              </div>
              {player.injured && player.injuryDetail && (
                <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
                  {player.injuryDetail}
                </p>
              )}
            </div>
          </div>
        </DialogHeader>

        <div className="mt-6 grid grid-cols-2 gap-4">
          {facts.map(({ label, value }) => (
            <div
              key={label}
              className="bg-ndl-primary/60 rounded-lg px-4 py-3 border border-ndl-surface"
            >
              <h3 className="text-[10px] font-heading font-bold uppercase tracking-widest text-ndl-muted mb-1">
                {label}
              </h3>
              <p className="font-heading font-black text-lg sm:text-xl text-ndl-text truncate">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-5">
          {[
            { label: "Nicknames", value: player.nicknames },
            { label: "About", value: player.description },
            { label: "Accolades", value: player.accolades },
          ].map(({ label, value }) => (
            <div key={label}>
              <h3 className="text-xs font-heading font-bold uppercase tracking-widest text-ndl-accent mb-1.5">
                {label}
              </h3>
              <p className="text-base text-ndl-muted leading-relaxed">{value}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
