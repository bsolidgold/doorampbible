import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { DooBalanceLoader } from "@/components/games/GameLoaders";
import {
  DUEL_PER_CORRECT,
  GRADING_PRICE,
  KRILLION_PER_POINT,
  MYSTERY_PAYOUT,
  ONLINE_WIN_PAYOUT,
  PACK_PRICE,
} from "@/lib/games/packs";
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
      href: "/games/series1",
      title: "Series 1 Packs",
      tagline: "The official set",
      blurb:
        "Five cards a pack, two guaranteed holofoil slots, every parallel up to the one of ones. Free to open, and there are booster boxes.",
      cadence: "Passcode required",
      accent: "text-ndl-gold",
    },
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
      href: "/games/dooramp-95",
      title: "Dooramp '95",
      tagline: "The whole sport, as a game",
      blurb:
        "Two on two in the backyard across sixteen courts. Play a quick game, take on a friend, or draft and trade your way through a franchise.",
      cadence: "Keyboard, gamepad or phone · plays in the browser",
      accent: "text-ndl-gold",
    },
    {
      href: "/games/online",
      title: "Dooramp Online",
      tagline: "Actually play it",
      blurb:
        "Pop the ball up off the tramp, bobble to keep it, and put it through the towels. Hold it with your feet down and you lose it.",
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

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <DooBalanceLoader />
        <div className="flex flex-wrap gap-2">
          <Link
            href="/games/packs"
            className="px-4 py-2 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            Player packs
          </Link>
          <Link
            href="/games/series1/collection"
            className="px-4 py-2 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Series 1 binder
          </Link>
          <Link
            href="/games/market"
            className="px-4 py-2 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Auction house
          </Link>
          <Link
            href="/games/collection"
            className="px-4 py-2 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
          >
            Your collection
          </Link>
        </div>
      </div>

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
          Doo Dollars
        </h2>
        <p className="mt-3 text-ndl-muted text-sm leading-relaxed">
          Playing earns <span className="text-ndl-gold">Doo Dollars</span>, and Doo
          Dollars buy{" "}
          <Link href="/games/packs" className="text-ndl-accent hover:underline">
            player packs
          </Link>{" "}
          at Ð{PACK_PRICE} each — three cards a pack, with normal, holo and gold
          versions of every dooramper in the league to chase.
        </p>
        <ul className="mt-4 space-y-1.5 text-sm text-ndl-muted">
          <li>
            · <span className="text-ndl-text">Wordle</span> — up to Ð100, more the
            fewer guesses you use. Once a day.
          </li>
          <li>
            · <span className="text-ndl-text">Guess the Dooramper</span> — Ð
            {MYSTERY_PAYOUT} every time you name them, with no daily limit.
          </li>
          <li>
            · <span className="text-ndl-text">Krillion</span> — Ð{KRILLION_PER_POINT} a
            point, on the first round each day.
          </li>
          <li>
            · <span className="text-ndl-text">Stat Duel</span> — Ð{DUEL_PER_CORRECT} every
            correct answer, as long as the streak lasts.
          </li>
          <li>
            · <span className="text-ndl-text">Dooramp Online</span> — Ð
            {ONLINE_WIN_PAYOUT} for a win.
          </li>
        </ul>
        <p className="mt-4 text-ndl-muted text-sm leading-relaxed">
          Pulled a card you like? Send it off to be{" "}
          <Link href="/games/collection" className="text-ndl-accent hover:underline">
            graded
          </Link>{" "}
          for Ð{GRADING_PRICE} and it comes back scored 1 to 10. A perfect 10
          lands about one card in twelve.
        </p>
        <p className="mt-4 text-ndl-muted text-sm leading-relaxed">
          Spare cards can go on the{" "}
          <Link href="/games/market" className="text-ndl-accent hover:underline">
            auction house
          </Link>{" "}
          at whatever price you fancy — cheap ones go fast, greedy ones sit —
          and the league&apos;s traders put a fresh shelf out every day.
        </p>
        <p className="mt-4 text-ndl-muted text-xs leading-relaxed">
          Your balance and cards are saved in this browser only — there are no
          accounts on the site, so they will not follow you to another device.
        </p>
      </div>

      <div className="mt-6 bg-ndl-secondary border border-ndl-surface rounded-lg p-6">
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
