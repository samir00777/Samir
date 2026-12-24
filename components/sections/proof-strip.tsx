import { Stat } from "@/components/ui/stat";
import { getContent } from "@/lib/content";

export function ProofStrip() {
  return (
    <section aria-label="In numbers" className="border-y border-line">
      <ul className="container-site grid grid-cols-2 gap-x-5 lg:grid-cols-4 lg:gap-x-0">
        {getContent("home").stats.map((metric) => (
          <li
            key={metric.label}
            className="border-line py-8 nth-[n+3]:border-t lg:border-l lg:py-10 lg:pr-6 lg:pl-6 lg:first:border-l-0 lg:first:pl-0 lg:nth-[n+3]:border-t-0"
          >
            <Stat metric={metric} />
          </li>
        ))}
      </ul>
    </section>
  );
}
