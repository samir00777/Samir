// Turns content/code/*.txt into coloured tokens at build time, so no page ships a highlighter.
// Run with `pnpm gen:code`. `pnpm check:content` fails when the result is out of date.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createCssVariablesTheme, createHighlighter } from "shiki";

import type { CodeExcerpt } from "../types/content";
import type { CodeLine, HighlightedCode, TokenKind } from "../types/code";

const content = path.join(import.meta.dirname, "..", "content");
export const outputFile = path.join(content, "generated", "code.json");

const KINDS: Record<string, TokenKind> = {
  "token-keyword": "k",
  "token-string": "s",
  "token-string-expression": "s",
  "token-function": "f",
  "token-constant": "n",
  "token-comment": "c",
};

export async function highlightAll(): Promise<HighlightedCode> {
  const theme = createCssVariablesTheme({ name: "site", variablePrefix: "", fontStyle: false });
  const excerpts = JSON.parse(
    await readFile(path.join(content, "code.json"), "utf8"),
  ) as CodeExcerpt[];
  const highlighter = await createHighlighter({
    themes: [theme],
    langs: [...new Set(excerpts.map((excerpt) => excerpt.language))],
  });

  const result: HighlightedCode = {};
  for (const { id, language } of excerpts) {
    const code = (await readFile(path.join(content, "code", `${id}.txt`), "utf8")).trimEnd();
    const { tokens } = highlighter.codeToTokens(code, { lang: language, theme: "site" });
    result[id] = tokens.map((line) => {
      const merged: CodeLine = [];
      for (const token of line) {
        const kind = KINDS[/var\((?:--)?([\w-]+)\)/.exec(token.color ?? "")?.[1] ?? ""] ?? "";
        const last = merged.at(-1);
        if (last && (last[0] === kind || token.content.trim() === "")) last[1] += token.content;
        else merged.push([kind, token.content]);
      }
      return merged;
    });
  }
  highlighter.dispose();
  return result;
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  await writeFile(outputFile, `${JSON.stringify(await highlightAll())}\n`);
  console.log("Wrote content/generated/code.json");
}
