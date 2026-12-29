// Placeholder sections for future results, standings, and media; no feeds are connected yet.
export function Community() {
  return (
    <section
      aria-labelledby="community-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6"
      id="community"
    >
      <h2 className="font-display text-4xl uppercase sm:text-5xl" id="community-heading">
        Community
      </h2>
      <div className="mt-8 grid gap-x-12 md:grid-cols-2">
        <section aria-labelledby="results-heading" className="border-t-2 border-paper py-6">
          <h3 className="font-mono text-sm font-bold uppercase" id="results-heading">
            Tournament results
          </h3>
          <p className="mt-3 font-mono text-sm leading-relaxed">
            Tournament results will appear here once they&apos;re connected.
          </p>
        </section>
        <section aria-labelledby="leaderboard-heading" className="border-t-2 border-paper py-6">
          <h3 className="font-mono text-sm font-bold uppercase" id="leaderboard-heading">
            Community leaderboard
          </h3>
          <p className="mt-3 font-mono text-sm leading-relaxed">
            A community leaderboard is being planned.
          </p>
        </section>
        <section aria-labelledby="media-heading" className="border-t-2 border-paper py-6">
          <h3 className="font-mono text-sm font-bold uppercase" id="media-heading">
            Photos and video
          </h3>
          <p className="mt-3 font-mono text-sm leading-relaxed">
            Community photos and videos will be added here.
          </p>
        </section>
      </div>
    </section>
  );
}
