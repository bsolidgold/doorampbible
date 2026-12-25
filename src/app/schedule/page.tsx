import type { Metadata } from "next";
import { GameArchive } from "@/components/ndl/GameArchive";
import { PageHeader } from "@/components/ndl/PageHeader";
import { ScheduleCalendar } from "@/components/ndl/ScheduleCalendar";
import { SectionHeader } from "@/components/ndl/SectionHeader";
import { formatIsoDate, getCalendarEvents, upcomingLabel } from "@/lib/schedule";
import { getUpcoming, leagueToday } from "@/lib/upcoming";

export const metadata: Metadata = { title: "Schedule — NDL Dooramp" };

// Re-render hourly so the highlighted "today" doesn't freeze at build time.
export const revalidate = 3600;

export default async function SchedulePage() {
  const today = leagueToday();
  const upcoming = await getUpcoming(today);
  const events = getCalendarEvents(upcoming);

  return (
    <>
      <PageHeader
        title="Schedule"
        intro="Browse the season month by month. Red marks an upcoming game."
      />

      <div className="shell py-10 sm:py-14">
        <div className="grid gap-x-14 gap-y-14 lg:grid-cols-[1.9fr_1fr]">
          <section aria-label="Calendar">
            <ScheduleCalendar events={events} today={today} />
          </section>

          <section>
            <h2 className="font-display text-3xl leading-none sm:text-4xl">Upcoming games</h2>
            {upcoming.length === 0 ? (
              <p className="mt-4 border-t-2 border-navy pt-4 text-ndl-muted">
                No games are scheduled right now. Check back soon.
              </p>
            ) : (
              <ul className="mt-4 border-t-2 border-navy">
                {upcoming.map((game) => (
                  <li key={game.id} className="border-b border-ndl-surface py-4">
                    <p className="font-display text-2xl leading-[1.05]">{upcomingLabel(game)}</p>
                    <p className="mt-1 text-ndl-muted">
                      {formatIsoDate(game.date)}
                      {game.time ? ` · ${game.time}` : ""}
                      {game.location ? ` · ${game.location}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section className="mt-16 sm:mt-20">
          <SectionHeader title="Results" subtitle="Open a game for its full box score." />
          <GameArchive />
        </section>
      </div>
    </>
  );
}
