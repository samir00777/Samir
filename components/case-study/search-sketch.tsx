import { Search } from "lucide-react";

const RESULTS = [
  { name: "Tank top", why: "similar to “singlet”" },
  { name: "Race singlet", why: "name" },
  { name: "Mesh tank", why: "similar to “singlet”" },
];

/**
 * A neutral drawing of the search in a private client project. It shows the idea and none of the
 * client’s design, photos or products.
 */
export function SearchSketch() {
  return (
    <figure data-reveal="" className="mt-10 flex flex-col gap-3">
      <div
        role="img"
        aria-label="Sketch of a live search. Typing singlet also suggests a tank top."
        className="rounded-lg border border-dashed border-input bg-surface p-5 sm:p-8"
      >
        <div className="mx-auto flex max-w-md flex-col gap-3">
          <div className="flex h-12 items-center gap-3 rounded-sm border border-input bg-surface-2 px-4">
            <Search aria-hidden className="size-4 text-subtle" strokeWidth={1.5} />
            singlet
          </div>
          <div className="rounded-md border border-line-strong bg-surface-2">
            {RESULTS.map(({ name, why }) => (
              <div
                key={name}
                className="flex items-center gap-4 border-b border-line p-3 last:border-b-0"
              >
                <span className="size-10 rounded-sm border border-dashed border-input" />
                <span className="flex flex-1 flex-wrap items-baseline justify-between gap-x-4">
                  {name}
                  <span className="type-mono text-subtle">{why}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="type-small text-subtle">
        A sketch of the idea, not the client’s design. The product names are made up.
      </figcaption>
    </figure>
  );
}
