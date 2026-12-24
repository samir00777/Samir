"use client";

import { Copy, Play } from "lucide-react";
import { useState } from "react";

import { Button, IconButton } from "@/components/ui/button";
import { Terminal } from "@/components/ui/terminal";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { colourJson } from "@/lib/json-tokens";
import { copyText } from "@/lib/toast";
import { type TriedRequest, tryApi } from "@/lib/try-api";

const REQUESTS = [
  "/api/profile",
  "/api/projects?featured=true",
  "/api/projects/preloved",
  "/api/health",
] as const;

function Json({ value, path }: { value: unknown; path: string }) {
  return (
    <pre
      tabIndex={0}
      role="region"
      aria-label={`Answer of GET ${path}`}
      className="max-h-80 overflow-auto px-4 pt-3 pb-4 type-code -outline-offset-2!"
    >
      <code>
        {colourJson(value).map((line, index) => (
          <span key={index} className="block min-h-[1.375rem]">
            {line.map(([kind, text], part) => (
              <span key={part} className={kind && `tok-${kind}`}>
                {text}
              </span>
            ))}
          </span>
        ))}
      </code>
    </pre>
  );
}

/** Calls the real API and shows what comes back. */
export function ApiPlayground() {
  const [path, setPath] = useState<string>(REQUESTS[0]);
  const [state, setState] = useState<"ready" | "running" | "failed">("ready");
  const [answer, setAnswer] = useState<TriedRequest | null>(null);

  const choose = (next: string) => {
    setPath(next);
    setState("ready");
    setAnswer(null);
  };

  const run = async () => {
    setState("running");
    track("playground_run");
    const result = await tryApi(path);
    setAnswer(result);
    setState(result ? "ready" : "failed");
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div role="group" aria-label="Requests to try" className="flex flex-wrap gap-2">
        {REQUESTS.map((request) => (
          <button
            key={request}
            type="button"
            aria-pressed={request === path}
            disabled={state === "running"}
            onClick={() => choose(request)}
            className={cn(
              "inline-flex min-h-9 items-center rounded-sm border px-3 type-mono transition-colors duration-(--dur-micro) pointer-coarse:min-h-11",
              request === path
                ? "border-ink bg-ink text-canvas"
                : "border-line-strong bg-surface text-ink hover:border-input hover:bg-surface-2",
            )}
          >
            {request}
          </button>
        ))}
      </div>
      <Terminal
        command={`GET ${path}`}
        result={answer ?? undefined}
        actions={
          <>
            <IconButton
              label="Copy as curl"
              onClick={() => copyText(`curl "${window.location.origin}${path}"`, "Command copied")}
            >
              <Copy aria-hidden className="size-4" strokeWidth={1.5} />
            </IconButton>
            <Button variant="primary" loading={state === "running"} onClick={run}>
              <Play aria-hidden className="size-4" strokeWidth={1.5} />
              Run
            </Button>
          </>
        }
      >
        <div className="min-h-32">
          {answer ? (
            <Json value={answer.body} path={path} />
          ) : (
            <p className="p-4 type-small text-muted">
              {state === "failed"
                ? "The API didn’t answer. Try again in a moment."
                : "Press Run to call the real API."}
            </p>
          )}
        </div>
      </Terminal>
      <p role="status" className="sr-only">
        {answer && `Status ${answer.status} after ${answer.ms} milliseconds`}
        {state === "failed" && "The API didn’t answer"}
      </p>
    </div>
  );
}
