import type { Metadata } from "next";
import Link from "next/link";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "Dave Sits Out the Winterdome, BDT's Forfeit Both to the River Kings — NDL",
  description:
    "David Anderegg has told the league he does not want to play the Winterdome, and the BDT's are handing the River Kings both games of their series.",
};

export default function DaveForfeitPage() {
  return (
    <ArticleLayout
      title="Dave Sits Out the Winterdome, and the BDT's Hand the River Kings Both"
      date="December 12, 2026"
    >
      <p>
        <strong className="text-ndl-text">David Anderegg</strong> does not want
        to play the Winterdome. He has told the league as much, and the
        consequence arrived with it: the{" "}
        <strong className="text-ndl-text">BDT&apos;s</strong> are forfeiting
        both games of their series to the{" "}
        <strong className="text-ndl-text">River Kings</strong>. A double
        forfeit. Not a ball popped up, not a shot taken.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        The Same Day
      </h2>
      <p>
        This lands hours after{" "}
        <Link
          href="/news/zach-armijo-mcl-autoshop"
          className="text-ndl-accent hover:underline"
        >
          Zachary Armijo tore his MCL in auto shop
        </Link>
        , which had already ruled him out of the same series. A captain looking
        at a short bench, a man down, and a tournament played on a frozen tramp
        decided he had seen enough of all three. Whether the injury caused the
        decision or merely preceded it, Anderegg has not said.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Father Against Son, Except Nobody Plays
      </h2>
      <p>
        The River Kings are captained by{" "}
        <strong className="text-ndl-text">Ashton Anderegg</strong>
        {" — "}
        David&apos;s son. The series the BDT&apos;s have walked away from was the one fixture
        on the calendar with an Anderegg captaining each side of the dome, and
        the only one where a father had to beat his own son to advance. Ashton
        takes two wins he did not have to earn, and the question goes unanswered
        for another year.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        It Has Happened Before
      </h2>
      <p>
        The league has worn this once already this season. In October, Grant
        Bowers{" "}
        <Link
          href="/news/fredholers-forfeit-two-games"
          className="text-ndl-accent hover:underline"
        >
          failed to show for two Fredholers fixtures
        </Link>
        , handing wins to the Mice and the River Kings. That was a captain who
        did not turn up. This is a captain who said in advance that he would
        not. The result on the sheet is identical; the two are not the same
        thing.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        What It Costs the Rest of Them
      </h2>
      <p>
        Dooramp is 2v2, and a captain who withdraws does not only withdraw
        himself. Devin Murray and Aiden Shipp lose a series they were fit and
        willing to play. Armijo, already out, now has nothing to come back to.
        The BDT&apos;s finished the regular season at 2&ndash;2 and leave the
        postseason without having contested it.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        The Winterdome Goes On
      </h2>
      <p>
        The Winterdome is the one event the league holds outside the season
        entirely — no standings, no fixtures, one tournament on a frozen tramp.
        It is also optional, which is the whole of the league&apos;s position
        here. Nobody is compelled to go out into the cold. The BDT&apos;s
        forfeit stands, the River Kings advance, and the tournament is held
        with whoever turns up.
      </p>
    </ArticleLayout>
  );
}
