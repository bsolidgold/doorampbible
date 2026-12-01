"use client";

import Image from "next/image";
import { useState } from "react";
import type { MysteryEntry, MysteryPuzzle } from "@/lib/games/quiz";
import { MYSTERY_PAYOUT, mysteryPayout } from "@/lib/games/packs";
import { award } from "@/lib/games/wallet";
import { DooAward } from "@/components/games/DooBalance";

interface Props {
  puzzle: MysteryPuzzle;
}

const MAX_GUESSES = 6;

type Status = "playing" | "won" | "lost";

interface Saved {
  guesses: string[];
  status: Status;
}

function storageKey(number: number) {
  return `dooramp-mystery-${number}`;
}

function load(number: number): Saved {
  const empty: Saved = { guesses: [], status: "playing" };
  try {
    const raw = window.localStorage.getItem(storageKey(number));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Saved;
    return Array.isArray(parsed.guesses) ? parsed : empty;
  } catch {
    return empty;
  }
}

function save(number: number, state: Saved) {
  try {
    window.localStorage.setItem(storageKey(number), JSON.stringify(state));
  } catch {
    // Storage unavailable — progress just will not survive a reload.
  }
}

export function DoorampMystery({ puzzle }: Props) {
  const [saved] = useState<Saved>(() => load(puzzle.number));
  const [guesses, setGuesses] = useState<string[]>(saved.guesses);
  const [status, setStatus] = useState<Status>(saved.status);
  /** The player being guessed. The first round of the day is the daily one. */
  const [entry, setEntry] = useState<MysteryEntry>(puzzle.daily);
  /** Only the daily round is saved and shares a numbered result. */
  const [isDaily, setIsDaily] = useState(true);
  const [round, setRound] = useState(1);
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [earned, setEarned] = useState(0);

  const done = status !== "playing";
  // One clue up front, then one more for every guess spent.
  const shown = Math.min(entry.clues.length, done ? entry.clues.length : guesses.length + 1);

  const suggestions =
    query.trim().length === 0
      ? []
      : puzzle.roster
          .filter(
            (entry) =>
              entry.name.toLowerCase().includes(query.trim().toLowerCase()) &&
              !guesses.includes(entry.name),
          )
          .slice(0, 6);

  /** A fresh dooramper with their own clues, never the one just played. */
  function playAgain() {
    const options = puzzle.pool.filter((option) => option.answer.id !== entry.answer.id);
    const next = options[Math.floor(Math.random() * options.length)] ?? entry;

    setEntry(next);
    setIsDaily(false);
    setRound((value) => value + 1);
    setGuesses([]);
    setStatus("playing");
    setQuery("");
    setEarned(0);
  }

  function guess(name: string) {
    if (done) return;
    const nextGuesses = [...guesses, name];
    const nextStatus: Status =
      name === entry.answer.name
        ? "won"
        : nextGuesses.length >= MAX_GUESSES
          ? "lost"
          : "playing";

    setGuesses(nextGuesses);
    setStatus(nextStatus);
    setQuery("");
    // Only the day's own round is remembered across a reload; replays are not.
    if (isDaily) save(puzzle.number, { guesses: nextGuesses, status: nextStatus });

    // Pays every time you name them, with no daily limit.
    if (nextStatus !== "playing") {
      const payout = mysteryPayout(nextGuesses.length, nextStatus === "won");
      setEarned(award(payout.amount, payout.reason));
    }
  }

  async function copyShare() {
    const marks = guesses
      .map((name) => (name === entry.answer.name ? "🟩" : "🟥"))
      .join("");
    const tally = status === "won" ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
    const heading = isDaily
      ? `Guess the Dooramper #${puzzle.number} ${tally}`
      : `Guess the Dooramper ${tally}`;
    const text = `${heading}\n\n${marks}\n\ndoorampbible.vercel.app/games/mystery`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted">
        <span>
          {isDaily ? `Dooramper #${puzzle.number}` : `Round ${round}`}
        </span>
        <span>
          {Math.max(0, MAX_GUESSES - guesses.length)} guess
          {MAX_GUESSES - guesses.length === 1 ? "" : "es"} left
        </span>
      </div>

      <ol className="space-y-2">
        {entry.clues.slice(0, shown).map((clue, i) => (
          <li
            key={clue.label}
            className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3 flex items-baseline justify-between gap-4"
          >
            <span className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted flex-shrink-0">
              Clue {i + 1} · {clue.label}
            </span>
            <span className="text-ndl-text text-sm text-right">{clue.value}</span>
          </li>
        ))}
      </ol>

      {!done && (
        <div className="space-y-2">
          <label htmlFor="mystery-guess" className="sr-only">
            Guess the player
          </label>
          <input
            id="mystery-guess"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="off"
            placeholder="Start typing a name…"
            className="w-full bg-ndl-secondary border border-ndl-surface rounded px-4 py-3 text-ndl-text placeholder:text-ndl-muted focus:outline-none focus:border-ndl-accent transition-colors"
          />
          {suggestions.length > 0 && (
            <ul className="border border-ndl-surface rounded overflow-hidden divide-y divide-ndl-surface/50">
              {suggestions.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    onClick={() => guess(entry.name)}
                    className="w-full text-left px-4 py-2.5 text-sm text-ndl-text bg-ndl-secondary hover:bg-ndl-surface transition-colors"
                  >
                    {entry.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {guesses.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {guesses.map((name) => (
            <li
              key={name}
              className={`text-xs px-3 py-1.5 rounded-full border ${
                name === entry.answer.name
                  ? "border-green-600 text-green-500"
                  : "border-ndl-accent/50 text-ndl-muted line-through"
              }`}
            >
              {name}
            </li>
          ))}
        </ul>
      )}

      {done && (
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 text-center space-y-3">
          <div className="relative w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-ndl-gold">
            <Image
              src={entry.answer.photo}
              alt={entry.answer.name}
              fill
              className="object-cover"
              sizes="96px"
            />
          </div>
          <p className="font-heading font-black text-xl uppercase tracking-widest text-ndl-text">
            {entry.answer.name}
          </p>
          <DooAward amount={earned} />
          <p className="text-ndl-muted text-sm">
            {status === "won"
              ? `Got it in ${guesses.length} guess${guesses.length === 1 ? "" : "es"}.`
              : "Not this time."}
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={playAgain}
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
            >
              Play again
            </button>
            <button
              type="button"
              onClick={copyShare}
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
            >
              {copied ? "Copied" : "Share result"}
            </button>
            <a
              href={`/players/${entry.answer.id}`}
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
            >
              See their profile
            </a>
          </div>
          <p className="text-ndl-muted text-xs">
            Ð{MYSTERY_PAYOUT} every time you name them. Play again and it is a
            different dooramper with a different set of clues.
          </p>
        </div>
      )}
    </div>
  );
}
