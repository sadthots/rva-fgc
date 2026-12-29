import { readFile } from "node:fs/promises";
import { GoogleAuth } from "google-auth-library";
import { syncCalendar } from "./calendar-import.mjs";

const calendarId = "426a96c1be3a7d36cb42203fa8c2912ae1f9772ef3e45a751a917a659d665380@group.calendar.google.com";
const credentialsText = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
if (!credentialsText) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is required for Google Calendar access.");

let credentials;
try {
  credentials = JSON.parse(credentialsText);
} catch {
  throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON.");
}
if (credentials.type !== "service_account" || typeof credentials.client_email !== "string" ||
    typeof credentials.private_key !== "string") {
  throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON must contain a Google service account key.");
}
const auth = new GoogleAuth({
  credentials,
  scopes: ["https://www.googleapis.com/auth/calendar.events"],
});
let accessToken;
try {
  const client = await auth.getClient();
  accessToken = (await client.getAccessToken()).token;
} catch {
  throw new Error("Google authentication failed. Check the service account key.");
}
if (!accessToken) throw new Error("Google authentication returned no access token.");

const baseUrl = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events`;
async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json", ...options.headers },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Google Calendar request failed: HTTP ${response.status}`);
  return response.json();
}

const data = JSON.parse(await readFile(new URL("../tournaments.json", import.meta.url), "utf8"));
if (!Array.isArray(data.tournaments)) throw new Error("Start.gg tournament data is invalid.");
const actions = await syncCalendar(baseUrl, request, data.tournaments);
for (const action of actions) {
  if (action.type === "skipped-existing") console.log(`Skipped ${action.name}: already on calendar.`);
  if (action.type === "skipped-deleted") console.log(`Skipped ${action.name}: previously removed.`);
  if (action.type === "kept-missing") console.warn(`Kept ${action.name}: no longer in start.gg results; review manually.`);
}
console.log(`Google Calendar sync complete: ${actions.filter((action) => action.type === "create").length} created, ${actions.filter((action) => action.type === "update").length} updated.`);
