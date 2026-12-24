import { Accordion } from "@/components/ui/accordion";
import { getContent } from "@/lib/content";

import { Section } from "./section";

export function Faq() {
  return (
    <Section id="questions" intro={getContent("home").faq}>
      <Accordion
        items={getContent("faq").map(({ question, answer }) => ({
          title: question,
          content: <p>{answer}</p>,
        }))}
      />
    </Section>
  );
}
