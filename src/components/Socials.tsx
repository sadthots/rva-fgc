import { socials } from "../data/site";

const linkStyles =
  "group inline-flex min-h-11 max-w-full items-center gap-3 py-2 text-paper transition-colors duration-150";

export function Socials() {
  return (
    <section
      aria-labelledby="socials-heading"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6"
      id="socials"
    >
      <h2 className="font-display text-4xl uppercase sm:text-5xl" id="socials-heading">
        Socials
      </h2>
      <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 border-y-2 border-paper py-4">
        {socials.map(({ platform, handle, href }) => {
          const available = href.trim() !== "" && !href.startsWith("[");
          const content = (
            <>
              <span className="min-w-0">
                <span className="block font-display text-base">{platform}</span>
                <span className="block break-words font-mono text-xs">{handle}</span>
                {!available && (
                  <span className="block font-mono text-xs">[LINK NOT SET]</span>
                )}
              </span>
              <svg
                aria-hidden="true"
                className="h-5 w-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="2" />
              </svg>
            </>
          );

          return (
            <li className="min-w-0 max-w-full" key={platform}>
              {available ? (
                <a
                  className={`${linkStyles} hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
                  href={href}
                >
                  {content}
                </a>
              ) : (
                <div className={linkStyles}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
