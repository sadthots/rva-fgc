import type { ClubEvent } from "../data/site";

// Dates are formatted separately from times to preserve each event's calendar day.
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

// A reusable event list, shown under "Next up" and for a selected calendar day.
// Event names, dates, locations, and tournament links come from Google Calendar.
export function EventList({ events, label }: { events: ClubEvent[]; label: string }) {
  return (
    <ul aria-label={label} className="border-t-2 border-paper">
      {events.map((event) => (
        <li
          className="grid gap-4 border-b-2 border-paper py-6 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:items-center md:gap-8"
          key={event.id}
        >
          <time className="block font-mono text-sm" dateTime={event.start ?? event.date}>
            {displayDate.format(new Date(`${event.date}T00:00:00Z`))}
            {event.start && <> / {displayTime.format(new Date(event.start))}</>}
          </time>
          <div className="min-w-0">
            <p className="break-words font-display text-2xl">{event.name}</p>
            {event.venue && (
              <p className="mt-2 break-words font-mono text-sm">
                <a
                  className="underline hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  {event.venue}<span className="sr-only"> (opens in Google Maps in a new tab)</span>
                </a>
              </p>
            )}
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
  );
}
