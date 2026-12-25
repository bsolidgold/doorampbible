"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CalendarEvent } from "@/lib/schedule";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthOf(iso: string) {
  const [year, month] = iso.split("-").map(Number);
  return { year, month: month - 1 };
}

function isoFor(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

interface ScheduleCalendarProps {
  events: CalendarEvent[];
  /** ISO date treated as "today", so server and client render the same grid. */
  today: string;
}

export function ScheduleCalendar({ events, today }: ScheduleCalendarProps) {
  const [view, setView] = useState(() => monthOf(today));

  const [todayYear, todayMonth] = today.split("-").map(Number);
  const { year, month } = view;

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const list = map.get(event.date);
      if (list) list.push(event);
      else map.set(event.date, [event]);
    }
    return map;
  }, [events]);

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array<null>(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const shiftMonth = (delta: number) => {
    const next = month + delta;
    setView({ year: year + Math.floor(next / 12), month: ((next % 12) + 12) % 12 });
  };

  const goToToday = () => {
    setView(monthOf(today));
  };

  const monthEvents = events
    .filter((event) => event.date.startsWith(`${year}-${String(month + 1).padStart(2, "0")}`))
    .sort((a, b) => a.date.localeCompare(b.date));

  const arrow =
    "flex h-11 w-11 items-center justify-center rounded border border-input bg-white text-ndl-text transition-colors hover:border-navy hover:bg-navy hover:text-white";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="font-display text-3xl leading-none sm:text-4xl" aria-live="polite">
          {MONTH_NAMES[month]} {year}
        </h3>
        <div className="flex items-center gap-2">
          {(year !== todayYear || month !== todayMonth - 1) && (
            <button
              type="button"
              onClick={goToToday}
              className="h-11 px-2 font-semibold text-ndl-accent underline-offset-4 hover:underline"
            >
              Today
            </button>
          )}
          <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month" className={arrow}>
            <ChevronLeft size={20} />
          </button>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month" className={arrow}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded border border-ndl-surface bg-ndl-surface">
        {WEEKDAYS.map((day) => (
          <div key={day} className="bg-navy py-2 text-center text-sm font-semibold text-white">
            {day}
          </div>
        ))}

        {cells.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="min-h-12 bg-snow sm:min-h-24" />;
          }
          const iso = isoFor(year, month, day);
          const dayEvents = eventsByDate.get(iso) ?? [];
          const isToday = iso === today;

          return (
            <div key={iso} className="flex min-h-12 min-w-0 flex-col gap-1 bg-white p-1 sm:min-h-24 sm:p-1.5">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                  isToday ? "bg-flag text-white" : "text-ndl-muted"
                }`}
              >
                {day}
              </span>
              {dayEvents.map((event) => (
                <span
                  key={event.id}
                  title={event.detail ? `${event.label} — ${event.detail}` : event.label}
                  className={`block rounded-sm text-[0.8125rem] font-semibold leading-tight max-sm:h-1.5 max-sm:overflow-hidden max-sm:text-[0px] sm:px-1.5 sm:py-1 ${
                    event.status === "upcoming" ? "bg-flag text-white" : "bg-ice text-navy"
                  }`}
                >
                  {event.label}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      <ul className="mt-5 space-y-2">
        {monthEvents.length === 0 ? (
          <li className="text-ndl-muted">Nothing on the calendar this month.</li>
        ) : (
          monthEvents.map((event) => (
            <li key={event.id} className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-semibold">{event.label}</span>
              <span className="text-ndl-muted">
                {MONTH_NAMES[month]} {Number(event.date.slice(8))}
                {event.detail ? ` · ${event.detail}` : ""}
              </span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
