import type { Metadata } from "next";
import Link from "next/link";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "The 2026 All-Doofensive Team — NDL",
  description:
    "Ashton Anderegg, David Anderegg, Adam Swartzfager and Eli Huntsman make the 2026 All-Doofensive Team.",
};

const team = [
  {
    id: "ashton-anderegg",
    name: "Ashton Anderegg",
    club: "River Kings",
    stat: "30 blocks and steals",
    line: "Three a game across all ten fixtures. The only player in the league to take the floor every single time his team did, which means thirty came the hard way rather than in a hot fortnight.",
  },
  {
    id: "david-anderegg",
    name: "David Anderegg",
    club: "BDT's",
    stat: "3.5 a game",
    line: "Fourteen in four appearances. On a per-game basis only Adam was better, and David did it while captaining a side that spent the season a man short more often than not.",
  },
  {
    id: "adam-swarzfager",
    name: "Adam Swartzfager",
    club: "Murray Mice",
    stat: "36 blocks and steals",
    line: "The league lead, at four a game, from the same player who led it in scoring. Eleven more in two playoff games. The single-game record is his, shared with Ashton.",
  },
  {
    id: "eli-huntsman",
    name: "Eli Huntsman",
    club: "River Kings",
    stat: "10 in three games",
    line: "Two points scored all season and ten blocks and steals taken. Nobody else in the league has a ratio remotely like it. He is on this team for the half of dooramp that does not show up on a scoreboard.",
  },
];

export default function AllDoofensivePage() {
  return (
    <ArticleLayout title="The 2026 All-Doofensive Team" date="December 15, 2026">
      <p>
        The league has named its All-Doofensive Team for 2026:{" "}
        <strong className="text-ndl-text">Ashton Anderegg</strong>,{" "}
        <strong className="text-ndl-text">David Anderegg</strong>,{" "}
        <strong className="text-ndl-text">Adam Swartzfager</strong> and{" "}
        <strong className="text-ndl-text">Eli Huntsman</strong>.
      </p>

      <div className="my-8 space-y-4">
        {team.map((p) => (
          <div
            key={p.id}
            className="rounded-lg border border-ndl-surface bg-ndl-secondary/60 px-5 py-4"
          >
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <Link
                href={`/players/${p.id}`}
                className="font-heading font-black text-lg uppercase tracking-wide text-ndl-text hover:text-ndl-accent transition-colors"
              >
                {p.name}
              </Link>
              <span className="text-xs font-heading uppercase tracking-widest text-ndl-muted">
                {p.club}
              </span>
              <span className="ml-auto font-heading font-black text-sm uppercase tracking-wide text-ndl-gold">
                {p.stat}
              </span>
            </div>
            <p className="mt-2 text-sm text-ndl-muted leading-relaxed">{p.line}</p>
          </div>
        ))}
      </div>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        What Defence Looks Like Here
      </h2>
      <p>
        Dooramp counts blocks and steals as one number, which is the right way
        round for a sport where taking the ball out of the air between somebody
        else&apos;s hands is the same act as stopping a shot. Every bobble is an
        invitation. The players on this list are the ones who accepted it most
        often.
      </p>
      <p>
        Three of the four also made the{" "}
        <Link
          href="/news/all-ndl-teams-2026"
          className="text-ndl-accent hover:underline"
        >
          All-NDL First Team
        </Link>
        . Eli Huntsman did not, and his presence here is the point of having a
        separate team at all — he scored two points in 2026 and still shaped
        more possessions than most of the league.
      </p>
    </ArticleLayout>
  );
}
