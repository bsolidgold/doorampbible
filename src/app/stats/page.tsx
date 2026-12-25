import type { Metadata } from "next";
import Link from "next/link";
import { PlayerList } from "@/components/ndl/PlayerList";
import { CollapsibleSection } from "@/components/ndl/CollapsibleSection";
import { PageHeader } from "@/components/ndl/PageHeader";
import { players } from "@/data/players";
import { LeagueLeaders } from "@/components/ndl/LeagueLeaders";

export const metadata: Metadata = { title: "Stats — NDL Dooramp" };

export default function StatsPage() {
  const listed = players.filter((p) => !p.hidden);
  const activePlayers = listed.filter((p) => p.status === "active");
  const retiredPlayers = listed.filter((p) => p.status === "retired");

  return (
    <>
      <PageHeader
        title="Player statistics"
        intro="Season averages, totals, league leaders and all-time records."
      >
        <div className="flex flex-wrap gap-3">
          <a
            href="#leaders"
            className="inline-flex h-11 items-center rounded bg-white px-5 font-semibold text-navy transition-colors hover:bg-ice focus-visible:outline-ice"
          >
            League leaders
          </a>
          <Link
            href="/stats/tracker"
            className="inline-flex h-11 items-center rounded border border-white/50 px-5 font-semibold transition-colors hover:bg-white hover:text-navy focus-visible:outline-ice"
          >
            Game tracker
          </Link>
        </div>
      </PageHeader>

      <div className="shell py-10 sm:py-14">
        <h2 className="sr-only">Players</h2>
        <PlayerList players={activePlayers} />

        <div className="mt-14">
          <CollapsibleSection
            title="Inactive and retired"
            subtitle="Players who are no longer active in the NDL."
          >
            <PlayerList players={retiredPlayers} retired />
          </CollapsibleSection>
        </div>

        {/* Leaders used to be its own tab; it lives here now. */}
        <div id="leaders" className="mt-20">
          <h2 className="font-display text-5xl leading-none sm:text-7xl">League leaders</h2>
          <p className="mb-12 mt-4 text-lg text-ndl-muted">
            Calculated from every box score on the site. Updates itself when a game is added.
          </p>
          <LeagueLeaders />
        </div>
      </div>
    </>
  );
}
