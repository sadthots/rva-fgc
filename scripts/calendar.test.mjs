import assert from "node:assert/strict";
import test from "node:test";
import { calendarEvents, calendarWindow, tournamentLinks } from "./calendar.mjs";

test("calendar browsing bounds match the Richmond-local sync date", () => {
  assert.deepEqual(calendarWindow(new Date("2026-03-10T02:00:00Z")), {
    firstDay: "2025-03-09",
    lastDay: "2027-03-09",
  });
});

test("expands recurring events across daylight saving time and applies overrides", () => {
  const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:weekly
DTSTART;TZID=America/New_York:20260301T140000
DTEND;TZID=America/New_York:20260301T170000
RRULE:FREQ=WEEKLY;COUNT=4
SUMMARY:Weekly meetup
LOCATION:Original venue
END:VEVENT
BEGIN:VEVENT
UID:weekly
RECURRENCE-ID;TZID=America/New_York:20260315T140000
DTSTART;TZID=America/New_York:20260315T150000
DTEND;TZID=America/New_York:20260315T170000
SUMMARY:Special meetup
LOCATION:New venue
DESCRIPTION:<a href="https://www.start.gg/tournament/example/details">Registration</a>
END:VEVENT
BEGIN:VEVENT
UID:weekly
RECURRENCE-ID;TZID=America/New_York:20260322T140000
DTSTART;TZID=America/New_York:20260322T140000
DTEND;TZID=America/New_York:20260322T170000
STATUS:CANCELLED
SUMMARY:Weekly meetup
END:VEVENT
END:VCALENDAR`;
  const events = calendarEvents(ics, new Date("2026-03-10T12:00:00Z"));
  assert.deepEqual(events.map((event) => event.start), [
    "2026-03-01T19:00:00.000Z",
    "2026-03-08T18:00:00.000Z",
    "2026-03-15T19:00:00.000Z",
  ]);
  assert.equal(events[2].name, "Special meetup");
  assert.equal(events[2].venue, "New venue");
  assert.deepEqual(events[2].links, [
    { label: "start.gg", href: "https://www.start.gg/tournament/example/details" },
  ]);
});

test("keeps all-day dates and filters events outside the selected window", () => {
  const ics = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
UID:all-day
DTSTART;VALUE=DATE:20260310
DTEND;VALUE=DATE:20260311
SUMMARY:All day
END:VEVENT
BEGIN:VEVENT
UID:old
DTSTART;VALUE=DATE:20240310
DTEND;VALUE=DATE:20240311
SUMMARY:Old event
END:VEVENT
END:VCALENDAR`;
  const events = calendarEvents(ics, new Date("2026-03-10T12:00:00Z"));
  assert.equal(events.length, 1);
  assert.equal(events[0].date, "2026-03-10");
  assert.equal(events[0].start, null);
});

test("extracts safe, unique tournament links from descriptions", () => {
  assert.deepEqual(
    tournamentLinks('https://parry.gg/test?one=1&amp;two=2 <a href="https://parry.gg/test?one=1&amp;two=2">Parry</a> https://start.gg.evil.example/no http://start.gg/no'),
    [{ label: "parry.gg", href: "https://parry.gg/test?one=1&two=2" }],
  );
  assert.throws(() => calendarEvents("not a calendar"), /not a complete iCalendar/);
});
