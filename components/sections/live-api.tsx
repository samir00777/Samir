import { ApiPlayground } from "@/components/live/api-playground";
import { TextLink } from "@/components/ui/text-link";
import { getContent } from "@/lib/content";

import { Section } from "./section";

/** Proof of the backend: visitors can call it right here. */
export function LiveApi() {
  const { site_repo } = getContent("profile");
  return (
    <Section id="api" intro={getContent("home").api}>
      <div className="flex flex-col gap-6">
        <ApiPlayground />
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <TextLink href="/api/docs">Open the API docs</TextLink>
          <TextLink href={`${site_repo}/tree/main/api`}>View the source</TextLink>
        </p>
      </div>
    </Section>
  );
}
