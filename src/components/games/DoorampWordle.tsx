"use client";

import { useCallback, useEffect, useState } from "react";
import { markGuess, type TileState } from "@/lib/games/wordle";
import { wordlePayout } from "@/lib/games/packs";
import { award, hasClaimed } from "@/lib/games/wallet";
import { DooAward } from "@/components/games/DooBalance";

interface Props {
  word: string;
  hint: string;
  number: number;
}

type Status = "playing" | "won" | "lost";

const MAX_GUESSES = 6;
const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];

interface Saved {
  guesses: string[];
  status: Status;
}

function storageKey(number: number) {
  return `dooramp-wordle-${number}`;
}

function load(number: number): Saved {
  const empty: Saved = { guesses: [], status: "playing" };
  try {
    const raw = window.localStorage.getItem(storageKey(number));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Saved;
    if (!Array.isArray(parsed.guesses)) return empty;
    return parsed;
  } catch {
    return empty;
  }
}

function save(number: number, state: Saved) {
  try {
    window.localStorage.setItem(storageKey(number), JSON.stringify(state));
  } catch {
    // Private browsing, or storage is full. The game still plays.
  }
}

const TILE_CLASS: Record<TileState, string> = {
  correct: "bg-green-600 border-green-600 text-white",
  present: "bg-ndl-gold border-ndl-gold text-ndl-primary",
  absent: "bg-ndl-surface/60 border-ndl-surface/60 text-ndl-muted",
};

export function DoorampWordle({ word, hint, number }: Props) {
  const answer = word.toUpperCase();

  // Safe as a lazy initializer: this component is only ever rendered on the
  // client (loaded with ssr: false), so there is no server render to mismatch.
  const [saved] = useState<Saved>(() => load(number));
  const [guesses, setGuesses] = useState<string[]>(saved.guesses);
  const [status, setStatus] = useState<Status>(saved.status);
  const [current, setCurrent] = useState("");
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);
  const [earned, setEarned] = useState(0);

  const done = status !== "playing";

  const flash = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 1600);
  }, []);

  const submit = useCallback(() => {
    if (current.length !== answer.length) {
      flash(`${answer.length} letters.`);
      return;
    }

    const nextGuesses = [...guesses, current];
    const nextStatus: Status =
      current === answer
        ? "won"
        : nextGuesses.length >= MAX_GUESSES
          ? "lost"
          : "playing";

    setGuesses(nextGuesses);
    setStatus(nextStatus);
    setCurrent("");
    save(number, { guesses: nextGuesses, status: nextStatus });

    // Pay out once per puzzle, however many times the page is reloaded.
    if (nextStatus !== "playing") {
      const claim = `wordle-${number}`;
      if (!hasClaimed(claim)) {
        const payout = wordlePayout(nextGuesses.length, nextStatus === "won");
        setEarned(award(payout.amount, payout.reason, claim));
      }
    }
  }, [answer, current, flash, guesses, number]);

  const press = useCallback(
    (key: string) => {
      if (done) return;
      if (key === "ENTER") {
        submit();
      } else if (key === "BACK") {
        setCurrent((value) => value.slice(0, -1));
      } else if (/^[A-Z]$/.test(key)) {
        setCurrent((value) => (value.length >= answer.length ? value : value + key));
      }
    },
    [answer.length, done, submit],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === "Enter") press("ENTER");
      else if (event.key === "Backspace") press("BACK");
      else if (/^[a-zA-Z]$/.test(event.key)) press(event.key.toUpperCase());
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [press]);

  // Best state each letter has reached, for colouring the keyboard.
  const keyState: Record<string, TileState> = {};
  for (const guess of guesses) {
    const marks = markGuess(guess, answer);
    guess.split("").forEach((letter, i) => {
      const mark = marks[i];
      const existing = keyState[letter];
      if (mark === "correct" || !existing || (mark === "present" && existing === "absent")) {
        keyState[letter] = mark;
      }
    });
  }

  const rows = Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
    if (rowIndex < guesses.length) {
      const guess = guesses[rowIndex];
      return { letters: guess.split(""), marks: markGuess(guess, answer) };
    }
    if (rowIndex === guesses.length && !done) {
      const letters = current.padEnd(answer.length, " ").split("");
      return { letters, marks: null as TileState[] | null };
    }
    return { letters: new Array(answer.length).fill(" "), marks: null as TileState[] | null };
  });

  function shareText() {
    const grid = guesses
      .map((guess) =>
        markGuess(guess, answer)
          .map((mark) => (mark === "correct" ? "🟩" : mark === "present" ? "🟨" : "⬛"))
          .join(""),
      )
      .join("\n");
    const tally = status === "won" ? `${guesses.length}/${MAX_GUESSES}` : `X/${MAX_GUESSES}`;
    return `Dooramp Wordle #${number} ${tally}\n\n${grid}\n\ndoorampbible.vercel.app/games/wordle`;
  }

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(shareText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      flash("Could not copy — select and copy manually.");
    }
  }

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="relative w-full flex justify-center">
        {toast && (
          <p className="absolute -top-9 px-3 py-1.5 rounded bg-ndl-text text-ndl-primary text-xs font-heading font-bold uppercase tracking-widest">
            {toast}
          </p>
        )}

        <div className="grid gap-1.5" role="group" aria-label="Guess grid">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="flex gap-1.5">
              {row.letters.map((letter, i) => {
                const mark = row.marks?.[i];
                const filled = letter.trim().length > 0;
                return (
                  <div
                    key={i}
                    className={`flex items-center justify-center rounded border-2 font-heading font-black text-2xl uppercase transition-colors ${
                      mark
                        ? TILE_CLASS[mark]
                        : filled
                          ? "border-ndl-muted text-ndl-text"
                          : "border-ndl-surface text-ndl-text"
                    }`}
                    style={{ width: "3.25rem", height: "3.25rem" }}
                  >
                    {letter.trim()}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {done && (
        <div className="w-full max-w-md text-center bg-ndl-secondary border border-ndl-surface rounded-lg p-5 space-y-3">
          <p className="font-heading font-black text-xl uppercase tracking-widest text-ndl-text">
            {status === "won"
              ? guesses.length === 1
                ? "First guess. Suspicious."
                : `Got it in ${guesses.length}`
              : answer}
          </p>
          <p className="text-ndl-muted text-sm leading-relaxed">{hint}</p>
          <DooAward amount={earned} />
          <button
            type="button"
            onClick={copyShare}
            className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
          >
            {copied ? "Copied" : "Share result"}
          </button>
          <p className="text-ndl-muted text-xs">A new word every day at midnight UTC.</p>
        </div>
      )}

      {!done && (
        <div className="flex flex-col gap-1.5 w-full max-w-lg">
          {KEY_ROWS.map((row, rowIndex) => (
            <div key={row} className="flex justify-center gap-1.5">
              {rowIndex === 2 && (
                <button
                  type="button"
                  onClick={() => press("ENTER")}
                  className="px-3 flex-1 max-w-20 h-12 rounded bg-ndl-surface text-ndl-text font-heading font-bold text-[10px] uppercase tracking-widest hover:bg-ndl-accent transition-colors"
                >
                  Enter
                </button>
              )}
              {row.split("").map((letter) => {
                const mark = keyState[letter];
                return (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => press(letter)}
                    className={`flex-1 max-w-11 h-12 rounded font-heading font-bold text-sm uppercase transition-colors ${
                      mark
                        ? TILE_CLASS[mark]
                        : "bg-ndl-surface text-ndl-text hover:bg-ndl-surface/70"
                    }`}
                  >
                    {letter}
                  </button>
                );
              })}
              {rowIndex === 2 && (
                <button
                  type="button"
                  onClick={() => press("BACK")}
                  className="px-3 flex-1 max-w-20 h-12 rounded bg-ndl-surface text-ndl-text font-heading font-bold text-[10px] uppercase tracking-widest hover:bg-ndl-accent transition-colors"
                >
                  Del
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
