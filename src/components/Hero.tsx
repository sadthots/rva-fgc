import { logoPath, navigationLinks, socials } from "../data/site";

const buttonStyles =
  "inline-flex min-h-11 items-center justify-center border-2 px-6 py-3 font-mono text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function Hero() {
  const eventsLink = navigationLinks.find((link) => link.label === "Events");
  const discordLink = socials.find((link) => link.platform === "Discord");

  if (!eventsLink || !discordLink) {
    throw new Error("Hero requires Events navigation and Discord social links.");
  }

  const discordAvailable = !discordLink.href.startsWith("[");

  return (
    <section
      aria-labelledby="hero-heading"
      className="flex min-h-[100svh] flex-col justify-center bg-ink px-4 py-16 sm:px-6 lg:py-24"
    >
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid items-center gap-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12">
          <div className="w-full max-w-[28rem] md:max-w-none">
            <img
              alt="RVA FGC"
              className="block h-auto w-full"
              src={logoPath}
            />
          </div>

          <div className="max-w-2xl md:py-12">
            <h1
              className="font-display text-[clamp(2.5rem,6vw,5.75rem)] leading-[1.05] tracking-tight text-paper"
              id="hero-heading"
            >
              Richmond&apos;s fighting game community.
            </h1>
            <p className="mt-6 max-w-xl font-mono text-base leading-relaxed text-paper sm:text-lg">
              Weekly events for players of all skill levels.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                className={`${buttonStyles} border-accent bg-accent text-black hover:border-paper hover:bg-paper`}
                href={eventsLink.href}
              >
                Next event
              </a>
              {discordAvailable ? (
                <a
                  className={`${buttonStyles} border-paper text-paper hover:bg-paper hover:text-ink`}
                  href={discordLink.href}
                >
                  Join the Discord
                </a>
              ) : (
                <button
                  className={`${buttonStyles} cursor-not-allowed border-paper text-paper`}
                  disabled
                  type="button"
                >
                  Join the Discord
                </button>
              )}
            </div>
            {!discordAvailable && (
              <p className="mt-3 font-mono text-xs text-paper">
                Discord link: {discordLink.href}
              </p>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="mt-14 flex gap-6 md:mt-20">
          <span className="h-1 w-2/3 bg-paper" />
          <span className="h-1 flex-1 bg-paper" />
        </div>
      </div>
    </section>
  );
}
