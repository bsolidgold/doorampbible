import Link from "next/link";
import Image from "next/image";
import { WinterdomeHero } from "@/components/ndl/WinterdomeHero";
import { LeadStory } from "@/components/ndl/LeadStory";
import { NewsCard, NewsRow } from "@/components/ndl/NewsCard";
import { StandingsTable, sortStandings } from "@/components/ndl/StandingsTable";
import { LeaderBoard } from "@/components/ndl/LeagueLeaders";
import { Scoreline } from "@/components/ndl/Scoreline";
import { DoorampAI } from "@/components/ndl/DoorampAI";
import { DomeLines } from "@/components/ndl/DomeLines";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { newsArticles } from "@/data/news";
import { standings } from "@/data/standings";
import { formatIsoDate, upcomingLabel } from "@/lib/schedule";
import { getUpcoming, leagueToday } from "@/lib/upcoming";
import { latestGame, leaders, seasonSummary } from "@/lib/stats";

// Hourly, so a game stops being "next up" once its day has passed.
export const revalidate = 3600;

const textLink = "font-semibold text-ndl-accent underline-offset-4 hover:underline";

export default async function Home() {
  const summary = seasonSummary();
  const recent = latestGame();
  const [next] = await getUpcoming(leagueToday());
  const scoringLeaders = leaders((t) => t.points, { detail: (t) => `${t.games} games`, limit: 5 });

  const [lead, ...rest] = newsArticles;
  const [topTeam] = sortStandings(standings);

  return (
    <>
      {/* The Winterdome leads the page — it is the event the league is built around. */}
      <WinterdomeHero />

      {/* What this place is, in one line, for anyone who has never seen the sport. */}
      <section className="shell pb-10 pt-4 sm:pb-14">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
          <Image
            src="/logos/dooSilhouette.png"
            alt="NDL logo"
            width={112}
            height={112}
            className="h-20 w-20 flex-shrink-0 sm:h-28 sm:w-28"
          />
          <div className="flex-1">
            <h1 className="font-display text-4xl leading-none sm:text-5xl">The Dooramp Bible</h1>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-ndl-muted">
              The home of the National Dooramp League. A sport played on a trampoline, with a real
              rulebook, a draft and a season. News, stats, rules and history — all of it lives here.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:flex-nowrap">
            <Link
              href="/rules"
              className="inline-flex h-12 items-center whitespace-nowrap rounded bg-navy px-5 font-semibold text-white transition-colors hover:bg-navy-soft"
            >
              Read the rulebook
            </Link>
            <Link
              href="/ask"
              className="inline-flex h-12 items-center whitespace-nowrap rounded border border-navy px-5 font-semibold transition-colors hover:bg-navy hover:text-white"
            >
              Ask Dooramp AI
            </Link>
            <Link
              href="/standings"
              className="inline-flex h-12 items-center whitespace-nowrap rounded border border-navy px-5 font-semibold transition-colors hover:bg-navy hover:text-white"
            >
              Standings
            </Link>
          </div>
        </div>
      </section>

      {/* Latest result, what is next, and the season in four numbers. */}
      <section className="bg-snow">
        <div className="shell grid gap-x-12 gap-y-10 py-10 sm:py-14 lg:grid-cols-[1.7fr_1fr]">
          <div>
            <h2 className="font-display text-2xl leading-none">Latest result</h2>
            {recent ? (
              <>
                <p className="mb-5 mt-1 text-ndl-muted">
                  {recent.round ? `${recent.round}, ` : ""}
                  {recent.date}
                </p>
                <Scoreline game={recent} />
                {recent.newsSlug && (
                  <p className="mt-5 text-center">
                    <Link href={`/news/${recent.newsSlug}`} className={textLink}>
                      Read the recap
                    </Link>
                  </p>
                )}
              </>
            ) : (
              <p className="mt-3 text-ndl-muted">No games recorded yet.</p>
            )}
          </div>

          <div className="flex flex-col justify-between gap-8 lg:border-l lg:border-ndl-surface lg:pl-12">
            <div>
              <h2 className="font-display text-2xl leading-none">Next up</h2>
              {next ? (
                <>
                  <p className="mt-3 font-display text-3xl leading-[1.05]">{upcomingLabel(next)}</p>
                  <p className="mt-2 text-ndl-muted">
                    {formatIsoDate(next.date)}
                    {next.time ? ` · ${next.time}` : ""}
                    {next.location ? ` · ${next.location}` : ""}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-ndl-muted">Nothing scheduled right now.</p>
              )}
              <p className="mt-2">
                <Link href="/schedule" className={textLink}>
                  Full schedule
                </Link>
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              {[
                { label: "Games played", value: String(summary.gamesPlayed) },
                { label: "Points per game", value: summary.pointsPerGame },
                { label: "League 3PT", value: summary.threePct },
                {
                  label: topTeam ? topTeam.name : "Top team",
                  value: topTeam ? `${topTeam.wins}–${topTeam.losses}` : "—",
                },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-0.5 text-[0.9375rem] text-ndl-muted">{label}</dt>
                  <dd className="font-display text-4xl leading-none tabular-nums sm:text-5xl">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* News */}
      <section className="shell py-14 sm:py-20">
        <SectionHeader
          title="Latest news"
          action={
            <Link href="/news" className={textLink}>
              All news
            </Link>
          }
        />
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-[1.75fr_1fr]">
          <LeadStory article={lead} />
          <div className="space-y-6">
            {rest.slice(0, 5).map((article) => (
              <NewsRow key={article.slug} article={article} />
            ))}
          </div>
        </div>
        <div className="mt-12 grid gap-x-8 gap-y-10 border-t border-ndl-surface pt-10 sm:grid-cols-2 lg:grid-cols-3">
          {rest.slice(5, 8).map((article) => (
            <NewsCard key={article.slug} article={article} />
          ))}
        </div>
      </section>

      {/* Standings and scoring */}
      <section className="bg-snow">
        <div className="shell grid gap-x-16 gap-y-14 py-14 sm:py-20 lg:grid-cols-[1.35fr_1fr]">
          <div>
            <SectionHeader
              title="2026 standings"
              action={
                <Link href="/standings" className={textLink}>
                  Full table
                </Link>
              }
            />
            <StandingsTable teams={standings} compact />
          </div>
          <div>
            <LeaderBoard large title="Scoring leaders" note="Regular season points" rows={scoringLeaders} />
            <p className="mt-4">
              <Link href="/leaders" className={textLink}>
                All leaders and records
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* The biggest of the games, on a screen of its own. */}
      <section className="overflow-hidden bg-navy-deep text-white">
        <div className="shell grid items-center gap-x-12 gap-y-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <h2 className="font-display text-5xl leading-[0.92] sm:text-7xl">Dooramp ’95</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/85">
              Two on two in the backyard across sixteen courts. Play a quick game, take on a friend,
              or draft and trade your way through a franchise.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/games/dooramp-95"
                className="inline-flex h-12 items-center rounded bg-flag px-6 font-semibold transition-colors hover:bg-flag-dark focus-visible:outline-ice"
              >
                Play now
              </Link>
              <Link
                href="/games"
                className="inline-flex h-12 items-center rounded border border-white/50 px-6 font-semibold transition-colors hover:bg-white hover:text-navy focus-visible:outline-ice"
              >
                All the games
              </Link>
            </div>
          </div>
          <Link href="/games/dooramp-95" className="block rounded focus-visible:outline-ice">
            <Image
              src="/images/games/dooramp-95.png"
              alt="Dooramp ’95 on screen: a two on two game around the dome"
              width={1280}
              height={960}
              sizes="(min-width: 1024px) 700px, 100vw"
              className="aspect-[16/10] w-full rounded border-4 border-white object-cover"
            />
          </Link>
        </div>
      </section>

      {/* Ask AI — used to be its own tab, it lives here now. */}
      <section className="relative overflow-hidden bg-ice">
        <DomeLines className="pointer-events-none absolute -bottom-8 -right-24 w-[34rem] max-w-none text-navy/15" />
        <div className="shell relative py-14 sm:py-20">
          <h2 className="font-display text-4xl leading-none sm:text-5xl">Ask Dooramp AI</h2>
          <p className="mb-6 mt-3 max-w-2xl text-lg text-navy">
            It reads the full rulebook and every box score on this site before it answers.
          </p>
          <div className="max-w-4xl">
            <DoorampAI />
          </div>
        </div>
      </section>

      {/* Hotline and what is on the way */}
      <section className="shell grid gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl leading-none sm:text-4xl">Dooramp Hotline</h2>
          <p className="mt-3 text-lg text-ndl-muted">Contact us at</p>
          <a
            href="tel:+18018200326"
            className="mt-1 inline-block whitespace-nowrap font-display text-[clamp(2.75rem,11vw,5rem)] leading-none tabular-nums text-ndl-accent underline-offset-8 hover:underline"
          >
            (801) 820-0326
          </a>
        </div>
        <div>
          <h2 className="font-display text-3xl leading-none sm:text-4xl">Coming soon</h2>
          <dl className="mt-5 grid gap-6 sm:grid-cols-2">
            {[
              {
                title: "Shop",
                desc: "Official doorampball, trampolines, domes, retaining walls, and more.",
              },
              {
                title: "Winterdome broadcast",
                desc: "Live coverage of the tournament, beyond the trailer up top.",
              },
            ].map(({ title, desc }) => (
              <div key={title} className="border-t-2 border-navy pt-4">
                <dt className="font-display text-2xl leading-none">{title}</dt>
                <dd className="mt-2 leading-relaxed text-ndl-muted">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
