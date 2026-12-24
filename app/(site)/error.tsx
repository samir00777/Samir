"use client";

import { Button, ButtonLink } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-site flex flex-col items-start gap-6 py-16 lg:py-24">
      <h1 className="max-w-[20ch] type-display-l">Something broke on my side.</h1>
      {/* A digest means the error happened on the server, whose log has the details. */}
      {error.digest && (
        <p className="text-muted">
          It has been logged. <span className="type-mono">Reference: {error.digest}</span>
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button variant="primary" size="lg" onClick={reset}>
          Try again
        </Button>
        <ButtonLink href="/" size="lg">
          Home
        </ButtonLink>
      </div>
    </div>
  );
}
