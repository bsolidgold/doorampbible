import type { Metadata } from "next";
import Link from "next/link";
import { DoorampAI } from "@/components/ndl/DoorampAI";
import { SectionHeader } from "@/components/ndl/SectionHeader";

export const metadata: Metadata = { title: "Dooramp AI — NDL Dooramp" };

export default function AskPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <h1 className="font-heading font-black text-4xl sm:text-5xl uppercase tracking-widest text-ndl-text">
          Dooramp AI
        </h1>
        <p className="mt-3 text-ndl-muted text-sm leading-relaxed max-w-prose">
          Ask about the rules, the players, the standings, or anything that has happened in the
          league. It reads the full rulebook and every box score on this site before it answers.
        </p>
      </div>

      <DoorampAI />

      <div className="mt-12">
        <SectionHeader title="What It Knows" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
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
          ].map(({ title, body, href }) => (
            <Link
              key={title}
              href={href}
              className="bg-ndl-secondary border border-ndl-surface rounded-lg p-4 hover:border-ndl-accent/50 transition-colors group"
            >
              <h3 className="font-heading font-bold text-sm uppercase tracking-wide text-ndl-accent mb-1 group-hover:underline">
                {title}
              </h3>
              <p className="text-ndl-muted text-sm leading-relaxed">{body}</p>
            </Link>
          ))}
        </div>
      </div>

      <p className="mt-8 text-ndl-muted text-xs leading-relaxed">
        Dooramp AI can get things wrong. For anything that matters, check the{" "}
        <Link href="/rules" className="text-ndl-accent hover:underline">
          rulebook
        </Link>{" "}
        or the{" "}
        <Link href="/stats" className="text-ndl-accent hover:underline">
          stats page
        </Link>
        .
      </p>
    </div>
  );
}
