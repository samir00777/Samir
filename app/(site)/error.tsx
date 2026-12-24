"use client";

import { useEffect } from "react";

import { Button, ButtonLink } from "@/components/ui/button";
import { reportError } from "@/lib/report-error";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // The server has already logged its own errors.
    if (!error.digest) void reportError(error);
  }, [error]);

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
