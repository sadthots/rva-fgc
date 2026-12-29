import { useEffect, useState } from "react";
import type { CalendarData } from "../data/site";
import { EventList } from "./EventList";
import { EventsCalendar } from "./EventsCalendar";
import { NearbyTournaments } from "./NearbyTournaments";

// Use Richmond's time zone so the upcoming list follows local dates.
const richmondDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const displayUpdated = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  dateStyle: "medium",
  timeStyle: "short",
});

// The page can be loading, show an error, or display successfully loaded data.
type CalendarState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; data: CalendarData };

// Check the downloaded data before using it, so a bad calendar produces an error message.
function isCalendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isCalendarData(value: unknown): value is CalendarData {
  if (!value || typeof value !== "object" || !("updatedAt" in value) || !("events" in value) ||
      !("firstDay" in value) || !("lastDay" in value) || !("subscriptionUrl" in value) ||
      !("googleCalendarUrl" in value)) {
    return false;
  }
  if (typeof value.updatedAt !== "string" || Number.isNaN(Date.parse(value.updatedAt)) ||
      !isCalendarDate(value.firstDay) || !isCalendarDate(value.lastDay) || value.firstDay > value.lastDay ||
      typeof value.subscriptionUrl !== "string" || !value.subscriptionUrl.startsWith("webcal://calendar.google.com/calendar/ical/") ||
      typeof value.googleCalendarUrl !== "string" || !value.googleCalendarUrl.startsWith("https://calendar.google.com/calendar/") ||
      !Array.isArray(value.events)) {
    return false;
  }
  return value.events.every((event: unknown) => {
    if (!event || typeof event !== "object") return false;
    if (!("id" in event) || !("name" in event) || !("date" in event) ||
        !("start" in event) || !("venue" in event) || !("links" in event)) return false;
    if (typeof event.id !== "string" || typeof event.name !== "string" ||
        !isCalendarDate(event.date) ||
        typeof event.venue !== "string" ||
        (event.start !== null && (typeof event.start !== "string" || Number.isNaN(Date.parse(event.start)))) ||
        !Array.isArray(event.links)) return false;
    return event.links.every((link: unknown) =>
      !!link && typeof link === "object" && "label" in link && typeof link.label === "string" &&
      "href" in link && typeof link.href === "string" && /^https:\/\//i.test(link.href),
    );
  });
}

// Events page: upcoming events, the month grid, and calendar subscription links.
export function Events() {
  const [now, setNow] = useState(() => new Date());
  const [calendar, setCalendar] = useState<CalendarState>({ status: "loading" });

  // Recheck the current time every minute to keep the "Next up" list current.
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Load calendar.json generated during site sync; edit event details in Google Calendar.
  useEffect(() => {
    const controller = new AbortController();
    async function loadCalendar() {
      try {
        const response = await fetch(`${import.meta.env.BASE_URL}calendar.json`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Calendar request failed: HTTP ${response.status}`);
        const data: unknown = await response.json();
        if (!isCalendarData(data)) throw new Error("Calendar data is invalid.");
        setCalendar({ status: "loaded", data });
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Unable to load the events calendar:", error);
          setCalendar({ status: "error" });
        }
      }
    }
    void loadCalendar();
    return () => controller.abort();
  }, []);

  // Keep only events that have not started yet, then show at most three.
  // All-day events remain upcoming through their calendar date.
  const today = richmondDate.format(now);
  const events = calendar.status === "loaded" ? calendar.data.events : [];
  const upcoming = events.filter((event) =>
    event.start === null ? event.date >= today : new Date(event.start).getTime() >= now.getTime(),
  ).slice(0, 3);

  return (
    <section
      aria-labelledby="events-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6"
      id="events"
    >
      <h2 className="font-display text-4xl uppercase sm:text-5xl" id="events-heading">
        Events
      </h2>
      {calendar.status === "loading" && (
        <p className="mt-8 border-y-2 border-paper py-8 font-mono text-base" role="status">
          Loading events...
        </p>
      )}
      {calendar.status === "error" && (
        <p className="mt-8 border-y-2 border-paper py-8 font-mono text-base" role="alert">
          Events could not be loaded. Please try again later.
        </p>
      )}
      {calendar.status === "loaded" && (
        <>
          <p className="mt-4 font-mono text-xs">
            Calendar updated {displayUpdated.format(new Date(calendar.data.updatedAt))} ET
          </p>
          <h3 className="mb-6 mt-12 font-display text-3xl uppercase">Next up</h3>
          {upcoming.length === 0 ? (
            <p className="border-y-2 border-paper py-8 font-mono text-base">
              No upcoming events in the calendar for this period.
            </p>
          ) : (
            <EventList events={upcoming} label="Upcoming events" />
          )}
          {/* The interactive month grid is defined in EventsCalendar.tsx. */}
          <EventsCalendar data={calendar.data} today={today} />
          {/* These links let visitors subscribe using Google Calendar or another app. */}
          <div className="mt-10 border-t-2 border-paper pt-6">
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                className="inline-flex min-h-11 items-center border-2 border-paper px-5 font-mono text-sm font-bold hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                href={calendar.data.googleCalendarUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Add to Google Calendar
              </a>
              <a
                className="inline-flex min-h-11 items-center border-2 border-paper px-5 font-mono text-sm font-bold hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                href={calendar.data.subscriptionUrl}
              >
                Subscribe in another calendar app
              </a>
            </div>
          </div>
        </>
      )}
      <NearbyTournaments />
    </section>
  );
}
