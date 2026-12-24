"use client";

/** Shown when even the layout fails, so it brings its own page and styles. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en-IN">
      <body
        style={{
          margin: 0,
          padding: "20vh 24px",
          background: "#07090f",
          color: "#eef1f8",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <title>Something broke</title>
        <h1>Something broke on my side.</h1>
        <p>
          <button type="button" onClick={reset} style={{ font: "inherit", padding: "12px 20px" }}>
            Try again
          </button>
        </p>
      </body>
    </html>
  );
}
