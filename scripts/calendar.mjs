import ical from "node-ical";

const richmondDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/New_York",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function text(value) {
  return typeof value === "string" ? value : value?.val ?? "";
}

function dateInZone(date, timeZone) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function tournamentLinks(description) {
  const links = new Map();
  const matches = text(description).replaceAll("&amp;", "&").match(/https?:\/\/[^\s<>"']+/gi) ?? [];
  for (const match of matches) {
    const href = match.replace(/[),.;!?]+$/, "");
    let url;
    try {
      url = new URL(href);
    } catch {
      continue;
    }
    if (url.protocol !== "https:" || url.username || url.password) continue;
    const host = url.hostname.toLowerCase();
    const label = host === "start.gg" || host.endsWith(".start.gg")
      ? "start.gg"
      : host === "parry.gg" || host.endsWith(".parry.gg")
        ? "parry.gg"
        : "";
    if (label) links.set(url.href, { label, href: url.href });
  }
  return [...links.values()];
}

export function calendarWindow(now = new Date()) {
  const today = richmondDate.format(now);
  const shiftYear = (date, amount) => {
    const copy = new Date(`${date}T12:00:00Z`);
    copy.setUTCFullYear(copy.getUTCFullYear() + amount);
    return copy.toISOString().slice(0, 10);
  };
  return { firstDay: shiftYear(today, -1), lastDay: shiftYear(today, 1) };
}

export function calendarEvents(ics, now = new Date()) {
  if (!ics.includes("BEGIN:VCALENDAR") || !ics.includes("END:VCALENDAR")) {
    throw new Error("The calendar feed is not a complete iCalendar document.");
  }
  const { firstDay, lastDay } = calendarWindow(now);
  const from = new Date(`${firstDay}T00:00:00Z`);
  const to = new Date(`${lastDay}T23:59:59Z`);
  from.setUTCDate(from.getUTCDate() - 1);
  to.setUTCDate(to.getUTCDate() + 1);

  const events = [];
  for (const event of Object.values(ical.sync.parseICS(ics))) {
    if (event.type !== "VEVENT") continue;
    for (const instance of ical.expandRecurringEvent(event, { from, to })) {
      const current = instance.event;
      if (text(current.status || event.status).toUpperCase() === "CANCELLED") continue;
      const name = text(current.summary || event.summary).trim();
      if (!name) throw new Error("A calendar event is missing its title.");
      const date = instance.isFullDay
        ? dateInZone(instance.start, instance.start.tz ?? current.start?.tz ?? "UTC")
        : richmondDate.format(instance.start);
      if (date < firstDay || date > lastDay) continue;
      events.push({
        id: `${event.uid}-${instance.start.toISOString()}`,
        name,
        date,
        start: instance.isFullDay ? null : instance.start.toISOString(),
        venue: text(current.location ?? event.location).trim(),
        links: tournamentLinks(current.description ?? event.description),
      });
    }
  }
  return events.sort((a, b) => a.date.localeCompare(b.date) || (a.start ?? "").localeCompare(b.start ?? "") || a.name.localeCompare(b.name));
}
