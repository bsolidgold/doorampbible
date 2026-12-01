"use client";

import Image from "next/image";
import { useCallback, useState } from "react";
import { DUEL_STATS, type DuelCard, type DuelStat } from "@/lib/games/quiz";
import { DUEL_PER_CORRECT } from "@/lib/games/packs";
import { award } from "@/lib/games/wallet";
import { DooAward, DooBalance } from "@/components/games/DooBalance";

interface Props {
  roster: DuelCard[];
}

interface Matchup {
  left: DuelCard;
  right: DuelCard;
  stat: DuelStat;
}

type Phase = "asking" | "right" | "wrong";

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function buildMatchup(roster: DuelCard[]): Matchup {
  // Keep drawing until the two players actually differ on the stat, so there
  // is always a correct answer.
  for (let attempt = 0; attempt < 60; attempt++) {
    const stat = pick(DUEL_STATS);
    const left = pick(roster);
    const right = pick(roster.filter((card) => card.id !== left.id));
    if (left.stats[stat.key] !== right.stats[stat.key]) {
      return { left, right, stat };
    }
  }
  // Fallback: career points always separates somebody.
  const stat = DUEL_STATS[0];
  const sorted = [...roster].sort((a, b) => b.stats.points - a.stats.points);
  return { left: sorted[0], right: sorted[sorted.length - 1], stat };
}

function bestStreak(): number {
  try {
    return Number(window.localStorage.getItem("dooramp-duel-best") ?? 0) || 0;
  } catch {
    return 0;
  }
}

interface SideProps {
  card: DuelCard;
  rival: DuelCard;
  stat: DuelStat;
  revealed: boolean;
  onPick: () => void;
}

function Side({ card, rival, stat, revealed, onPick }: SideProps) {
  const won = card.stats[stat.key] >= rival.stats[stat.key];
  return (
    <button
      type="button"
      onClick={onPick}
      disabled={revealed}
      className={`flex-1 bg-ndl-secondary border rounded-lg p-5 text-center transition-colors ${
        revealed
          ? won
            ? "border-green-600"
            : "border-ndl-surface opacity-60"
          : "border-ndl-surface hover:border-ndl-accent cursor-pointer"
      }`}
    >
      <div className="relative w-20 h-20 mx-auto rounded-full overflow-hidden border-2 border-ndl-surface">
        <Image src={card.photo} alt={card.name} fill className="object-cover" sizes="80px" />
      </div>
      <p className="mt-3 font-heading font-bold text-sm uppercase tracking-wider text-ndl-text">
        {card.name}
      </p>
      <p className="text-ndl-muted text-xs mt-0.5">{card.team}</p>
      {revealed && (
        <p className="mt-3 font-heading font-black text-2xl text-ndl-gold">
          {card.stats[stat.key]}
          <span className="text-ndl-muted text-xs font-bold ml-1">{stat.unit}</span>
        </p>
      )}
    </button>
  );
}

export function DoorampDuel({ roster }: Props) {
  const [matchup, setMatchup] = useState<Matchup>(() => buildMatchup(roster));
  const [phase, setPhase] = useState<Phase>("asking");
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState<number>(() => bestStreak());
  const [runEarnings, setRunEarnings] = useState(0);

  const choose = useCallback(
    (side: "left" | "right") => {
      if (phase !== "asking") return;
      const { left, right, stat } = matchup;
      const chosen = side === "left" ? left : right;
      const other = side === "left" ? right : left;
      const correct = chosen.stats[stat.key] > other.stats[stat.key];

      if (correct) {
        const next = streak + 1;
        setStreak(next);
        setPhase("right");
        // Paid per correct answer, so a long streak is worth chasing.
        award(DUEL_PER_CORRECT, "Stat Duel answer");
        setRunEarnings((total) => total + DUEL_PER_CORRECT);
        if (next > best) {
          setBest(next);
          try {
            window.localStorage.setItem("dooramp-duel-best", String(next));
          } catch {
            // Storage unavailable — the streak just will not persist.
          }
        }
      } else {
        setPhase("wrong");
      }
    },
    [best, matchup, phase, streak],
  );

  function next() {
    setMatchup(buildMatchup(roster));
    setPhase("asking");
  }

  function restart() {
    setStreak(0);
    setRunEarnings(0);
    next();
  }

  const { left, right, stat } = matchup;
  const revealed = phase !== "asking";

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <DooBalance />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted">
            Streak
          </p>
          <p className="font-heading font-black text-3xl text-ndl-text">{streak}</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted">
            Best
          </p>
          <p className="font-heading font-black text-3xl text-ndl-gold">{best}</p>
        </div>
      </div>

      <p className="text-center font-heading font-bold text-lg sm:text-xl text-ndl-text">
        Who has <span className="text-ndl-accent">{stat.label}</span>?
      </p>

      <div className="flex gap-3 sm:gap-4">
        <Side
          card={left}
          rival={right}
          stat={stat}
          revealed={revealed}
          onPick={() => choose("left")}
        />
        <Side
          card={right}
          rival={left}
          stat={stat}
          revealed={revealed}
          onPick={() => choose("right")}
        />
      </div>

      {phase === "right" && (
        <div className="text-center space-y-3">
          <p className="font-heading font-bold text-sm uppercase tracking-widest text-green-500">
            Correct · +Ð{DUEL_PER_CORRECT}
          </p>
          <button
            type="button"
            onClick={next}
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Next duel
          </button>
        </div>
      )}

      {phase === "wrong" && (
        <div className="text-center space-y-3">
          <p className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-accent">
            Wrong — streak ended at {streak}
          </p>
          <DooAward amount={runEarnings} reason="earned this run" />
          <button
            type="button"
            onClick={restart}
            className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Start again
          </button>
        </div>
      )}

      <p className="text-ndl-muted text-xs text-center">
        Every number is a real career total, counting regular season, playoffs
        and All-Star games.
      </p>
    </div>
  );
}
