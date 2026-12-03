import type { Metadata } from "next";
import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { Series1CollectionLoader } from "@/components/games/GameLoaders";
import type { S1Player } from "@/lib/games/series1";

export const metadata: Metadata = {
  title: "Series 1 Binder — NDL Dooramp",
  description: "Every NDL 2026 Series 1 card you have pulled.",
};

export default async function Series1CollectionPage() {
  const file = path.join(process.cwd(), "public", "cards", "players.json");
  const players = JSON.parse(await readFile(file, "utf8")) as S1Player[];

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
      <Link
        href="/games/series1"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← Series 1 packs
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Series 1 Binder"
          subtitle="Every official 2026 card you have pulled, kept apart from the Doo Dollars collection."
        />
      </div>

      <Series1CollectionLoader players={players} />
    </div>
  );
}
