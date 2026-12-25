import { resourceCategories, resources } from "../data/site";

const resourceStyles =
  "block min-h-11 py-5 text-paper transition-colors duration-150";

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
      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
        {resourceCategories.map((category) => {
          const categoryResources = resources.filter((resource) => resource.category === category);

          return (
            <div key={category}>
              <h3 className="border-b-2 border-paper pb-3 font-mono text-sm font-bold uppercase">
                {category}
              </h3>
              {categoryResources.length === 0 ? (
                <p className="py-5 font-mono text-sm">No resources added yet.</p>
              ) : (
                <ul>
                  {categoryResources.map(({ title, description, href }, index) => {
                    const available = href.trim() !== "" && !href.startsWith("[");
                    const content = (
                      <>
                        <span className="block break-words font-display text-xl">{title}</span>
                        <span className="mt-2 block break-words font-mono text-sm">{description}</span>
                      </>
                    );

                    return (
                      <li className="border-b-2 border-paper" key={`${title}-${index}`}>
                        {available ? (
                          <a
                            className={`${resourceStyles} hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
                            href={href}
                            rel="noopener noreferrer"
                            target="_blank"
                          >
                            {content}
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        ) : (
                          <div className={resourceStyles}>
                            {content}
                            <span className="mt-3 block font-mono text-xs">[LINK NOT SET]</span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
