import type { Metadata } from "next";
import { PageHeader } from "@/components/ndl/PageHeader";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { RuleItem } from "@/components/ndl/RuleItem";
import { RulesBrowser } from "@/components/ndl/RulesBrowser";
import { RuleArchive } from "@/components/ndl/RuleArchive";

export const metadata: Metadata = { title: "Rules — NDL Dooramp" };

const newFor2026 = [
  {
    title: "3-Pointer Off the Dome Stays Live",
    body: "If a 3-point shot hits the dome and comes back into play, it is still considered live. Players may attempt to score off the rebound as normal.",
  },
  {
    title: "Bounce-In Shots Count",
    body: "Shots that bounce off the ground or walls before entering the basket count as valid baskets. Point value is determined by the original shot distance.",
  },
  {
    title: "Free Throw Fadeaway Off Back of Trampoline",
    body: "A free throw must be taken as a fadeaway shot on the back of the tramp. The shooter must release the ball mid-air and land off of the back of the tramp similar to how shooting for the ball is done.",
  },
];

export default function RulesPage() {
  return (
    <>
      <PageHeader
        title="Official rules"
        intro="The complete ruleset governing competitive dooramp. Subject to revision by the NDL Rules Committee."
      />

      <div className="shell py-10 sm:py-14">
        <RulesBrowser />

        <section id="coming-into-2026" className="mt-20">
          <SectionHeader
            title="Coming into 2026"
            subtitle="New and updated rules for the 2026 season."
          />
          <div className="grid gap-5 lg:grid-cols-3">
            {newFor2026.map((rule) => (
              <RuleItem
                key={rule.title}
                {...rule}
                badge={<p className="mt-1 font-semibold text-ndl-accent">Temporary</p>}
              />
            ))}
          </div>
        </section>

        <section id="rule-archive" className="mt-20">
          <SectionHeader
            title="Rule archive"
            subtitle="A log of changes made to the official ruleset over time."
          />
          <RuleArchive />
        </section>
      </div>
    </>
  );
}
