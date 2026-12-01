import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { MarketLoader } from "@/components/games/GameLoaders";
import { cardRoster } from "@/lib/games/quiz";

export const metadata: Metadata = {
  title: "Auction House — NDL Dooramp",
  description:
    "Price your spare dooramp cards and sell them, or buy from the league's traders with Doo Dollars.",
};

export default function MarketPage() {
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
          title="Auction House"
          subtitle="Name your price on the cards you do not need, and buy the ones you do."
        />
      </div>

      <MarketLoader roster={cardRoster()} />
    </div>
  );
}
