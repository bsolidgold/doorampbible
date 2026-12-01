import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { KrillionLoader } from "@/components/games/GameLoaders";
import { dailyKrillion } from "@/lib/games/krillion";

export const metadata: Metadata = {
  title: "Dooramp Krillion — NDL Dooramp",
  description:
    "Seven dooramp prompts a day. The rarer your answer, the more it scores.",
};

export const revalidate = 3600;

export default function KrillionPage() {
  const puzzle = dailyKrillion();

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
          title="Dooramp Krillion"
          subtitle={`Round #${puzzle.number} · the rarer the answer, the more it pays`}
        />
      </div>

      <KrillionLoader puzzle={puzzle} />
    </div>
  );
}
