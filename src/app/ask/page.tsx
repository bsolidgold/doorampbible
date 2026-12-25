import type { Metadata } from "next";
import Link from "next/link";
import { DoorampAI } from "@/components/ndl/DoorampAI";
import { PageHeader } from "@/components/ndl/PageHeader";
import { SectionHeader } from "@/components/ndl/SectionHeader";

export const metadata: Metadata = { title: "Dooramp AI — NDL Dooramp" };

const knows = [
  {
    title: "The rulebook",
    body: "All ten sections, down to the subclauses, plus the recent rule changes.",
    href: "/rules",
  },
  {
    title: "Every game",
    body: "Each box score on the site, including playoffs, forfeits and the All-Star Game.",
    href: "/stats",
  },
  {
    title: "Every player",
    body: "Teams, career numbers, nicknames, accolades and injuries.",
    href: "/leaders",
  },
  {
    title: "The news archive",
    body: "Every article published here, with what each one was about.",
    href: "/news",
  },
];

export default function AskPage() {
  return (
    <>
      <PageHeader
        title="Dooramp AI"
        intro="Ask about the rules, the players, the standings, or anything that has happened in the league. It reads the full rulebook and every box score on this site before it answers."
      />

      <div className="bg-ice">
        <div className="shell py-10 sm:py-14">
          <div className="max-w-4xl">
            <DoorampAI />
          </div>
        </div>
      </div>

      <div className="shell py-12 sm:py-16">
        <SectionHeader title="What it knows" />
        <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {knows.map(({ title, body, href }) => (
            <Link key={title} href={href} className="group block border-t-2 border-navy pt-4">
              <h3 className="font-display text-2xl leading-none group-hover:text-ndl-accent group-hover:underline">
                {title}
              </h3>
              <p className="mt-2 leading-relaxed text-ndl-muted">{body}</p>
            </Link>
          ))}
        </div>

        <p className="mt-10 text-ndl-muted">
          Dooramp AI can get things wrong. For anything that matters, check the{" "}
          <Link href="/rules" className="font-semibold text-ndl-accent hover:underline">
            rulebook
          </Link>{" "}
          or the{" "}
          <Link href="/stats" className="font-semibold text-ndl-accent hover:underline">
            stats page
          </Link>
          .
        </p>
      </div>
    </>
  );
}
