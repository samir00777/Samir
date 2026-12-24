"use client";

import { type FormEvent, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";
import { askQuestion, type AskSource, withoutMarks } from "@/lib/ask";

export interface AskCopy {
  placeholder: string;
  suggestions: string[];
}

const chip =
  "inline-flex min-h-9 items-center rounded-sm border border-line-strong bg-surface px-3 text-left type-small text-ink transition-colors duration-(--dur-micro) hover:border-input hover:bg-surface-2 pointer-coarse:min-h-11";

/** One question, one short answer, and links to where it comes from. */
export function AskPanel({ copy }: { copy: AskCopy }) {
  const id = useId();
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState("");
  const [sources, setSources] = useState<AskSource[]>([]);
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);

  const ask = async (text: string) => {
    if (busy || text.trim().length < 3) return;
    setQuestion("");
    setAsked(text.trim());
    setAnswer("");
    setSources([]);
    setFailure("");
    setBusy(true);
    const result = await askQuestion(text.trim(), setAnswer);
    if (result.status === "answered") setSources(result.sources);
    else setFailure(result.message);
    setBusy(false);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(question);
  };

  return (
    <div className="flex flex-col gap-5">
      <form onSubmit={submit} className="flex gap-3">
        <label htmlFor={id} className="sr-only">
          Your question
        </label>
        <input
          id={id}
          data-autofocus
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder={copy.placeholder}
          maxLength={400}
          autoComplete="off"
          enterKeyHint="send"
          className="h-12 min-w-0 flex-1 rounded-sm border border-input bg-surface-2 px-3.5 text-base text-ink placeholder:text-subtle hover:border-muted"
        />
        <Button type="submit" variant="primary" size="lg" loading={busy}>
          Ask
        </Button>
      </form>
      <ul className="flex flex-wrap gap-2" aria-label="Suggestions">
        {copy.suggestions.map((suggestion) => (
          <li key={suggestion}>
            <button type="button" className={chip} onClick={() => void ask(suggestion)}>
              {suggestion}
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" aria-busy={busy}>
        {asked && (
          <div className="flex prose-width flex-col gap-3 border-t border-line pt-5">
            <p className="font-medium">{asked}</p>
            {failure ? (
              <p className="text-danger">{failure}</p>
            ) : (
              <p className="whitespace-pre-line text-muted">
                {withoutMarks(answer) || "Reading the case studies."}
              </p>
            )}
            {sources.length > 0 && (
              <p className="flex flex-wrap items-center gap-2">
                <span className="type-small text-subtle">Sources</span>
                {sources.map((source) => (
                  <SmartLink key={source.id} href={source.url} className={chip}>
                    {source.title}
                  </SmartLink>
                ))}
              </p>
            )}
            {!busy && !failure && (
              <p className="type-small text-subtle">
                AI answers can be wrong. Check the case study.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
