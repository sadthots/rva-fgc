import { tournamentLinks } from "./calendar.mjs";

const marker = "rvaFgcStartggId";

function tournamentPath(href) {
  const url = new URL(href);
  const match = url.pathname.match(/^\/tournament\/([^/]+)/i);
  return match ? match[1].toLowerCase() : "";
}

function eventPaths(event) {
  const text = [event.description, event.source?.url].filter((value) => typeof value === "string").join(" ");
  return tournamentLinks(text).map(({ href }) => tournamentPath(href)).filter(Boolean);
}

function eventBody(tournament) {
  if (!/^\d+$/.test(tournament.id)) throw new Error("Start.gg tournament ID is not numeric.");
  return {
    id: `startgg${tournament.id}`,
    summary: tournament.name,
    description: `Tournament details and registration: ${tournament.url}${tournament.estimatedEnd ? "\nEnd time is estimated." : ""}`,
    location: tournament.location,
    start: { dateTime: tournament.start },
    end: { dateTime: tournament.end },
    extendedProperties: { private: { [marker]: tournament.id } },
  };
}

function sameDate(left, right) {
  return typeof left === "string" && Date.parse(left) === Date.parse(right);
}

// Plan first, before any writes. Only events with our private marker can be updated.
export function planCalendarImport(tournaments, events, now = new Date()) {
  const managed = new Map();
  const byId = new Map();
  const linked = new Set();
  for (const event of events) {
    if (!event || typeof event.id !== "string") throw new Error("Google Calendar returned an invalid event.");
    byId.set(event.id, event);
    if (event.status === "cancelled") continue;
    for (const path of eventPaths(event)) linked.add(path);
    const sourceId = event.extendedProperties?.private?.[marker];
    if (sourceId) {
      if (managed.has(sourceId)) throw new Error("Multiple calendar events have the same start.gg ID.");
      managed.set(sourceId, event);
    }
  }

  const actions = [];
  for (const tournament of tournaments) {
    const body = eventBody(tournament);
    const existing = managed.get(tournament.id);
    if (existing) {
      if (!existing.etag) throw new Error("A managed calendar event has no version identifier.");
      if (existing.summary !== body.summary || (existing.description ?? "") !== body.description ||
          (existing.location ?? "") !== body.location ||
          !sameDate(existing.start?.dateTime, body.start.dateTime) ||
          !sameDate(existing.end?.dateTime, body.end.dateTime)) {
        actions.push({ type: "update", eventId: existing.id, etag: existing.etag, body });
      }
    } else if (byId.get(body.id)?.status === "cancelled") {
      actions.push({ type: "skipped-deleted", name: body.summary });
    } else if (byId.has(body.id)) {
      throw new Error(`Calendar event ID conflict for ${body.summary}; no events were changed.`);
    } else if (linked.has(tournamentPath(tournament.url))) {
      actions.push({ type: "skipped-existing", name: body.summary });
    } else {
      actions.push({ type: "create", body });
    }
  }
  const found = new Set(tournaments.map((tournament) => tournament.id));
  for (const [sourceId, event] of managed) {
    const end = event.end?.dateTime ?? event.end?.date;
    if (!found.has(sourceId) && (!end || Number.isNaN(Date.parse(end)) || Date.parse(end) >= now.getTime())) {
      actions.push({ type: "kept-missing", name: event.summary ?? sourceId });
    }
  }
  return actions;
}

// Read the entire calendar and build a safe plan before sending any writes.
export async function syncCalendar(baseUrl, request, tournaments) {
  const events = [];
  const tokens = new Set();
  let pageToken;
  do {
    const url = new URL(baseUrl);
    url.searchParams.set("maxResults", "2500");
    url.searchParams.set("showDeleted", "true");
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const page = await request(url);
    if (!Array.isArray(page.items)) throw new Error("Google Calendar returned an invalid event list.");
    events.push(...page.items);
    pageToken = page.nextPageToken;
    if (pageToken) {
      if (typeof pageToken !== "string" || tokens.has(pageToken)) throw new Error("Invalid Google Calendar pagination.");
      tokens.add(pageToken);
    }
  } while (pageToken);

  const actions = planCalendarImport(tournaments, events);
  for (const action of actions) {
    if (action.type === "create") {
      await request(baseUrl, { method: "POST", body: JSON.stringify(action.body) });
    } else if (action.type === "update") {
      const { id: _id, ...body } = action.body;
      await request(`${baseUrl}/${encodeURIComponent(action.eventId)}`, {
        method: "PATCH",
        headers: { "If-Match": action.etag },
        body: JSON.stringify(body),
      });
    }
  }
  return actions;
}
