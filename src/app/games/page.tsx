import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { dailyKrillion } from "@/lib/games/krillion";
import { wordForToday } from "@/lib/games/wordle";

export const metadata: Metadata = {
  title: "Games — NDL Dooramp",
  description:
    "Dooramp Wordle, Dooramp Krillion, Dooramp Online and more — games built on the league's own record books.",
};

export const revalidate = 3600;

interface GameCard {
  href: string;
  title: string;
  tagline: string;
  blurb: string;
  cadence: string;
  accent: string;
}

export default function GamesPage() {
  const wordle = wordForToday();
  const krillion = dailyKrillion();

  const games: GameCard[] = [
    {
      href: "/games/wordle",
      title: "Dooramp Wordle",
      tagline: "Five letters, six guesses",
      blurb:
        "Every answer is a dooramp word — a rulebook term, a team name, or a body part you can legally score with.",
      cadence: `Puzzle #${wordle.number} · new word daily`,
      accent: "text-green-500",
    },
    {
      href: "/games/krillion",
      title: "Dooramp Krillion",
      tagline: "Rare answers pay more",
      blurb:
        "Seven prompts. Name the obvious player for 10 points, or dig out a one-game bench appearance for 100.",
      cadence: `Round #${krillion.number} · ${krillion.maxScore} points on the table`,
      accent: "text-ndl-gold",
    },
    {
      href: "/games/online",
      title: "Dooramp Online",
      tagline: "Actually play it",
      blurb:
        "One tramp, one dome, one towel-marked triangle. Hold the ball on the floor and you lose it — grounding is a turnover here too.",
      cadence: "Vs. CPU or two players, one keyboard",
      accent: "text-ndl-accent",
    },
    {
      href: "/games/mystery",
      title: "Guess the Dooramper",
      tagline: "One mystery player a day",
      blurb:
        "Clues start vague and sharpen with every guess you spend. Six tries to name them.",
      cadence: "New dooramper daily",
      accent: "text-blue-400",
    },
    {
      href: "/games/duel",
      title: "Stat Duel",
      tagline: "Higher or lower",
      blurb:
        "Two players, one stat, pick the bigger number. Keep going until you get one wrong.",
      cadence: "Endless · chase your best streak",
      accent: "text-purple-400",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 sm:py-14">
      <SectionHeader
        title="Games"
        subtitle="Built on the league's own record books — the stats in these are the real ones."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {games.map((game) => (
          <Link
            key={game.href}
            href={game.href}
            className="group bg-ndl-secondary border border-ndl-surface rounded-lg p-6 hover:border-ndl-accent transition-colors flex flex-col"
          >
            <p
              className={`text-[10px] font-heading font-bold uppercase tracking-[0.25em] ${game.accent}`}
            >
              {game.tagline}
            </p>
            <h3 className="mt-2 font-heading font-black text-xl uppercase tracking-wider text-ndl-text group-hover:text-ndl-accent transition-colors">
              {game.title}
            </h3>
            <p className="mt-3 text-ndl-muted text-sm leading-relaxed flex-1">{game.blurb}</p>
            <p className="mt-4 text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted">
              {game.cadence}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-10 bg-ndl-secondary border border-ndl-surface rounded-lg p-6">
        <h2 className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-text">
          Where the numbers come from
        </h2>
        <p className="mt-3 text-ndl-muted text-sm leading-relaxed">
          Nothing here is made up. Every stat, rarity tier and clue is computed
          from the same box scores behind the{" "}
          <Link href="/stats" className="text-ndl-accent hover:underline">
            stats
          </Link>{" "}
          and{" "}
          <Link href="/leaders" className="text-ndl-accent hover:underline">
            leaders
          </Link>{" "}
          pages. Record a new game and the games update themselves — a rookie who
          scores forty stops being a rare Krillion answer on his own.
        </p>
      </div>
    </div>
  );
}
