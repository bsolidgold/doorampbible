import type { Metadata } from "next";
import Link from "next/link";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "Adam Swartzfager Is the 2026 MVP, Jameson Bench Rookie of the Year — NDL",
  description:
    "Adam Swartzfager led the NDL in points and in blocks and steals on the way to the 2026 MVP. Jameson Bench is Rookie of the Year.",
};

export default function MvpRotyPage() {
  return (
    <ArticleLayout
      title="Adam Swartzfager Is the 2026 MVP. Jameson Bench Is Rookie of the Year."
      date="December 15, 2026"
    >
      <p>
        The league&apos;s two biggest individual awards go to{" "}
        <strong className="text-ndl-text">Adam Swartzfager</strong> of the
        Murray Mice and{" "}
        <strong className="text-ndl-text">Jameson Bench</strong> of the
        Trampoline Titans. One of them led the NDL in almost everything it
        counts. The other played one regular season game.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-8">
        Most Valuable Player — Adam Swartzfager
      </h2>

      <div className="my-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Points", value: "86" },
          { label: "Per game", value: "9.6" },
          { label: "Blocks / steals", value: "36" },
          { label: "Games", value: "9" },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 px-4 py-3 text-center"
          >
            <p className="font-heading font-black text-2xl text-ndl-text tabular-nums">
              {value}
            </p>
            <p className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted mt-1">
              {label}
            </p>
          </div>
        ))}
      </div>

      <p>
        Swartzfager led the league in points and in blocks and steals. Not one
        or the other — both, by a distance in each. His 86 points came at 9.6 a
        game in a season where nobody else cleared 8.5, and his 36 blocks and
        steals came at four a game, more than any other player managed. The
        single-game record for blocks and steals is his, shared with Ashton
        Anderegg.
      </p>
      <p>
        The individual performances are the thing, though. He scored 15 of the
        Mice&apos;s 16 in the{" "}
        <Link
          href="/news/halloween-doubleheader-fredholers"
          className="text-ndl-accent hover:underline"
        >
          Halloween doubleheader
        </Link>
        . He{" "}
        <Link
          href="/news/mice-sweep-titans-round-one"
          className="text-ndl-accent hover:underline"
        >
          scored all twelve of their points
        </Link>{" "}
        in the playoff opener against the Titans, then put up 14 and four
        assists to close the series out. Across two playoff games he scored 26
        and took 11 blocks and steals.
      </p>
      <p>
        He took 152 one-point attempts and made 72 of them. That is more shots
        than anyone else in the league took of any kind, which is its own kind
        of argument: the Mice gave him the ball and he kept taking it.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-10">
        Rookie of the Year — Jameson Bench
      </h2>

      <p>
        Bench&apos;s case is not a volume case.{" "}
        <Link
          href="/news/mice-beat-titans-jameson-bench-debut-game10"
          className="text-ndl-accent hover:underline"
        >
          He debuted in Game 10
        </Link>{" "}
        and went scoreless. One regular season appearance, no points. On a
        sheet, that is the whole of it.
      </p>
      <p>
        Then the playoffs arrived and the Titans were being swept, and the
        rookie was the one standing at the line. Bench went{" "}
        <strong className="text-ndl-text">4-for-5 from the free throw line</strong>{" "}
        trying to keep game two alive — more free throws than any player in the
        league attempted all season, taken in the two games that mattered most,
        by the newest player on the floor. He finished the postseason with six
        points and five blocks and steals in two games, having scored none in
        the regular season.
      </p>
      <p>
        A free throw in dooramp means jumping off the tramp, releasing mid-air
        and landing off the back of it. It is the one shot in the sport taken
        with everybody watching and nobody contesting. Most players never take
        one. Bench took five in a losing playoff series and made four.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-10">
        The Full Slate
      </h2>
      <p>
        The{" "}
        <Link
          href="/news/all-ndl-teams-2026"
          className="text-ndl-accent hover:underline"
        >
          All-NDL First and Second Teams
        </Link>{" "}
        and the{" "}
        <Link
          href="/news/all-doofensive-team-2026"
          className="text-ndl-accent hover:underline"
        >
          All-Doofensive Team
        </Link>{" "}
        were announced earlier. Swartzfager is the only player on all three
        lists.
      </p>
    </ArticleLayout>
  );
}
