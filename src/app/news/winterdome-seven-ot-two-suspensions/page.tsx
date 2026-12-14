import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "Seven Overtimes, Then Two Suspensions — NDL",
  description:
    "The Murray Mice beat the River Kings in seven overtimes at the Winterdome. Jack Baker gets two games for throwing a chair at Jameson Bench; Jaxon Gladhart gets one for driving at Eli Huntsman.",
};

export default function WinterdomeSuspensionsPage() {
  return (
    <ArticleLayout
      title="Seven Overtimes at the Winterdome, Then Two Suspensions"
      date="December 14, 2026"
    >
      <p>
        The <strong className="text-ndl-text">Murray Mice</strong> beat the{" "}
        <strong className="text-ndl-text">River Kings</strong> at the
        Winterdome after seven overtime periods. What happened once it was over
        has cost two players their next fixtures:{" "}
        <strong className="text-ndl-text">Jack Baker</strong> is suspended two
        games for throwing a chair at{" "}
        <strong className="text-ndl-text">Jameson Bench</strong>, who was
        watching from the side, and{" "}
        <strong className="text-ndl-text">Jaxon Gladhart</strong> is suspended
        one for driving his car at{" "}
        <strong className="text-ndl-text">Eli Huntsman</strong> in the car park
        afterwards.
      </p>

      <figure className="my-8">
        <Image
          src="/images/news/winterdome-baker-chair.jpg"
          alt="Jack Baker on the frozen tramp at the Winterdome"
          width={1033}
          height={738}
          className="w-full h-auto rounded-lg border border-ndl-surface"
        />
        <figcaption className="mt-3 text-center text-xs text-ndl-muted">
          Baker on the frozen tramp, before any of it. The chairs are visible
          behind him.
        </figcaption>
      </figure>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Seven Overtimes
      </h2>
      <p>
        Dooramp overtime starts with a fresh shot for the ball that either team
        may take, and the two sides traded that shot seven times before the
        Mice finally put it away. Nobody has played seven extra periods on a
        frozen tramp before, for the simple reason that nobody has been out
        there long enough to need to. By the end of it the court was being
        cleared of snow between periods.
      </p>
      <p>
        The River Kings were in the tournament at all because the BDT&apos;s{" "}
        <Link
          href="/news/dave-sits-out-winterdome-bdts-forfeit"
          className="text-ndl-accent hover:underline"
        >
          forfeited both games of their series
        </Link>
        . Having been handed a round they did not play, they went out in one
        they could not finish.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Baker, the Chair, and a Spectator
      </h2>
      <p>
        Baker threw a chair at Jameson Bench. Bench plays for the{" "}
        <strong className="text-ndl-text">Trampoline Titans</strong> and was not
        in the game — he had come to watch, and was standing on the side when it
        happened. He was not hurt.
      </p>
      <p>
        The two games are the heaviest suspension the league has handed out. The
        rulebook gives officials room to call anything a technical foul, but it
        has nothing to say about a player throwing furniture at somebody who is
        not playing, because until now nobody had. The league&apos;s position is
        that a spectator at a dooramp game is owed the same safety as a player
        in one.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Gladhart, in the Car Park
      </h2>
      <p>
        Afterwards, Gladhart drove at Eli Huntsman. Huntsman was not struck.
        Gladhart is suspended one game.
      </p>
      <p>
        Gladhart had just won. He is the reigning All-Star Game MVP and plays
        for the team that came out of seven overtimes ahead, which makes the
        whole thing harder to account for rather than easier. Huntsman has not
        commented.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        One Game and Two Games
      </h2>
      <p>
        The obvious objection to the two rulings is that they are the wrong way
        round. A chair thrown at a bystander drew two games; a car driven at an
        opponent drew one. The league has not explained the gap, and the
        rulebook does not contain a tariff — Section 8 covers what happens
        inside a game, and the Winterdome sits outside the season entirely.
      </p>
      <p>
        Both players sit out their next fixtures. Neither incident has anything
        in the rulebook written for it, which is the clearest sign yet that
        something needs adding to it.
      </p>
    </ArticleLayout>
  );
}
