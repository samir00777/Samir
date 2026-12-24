import type { Excerpt } from "@/lib/content";

/** Coloured, numbered code. The box scrolls sideways, so it can be focused with the keyboard. */
export function CodeLines({ excerpt }: { excerpt: Excerpt }) {
  return (
    <pre
      tabIndex={0}
      role="region"
      aria-label={excerpt.accessible_label}
      className="code-lines overflow-x-auto py-4 -outline-offset-2!"
    >
      <code className="block w-max min-w-full type-code">
        {excerpt.lines.map((line, index) => (
          <span
            key={index}
            className="code-line"
            data-highlight={excerpt.highlight.includes(index + 1) || undefined}
          >
            {line.map(([kind, text], part) =>
              kind ? (
                <span key={part} className={`tok-${kind}`}>
                  {text}
                </span>
              ) : (
                text
              ),
            )}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
