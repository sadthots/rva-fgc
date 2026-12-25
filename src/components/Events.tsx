import { useEffect, useState } from "react";
import type { CalendarData } from "../data/site";

const richmondDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const displayDate = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  year: "numeric",
  month: "short",
  day: "numeric",
});

const displayTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

const displayUpdated = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  dateStyle: "medium",
  timeStyle: "short",
});

type CalendarState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "loaded"; data: CalendarData };

function getToday() {
  return richmondDate.format(new Date());
}

function isCalendarData(value: unknown): value is CalendarData {
  if (!value || typeof value !== "object" || !("updatedAt" in value) || !("events" in value)) {
    return false;
  }
  if (typeof value.updatedAt !== "string" || Number.isNaN(Date.parse(value.updatedAt)) || !Array.isArray(value.events)) {
    return false;
  }
  return value.events.every((event: unknown) => {
    if (!event || typeof event !== "object") return false;
    if (!("id" in event) || !("name" in event) || !("date" in event) ||
        !("start" in event) || !("venue" in event) || !("links" in event)) return false;
    if (typeof event.id !== "string" || typeof event.name !== "string" ||
        typeof event.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(event.date) ||
        typeof event.venue !== "string" ||
        (event.start !== null && (typeof event.start !== "string" || Number.isNaN(Date.parse(event.start)))) ||
        !Array.isArray(event.links)) return false;
    const date = new Date(`${event.date}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== event.date) return false;
    return event.links.every((link: unknown) =>
      !!link && typeof link === "object" && "label" in link && typeof link.label === "string" &&
      "href" in link && typeof link.href === "string" && /^https:\/\//i.test(link.href),
    );
  });
}

export function Events() {
  const [today, setToday] = useState(getToday);
  const [calendar, setCalendar] = useState<CalendarState>({ status: "loading" });

  useEffect(() => {
    const timer = window.setInterval(() => setToday(getToday()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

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

  const events = calendar.status === "loaded" ? calendar.data.events : [];
  const nextEventIndex = events.findIndex((event) => event.date >= today);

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
          {events.length === 0 ? (
            <p className="mt-8 border-y-2 border-paper py-8 font-mono text-base">
              No events in the calendar for this period.
            </p>
          ) : (
            <ul className="mt-8 border-t-2 border-paper">
              {events.map((event, index) => (
                <li
                  className="grid gap-4 border-b-2 border-paper py-6 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:items-center md:gap-8"
                  key={event.id}
                >
                  <div className="flex flex-wrap items-center gap-3 md:block">
                    <time className="block font-mono text-sm" dateTime={event.start ?? event.date}>
                      {displayDate.format(new Date(`${event.date}T00:00:00Z`))}
                      {event.start && <> / {displayTime.format(new Date(event.start))}</>}
                    </time>
                    {index === nextEventIndex && (
                      <span className="inline-block bg-accent px-2 py-1 font-mono text-xs font-bold uppercase text-black md:mt-3">
                        Next up
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="break-words font-display text-2xl">{event.name}</h3>
                    {event.venue && <p className="mt-2 break-words font-mono text-sm">{event.venue}</p>}
                  </div>
                  {event.links.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {event.links.map((link) => (
                        <a
                          className="inline-flex min-h-11 w-fit items-center border-2 border-paper px-5 font-mono text-sm font-bold transition-colors duration-150 hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                          href={link.href}
                          key={link.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {link.label}
                        </a>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
