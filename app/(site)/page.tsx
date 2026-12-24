import { BRIEF_TITLE, RecruiterBrief } from "@/components/recruiter/recruiter-brief";
import { ViewFocus } from "@/components/recruiter/view-focus";
import { Experience } from "@/components/sections/experience";
import { Faq } from "@/components/sections/faq";
import { Hero, HERO_TITLE } from "@/components/sections/hero";
import { HowIBuild } from "@/components/sections/how-i-build";
import { ProofStrip } from "@/components/sections/proof-strip";
import { SelectedWork } from "@/components/sections/selected-work";
import { Toolbox } from "@/components/sections/toolbox";

export default function HomePage() {
  return (
    <>
      <ViewFocus brief={BRIEF_TITLE} full={HERO_TITLE} />
      <RecruiterBrief />
      <div data-full-view="">
        <Hero />
        <ProofStrip />
        <SelectedWork />
        <HowIBuild />
        <Toolbox />
        <Experience />
        <Faq />
      </div>
    </>
  );
}
