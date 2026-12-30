import type { Metadata } from "next";
import Link from "next/link";
import { SectionHeader } from "@/components/ndl/SectionHeader";

export const metadata: Metadata = {
  title: "Dooramp '95 — NDL Dooramp",
  description:
    "Play Dooramp '95 in the browser. Two on two in the backyard, solo or online with friends, with no install and no account.",
};

const KEYS: { action: string; keys: string; pad: string }[] = [
  { action: "Move and aim", keys: "W A S D", pad: "Left stick or D-pad" },
  { action: "Pass, steal or block", keys: "Right-click or Space", pad: "B" },
  { action: "Shoot a one, or kick a three", keys: "Left-click or L", pad: "Y" },
  { action: "Shoot a two", keys: "Q", pad: "A" },
  { action: "Pop up", keys: "E", pad: "RB" },
  { action: "Pause", keys: "Esc", pad: "Start" },
  { action: "Replay", keys: "R", pad: "View" },
];

export default function Dooramp95Page() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Link
        href="/games"
        className="text-sm font-semibold text-ndl-muted hover:text-ndl-accent transition-colors"
      >
        ← All games
      </Link>

      <div className="mt-5">
        <SectionHeader
          title="Play Dooramp '95"
          subtitle="Two on two in the backyard. Sixteen clubs, sixteen courts and a franchise to run, solo or online with friends."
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
          <h2 className="font-semibold text-sm text-ndl-accent mb-3">Play online with friends</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-ndl-muted leading-relaxed">
            <li>
              Choose <span className="text-ndl-text font-semibold">Online</span>, then{" "}
              <span className="text-ndl-text font-semibold">Host Game</span>. Everyone plays on
              their own device.
            </li>
            <li>
              In the lobby, open <span className="text-ndl-text font-semibold">Invite</span> and
              copy the six-character code or the link.
            </li>
            <li>
              Friends choose <span className="text-ndl-text font-semibold">Online</span>, then{" "}
              <span className="text-ndl-text font-semibold">Join Room</span>, and enter it.
            </li>
            <li>Pick teams and positions, ready up, and the host starts the game.</li>
          </ol>
          <p className="mt-4 text-sm text-ndl-muted leading-relaxed">
            Play one on one with CPU teammates, team up against the CPU, or go two on two with four
            people. Keep the game tab open while you play. If you drop out, choose{" "}
            <span className="text-ndl-text font-semibold">Rejoin Game</span> in the same tab.
          </p>
          <p className="mt-4 text-sm text-ndl-muted leading-relaxed">
            Players connect straight to each other, so the people in your room may be able to see
            your IP address. Only share codes with friends you trust.
          </p>
        </div>

        <div className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 p-5">
          <h2 className="font-semibold text-sm text-ndl-accent mb-3">Controls</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ndl-muted">
                  <th className="pb-2 pr-3 font-semibold">Action</th>
                  <th className="pb-2 pr-3 font-semibold">Keyboard and mouse</th>
                  <th className="pb-2 font-semibold">Gamepad</th>
                </tr>
              </thead>
              <tbody className="text-ndl-muted">
                {KEYS.map((k) => (
                  <tr key={k.action} className="border-t border-ndl-surface/50">
                    <td className="py-1.5 pr-3 text-ndl-text">{k.action}</td>
                    <td className="py-1.5 pr-3">{k.keys}</td>
                    <td className="py-1.5">{k.pad}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-ndl-muted leading-relaxed">
            Bouncing and catching are automatic. You can change any of these under Options &gt;
            Control mapping. On a phone, Options &gt; Touch size sets the button size.
          </p>
        </div>

        <div className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 p-5 lg:col-span-2">
          <h2 className="font-semibold text-sm text-ndl-accent mb-3">Scoring, the dooramp way</h2>
          <ul className="grid gap-x-8 gap-y-3 text-sm text-ndl-muted leading-relaxed lg:grid-cols-3">
            <li>
              <span className="text-ndl-text font-semibold">1</span> — a hand shot. With a live
              ball, hold left-click and let go in the green at the top of your bounce.
            </li>
            <li>
              <span className="text-ndl-text font-semibold">2</span> — a self header or a Spens.
              Hold <span className="text-ndl-text font-semibold">Q</span> with a live ball to head
              it, or before the pop-up to shoot it with your legs.
            </li>
            <li>
              <span className="text-ndl-text font-semibold">3</span> — a ground kick. Stand next to
              a loose ball on the mat, hold left-click to line it up, and let go in the green.
            </li>
          </ul>
          <p className="mt-4 text-sm text-ndl-muted leading-relaxed">
            Tap <span className="text-ndl-text font-semibold">E</span> for a knee pop to make the
            ball live first. New to it? Practice has 14 guided lessons.
          </p>
        </div>
      </div>

      <p className="mt-8 text-sm text-ndl-muted leading-relaxed">
        Version 2.0 — Online multiplayer takes over from Local Versus. Also new: simpler controls,
        guided practice lessons, 12 team celebrations and a New Year&apos;s cover. Press{" "}
        <span className="text-ndl-text font-semibold">R</span> on the title screen for the full
        notes.
      </p>

      <p className="mt-3 text-sm text-ndl-muted leading-relaxed">
        No install or account needed. Settings, lineups, franchises and replays save to this browser
        only. Plays with a keyboard and mouse, a gamepad, or a phone turned sideways.
      </p>
    </div>
  );
}
