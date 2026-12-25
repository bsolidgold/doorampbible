import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { PlayerPhoto } from "@/components/ndl/PlayerPhoto";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { DooBalanceLoader } from "@/components/games/GameLoaders";
import {
  DUEL_PER_CORRECT,
  GRADING_PRICE,
  KRILLION_PER_POINT,
  MYSTERY_PAYOUT,
  PACK_PRICE,
} from "@/lib/games/packs";
import { players } from "@/data/players";
import { dailyKrillion } from "@/lib/games/krillion";
import { wordForToday } from "@/lib/games/wordle";

export const metadata: Metadata = {
  title: "Games — NDL Dooramp",
  description:
    "Dooramp ’95, Dooramp Wordle, Dooramp Krillion and more — games built on the league's own record books.",
};

export const revalidate = 3600;

interface GameTile {
  href: string;
  title: string;
  blurb: string;
  cadence: string;
  art: ReactNode;
}

const photoOf = (id: string) => players.find((player) => player.id === id);

/* A picture for each game, drawn from what you actually do in it. */

function CardsArt() {
  return (
    <div className="flex h-full items-center justify-center bg-[#6b1224]">
      {["ashton-anderegg", "adam-swarzfager", "jack-baker"].map((id, i) => (
        <div
          key={id}
          className="-mx-3 w-[27%] rounded-sm border-4 border-white bg-white shadow-xl"
          style={{ transform: `rotate(${(i - 1) * 11}deg) translateY(${i === 1 ? -6 : 8}%)`, zIndex: i === 1 ? 1 : 0 }}
        >
          <PlayerPhoto player={photoOf(id)} sizes="140px" className="aspect-[5/6] w-full text-3xl" />
          <div className={`mt-1 h-3 ${i === 1 ? "bg-[#f0c64a]" : "bg-navy"}`} />
        </div>
      ))}
    </div>
  );
}

function WordleArt() {
  const rows = ["GAMES", "BOARD"];
  const tone = ["bg-[#2f8f4e]", "bg-[#3a4d80]", "bg-[#c9971c]", "bg-[#3a4d80]", "bg-[#2f8f4e]"];
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#13285f]" aria-hidden="true">
      {rows.map((word, r) => (
        <div key={word} className="flex gap-2">
          {[...word].map((letter, i) => (
            <span
              key={i}
              className={`flex h-12 w-12 items-center justify-center text-3xl font-extrabold text-white sm:h-14 sm:w-14 ${tone[(i + r * 2) % 5]}`}
            >
              {letter}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function KrillionArt() {
  return (
    <div className="flex h-full items-end justify-center gap-4 overflow-hidden bg-[#8a5a00] pb-1 font-display leading-[0.8] text-white" aria-hidden="true">
      <span className="text-4xl text-white/70">10</span>
      <span className="text-6xl text-white/85">45</span>
      <span className="text-[8rem]">100</span>
    </div>
  );
}

function MysteryArt() {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden bg-[#1c5a3b]" aria-hidden="true">
      <div className="absolute inset-0 scale-125 opacity-70 blur-xl">
        <PlayerPhoto player={photoOf("eli-huntsman")} sizes="80px" className="h-full w-full" />
      </div>
      <span className="relative font-display text-[10rem] leading-none text-white">?</span>
    </div>
  );
}

function DuelArt() {
  return (
    <div className="relative grid h-full grid-cols-2 gap-1 bg-white" aria-hidden="true">
      {["finn-anderegg", "grant-bowers"].map((id) => (
        <PlayerPhoto key={id} player={photoOf(id)} sizes="260px" className="h-full w-full text-6xl" />
      ))}
      <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-flag font-display text-3xl text-white">
        vs
      </span>
    </div>
  );
}

function PacksArt() {
  return (
    <div className="flex h-full items-end justify-center gap-[5%] overflow-hidden bg-ice" aria-hidden="true">
      {["bg-navy", "bg-flag", "bg-[#8a5a00]"].map((colour, i) => (
        <div
          key={colour}
          className={`relative flex w-[24%] items-center justify-center rounded-t-sm ${colour} ${
            i === 1 ? "h-[88%]" : "h-[72%]"
          }`}
        >
          <span className="absolute inset-x-0 top-0 h-[9%] border-b-2 border-dashed border-white/60 bg-black/20" />
          <Image src="/logos/dooSilhouette.png" alt="" width={96} height={96} className="w-[62%]" />
        </div>
      ))}
    </div>
  );
}

function Tile({ href, title, blurb, cadence, art }: GameTile) {
  return (
    <Link href={href} className="group flex flex-col rounded">
      <div className="aspect-[16/9] overflow-hidden rounded transition-opacity group-hover:opacity-90">
        {art}
      </div>
      <h3 className="mt-4 font-display text-3xl leading-none group-hover:underline">{title}</h3>
      <p className="mt-2 leading-relaxed text-ndl-muted">{blurb}</p>
      <p className="mt-2 text-[0.9375rem] font-semibold">{cadence}</p>
    </Link>
  );
}

export default function GamesPage() {
  const wordle = wordForToday();
  const krillion = dailyKrillion();

  const tiles: GameTile[] = [
    {
      href: "/games/series1",
      title: "Series 1 Packs",
      blurb:
        "The official set. Five cards a pack, two guaranteed holofoil slots, every parallel up to the one of ones. Free to open, and there are booster boxes.",
      cadence: "Passcode required",
      art: <CardsArt />,
    },
    {
      href: "/games/wordle",
      title: "Dooramp Wordle",
      blurb:
        "Five letters, six guesses. Every answer is a dooramp word — a rulebook term, a team name, or a body part you can legally score with.",
      cadence: `Puzzle #${wordle.number}, new word daily`,
      art: <WordleArt />,
    },
    {
      href: "/games/krillion",
      title: "Dooramp Krillion",
      blurb:
        "Seven prompts, and rare answers pay more. Name the obvious player for 10 points, or dig out a one-game bench appearance for 100.",
      cadence: `Round #${krillion.number}, ${krillion.maxScore} points on the table`,
      art: <KrillionArt />,
    },
    {
      href: "/games/mystery",
      title: "Guess the Dooramper",
      blurb:
        "One mystery player a day. Clues start vague and sharpen with every guess you spend. Six tries to name them.",
      cadence: "New dooramper daily",
      art: <MysteryArt />,
    },
    {
      href: "/games/duel",
      title: "Stat Duel",
      blurb:
        "Higher or lower. Two players, one stat, pick the bigger number. Keep going until you get one wrong.",
      cadence: "Endless, chase your best streak",
      art: <DuelArt />,
    },
    {
      href: "/games/packs",
      title: "Player Packs",
      blurb:
        "Three cards a pack, with normal, holo and gold versions of every dooramper in the league. Grade the good ones and sell the spares.",
      cadence: `Ð${PACK_PRICE} a pack, paid for in Doo Dollars`,
      art: <PacksArt />,
    },
  ];

  const cardLinks = [
    { href: "/games/packs", label: "Player packs" },
    { href: "/games/collection", label: "Your collection" },
    { href: "/games/market", label: "Auction house" },
    { href: "/games/series1/collection", label: "Series 1 binder" },
  ];

  return (
    <div className="shell py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <h1 className="font-display text-6xl leading-[0.9] sm:text-8xl">Games</h1>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-ndl-muted">
            Built on the league&apos;s own record books — the stats in these are the real ones.
          </p>
        </div>
        <DooBalanceLoader />
      </div>

      <Link
        href="/games/dooramp-95"
        className="group mt-10 grid overflow-hidden rounded bg-flag text-white lg:grid-cols-[1fr_1.5fr]"
      >
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <h2 className="font-display text-5xl leading-[0.9] sm:text-7xl">Dooramp ’95</h2>
          <p className="mt-4 text-lg leading-relaxed">
            The whole sport, as a game. Two on two in the backyard across sixteen courts. Play a
            quick game, take on a friend, or draft and trade your way through a franchise.
          </p>
          <p className="mt-3">Keyboard, gamepad or phone. Plays in the browser.</p>
          <span className="mt-6 inline-flex h-12 w-fit items-center rounded bg-white px-6 text-lg font-semibold text-flag-dark transition-colors group-hover:bg-navy group-hover:text-white">
            Play now
          </span>
        </div>
        <Image
          src="/images/games/dooramp-95.png"
          alt="Dooramp ’95 on screen: a two on two game around the dome"
          width={1280}
          height={960}
          priority
          sizes="(min-width: 1024px) 740px, 100vw"
          className="aspect-[16/10] h-full w-full object-cover"
        />
      </Link>

      <div className="mt-14 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((tile) => (
          <Tile key={tile.href} {...tile} />
        ))}
      </div>

      <section className="mt-16 border-t border-ndl-surface pt-10">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <SectionHeader title="Cards" subtitle="Open packs, grade your pulls and sell the spares." />
          <div className="mb-6 flex flex-wrap gap-3">
            {cardLinks.map(({ href, label }, i) => (
              <Link
                key={href}
                href={href}
                className={`inline-flex h-11 items-center rounded px-5 font-semibold transition-colors ${
                  i === 0
                    ? "bg-flag text-white hover:bg-flag-dark"
                    : "border border-white/40 hover:bg-white hover:text-navy"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-x-14 gap-y-10 lg:grid-cols-[1.6fr_1fr]">
      <div>
        <h2 className="font-display text-3xl leading-none">
          Doo Dollars
        </h2>
        <p className="mt-3 text-ndl-muted leading-relaxed">
          Playing earns <span className="text-ndl-gold">Doo Dollars</span>, and Doo
          Dollars buy{" "}
          <Link href="/games/packs" className="text-ndl-accent hover:underline">
            player packs
          </Link>{" "}
          at Ð{PACK_PRICE} each — three cards a pack, with normal, holo and gold
          versions of every dooramper in the league to chase.
        </p>
        <ul className="mt-4 space-y-1.5 text-ndl-muted">
          <li>
            <span className="font-semibold text-ndl-text">Wordle</span> — up to Ð100, more the
            fewer guesses you use. Once a day.
          </li>
          <li>
            <span className="font-semibold text-ndl-text">Guess the Dooramper</span> — Ð
            {MYSTERY_PAYOUT} every time you name them, with no daily limit.
          </li>
          <li>
            <span className="font-semibold text-ndl-text">Krillion</span> — Ð{KRILLION_PER_POINT} a
            point, on the first round each day.
          </li>
          <li>
            <span className="font-semibold text-ndl-text">Stat Duel</span> — Ð{DUEL_PER_CORRECT} every
            correct answer, as long as the streak lasts.
          </li>
        </ul>
        <p className="mt-4 text-ndl-muted leading-relaxed">
          Pulled a card you like? Send it off to be{" "}
          <Link href="/games/collection" className="text-ndl-accent hover:underline">
            graded
          </Link>{" "}
          for Ð{GRADING_PRICE} and it comes back scored 1 to 10. A perfect 10
          lands about one card in twelve.
        </p>
        <p className="mt-4 text-ndl-muted leading-relaxed">
          Spare cards can go on the{" "}
          <Link href="/games/market" className="text-ndl-accent hover:underline">
            auction house
          </Link>{" "}
          at whatever price you fancy — cheap ones go fast, greedy ones sit —
          and the league&apos;s traders put a fresh shelf out every day.
        </p>
        <p className="mt-4 text-ndl-muted leading-relaxed">
          Your balance and cards are saved in this browser only, so they will
          not follow you to another device.
        </p>
      </div>

      <div>
        <h2 className="font-display text-3xl leading-none">
          Where the numbers come from
        </h2>
        <p className="mt-3 text-ndl-muted leading-relaxed">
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
          scores forty stops being a rare Krillion answer all by itself.
        </p>
      </div>
      </div>
    </div>
  );
}
