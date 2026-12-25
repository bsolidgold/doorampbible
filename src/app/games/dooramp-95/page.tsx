import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";

export const metadata: Metadata = {
  title: "Dooramp '95 — NDL Dooramp",
  description:
    "Play Dooramp '95 in the browser. Two on two in the backyard, solo or with a friend, with no install and no account.",
};

const KEYS: { action: string; p1: string; p2: string; pad: string }[] = [
  { action: "Move and aim", p1: "W A S D", p2: "Arrows", pad: "Left stick" },
  { action: "Enter, pump, jump", p1: "Space", p2: "Num 0", pad: "A" },
  { action: "Toss, catch, steal", p1: "J", p2: "Num 1", pad: "X" },
  { action: "Pass, inbound, switch", p1: "K", p2: "Num 2", pad: "B" },
  { action: "Switch only (manual)", p1: "U", p2: "Num 4", pad: "LB" },
  { action: "Shoot or block", p1: "L", p2: "Num 3", pad: "Y" },
  { action: "Body contact", p1: "I", p2: "Num 5", pad: "RB" },
  { action: "Modifier", p1: "Left Shift", p2: "Right Shift", pad: "LT" },
  { action: "Pause", p1: "Esc", p2: "—", pad: "Start" },
];

export default function Dooramp95Page() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link
        href="/games"
        className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← All games
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Play Dooramp '95"
          subtitle="Two on two in the backyard. Sixteen clubs, sixteen courts and a franchise to run, solo or with a friend."
        />
      </div>

      {/*
       * The game ships as one self-contained HTML document and is kept in its
       * own frame on purpose, so its styles and its keyboard shortcuts stay
       * inside the player and do not reach the rest of the site.
       */}
      <div className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 p-3 sm:p-4">
        <iframe
          src="/dooramp-95.html"
          title="Play Dooramp '95"
          width={640}
          height={480}
          loading="lazy"
          allow="fullscreen; gamepad"
          allowFullScreen
          className="dooramp95-game rounded"
        />
        <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
          On a phone, turn sideways for touch controls. On a desktop, click
          inside the game and press{" "}
          <span className="text-ndl-text font-semibold">Enter</span> twice for a
          Quick Game. <span className="text-ndl-text font-semibold">F</span> is
          fullscreen, <span className="text-ndl-text font-semibold">Esc</span>{" "}
          pauses, and{" "}
          <span className="text-ndl-text font-semibold">Shift + Tab</span> gives
          the keyboard back to this page.{" "}
          <a
            href="/dooramp-95.html"
            target="_blank"
            rel="noopener"
            className="text-ndl-accent hover:underline"
          >
            Open it in a new tab →
          </a>
        </p>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 p-5">
          <h2 className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-accent mb-3">
            Scoring, the dooramp way
          </h2>
          <ul className="space-y-2 text-sm text-ndl-muted leading-relaxed">
            <li>
              <span className="text-ndl-text font-semibold">1</span> — a hand
              shot. Hold <span className="text-ndl-text font-semibold">L</span>{" "}
              and release in the green for the highest arc; early or late sends
              it flatter.
            </li>
            <li>
              <span className="text-ndl-text font-semibold">2</span> — a self
              header or a ground Spens. Tap{" "}
              <span className="text-ndl-text font-semibold">I</span> with a live
              ball to toss it up and head it, or hold{" "}
              <span className="text-ndl-text font-semibold">Shift + I</span> to
              trap it with your legs and let go at the peak.
            </li>
            <li>
              <span className="text-ndl-text font-semibold">3</span> — a clean
              kick or a header, hands untouched. Pass low with{" "}
              <span className="text-ndl-text font-semibold">Shift + K</span> and
              tap <span className="text-ndl-text font-semibold">I</span> at the
              cue, or pass with{" "}
              <span className="text-ndl-text font-semibold">K</span> and let your
              teammate head it.
            </li>
            <li>
              A clean three-point rear redirect wins the match outright, behind
              or not — the butt shot rule, in a video game.
            </li>
          </ul>
          <p className="mt-4 text-xs text-ndl-muted leading-relaxed">
            Without the ball, hold{" "}
            <span className="text-ndl-text font-semibold">Space</span> as you
            land and let go to take off higher. League mode is four two-minute quarters. Classic is first to seven,
            win by two, the way the{" "}
            <Link href="/rules" className="text-ndl-accent hover:underline">
              original rules
            </Link>{" "}
            had it.
          </p>
        </div>

        <div className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 p-5">
          <h2 className="font-heading font-bold text-sm uppercase tracking-widest text-ndl-accent mb-3">
            Controls
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-ndl-muted font-heading uppercase tracking-widest">
                  <th className="pb-2 pr-3 font-semibold">Action</th>
                  <th className="pb-2 pr-3 font-semibold">P1</th>
                  <th className="pb-2 pr-3 font-semibold">P2</th>
                  <th className="pb-2 font-semibold">Pad</th>
                </tr>
              </thead>
              <tbody className="text-ndl-muted">
                {KEYS.map((k) => (
                  <tr key={k.action} className="border-t border-ndl-surface/50">
                    <td className="py-1.5 pr-3 text-ndl-text">{k.action}</td>
                    <td className="py-1.5 pr-3 tabular-nums">{k.p1}</td>
                    <td className="py-1.5 pr-3 tabular-nums">{k.p2}</td>
                    <td className="py-1.5 tabular-nums">{k.pad}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-ndl-muted leading-relaxed">
            <span className="text-ndl-text font-semibold">F1</span> opens the
            full controls and rules inside the game.{" "}
            <span className="text-ndl-text font-semibold">B</span> is the box
            score, <span className="text-ndl-text font-semibold">T</span> calls a
            timeout, <span className="text-ndl-text font-semibold">F4</span>{" "}
            changes the game plan. On a phone, Options &gt; Touch size sets the
            button size.
          </p>
        </div>
      </div>

      <p className="mt-8 text-xs text-ndl-muted leading-relaxed">
        Version 1.9 — Franchise Mode takes over from Season Mode. Start with
        your captain, draft, trade and manage injuries over as many seasons as
        you like. Also new: the Midville Stallions and Sleepy Hills Bobcats,
        the Alley Oop, and full replays of your last three games. Press{" "}
        <span className="text-ndl-text font-semibold">R</span> on the title
        screen for the full notes.
      </p>

      <p className="mt-3 text-xs text-ndl-muted leading-relaxed">
        Runs entirely in your browser — nothing is uploaded and no account is
        needed. Settings, lineups, franchises and replays save to this browser only. Plays with a
        keyboard, a mouse, a gamepad, or a phone turned sideways.
      </p>
    </div>
  );
}
