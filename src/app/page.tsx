import Link from "next/link";
import Image from "next/image";
import { Hero } from "@/components/ndl/Hero";
import { WinterdomeHero } from "@/components/ndl/WinterdomeHero";
import { NewsGrid } from "@/components/ndl/NewsGrid";
import { StandingsTable } from "@/components/ndl/StandingsTable";
import { DoorampAI } from "@/components/ndl/DoorampAI";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { newsArticles } from "@/data/news";
import { standings } from "@/data/standings";
import { upcomingGames } from "@/data/schedule";
import { formatIsoDate, upcomingLabel } from "@/lib/schedule";
import { latestGame, leaders, seasonSummary } from "@/lib/stats";

export default function Home() {
  const summary = seasonSummary();
  const recent = latestGame();
  const next = [...upcomingGames].sort((a, b) => a.date.localeCompare(b.date))[0];
  const scoringLeaders = leaders((t) => t.points, { detail: (t) => `${t.games} GP`, limit: 5 });

  const [lead, ...rest] = newsArticles;
  const topTeam = [...standings].sort((a, b) => b.wins * 2 - b.losses - (a.wins * 2 - a.losses))[0];

  return (
    <>
      {/* The Winterdome leads the page — it is the event the league is built around. */}
      <WinterdomeHero />

      <Hero />

      {/* Season at a glance */}
      <section className="border-y border-ndl-surface bg-ndl-secondary/40">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Games played", value: String(summary.gamesPlayed) },
            { label: "Points per game", value: summary.pointsPerGame },
            { label: "League 3PT", value: summary.threePct },
            { label: "Top team", value: topTeam ? `${topTeam.wins}-${topTeam.losses}` : "---", sub: topTeam?.name },
          ].map(({ label, value, sub }) => (
            <div key={label} className="min-w-0">
              <p className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted">
                {label}
              </p>
              <p className="font-heading font-black text-xl sm:text-2xl text-ndl-text tabular-nums leading-tight">
                {value}
              </p>
              {sub && <p className="text-xs text-ndl-muted truncate">{sub}</p>}
            </div>
          ))}
        </div>
      </section>

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-12">
        {/* Last result / next game */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
          <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-5">
            <p className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted mb-3">
              Latest result
            </p>
            {recent ? (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-heading font-bold text-sm uppercase tracking-wide text-ndl-text truncate">
                    {recent.teams[0].name}
                  </span>
                  <span className="font-heading font-black text-2xl text-ndl-text tabular-nums">
                    {recent.teams[0].score ?? "—"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 mt-1">
                  <span className="font-heading font-bold text-sm uppercase tracking-wide text-ndl-muted truncate">
                    {recent.teams[1].name}
                  </span>
                  <span className="font-heading font-black text-2xl text-ndl-muted tabular-nums">
                    {recent.teams[1].score ?? "—"}
                  </span>
                </div>
                <p className="mt-3 text-xs text-ndl-muted">
                  {recent.date}
                  {recent.round ? ` · ${recent.round}` : ""}
                </p>
                {recent.newsSlug && (
                  <Link
                    href={`/news/${recent.newsSlug}`}
                    className="mt-3 inline-block text-xs font-heading font-semibold uppercase tracking-widest text-ndl-accent hover:underline"
                  >
                    Read the recap →
                  </Link>
                )}
              </>
            ) : (
              <p className="text-ndl-muted text-sm">No games recorded yet.</p>
            )}
          </div>

          <div className="bg-ndl-secondary border border-ndl-surface rounded-lg p-5">
            <p className="text-[10px] font-heading font-semibold uppercase tracking-widest text-ndl-muted mb-3">
              Next up
            </p>
            {next ? (
              <>
                <p className="font-heading font-bold text-lg uppercase tracking-wide text-ndl-text leading-tight">
                  {upcomingLabel(next)}
                </p>
                <p className="mt-2 text-sm text-ndl-muted">
                  {formatIsoDate(next.date)}
                  {next.time ? ` · ${next.time}` : ""}
                  {next.location ? ` · ${next.location}` : ""}
                </p>
              </>
            ) : (
              <p className="text-ndl-muted text-sm">Nothing scheduled right now.</p>
            )}
            <Link
              href="/schedule"
              className="mt-3 inline-block text-xs font-heading font-semibold uppercase tracking-widest text-ndl-accent hover:underline"
            >
              Full schedule →
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_780px] gap-10">
          {/* News */}
          <section className="min-w-0">
            <SectionHeader title="Latest News" />

            {lead && (
              <Link href={`/news/${lead.slug}`} className="block group mb-4">
                <article className="bg-ndl-secondary border border-ndl-surface rounded-lg overflow-hidden transition-colors group-hover:border-ndl-accent/50">
                  {lead.image && (
                    <div className="relative w-full h-56 sm:h-72">
                      <Image
                        src={lead.image}
                        alt={lead.imageAlt ?? lead.title}
                        fill
                        className={`object-cover transition-transform duration-300 group-hover:scale-[1.03] ${lead.imagePosition ?? ""}`}
                        priority
                      />
                    </div>
                  )}
                  <div className="p-5">
                    <span className="text-[10px] font-heading font-bold uppercase tracking-widest text-ndl-accent">
                      Top story · {lead.date}
                    </span>
                    <h2 className="mt-2 font-heading font-black text-2xl sm:text-3xl uppercase tracking-wide text-ndl-text leading-tight group-hover:text-ndl-accent transition-colors">
                      {lead.title}
                    </h2>
                    <p className="mt-2 text-ndl-muted text-sm leading-relaxed">{lead.excerpt}</p>
                  </div>
                </article>
              </Link>
            )}

            <NewsGrid articles={rest.slice(0, 3)} />

            <div className="mt-4 flex justify-end">
              <Link
                href="/news"
                className="inline-block px-5 py-2 text-xs font-heading font-semibold uppercase tracking-widest border border-ndl-accent text-ndl-accent rounded hover:bg-ndl-accent hover:text-white transition-colors duration-200"
              >
                View All News →
              </Link>
            </div>
          </section>

          {/* Sidebar */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-24 space-y-8">
              <div>
                <SectionHeader title="2026 Standings" />
                <StandingsTable teams={standings} />
              </div>

              <div>
                <SectionHeader title="Scoring Leaders" />
                <div className="bg-ndl-secondary border border-ndl-surface rounded-lg overflow-hidden">
                  <ol className="divide-y divide-ndl-surface/50">
                    {scoringLeaders.map((row, i) => (
                      <li key={row.player.id}>
                        <Link
                          href={`/players/${row.player.id}`}
                          className="flex items-center gap-3 px-4 py-2.5 hover:bg-ndl-surface/20 transition-colors group"
                        >
                          <span
                            className={`font-heading font-black text-sm w-5 tabular-nums ${
                              i === 0 ? "text-ndl-gold" : "text-ndl-muted"
                            }`}
                          >
                            {i + 1}
                          </span>
                          <Image
                            src={row.player.photo}
                            alt={row.player.name}
                            width={28}
                            height={28}
                            className="w-7 h-7 rounded-full object-cover bg-ndl-surface flex-shrink-0"
                          />
                          <span className="flex-1 min-w-0 text-sm text-ndl-text group-hover:text-ndl-accent transition-colors truncate">
                            {row.player.name}
                          </span>
                          <span className="text-[11px] text-ndl-muted tabular-nums">{row.detail}</span>
                          <span className="font-heading font-black text-base text-ndl-text tabular-nums">
                            {row.value}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="mt-3 flex justify-end">
                  <Link
                    href="/leaders"
                    className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-accent hover:underline"
                  >
                    All leaders & records →
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Ask AI — used to be its own tab, it lives here now. */}
        <section className="mt-16">
          <SectionHeader
            title="Ask Dooramp AI"
            subtitle="It reads the full rulebook and every box score on this site before it answers."
          />
          <div className="max-w-3xl">
            <DoorampAI />
          </div>
        </section>

        {/* Hotline */}
        <section className="mt-16">
          <div className="bg-ndl-secondary border border-ndl-accent/40 rounded-lg p-6 text-center">
            <p className="text-xs font-heading font-semibold uppercase tracking-widest text-ndl-muted mb-2">Dooramp Hotline</p>
            <p className="text-ndl-text text-sm mb-1">Contact us at</p>
            <a
              href="tel:+18018200326"
              className="text-3xl font-heading font-black text-ndl-accent tracking-widest hover:opacity-80 transition-opacity"
            >
              (801) 820-0326
            </a>
          </div>
        </section>

        {/* Coming Soon */}
        <section className="mt-16">
          <SectionHeader title="Coming Soon" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              <div
                key={title}
                className="bg-ndl-secondary border border-ndl-surface rounded-lg p-5 opacity-70"
              >
                <h3 className="font-heading font-bold text-base uppercase tracking-wide text-ndl-accent mb-2">
                  {title}
                </h3>
                <p className="text-ndl-muted text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
