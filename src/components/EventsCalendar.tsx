import { useState } from "react";
import type { CalendarData } from "../data/site";
import { EventList } from "./EventList";

// Format calendar labels in UTC so date-only values do not shift by a day.
const monthFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "long",
  year: "numeric",
});
const dayFormat = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function monthDate(month: string) {
  return new Date(`${month}-01T00:00:00Z`);
}

function moveMonth(month: string, offset: number) {
  const date = monthDate(month);
  date.setUTCMonth(date.getUTCMonth() + offset);
  return date.toISOString().slice(0, 7);
}

// The month grid and the list for whichever date the visitor selects.
export function EventsCalendar({ data, today }: { data: CalendarData; today: string }) {
  const [selectedDay, setSelectedDay] = useState(() =>
    today < data.firstDay ? data.firstDay : today > data.lastDay ? data.lastDay : today,
  );
  const month = selectedDay.slice(0, 7);
  const first = monthDate(month);
  const daysInMonth = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
  // Add empty cells before the first day so dates line up under the right weekdays.
  const cells = Array.from({ length: Math.ceil((first.getUTCDay() + daysInMonth) / 7) * 7 }, (_, index) => {
    const day = index - first.getUTCDay() + 1;
    return day > 0 && day <= daysInMonth ? `${month}-${String(day).padStart(2, "0")}` : null;
  });
  // Group events by date for the counts in the grid and the selected day's list.
  const eventsByDay = new Map<string, typeof data.events>();
  for (const event of data.events) {
    const events = eventsByDay.get(event.date) ?? [];
    events.push(event);
    eventsByDay.set(event.date, events);
  }
  const selectedEvents = eventsByDay.get(selectedDay) ?? [];
  const selectedLabel = dayFormat.format(new Date(`${selectedDay}T00:00:00Z`));

  // Arrow buttons move one month at a time within the available calendar range.
  function changeMonth(offset: number) {
    const nextMonth = moveMonth(month, offset);
    const firstOfMonth = `${nextMonth}-01`;
    setSelectedDay(firstOfMonth < data.firstDay ? data.firstDay : firstOfMonth);
  }

  return (
    <section aria-labelledby="calendar-heading" className="mt-16">
      <h3 className="font-display text-3xl uppercase" id="calendar-heading">Calendar</h3>
      <div className="mt-6 flex items-center justify-between gap-2 border-y-2 border-paper py-3">
        <button
          aria-label="Previous month"
          className="min-h-11 min-w-11 border-2 border-paper px-3 font-mono text-sm font-bold hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40"
          disabled={month <= data.firstDay.slice(0, 7)}
          onClick={() => changeMonth(-1)}
          type="button"
        >
          &lt;
        </button>
        <h4 aria-live="polite" className="text-center font-display text-xl sm:text-2xl">
          {monthFormat.format(first)}
        </h4>
        <button
          aria-label="Next month"
          className="min-h-11 min-w-11 border-2 border-paper px-3 font-mono text-sm font-bold hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40"
          disabled={month >= data.lastDay.slice(0, 7)}
          onClick={() => changeMonth(1)}
          type="button"
        >
          &gt;
        </button>
      </div>
      {/* The table lays out the weekday headings and clickable dates. */}
      <table aria-label={`${monthFormat.format(first)} event calendar`} className="mt-2 w-full table-fixed border-collapse">
        <thead>
          <tr>
            {weekdays.map((day) => (
              <th className="py-2 text-center font-mono text-xs font-normal" key={day} scope="col">
                <abbr className="no-underline" title={day}>{day.slice(0, 3)}</abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, row) => (
            <tr key={row}>
              {cells.slice(row * 7, row * 7 + 7).map((date, column) => {
                if (!date) return <td aria-hidden="true" key={`empty-${column}`} />;
                const count = eventsByDay.get(date)?.length ?? 0;
                const unavailable = date < data.firstDay || date > data.lastDay;
                return (
                  <td className="p-0.5 align-top" key={date}>
                    <button
                      aria-current={date === today ? "date" : undefined}
                      aria-label={`${dayFormat.format(new Date(`${date}T00:00:00Z`))}, ${count} ${count === 1 ? "event" : "events"}`}
                      aria-pressed={date === selectedDay}
                      className={`flex min-h-11 w-full flex-col items-center justify-center border-2 px-0.5 py-1 font-mono text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 ${date === selectedDay ? "border-paper bg-paper text-ink" : "border-transparent text-paper hover:border-paper"}`}
                      disabled={unavailable}
                      onClick={() => setSelectedDay(date)}
                      type="button"
                    >
                      <span>{Number(date.slice(-2))}</span>
                      {count > 0 && <span className="text-[10px] font-bold">{count} {count === 1 ? "event" : "events"}</span>}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div aria-live="polite" className="mt-8">
        <h4 className="font-display text-xl">{selectedLabel}</h4>
        {selectedEvents.length > 0 ? (
          <div className="mt-4"><EventList events={selectedEvents} label={`Events for ${selectedLabel}`} /></div>
        ) : (
          <p className="mt-4 border-y-2 border-paper py-6 font-mono text-sm">No events scheduled for this date.</p>
        )}
      </div>
    </section>
  );
}
