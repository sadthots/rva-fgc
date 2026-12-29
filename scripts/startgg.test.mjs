import assert from "node:assert/strict";
import test from "node:test";
import { gameSearches, getNearbyTournaments } from "./startgg.mjs";

test("finds matching game series and combines nearby tournament pages", async () => {
  const requests = [];
  const request = async (query, variables) => {
    requests.push({ query, variables });
    if (variables.name) {
      const index = gameSearches.findIndex(({ search }) => search === variables.name);
      const name = variables.name === "Marvel" ? "MARVEL TŌKON: Fighting Souls"
        : variables.name === "Avatar" ? "Avatar Legends: The Fighting Game"
          : variables.name;
      return { videogames: { pageInfo: { totalPages: 1 }, nodes: [
        { id: index + 1, name },
        ...(variables.name === "Marvel" ? [{ id: 99, name: "Marvel vs. Capcom" }] : []),
      ] } };
    }
    const item = (id, startAt) => ({
      id, startAt, endAt: id === 2 ? startAt + 7200 : null,
      name: `Event ${id}`, slug: `tournament/event-${id}`, city: "Richmond", addrState: "VA",
    });
    return { tournaments: { pageInfo: { totalPages: 2 }, nodes:
      variables.page === 1 ? [item(2, 1_800_000_000)] : [item(1, 1_700_000_000), item(2, 1_800_000_000)],
    } };
  };
  const result = await getNearbyTournaments(request, new Date("2026-01-01T00:00:00Z"));
  assert.equal(result.updatedAt, "2026-01-01T00:00:00.000Z");
  assert.deepEqual(result.tournaments.map(({ id }) => id), ["1", "2"]);
  assert.equal(result.tournaments[0].url, "https://www.start.gg/tournament/event-1");
  assert.equal(result.tournaments[0].location, "Richmond, VA");
  assert.equal(result.tournaments[0].estimatedEnd, true);
  assert.equal(Date.parse(result.tournaments[0].end) - Date.parse(result.tournaments[0].start), 4 * 60 * 60 * 1000);
  assert.equal(result.tournaments[1].estimatedEnd, false);
  assert.equal(Date.parse(result.tournaments[1].end) - Date.parse(result.tournaments[1].start), 2 * 60 * 60 * 1000);
  const tournamentRequest = requests.find(({ variables }) => variables.ids);
  assert.match(tournamentRequest.query, /distance: "100mi"/);
  assert.equal(tournamentRequest.variables.ids.length, gameSearches.length);
  assert.ok(!tournamentRequest.variables.ids.includes("99"));
});

test("rejects malformed or unsafe tournament data instead of publishing it", async () => {
  const request = async (_query, variables) => {
    if (variables.name) {
      const name = variables.name === "Marvel" ? "Marvel Tokon"
        : variables.name === "Avatar" ? "Avatar Legends" : variables.name;
      return { videogames: { pageInfo: { totalPages: 1 }, nodes: [{ id: variables.name, name }] } };
    }
    return { tournaments: { pageInfo: { totalPages: 1 }, nodes: [{
      id: 1, name: "Event", slug: "tournament/../evil", startAt: 1_800_000_000,
    }] } };
  };
  await assert.rejects(getNearbyTournaments(request), /invalid tournament/);
});

test("rejects incomplete pagination", async () => {
  await assert.rejects(
    getNearbyTournaments(async () => ({ videogames: { nodes: [] } })),
    /invalid videogames pagination/,
  );
});
