import type { Metadata } from "next";
import { LeagueLeaders } from "@/components/ndl/LeagueLeaders";
import { PageHeader } from "@/components/ndl/PageHeader";

export const metadata: Metadata = { title: "Leaders — NDL Dooramp" };

export default function LeadersPage() {
  return (
    <>
      <PageHeader
        title="League leaders"
        intro="Calculated from every box score on the site. Updates itself when a game is added."
      />
      <div className="shell py-12 sm:py-16">
        <LeagueLeaders showSummary />
      </div>
    </>
  );
}
