import type { Metadata } from "next";

import { SearchButton } from "@/components/errors/search-button";
import { SiteShell } from "@/components/layout/site-shell";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="container-site flex flex-col items-start gap-6 py-16 lg:py-24">
        <p
          aria-hidden
          className="font-(family-name:--font-clash) text-[clamp(7rem,26vw,18rem)] leading-none font-semibold tracking-tighter text-canvas [-webkit-text-stroke:2px_var(--input-border)]"
        >
          404
        </p>
        <h1 className="type-display-m">This page raised Http404.</h1>
        <code className="rounded-sm border border-line-strong bg-surface-2 px-3 py-2 type-code wrap-anywhere text-muted">
          raise Http404(<span className="text-success">&quot;Page not found&quot;</span>)
        </code>
        <div className="mt-2 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="primary" size="lg">
            Home
          </ButtonLink>
          <ButtonLink href="/work" size="lg">
            All work
          </ButtonLink>
          <SearchButton />
        </div>
      </div>
    </SiteShell>
  );
}
