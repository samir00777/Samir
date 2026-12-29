import { Demos } from "@/components/react/demos";
import { getContent } from "@/lib/content";

import { Section } from "./section";

/** Proof of the React skill: components from PassDrive that visitors can use. */
export function ReactDemos() {
  const { react, react_demos } = getContent("home");
  return (
    <Section id="react" intro={react} index={4}>
      <Demos demos={react_demos} />
    </Section>
  );
}
