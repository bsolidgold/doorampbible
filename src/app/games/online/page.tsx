import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { OnlineLoader } from "@/components/games/GameLoaders";

export const metadata: Metadata = {
  title: "Dooramp Online — NDL Dooramp",
  description: "Play dooramp in the browser: one tramp, one dome, first to 11.",
};

export default function OnlinePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
      <Link
        href="/games"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← All games
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Dooramp Online"
          subtitle="One tramp, one dome, one towel. First to 11 points."
        />
      </div>

      <OnlineLoader />
    </div>
  );
}
