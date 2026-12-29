// Search terms cover the requested games and other entries in their series.
// Update these terms if a new game uses a different name on start.gg.
export const gameSearches = [
  { search: "2XKO", match: "2xko" },
  { search: "Avatar", match: "avatar legends" },
  { search: "Fatal Fury", match: "fatal fury" },
  { search: "Granblue Fantasy Versus", match: "granblue fantasy versus" },
  { search: "Guilty Gear", match: "guilty gear" },
  { search: "Marvel", match: "marvel tokon" },
  { search: "Street Fighter", match: "street fighter" },
  { search: "Tekken", match: "tekken" },
  { search: "Melty Blood", match: "melty blood" },
  { search: "Under Night", match: "under night" },
];

const gameQuery = `
  query Games($name: String!, $page: Int!) {
    videogames(query: { perPage: 100, page: $page, filter: { name: $name } }) {
      pageInfo { totalPages }
      nodes { id name }
    }
  }
`;

const tournamentQuery = `
  query NearbyTournaments($ids: [ID], $page: Int!) {
    tournaments(query: {
      perPage: 50, page: $page, sortBy: "startAt asc",
      filter: {
        upcoming: true, videogameIds: $ids,
        location: { distanceFrom: "37.5407,-77.4360", distance: "100mi" }
      }
    }) {
      pageInfo { totalPages }
      nodes { id name slug startAt endAt city addrState venueName venueAddress }
    }
  }
`;

function normalizedName(name) {
  return name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim();
}

async function allPages(request, query, variables, field) {
  const nodes = [];
  for (let page = 1; page <= 50; page++) {
    const data = await request(query, { ...variables, page });
    const connection = data?.[field];
    const totalPages = connection?.pageInfo?.totalPages;
    if (!Array.isArray(connection?.nodes) || !Number.isInteger(totalPages) || totalPages < 0) {
      throw new Error(`Start.gg returned invalid ${field} pagination.`);
    }
    nodes.push(...connection.nodes);
    if (page >= totalPages) return nodes;
  }
  throw new Error(`Start.gg ${field} exceeded the 50-page safety limit.`);
}

// request is supplied by the sync script, or by tests with sample responses.
export async function getNearbyTournaments(request, now = new Date()) {
  const games = new Map();
  for (const { search, match } of gameSearches) {
    const found = await allPages(request, gameQuery, { name: search }, "videogames");
    let matches = 0;
    for (const game of found) {
      if (!game || typeof game.name !== "string" ||
          (typeof game.id !== "string" && typeof game.id !== "number")) {
        throw new Error("Start.gg returned an invalid game.");
      }
      if (normalizedName(game.name).includes(normalizedName(match))) {
        games.set(String(game.id), game.name);
        matches++;
      }
    }
    if (matches === 0) console.warn(`No start.gg game found for "${search}".`);
  }
  if (games.size === 0) throw new Error("No matching fighting games were found on start.gg.");

  const found = await allPages(request, tournamentQuery, { ids: [...games.keys()] }, "tournaments");
  const tournaments = new Map();
  for (const item of found) {
    if (!item || (typeof item.id !== "string" && typeof item.id !== "number") ||
        typeof item.name !== "string" || !item.name.trim() ||
        typeof item.slug !== "string" || !/^tournament\/[a-z0-9][a-z0-9_-]*$/i.test(item.slug) ||
        !Number.isSafeInteger(item.startAt) || item.startAt < 0 ||
        (item.endAt != null && (!Number.isSafeInteger(item.endAt) || item.endAt < 0)) ||
        (item.city != null && typeof item.city !== "string") ||
        (item.addrState != null && typeof item.addrState !== "string") ||
        (item.venueName != null && typeof item.venueName !== "string") ||
        (item.venueAddress != null && typeof item.venueAddress !== "string")) {
      throw new Error("Start.gg returned an invalid tournament.");
    }
    const start = new Date(item.startAt * 1000);
    if (Number.isNaN(start.getTime())) throw new Error("Start.gg returned an invalid tournament date.");
    const estimatedEnd = item.endAt == null || item.endAt <= item.startAt;
    const end = new Date((estimatedEnd ? item.startAt + 4 * 60 * 60 : item.endAt) * 1000);
    if (Number.isNaN(end.getTime())) throw new Error("Start.gg returned an invalid tournament end date.");
    tournaments.set(String(item.id), {
      id: String(item.id),
      name: item.name,
      url: `https://www.start.gg/${item.slug}`,
      start: start.toISOString(),
      end: end.toISOString(),
      estimatedEnd,
      location: [item.venueName, item.venueAddress || [item.city, item.addrState].filter(Boolean).join(", ")]
        .filter(Boolean).join(", "),
    });
  }
  return {
    updatedAt: now.toISOString(),
    tournaments: [...tournaments.values()].sort((a, b) => a.start.localeCompare(b.start)),
  };
}
