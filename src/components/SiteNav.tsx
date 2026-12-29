import { homeLink, logoPath, navigationLinks } from "../data/site";
import type { NavigationHref } from "../data/site";

// The sticky top navigation. Labels and destinations are configured in data/site.ts.
// activeHref tells it which link to mark as the current page.
export function SiteNav({ activeHref }: { activeHref: NavigationHref }) {
  return (
    <header className="sticky top-0 z-10 border-b-2 border-paper bg-ink">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6"
      >
        <a
          aria-label={homeLink.label}
          aria-current={activeHref === homeLink.href ? "page" : undefined}
          className="inline-flex min-h-11 min-w-11 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          href={homeLink.href}
        >
          <img alt="" className="h-10 w-10" src={logoPath} />
        </a>
        <ul className="flex flex-wrap items-center">
          {navigationLinks.map(({ href, label }) => (
            <li key={href}>
              <a
                aria-current={activeHref === href ? "page" : undefined}
                className={`inline-flex min-h-11 items-center border-b-2 px-3 font-mono text-sm text-paper transition-colors duration-150 hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:px-4 ${activeHref === href ? "border-accent" : "border-transparent"}`}
                href={href}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
