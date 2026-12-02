import type { Metadata } from "next";
import { GameArchive } from "@/components/ndl/GameArchive";
import { RecordsSection } from "@/components/ndl/RecordsSection";
import { WinterdomeSections } from "@/components/ndl/WinterdomeSection";
import { CollapsibleSection } from "@/components/ndl/CollapsibleSection";

export const metadata: Metadata = { title: "History — NDL Dooramp" };

export default function HistoryPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="font-heading font-black text-4xl sm:text-5xl uppercase tracking-widest text-ndl-text">
          Dooramp History
        </h1>
        <p className="mt-2 text-ndl-muted text-sm leading-relaxed">
          The origins, legends, and evolution of the world&apos;s greatest sport.
        </p>
      </div>

      <RecordsSection />

      <CollapsibleSection
        title="Game Archive"
        subtitle="Every game played in NDL history. Click a game to see the full box score."
      >
        <GameArchive />
      </CollapsibleSection>

      <div id="winterdome" className="scroll-mt-24">
        <WinterdomeSections />
      </div>

      {[
        {
          title: "The Founders",
          subtitle: "The original players who invented the game.",
        },
        {
          title: "The 90s Era",
          subtitle: "The golden age of competitive dooramp.",
        },
        {
          title: "Evolution of the Game",
          subtitle: "How dooramp has changed over the decades.",
        },
      ].map(({ title, subtitle }) => (
        <CollapsibleSection key={title} title={title} subtitle={subtitle}>
          <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-5">
            <p className="text-ndl-muted text-sm">Details coming soon.</p>
          </div>
        </CollapsibleSection>
      ))}
    </div>
  );
}
