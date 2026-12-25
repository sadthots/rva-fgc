import { writeFile } from "node:fs/promises";
import { calendarEvents, calendarWindow } from "./calendar.mjs";

const calendarId = "426a96c1be3a7d36cb42203fa8c2912ae1f9772ef3e45a751a917a659d665380@group.calendar.google.com";
const feedUrl = `https://calendar.google.com/calendar/ical/${encodeURIComponent(calendarId)}/public/basic.ics`;

const response = await fetch(feedUrl, { signal: AbortSignal.timeout(30_000) });
if (!response.ok) throw new Error(`Calendar request failed: HTTP ${response.status}`);
const now = new Date();
const events = calendarEvents(await response.text(), now);
const { firstDay, lastDay } = calendarWindow(now);
const subscriptionUrl = feedUrl.replace(/^https:/, "webcal:");
const googleCalendarUrl = `https://calendar.google.com/calendar/u/0?cid=${Buffer.from(calendarId).toString("base64")}`;
await writeFile(new URL("../public/calendar.json", import.meta.url), `${JSON.stringify({
  updatedAt: now.toISOString(),
  firstDay,
  lastDay,
  subscriptionUrl,
  googleCalendarUrl,
  events,
}, null, 2)}\n`);
console.log(`Calendar synced successfully: ${events.length} events.`);
