"use client";

import { CircleCheck, CircleX } from "lucide-react";
import { type SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { checkCoverage } from "@/lib/postcode";

const EXAMPLES = ["SW1A 1AA", "KT1", "M1 1AE"];

/** PassDrive's coverage check. Everything on screen follows from what was last checked. */
export function PostcodeChecker() {
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<string | null>(null);
  const result = checked === null ? null : checkCoverage(checked);
  const invalid = checked !== null && result === null;

  const check = (value: string) => {
    setText(value);
    setChecked(value);
  };
  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    check(text);
  };

  const Icon = result?.region ? CircleCheck : CircleX;
  return (
    <div className="flex flex-col gap-6">
      <form
        noValidate
        aria-label="Postcode checker"
        onSubmit={submit}
        className="flex flex-col gap-4"
      >
        <TextField
          id="demo-postcode"
          label="UK postcode"
          placeholder="SW1A 1AA"
          autoComplete="off"
          value={text}
          onChange={(event) => setText(event.target.value)}
          error={invalid ? "Enter a UK postcode like SW1A 1AA, or its first half." : undefined}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="primary">
            Check coverage
          </Button>
          <span className="flex flex-wrap items-center gap-2 type-small text-muted">
            Or try
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => check(example)}
                className="inline-flex min-h-9 items-center rounded-sm border border-line-strong bg-surface px-3 type-mono text-ink transition-colors duration-(--dur-micro) hover:border-input hover:bg-surface-2 pointer-coarse:min-h-11"
              >
                {example}
              </button>
            ))}
          </span>
        </div>
      </form>
      <div role="status" className="min-h-20">
        {result && (
          <div className="flex gap-3 rounded-sm border border-line-strong bg-surface-2 p-4">
            <Icon
              aria-hidden
              className={`mt-0.5 size-5 shrink-0 ${result.region ? "text-success" : "text-danger"}`}
              strokeWidth={1.5}
            />
            <p className="min-w-0 type-small text-muted">
              <span className="block font-medium text-ink">
                {result.region
                  ? `${result.code} is covered: ${result.region.name}`
                  : `${result.code} is not covered yet`}
              </span>
              {result.region
                ? `Test centres nearby: ${result.region.testCentres}`
                : "PassDrive’s list has four regions in and around London."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
