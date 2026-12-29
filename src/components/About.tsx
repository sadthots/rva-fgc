import { friends } from "../data/site";
import { WhatIsRvaFgc } from "./WhatIsRvaFgc";

// About Us brings the club introduction and friends together on one page.
export function About() {
  return (
    <section
      aria-labelledby="about-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6"
      id="about"
    >
      <h2 className="font-display text-4xl uppercase sm:text-5xl" id="about-heading">
        About Us
      </h2>
      <WhatIsRvaFgc />
      <section aria-labelledby="friends-heading" className="mt-16">
        <h3 className="font-display text-3xl uppercase sm:text-4xl" id="friends-heading">
          Friends of RVA FGC
        </h3>
        <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
          {friends.map(({ name, href }) => (
            <li className="border-t-2 border-paper py-6" key={href}>
              <a
                className="inline-flex min-h-11 items-center border-b-2 border-paper font-mono text-sm font-bold hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                href={href}
                rel="noopener noreferrer"
                target="_blank"
              >
                {name}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}
