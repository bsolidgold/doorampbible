import type { Metadata } from "next";
import Link from "next/link";
import { ArticleLayout } from "@/components/ndl/ArticleLayout";

export const metadata: Metadata = {
  title: "The 2026 All-NDL First and Second Teams — NDL",
  description:
    "Ashton Anderegg, Adam Swartzfager, David Anderegg and Finn Anderegg make the First Team. Grant Bowers, Isaac Cameron, Jack Baker and Zachary Armijo make the Second.",
};

function TeamList({
  heading,
  note,
  players,
}: {
  heading: string;
  note: string;
  players: { id: string; name: string; team: string; line: string }[];
}) {
  return (
    <div className="my-8 rounded-lg border border-ndl-surface bg-ndl-secondary/60 overflow-hidden">
      <div className="px-5 py-4 border-b border-ndl-surface">
        <h3 className="font-heading font-black text-lg uppercase tracking-widest text-ndl-accent">
          {heading}
        </h3>
        <p className="text-xs text-ndl-muted mt-1">{note}</p>
      </div>
      <ul className="divide-y divide-ndl-surface/50">
        {players.map((p) => (
          <li key={p.id} className="px-5 py-4">
            <Link
              href={`/players/${p.id}`}
              className="font-heading font-black text-base uppercase tracking-wide text-ndl-text hover:text-ndl-accent transition-colors"
            >
              {p.name}
            </Link>
            <span className="ml-2 text-xs font-heading uppercase tracking-widest text-ndl-muted">
              {p.team}
            </span>
            <p className="mt-1 text-sm text-ndl-muted leading-relaxed">{p.line}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function AllNdlTeamsPage() {
  return (
    <ArticleLayout
      title="The 2026 All-NDL First and Second Teams"
      date="December 15, 2026"
    >
      <p>
        The league has named its two All-NDL teams for 2026. Eight players, four
        on each, picked on what they did across the regular season and the
        postseason.
      </p>

      <TeamList
        heading="All-NDL First Team"
        note="The four best seasons in the league."
        players={[
          {
            id: "ashton-anderegg",
            name: "Ashton Anderegg",
            team: "River Kings",
            line: "83 points across all ten games, nobody else played all ten. Made 16 two-pointers on 20 attempts — the rest of the league managed three between them all year.",
          },
          {
            id: "adam-swarzfager",
            name: "Adam Swartzfager",
            team: "Murray Mice",
            line: "Led the league in points with 86 and in blocks and steals with 36. Scored 9.6 a game in a league where nobody else cleared 8.5.",
          },
          {
            id: "david-anderegg",
            name: "David Anderegg",
            team: "BDT's",
            line: "22 points and 14 blocks in four appearances. Only Adam averaged more blocks and steals a game than his 3.5.",
          },
          {
            id: "finn-anderegg",
            name: "Finn Anderegg",
            team: "Trampoline Titans",
            line: "Eight points a game in three regular season appearances, then 21 more across two playoff games — second only to Adam in the postseason, having spent the early season managing a UCL tear.",
          },
        ]}
      />

      <TeamList
        heading="All-NDL Second Team"
        note="Four more who earned the recognition."
        players={[
          {
            id: "grant-bowers",
            name: "Grant Bowers",
            team: "Freaky Fredholers",
            line: "16 points in three appearances and a perfect 2-for-2 on two-pointers, on a side that finished without a win.",
          },
          {
            id: "isaac-cameron",
            name: "Isaac Cameron",
            team: "Freaky Fredholers",
            line: "Seven blocks and steals in four games for the Fredholers, and a Winterdome ring from 2025 to go with it.",
          },
          {
            id: "jack-baker",
            name: "Jack Baker",
            team: "River Kings",
            line: "Thirteen assists. The other thirty-two players in the league managed fourteen between them. Nobody has ever passed like this in the NDL.",
          },
          {
            id: "zachary-armijo",
            name: "Zachary Armijo",
            team: "BDT's",
            line: "A broken kneecap cost him the season, and he still came back, signed with the BDT's and got on the floor before a torn MCL ended it again.",
          },
        ]}
      />

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Three Andereggs
      </h2>
      <p>
        Three of the four First Team places went to Andereggs — Ashton, his
        father David, and Finn. They play for three different teams. The only
        non-Anderegg on the First Team is the man who led the league in
        everything, which is the clearest summary of the 2026 season anyone is
        likely to write.
      </p>

      <h2 className="font-heading font-bold text-xl uppercase tracking-wide text-ndl-text mt-6">
        Still to Come
      </h2>
      <p>
        The{" "}
        <Link
          href="/news/all-doofensive-team-2026"
          className="text-ndl-accent hover:underline"
        >
          All-Doofensive Team
        </Link>{" "}
        and the{" "}
        <Link href="/news/mvp-roty-2026" className="text-ndl-accent hover:underline">
          MVP and Rookie of the Year
        </Link>{" "}
        follow.
      </p>
    </ArticleLayout>
  );
}
