// Guide wording and links live in data/site.ts; this file controls their layout.
import { firstTimerGuide } from "../data/site";

export function Resources() {
  return (
    <section
      aria-labelledby="resources-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6"
      id="resources"
    >
      <h2 className="font-display text-4xl uppercase sm:text-5xl" id="resources-heading">
        Resources
      </h2>
      <section aria-labelledby="first-timer-heading" className="mt-12">
        <h3 className="font-display text-3xl uppercase sm:text-4xl" id="first-timer-heading">
          First-timer&apos;s guide
        </h3>
        <div className="mt-8 grid gap-x-12 md:grid-cols-2">
          {/* map creates one section for every item in the firstTimerGuide list. */}
          {firstTimerGuide.map(({ title, description, link }) => {
            const available = link && link.href.trim() !== "" && !link.href.startsWith("[");
            const external = link && !link.href.startsWith("#");
            return (
              <div className="border-t-2 border-paper py-6" key={title}>
                <h4 className="font-mono text-sm font-bold uppercase">{title}</h4>
                <p className="mt-3 font-mono text-sm leading-relaxed">{description}</p>
                {link && (available ? (
                  <a
                    className="mt-3 inline-flex min-h-11 items-center border-b-2 border-paper font-mono text-sm font-bold hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                    href={link.href}
                    rel={external ? "noopener noreferrer" : undefined}
                    target={external ? "_blank" : undefined}
                  >
                    {link.label}
                    {external && <span className="sr-only"> (opens in a new tab)</span>}
                  </a>
                ) : (
                  <p className="mt-3 font-mono text-xs">[LINK NOT SET]</p>
                ))}
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}
