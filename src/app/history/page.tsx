import type { Metadata } from "next";
import { GameArchive } from "@/components/ndl/GameArchive";
import { PageHeader } from "@/components/ndl/PageHeader";
import { RecordsSection } from "@/components/ndl/RecordsSection";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { WinterdomeSections } from "@/components/ndl/WinterdomeSection";

export const metadata: Metadata = { title: "History — NDL Dooramp" };

const unwritten = [
  { title: "The Founders", subtitle: "The original players who invented the game." },
  { title: "The 90s Era", subtitle: "The golden age of competitive dooramp." },
  { title: "Evolution of the Game", subtitle: "How dooramp has changed over the decades." },
];

export default function HistoryPage() {
  return (
    <>
      <PageHeader
        title="Dooramp history"
        intro="The origins, legends, and evolution of the world’s greatest sport."
      >
        <nav aria-label="On this page" className="flex flex-wrap gap-3">
          {[
            ["#records", "Records"],
            ["#winterdome", "The Winterdome"],
            ["#games", "Game archive"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="inline-flex h-11 items-center rounded border border-white/50 px-5 font-semibold transition-colors hover:bg-white hover:text-navy focus-visible:outline-ice"
            >
              {label}
            </a>
          ))}
        </nav>
      </PageHeader>

      <div className="shell py-12 sm:py-16">
        <RecordsSection />
      </div>

      <div id="winterdome" className=" bg-[#e3f2fb]">
        <div className="shell py-14 sm:py-20">
          <SectionHeader
            title="The Winterdome"
            subtitle="Every tournament played on the frozen tramp, with its bracket, results and rosters."
          />
          <WinterdomeSections />
        </div>
      </div>

      <div id="games" className="shell py-14 sm:py-20">
        <SectionHeader
          title="Game archive"
          subtitle="Every game played in NDL history. Open a game to see the full box score."
        />
        <GameArchive />

        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {unwritten.map(({ title, subtitle }) => (
            <section key={title} className="border-t-2 border-navy pt-4">
              <h2 className="font-display text-2xl leading-none">{title}</h2>
              <p className="mt-2 text-ndl-muted">{subtitle} Details coming soon.</p>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
