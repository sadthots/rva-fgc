import { writeFile } from "node:fs/promises";
import { getNearbyTournaments } from "./startgg.mjs";

const token = process.env.STARTGG_TOKEN;
if (!token) throw new Error("STARTGG_TOKEN is required to sync start.gg tournaments.");

async function request(query, variables) {
  const response = await fetch("https://api.start.gg/gql/alpha", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`Start.gg request failed: HTTP ${response.status}`);
  const result = await response.json();
  if (result.errors?.length || !result.data) throw new Error("Start.gg rejected the query or returned no data.");
  return result.data;
}

const data = await getNearbyTournaments(request);
await writeFile(new URL("../public/tournaments.json", import.meta.url), `${JSON.stringify(data, null, 2)}\n`);
console.log(`Start.gg sync complete: ${data.tournaments.length} tournaments.`);
