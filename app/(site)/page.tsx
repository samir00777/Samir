import { JsonLd } from "@/components/layout/json-ld";
import { BRIEF_TITLE, RecruiterBrief } from "@/components/recruiter/recruiter-brief";
import { ViewFocus } from "@/components/recruiter/view-focus";
import { Ask } from "@/components/sections/ask";
import { Experience } from "@/components/sections/experience";
import { Faq } from "@/components/sections/faq";
import { Hero, HERO_TITLE } from "@/components/sections/hero";
import { HowIBuild } from "@/components/sections/how-i-build";
import { LiveApi } from "@/components/sections/live-api";
import { LiveGitHub } from "@/components/sections/live-github";
import { ProofStrip } from "@/components/sections/proof-strip";
import { ReactDemos } from "@/components/sections/react-demos";
import { SelectedWork } from "@/components/sections/selected-work";
import { Toolbox } from "@/components/sections/toolbox";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { personData } from "@/lib/structured-data";

const { title, description } = getContent("pages").home;

export const metadata = pageMetadata({ title, description, path: "/", wholeTitle: title });

export default function HomePage() {
  return (
    <>
      <JsonLd data={personData()} />
      <ViewFocus brief={BRIEF_TITLE} full={HERO_TITLE} />
      <RecruiterBrief />
      <div data-full-view="">
        <Hero />
        <ProofStrip />
        <SelectedWork />
        <HowIBuild />
        <Toolbox />
        <ReactDemos />
        <Experience />
        <LiveGitHub />
        <LiveApi />
        <Ask />
        <Faq />
      </div>
    </>
  );
}
