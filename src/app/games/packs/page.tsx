import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { PackShopLoader } from "@/components/games/GameLoaders";
import { cardRoster } from "@/lib/games/quiz";
import { PACK_PRICE } from "@/lib/games/packs";

export const metadata: Metadata = {
  title: "Player Packs — NDL Dooramp",
  description:
    "Spend Doo Dollars on NDL player packs. Three cards a pack, with normal, holo and gold variants.",
};

export default function PacksPage() {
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
          title="Player Packs"
          subtitle={`Ð${PACK_PRICE} a pack · three cards · every dooramper in the league`}
        />
      </div>

      <PackShopLoader roster={cardRoster()} />
    </div>
  );
}
