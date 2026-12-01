"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  SECONDS_PER_PROMPT,
  normalize,
  type KrillionAnswer,
  type KrillionPuzzle,
} from "@/lib/games/krillion";
import { krillionPayout } from "@/lib/games/packs";
import { award, hasClaimed } from "@/lib/games/wallet";
import { DooAward } from "@/components/games/DooBalance";

interface Props {
  puzzle: KrillionPuzzle;
}

interface Result {
  question: string;
  /** The answer they gave, if it counted. */
  answer: KrillionAnswer | null;
  /** What they typed, for showing back a wrong answer. */
  typed: string;
  /** The rarest answer they could have given. */
  best: KrillionAnswer;
  points: number;
}

type Phase = "intro" | "playing" | "reveal" | "over";

export function DoorampKrillion({ puzzle }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_PROMPT);
  const [copied, setCopied] = useState(false);
  const [earned, setEarned] = useState(0);
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const prompt = puzzle.prompts[index];
  const score = results.reduce((sum, result) => sum + result.points, 0);

  const settle = useCallback(
    (answer: KrillionAnswer | null, typed: string) => {
      const best = prompt.answers.reduce((a, b) => (b.points > a.points ? b : a));
      setResults((previous) => [
        ...previous,
        { question: prompt.question, answer, typed, best, points: answer?.points ?? 0 },
      ]);
      setGuess("");
      setPhase("reveal");
    },
    [prompt],
  );

  // One ticking clock per prompt. Running out settles the prompt at zero.
  useEffect(() => {
    if (phase !== "playing") return;

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = (Date.now() - startedAt) / 1000;
      const left = Math.max(0, SECONDS_PER_PROMPT - elapsed);
      setSecondsLeft(left);
      if (left <= 0) {
        window.clearInterval(timer);
        settle(null, "");
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [phase, index, settle]);

  function start() {
    setPhase("playing");
    setSecondsLeft(SECONDS_PER_PROMPT);
    inputRef.current?.focus();
  }

  function submit() {
    const typed = guess.trim();
    if (!typed) return;
    const needle = normalize(typed);
    const hit = prompt.answers.find((answer) => answer.aliases.includes(needle)) ?? null;
    settle(hit, typed);
  }

  function next() {
    if (index + 1 >= puzzle.prompts.length) {
      // Only the first round of the day pays. Replays are for the score.
      const claim = `krillion-${puzzle.number}`;
      if (hasClaimed(claim)) {
        setAlreadyPaid(true);
      } else {
        const payout = krillionPayout(score);
        setEarned(award(payout.amount, payout.reason, claim));
      }
      setPhase("over");
      return;
    }
    setIndex(index + 1);
    setSecondsLeft(SECONDS_PER_PROMPT);
    setPhase("playing");
    inputRef.current?.focus();
  }

  function playAgain() {
    setIndex(0);
    setResults([]);
    setGuess("");
    setEarned(0);
    setAlreadyPaid(false);
    setSecondsLeft(SECONDS_PER_PROMPT);
    setPhase("playing");
    inputRef.current?.focus();
  }

  function shareText() {
    const bars = results
      .map((result) =>
        result.points >= 100
          ? "🟪"
          : result.points >= 75
            ? "🟦"
            : result.points >= 50
              ? "🟩"
              : result.points >= 20
                ? "🟨"
                : result.points > 0
                  ? "🟧"
                  : "⬛",
      )
      .join("");
    return `Dooramp Krillion #${puzzle.number}\n${score} / ${puzzle.maxScore}\n\n${bars}\n\ndoorampbible.vercel.app/games/krillion`;
  }

  async function copyShare() {
    try {
      await navigator.clipboard.writeText(shareText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (phase === "intro") {
    return (
      <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 sm:p-8 space-y-5">
        <div className="space-y-3 text-ndl-muted text-sm leading-relaxed">
          <p>
            Seven prompts. Every correct answer scores — but the obvious answers
            score least. Name the league&apos;s leading scorer and you get{" "}
            <span className="text-ndl-text font-semibold">10 points</span>. Dig
            out someone who played one quiet game off the bench and you get{" "}
            <span className="text-ndl-gold font-semibold">100</span>.
          </p>
          <p>
            Rarity is not a guess. It is worked out from each player&apos;s real
            footprint in the record books, so it shifts as the season does.
          </p>
          <p>
            You get <span className="text-ndl-text font-semibold">{SECONDS_PER_PROMPT} seconds</span>{" "}
            a prompt. Perfect round is {puzzle.maxScore}.
          </p>
        </div>
        <button
          type="button"
          onClick={start}
          className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
        >
          Start round #{puzzle.number}
        </button>
      </div>
    );
  }

  if (phase === "over") {
    const perfect = score === puzzle.maxScore;
    return (
      <div className="space-y-5">
        <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 text-center space-y-2">
          <p className="text-[10px] font-heading font-bold uppercase tracking-[0.3em] text-ndl-muted">
            Round #{puzzle.number} final
          </p>
          <p className="font-heading font-black text-5xl text-ndl-gold">{score}</p>
          <p className="text-ndl-muted text-sm">out of a possible {puzzle.maxScore}</p>
          <DooAward amount={earned} />
          {alreadyPaid && (
            <p className="text-ndl-muted text-xs">
              Today&apos;s Doo Dollars are already collected — this one was for
              the score.
            </p>
          )}
          {perfect && (
            <p className="text-ndl-accent font-heading font-bold text-sm uppercase tracking-widest">
              Every rarest answer. Nobody does this.
            </p>
          )}
          <div className="flex flex-wrap gap-3 justify-center pt-1">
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
              className="px-5 py-2.5 rounded font-heading font-bold text-xs uppercase tracking-widest border border-ndl-surface text-ndl-text hover:border-ndl-accent hover:text-ndl-accent transition-colors"
            >
              {copied ? "Copied" : "Share score"}
            </button>
          </div>
        </div>

        <ol className="space-y-2">
          {results.map((result, i) => (
            <li
              key={i}
              className="bg-ndl-secondary border border-ndl-surface rounded-lg px-4 py-3 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-ndl-text text-sm">{result.question}</p>
                <p className="text-ndl-muted text-xs mt-1">
                  {result.answer ? (
                    <>
                      You said <span className="text-ndl-text">{result.answer.label}</span> —{" "}
                      {result.answer.tier}
                    </>
                  ) : result.typed ? (
                    <>
                      <span className="text-ndl-accent">{result.typed}</span> did not count
                    </>
                  ) : (
                    <span className="text-ndl-accent">Ran out of time</span>
                  )}
                  {result.answer?.points !== result.best.points && (
                    <>
                      {" · rarest was "}
                      <span className="text-ndl-gold">{result.best.label}</span> ({result.best.points})
                    </>
                  )}
                </p>
              </div>
              <span
                className={`font-heading font-black text-lg flex-shrink-0 ${
                  result.points >= 75
                    ? "text-ndl-gold"
                    : result.points > 0
                      ? "text-ndl-text"
                      : "text-ndl-muted"
                }`}
              >
                {result.points}
              </span>
            </li>
          ))}
        </ol>

        <p className="text-ndl-muted text-xs text-center">
          The first round each day pays Ð1 a point. Replay as often as you
          like for the score. A fresh set of prompts arrives at midnight UTC.
        </p>
      </div>
    );
  }

  const latest = results[results.length - 1];
  const timeFraction = Math.max(0, Math.min(1, secondsLeft / SECONDS_PER_PROMPT));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted">
        <span>
          Prompt {index + 1} of {puzzle.prompts.length}
        </span>
        <span className="text-ndl-gold text-sm tracking-widest">{score}</span>
      </div>

      <div className="h-1 bg-ndl-surface rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
            timeFraction < 0.25 ? "bg-ndl-accent" : "bg-ndl-gold"
          }`}
          style={{ width: `${phase === "playing" ? timeFraction * 100 : 0}%` }}
        />
      </div>

      <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-6 space-y-4">
        <p className="font-heading font-bold text-xl sm:text-2xl text-ndl-text leading-snug">
          {prompt.question}
        </p>

        {phase === "playing" ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <label htmlFor="krillion-answer" className="sr-only">
              Your answer
            </label>
            <input
              id="krillion-answer"
              ref={inputRef}
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              autoComplete="off"
              autoFocus
              placeholder="Type a name…"
              className="flex-1 min-w-0 bg-ndl-primary border border-ndl-surface rounded px-4 py-3 text-ndl-text placeholder:text-ndl-muted focus:outline-none focus:border-ndl-accent transition-colors"
            />
            <button
              type="submit"
              className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
            >
              Lock in
            </button>
          </form>
        ) : (
          latest && (
            <div className="space-y-4">
              <div className="flex items-baseline gap-3">
                <span
                  className={`font-heading font-black text-4xl ${
                    latest.points >= 75
                      ? "text-ndl-gold"
                      : latest.points > 0
                        ? "text-ndl-text"
                        : "text-ndl-muted"
                  }`}
                >
                  +{latest.points}
                </span>
                <span className="text-ndl-muted text-sm">
                  {latest.answer
                    ? `${latest.answer.label} — ${latest.answer.tier}`
                    : latest.typed
                      ? `${latest.typed} is not on the list`
                      : "Out of time"}
                </span>
              </div>

              <div>
                <p className="text-[10px] font-heading font-bold uppercase tracking-[0.25em] text-ndl-muted mb-2">
                  Every answer, cheapest first
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[...prompt.answers]
                    .sort((a, b) => a.points - b.points)
                    .map((answer) => (
                      <span
                        key={answer.label}
                        className={`text-xs px-2.5 py-1 rounded-full border ${
                          latest.answer?.label === answer.label
                            ? "border-ndl-accent text-ndl-accent"
                            : "border-ndl-surface text-ndl-muted"
                        }`}
                      >
                        {answer.label}{" "}
                        <span className="text-ndl-gold font-semibold">{answer.points}</span>
                      </span>
                    ))}
                </div>
                <p className="text-ndl-muted text-xs mt-3">{prompt.note}</p>
              </div>

              <button
                type="button"
                onClick={next}
                className="px-6 py-3 rounded font-heading font-bold text-xs uppercase tracking-widest bg-ndl-accent text-white hover:opacity-90 transition-opacity"
              >
                {index + 1 >= puzzle.prompts.length ? "See final score" : "Next prompt"}
              </button>
            </div>
          )
        )}
      </div>
    </div>
  );
}
