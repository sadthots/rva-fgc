import assert from "node:assert/strict";
import test from "node:test";
import { planCalendarImport, syncCalendar } from "./calendar-import.mjs";

const tournament = {
  id: "123",
  name: "Fight Night",
  url: "https://www.start.gg/tournament/fight-night",
  start: "2027-01-01T18:00:00.000Z",
  end: "2027-01-01T22:00:00.000Z",
  estimatedEnd: true,
  location: "Richmond, VA",
};

test("creates an event with the start.gg link and an estimated end label", () => {
  const [action] = planCalendarImport([tournament], []);
  assert.equal(action.type, "create");
  assert.equal(action.body.id, "startgg123");
  assert.match(action.body.description, /https:\/\/www\.start\.gg\/tournament\/fight-night/);
  assert.match(action.body.description, /End time is estimated/);
  assert.equal(action.body.extendedProperties.private.rvaFgcStartggId, "123");
});

test("does not duplicate a manual event linking to the same tournament", () => {
  const actions = planCalendarImport([tournament], [{
    id: "manual-event",
    description: '<a href="https://start.gg/tournament/fight-night/event/singles">Register</a>',
  }]);
  assert.deepEqual(actions, [{ type: "skipped-existing", name: "Fight Night" }]);
});

test("updates only marked events and leaves missing tournaments alone", () => {
  const managed = {
    id: "startgg123", etag: '"version-1"', summary: "Old name", description: "",
    extendedProperties: { private: { rvaFgcStartggId: "123" } },
  };
  const actions = planCalendarImport([tournament], [
    managed,
    { id: "other", summary: "Another event", extendedProperties: { private: { rvaFgcStartggId: "456" } } },
  ]);
  assert.equal(actions.length, 2);
  assert.equal(actions[0].type, "update");
  assert.equal(actions[0].eventId, "startgg123");
  assert.equal(actions[0].etag, '"version-1"');
  const current = { ...managed, ...actions[0].body };
  assert.equal(actions[1].type, "kept-missing");
  assert.deepEqual(planCalendarImport([tournament], [current]), []);
});

test("does not recreate a removed imported event or overwrite an ID conflict", () => {
  assert.deepEqual(planCalendarImport([tournament], [{ id: "startgg123", status: "cancelled" }]), [
    { type: "skipped-deleted", name: "Fight Night" },
  ]);
  assert.throws(() => planCalendarImport([tournament], [{ id: "startgg123" }]), /ID conflict/);
});

test("rejects duplicate managed markers before any writes", () => {
  const marked = (id) => ({ id, extendedProperties: { private: { rvaFgcStartggId: "123" } } });
  assert.throws(() => planCalendarImport([tournament], [marked("one"), marked("two")]), /Multiple calendar events/);
});

test("reads every calendar page before writing and updates with the event version", async () => {
  const calls = [];
  const request = async (url, options = {}) => {
    calls.push({ url: String(url), ...options });
    if (!options.method && calls.length === 1) return { items: [], nextPageToken: "second" };
    if (!options.method) return { items: [{
      id: "startgg123", etag: '"version-1"', summary: "Old name",
      extendedProperties: { private: { rvaFgcStartggId: "123" } },
    }] };
    return {};
  };
  await syncCalendar("https://example.test/events", request, [tournament]);
  assert.equal(calls.length, 3);
  assert.match(calls[1].url, /pageToken=second/);
  assert.equal(calls[2].method, "PATCH");
  assert.equal(calls[2].headers["If-Match"], '"version-1"');
});

test("does not write anything when the calendar has an ID conflict", async () => {
  const calls = [];
  const request = async (_url, options = {}) => {
    calls.push(options.method ?? "GET");
    return { items: [{ id: "startgg123" }] };
  };
  await assert.rejects(syncCalendar("https://example.test/events", request, [tournament]), /ID conflict/);
  assert.deepEqual(calls, ["GET"]);
});
