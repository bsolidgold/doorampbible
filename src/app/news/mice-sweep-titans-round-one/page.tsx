import type { Metadata } from "next";
import Link from "next/link";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "Three Points in Two Games: Mice Sweep the Titans — NDL Dooramp",
};

export default function MiceSweepTitansPage() {
  return (
    <ArticleLayout
      title="Three Points in Two Games: Mice Sweep the Titans"
      date="November 28, 2026"
    >
      <p>
        The Murray Mice are through to the next round, and they got there about as narrowly as the
        format allows. <strong>12&ndash;11</strong>, then <strong>18&ndash;16</strong>. Two games, two
        wins, and the Trampoline Titans go home having lost a first-round series by a total of three
        points.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Game 1: Swartzfager Scores All of Them
      </h2>
      <p>
        Adam Swartzfager scored every one of the Murray Mice&apos;s 12 points &mdash; 9 from the one-point
        line and a three. Frank Patrone went 0-for-7 and Ben Martinsen 0-for-1; between them, the other two
        Mice took eight shots and made none. It is the second time this season Swartzfager has carried his
        entire team&apos;s scoring, after going for all 8 in the five-overtime Game 7 in August.
      </p>
      <p>
        Finn Anderegg had 9 of the Titans&apos; 11 on 17 attempts from one, with a three. Jameson Bench had
        the other 2.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Game 2: The Line Nearly Won It
      </h2>
      <p>
        The Titans found a different route and almost got there. Jameson Bench went{" "}
        <strong>4-for-5 from the free throw line</strong> &mdash; more made free throws than the entire
        league had recorded all season before this game &mdash; and scored all four of his points without
        making a shot from the floor. Finn Anderegg added 12 on 22 one-point attempts.
      </p>
      <p>
        Swartzfager answered with 14, including both of his two-point attempts, and added a game-high
        4 assists. Jaxon Gladhart and Frank Patrone chipped in two apiece &mdash; the points that turned
        out to be the series.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Finn&apos;s Volume
      </h2>
      <p>
        Anderegg took 39 one-point shots across the two games and made 15. Nobody in league history has
        shot that much in a series. He was the Titans&apos; offense and their ceiling at the same time
        &mdash; 21 of their 27 points, on 45 attempts from the floor.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Playoff Stats Are Their Own Thing Now
      </h2>
      <p>
        Postseason numbers are tracked separately from the regular season. There is a new{" "}
        <Link href="/stats" className="text-ndl-accent hover:underline">
          Playoffs tab
        </Link>{" "}
        on the stats page that shows only players who have appeared in a playoff game, and only what they
        did there.
      </p>
    </ArticleLayout>
  );
}
