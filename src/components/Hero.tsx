import { logoPath, navigationLinks, socials } from "../data/site";
import { WhatIsRvaFgc } from "./WhatIsRvaFgc";

// These shared Tailwind classes control the size and appearance of both hero buttons.
const buttonStyles =
  "inline-flex min-h-11 items-center justify-center border-2 px-6 py-3 font-mono text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

// Drop photos into src/assets/backgrounds. Pick once per site load, not on every page change.
const backgroundPhotos = Object.values(import.meta.glob<string>(
  "../assets/backgrounds/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}",
  { eager: true, query: "?url", import: "default" },
));
const backgroundPhoto = backgroundPhotos.length > 0
  ? backgroundPhotos[Math.floor(Math.random() * backgroundPhotos.length)]
  : undefined;

// Home page: the first screen plus the introduction beneath it.
export function Hero() {
  const eventsLink = navigationLinks.find((link) => link.label === "Events");
  const discordLink = socials.find((link) => link.platform === "Discord");

  if (!eventsLink || !discordLink) {
    throw new Error("Hero requires Events navigation and Discord social links.");
  }

  const discordAvailable = !discordLink.href.startsWith("[");

  // Content between the <h1> and <p> tags below is the visible homepage copy.
  return (
    <div
      className="bg-ink bg-cover bg-center"
      style={backgroundPhoto ? {
        backgroundImage: `linear-gradient(rgba(35, 31, 32, 0.9), rgba(35, 31, 32, 0.9)), url("${backgroundPhoto}")`,
      } : undefined}
    >
      {/* min-h sets the hero's minimum height; pt-12 controls its top padding.
          lg:pt-20 changes that padding on larger screens. */}
      <section
        aria-labelledby="hero-heading"
        className="flex min-h-[calc(100svh-4rem)] flex-col justify-start px-4 pt-12 pb-16 sm:px-6 lg:pt-20"
      >
        <div className="mx-auto w-full max-w-7xl">
          <div className="grid items-center gap-10 bg-ink/90 p-6 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:gap-12">
            <div className="mx-auto w-full max-w-[25rem] md:max-w-[90%]">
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
                Richmond&apos;s Fighting Game Community.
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
        </div>
      </section>
      {/* This separate component adds "What is RVA FGC?" below the hero. */}
      <WhatIsRvaFgc />
    </div>
  );
}
