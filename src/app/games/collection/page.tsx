import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { CollectionLoader } from "@/components/games/GameLoaders";
import { cardRoster } from "@/lib/games/quiz";

export const metadata: Metadata = {
  title: "Your Collection — NDL Dooramp",
  description: "Every NDL player card you have pulled, in normal, holo and gold.",
};

export default function CollectionPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10 sm:py-14">
      <Link
        href="/games"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← All games
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Your Collection"
          subtitle="Every card you have pulled. Three variants of every dooramper to chase."
        />
      </div>

      <CollectionLoader roster={cardRoster()} />
    </div>
  );
}
