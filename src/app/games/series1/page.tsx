import type { Metadata } from "next";
import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { Series1OpenerLoader } from "@/components/games/GameLoaders";
import type { S1Player } from "@/lib/games/series1";

export const metadata: Metadata = {
  title: "Series 1 Packs — NDL Dooramp",
  description:
    "Open NDL 2026 Series 1 packs and booster boxes. Free, passcode required.",
};

async function loadPlayers(): Promise<S1Player[]> {
  const file = path.join(process.cwd(), "public", "cards", "players.json");
  return JSON.parse(await readFile(file, "utf8")) as S1Player[];
}

export default async function Series1Page() {
  const players = await loadPlayers();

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
          title="Series 1 Packs"
          subtitle="The official 2026 set. Five cards a pack, two guaranteed holofoil slots, and free to open."
        />
      </div>

      <Series1OpenerLoader players={players} />
    </div>
  );
}
