/**
 * Dooramp Wordle — a five-letter word a day, drawn from dooramp's own
 * vocabulary: rulebook terms, team names, body parts that can legally put the
 * ball through the triangle.
 */

export interface WordleWord {
  word: string;
  /** Shown once the round is over, so the word teaches something. */
  hint: string;
}

/**
 * Add to the end of this list rather than inserting into the middle — the
 * daily pick is an index into it, so reordering reshuffles past puzzles.
 */
export const WORDLE_WORDS: WordleWord[] = [
  { word: "TRAMP", hint: "The surface the whole sport is played on." },
  { word: "BLOCK", hint: "Swatting a shot before it reaches the triangle." },
  { word: "SHOOT", hint: "What you do once you are off the ground." },
  { word: "SCORE", hint: "One, two or three, depending on the body part." },
  { word: "POINT", hint: "The unit of a dooramp scoreline." },
  { word: "DRAFT", hint: "How captains fill a roster each season." },
  { word: "BOUND", hint: "Leave the tramp with the ball and you are out of them." },
  { word: "TOWEL", hint: "What marks the triangle on the front of the dome." },
  { word: "CLIMB", hint: "The kind of dome the goal is cut into." },
  { word: "FLOAT", hint: "A player loaned to both teams, like Jaxon at the All-Star game." },
  { word: "BENCH", hint: "Where the subs sit — and Jameson's surname." },
  { word: "TITAN", hint: "Half of a team name that starts with Trampoline." },
  { word: "KINGS", hint: "The River ____." },
  { word: "STEAL", hint: "Taking the ball off the offense cleanly." },
  { word: "GUARD", hint: "To stay between your man and the dome." },
  { word: "SWISH", hint: "Clean through the towel, nothing touched." },
  { word: "KNEES", hint: "A legal but awkward way to put the ball through." },
  { word: "CHEST", hint: "Body part used for a one-pointer at close range." },
  { word: "HANDS", hint: "You may not use these to hold the ball on the ground." },
  { word: "BUTTS", hint: "Yes, you can score this way. It counts." },
  { word: "CLOCK", hint: "What runs down in each quarter." },
  { word: "ROUND", hint: "A stage of the playoffs." },
  { word: "FINAL", hint: "The last game of the season." },
  { word: "CHAMP", hint: "What the last team standing becomes." },
  { word: "FOULS", hint: "Rack up enough and the other team shoots free throws." },
  { word: "JUMPS", hint: "What the tramp exists to make bigger." },
  { word: "GOALS", hint: "The triangles on the dome." },
  { word: "SHOTS", hint: "Attempts at the triangle." },
  { word: "TEAMS", hint: "There are five of them in the league." },
  { word: "RULES", hint: "The thing this whole site is a bible for." },
  { word: "DOMES", hint: "More than one of the thing you shoot at." },
  { word: "GRABS", hint: "Pulling the ball out of the air." },
  { word: "PASSE", hint: "Almost a pass, but the French spelling." },
  { word: "SOLOS", hint: "This style of play was banned by rule change." },
  { word: "MERCY", hint: "What you ask for down twenty in the fourth." },
  { word: "SPIKE", hint: "Driving the ball straight down through the towel." },
  { word: "ANGLE", hint: "What you need on a bank shot off the dome." },
  { word: "RISER", hint: "A player having a breakout season." },
  { word: "LANDS", hint: "What you must do before holding the ball again." },
  { word: "FORCE", hint: "What a good defense makes you shoot under." },
];

/** First day of Dooramp Wordle. Puzzle #1 is this date. */
const EPOCH = Date.UTC(2026, 10, 1); // 1 November 2026
const DAY_MS = 86_400_000;

/** How many days since the epoch, counted in UTC so everyone gets the same word. */
export function puzzleNumber(now: Date = new Date()): number {
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.max(0, Math.floor((today - EPOCH) / DAY_MS)) + 1;
}

export function wordForToday(now: Date = new Date()): WordleWord & { number: number } {
  const number = puzzleNumber(now);
  const entry = WORDLE_WORDS[(number - 1) % WORDLE_WORDS.length];
  return { ...entry, number };
}

export type TileState = "correct" | "present" | "absent";

/**
 * Standard Wordle marking, including the duplicate-letter case: a letter is
 * only marked "present" while unmatched copies of it remain in the answer.
 */
export function markGuess(guess: string, answer: string): TileState[] {
  const result: TileState[] = new Array(guess.length).fill("absent");
  const remaining: Record<string, number> = {};

  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) {
      result[i] = "correct";
    } else {
      remaining[answer[i]] = (remaining[answer[i]] ?? 0) + 1;
    }
  }

  for (let i = 0; i < guess.length; i++) {
    if (result[i] === "correct") continue;
    const letter = guess[i];
    if ((remaining[letter] ?? 0) > 0) {
      result[i] = "present";
      remaining[letter] -= 1;
    }
  }

  return result;
}
