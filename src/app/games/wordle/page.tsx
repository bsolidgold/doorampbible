import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { WordleLoader } from "@/components/games/GameLoaders";
import { wordForToday } from "@/lib/games/wordle";

export const metadata: Metadata = {
  title: "Dooramp Wordle — NDL Dooramp",
  description: "A five-letter word from dooramp's own vocabulary, every day.",
};

/** Re-rendered hourly so the day's word rolls over on its own. */
export const revalidate = 3600;

export default function WordlePage() {
  const today = wordForToday();

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 sm:py-14">
      <Link
        href="/games"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← All games
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Dooramp Wordle"
          subtitle={`Puzzle #${today.number} · five letters, six guesses, one new word a day`}
        />
      </div>

      <WordleLoader word={today.word} hint={today.hint} number={today.number} />

      <p className="mt-10 text-ndl-muted text-xs text-center">
        Every answer is a dooramp word — a rulebook term, a team name, or
        something you can legally put the ball through the triangle with. Guesses
        can be any five letters.
      </p>
    </div>
  );
}
