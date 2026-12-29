// The introduction underneath the home hero. Edit the heading and paragraph here.
export function WhatIsRvaFgc() {
  return (
    <section
      aria-labelledby="what-is-rva-fgc-heading"
      className="mx-auto max-w-7xl border-t-2 border-paper px-4 py-16 sm:px-6 lg:py-24"
      id="what-is-rva-fgc"
    >
      <div className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)] md:items-center md:gap-16">
        <div>
          <h2
            className="mt-4 font-display text-4xl uppercase leading-tight sm:text-5xl"
            id="what-is-rva-fgc-heading"
          >
            What is RVA FGC?
          </h2>
          <p className="mt-6 max-w-2xl font-mono text-sm leading-relaxed sm:text-base">
            We&apos;re a local social club for people who love fighting games. We get together for
            casual play, tournaments, and time with other players from around the greater Richmond area. Whether
            you&apos;re new to the scene and just starting out or have been playing for years,you&apos;re welcome here.
          </p>
        </div>
        {/* The words in this list appear in the column beside the introduction. */}
        <div aria-label="What brings the community together" className="border-y-2 border-paper">
          {["Casuals", "Tournaments", "Community"].map((item) => (
            <p
              className="border-b-2 border-paper py-4 font-display text-2xl uppercase last:border-b-0 sm:text-3xl"
              key={item}
            >
              {item}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
