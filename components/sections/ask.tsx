import "server-only";

import { AskPanel } from "@/components/ask/ask-panel";
import { AskSheet } from "@/components/ask/ask-sheet";
import { getContent } from "@/lib/content";

import { Section } from "./section";

/** Without both the switch and a key, the assistant does not exist on the page. */
const isOn = () =>
  process.env.NEXT_PUBLIC_ENABLE_ASK === "true" &&
  process.env.ASK_ENABLED === "true" &&
  Boolean(process.env.LLM_API_KEY);

export function Ask() {
  if (!isOn()) return null;
  const { ask, ask_placeholder, ask_suggestions } = getContent("home");
  const copy = { placeholder: ask_placeholder, suggestions: ask_suggestions };
  return (
    <Section id="ask" intro={ask}>
      <div className="max-w-3xl max-md:hidden">
        <AskPanel copy={copy} />
      </div>
      <div className="md:hidden">
        <AskSheet copy={copy} title={ask.title} />
      </div>
    </Section>
  );
}
