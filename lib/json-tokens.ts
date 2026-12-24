import type { CodeLine } from "@/types/code";

const PART = /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|(true|false|null|-?\d[\d.eE+-]*)/g;

/** Formats a value as JSON and marks keys, texts and constants for the code colours. */
export function colourJson(value: unknown): CodeLine[] {
  return JSON.stringify(value, null, 2)
    .split("\n")
    .map((line) => {
      const parts: CodeLine = [];
      let end = 0;
      for (const match of line.matchAll(PART)) {
        if (match.index > end) parts.push(["", line.slice(end, match.index)]);
        parts.push([match[1] ? "k" : match[2] ? "s" : "n", match[0]]);
        end = match.index + match[0].length;
      }
      if (end < line.length) parts.push(["", line.slice(end)]);
      return parts;
    });
}
