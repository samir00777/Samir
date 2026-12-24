import { ArchitectureDiagram } from "@/components/case-study/architecture-diagram";
import { CalloutLine } from "@/components/ui/callout";
import { Receipt } from "@/components/ui/receipt";
import { getContent } from "@/lib/content";

import { Section } from "./section";

export function HowIBuild() {
  const { how_i_build, rules, request_flow } = getContent("home");
  return (
    <Section id="how-i-build" intro={how_i_build} index={2}>
      <div className="grid-site gap-y-12">
        <ol className="col-span-12 flex flex-col lg:col-span-6 lg:pr-6">
          {rules.map((rule, index) => (
            <li
              key={rule.title}
              data-reveal=""
              className="grid grid-cols-[2.5rem_1fr] border-t border-line-strong py-7 last:border-b"
            >
              <span aria-hidden className="pt-1.5 type-mono text-subtle">
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-2.5">
                <h3 className="type-heading">{rule.title}</h3>
                <p className="text-muted">{rule.copy}</p>
                <ul className="flex flex-col gap-1">
                  {rule.receipts.map((receipt) => (
                    <li key={receipt.label} className="flex items-center gap-3">
                      <Receipt receipt={receipt} />
                      <CalloutLine />
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        <div className="col-span-12 lg:col-span-6">
          <div className="flex flex-col gap-8 rounded-lg border border-line-strong bg-surface p-6 sm:p-8 lg:sticky lg:top-24">
            <ArchitectureDiagram
              architecture={request_flow}
              label="How a request and a payment webhook reach the database"
              direction="down"
            />
            <ul className="flex flex-col gap-2 border-t border-line pt-6 type-small text-muted">
              {request_flow.explanation.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
