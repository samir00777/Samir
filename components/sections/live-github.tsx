import { connection } from "next/server";
import { Suspense } from "react";

import { GitHubActivity } from "@/components/live/github-activity";
import { Card } from "@/components/ui/card";
import { getActivity } from "@/lib/api";
import { getContent } from "@/lib/content";

import { Section } from "./section";

async function Live({ profile }: { profile: string }) {
  await connection();
  const activity = await getActivity();
  return <GitHubActivity activity={activity} now={new Date().getTime()} profile={profile} />;
}

/** Streams in after the rest of the page, so a slow GitHub never holds the page back. */
export function LiveGitHub() {
  return (
    <Section id="live" intro={getContent("home").github} index={5}>
      <Suspense
        fallback={
          <Card className="grid min-h-96 place-items-center p-6">
            <p className="text-muted">Asking GitHub for the latest commits.</p>
          </Card>
        }
      >
        <Live profile={getContent("profile").github} />
      </Suspense>
    </Section>
  );
}
