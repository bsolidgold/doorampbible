import type { Metadata } from "next";
import { LeagueLeaders } from "@/components/ndl/LeagueLeaders";

export const metadata: Metadata = { title: "Leaders — NDL Dooramp" };

export default function LeadersPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-10">
        <h1 className="font-heading font-black text-4xl sm:text-5xl uppercase tracking-widest text-ndl-text">
          League Leaders
        </h1>
        <p className="mt-2 text-ndl-muted text-sm">
          Calculated from every box score on the site. Updates itself when a game is added.
        </p>
      </div>

      <LeagueLeaders showSummary />
    </div>
  );
}
