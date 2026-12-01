import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { MysteryLoader } from "@/components/games/GameLoaders";
import { dailyMystery } from "@/lib/games/quiz";

export const metadata: Metadata = {
  title: "Guess the Dooramper — NDL Dooramp",
  description: "One mystery player a day. Clues get easier with every guess.",
};

export const revalidate = 3600;

export default function MysteryPage() {
  const puzzle = dailyMystery();

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 sm:py-14">
      <Link
        href="/games"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← All games
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Guess the Dooramper"
          subtitle={`Dooramper #${puzzle.number} · six guesses, and a new clue after each one`}
        />
      </div>

      <MysteryLoader puzzle={puzzle} />
    </div>
  );
}
