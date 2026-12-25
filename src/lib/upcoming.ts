import { upcomingGames, type UpcomingGame } from "@/data/schedule";
import { fetchCalendarGames } from "@/lib/ical";

/** Today's date where the league plays, as YYYY-MM-DD. */
export function leagueToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Denver" }).format(new Date());
}

/**
 * Games still to come, soonest first. The league calendar is the source of
 * truth; the static list stands in when no feed is configured or it fails.
 */
export async function getUpcoming(today: string): Promise<UpcomingGame[]> {
  const scheduled = (await fetchCalendarGames()) ?? upcomingGames;
  return scheduled
    .filter((game) => game.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}
