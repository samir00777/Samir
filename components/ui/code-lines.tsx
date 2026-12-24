import type { Excerpt } from "@/lib/content";

/**
 * Coloured, numbered code. The box scrolls sideways, so it can be focused with the keyboard.
 * `rows` reserves the height of the longest excerpt, so switching tabs moves nothing.
 */
export function CodeLines({ excerpt, rows }: { excerpt: Excerpt; rows: number }) {
  return (
    <pre
      tabIndex={0}
      role="region"
      aria-label={excerpt.accessible_label}
      className="code-lines overflow-x-auto py-4 -outline-offset-2!"
      style={{ minHeight: `${rows * 1.375 + 2}rem` }}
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
