import { SkillChip } from "@/components/ui/skill-chip";
import { getContent, getSkillGroups } from "@/lib/content";

import { LogoStrip } from "./logo-strip";
import { Section } from "./section";

export function Toolbox() {
  const { logos, learning_now } = getContent("skills");
  return (
    <Section id="toolbox" intro={getContent("home").toolbox} index={3}>
      <LogoStrip slugs={logos} />
      <dl className="flex flex-col">
        {getSkillGroups().map(({ group, skills }) => (
          <div
            key={group}
            data-reveal=""
            className="grid gap-x-6 gap-y-3 border-t border-line py-5 md:grid-cols-[13rem_1fr]"
          >
            <dt className="pt-1.5 type-small text-muted">{group}</dt>
            <dd className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <SkillChip key={skill.name} skill={skill} />
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-muted">{learning_now}</p>
    </Section>
  );
}
