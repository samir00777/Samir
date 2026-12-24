import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GitHubActivity } from "@/components/live/github-activity";
import { type Activity, describeDays, isActivity, levels, timeAgo } from "@/lib/activity";
import { askQuestion, withoutMarks } from "@/lib/ask";
import { colourJson } from "@/lib/json-tokens";

const now = Date.parse("2026-12-24T12:00:00Z");
const activity: Activity = {
  updated_at: "2026-12-24T11:48:00Z",
  commits: [
    {
      repo: "GYM",
      message: "fix: lock the row",
      url: "https://x.test",
      at: "2026-12-21T12:00:00Z",
    },
  ],
  languages: [{ name: "Python", percent: 55.9 }],
  contributions: null,
};

afterEach(() => vi.unstubAllGlobals());

describe("GitHub activity", () => {
  it("says how long ago something happened", () => {
    expect(timeAgo("2026-12-24T11:59:30Z", now)).toBe("just now");
    expect(timeAgo("2026-12-24T11:48:00Z", now)).toBe("12 min ago");
    expect(timeAgo("2026-12-21T12:00:00Z", now)).toBe("3 days ago");
    expect(timeAgo("2026-12-24T12:05:00Z", now)).toBe("just now");
  });

  it("compares every day with the busiest one", () => {
    const days = [0, 1, 5, 10].map((count, index) => ({ date: `2026-12-0${index + 1}`, count }));
    expect(levels(days)).toEqual([0, 1, 2, 4]);
    expect(describeDays(days)).toBe("16 contributions in the last 26 weeks");
  });

  it("shows commits, languages and its age", () => {
    render(<GitHubActivity activity={activity} now={now} profile="https://github.com/x" />);
    expect(screen.getByRole("link", { name: /fix: lock the row/ })).toBeVisible();
    expect(screen.getByText("56%")).toBeVisible();
    expect(screen.getByText("Updated 12 min ago")).toBeVisible();
  });

  it("becomes one quiet card when GitHub does not answer", () => {
    render(<GitHubActivity activity={null} now={now} profile="https://github.com/x" />);
    expect(screen.getByText(/GitHub isn’t answering/)).toBeVisible();
    expect(screen.getByRole("link", { name: /See my GitHub/ })).toBeVisible();
    expect(isActivity({ error: {} })).toBe(false);
    expect(isActivity(null)).toBe(false);
  });
});

it("marks keys, texts and constants in JSON", () => {
  const lines = colourJson({ name: 'a "b": 1', n: -1.5, ok: true, none: null, list: ["x"] });
  expect(lines.map((line) => line.map(([, text]) => text).join("")).join("\n")).toBe(
    JSON.stringify({ name: 'a "b": 1', n: -1.5, ok: true, none: null, list: ["x"] }, null, 2),
  );
  const marked = lines.flat().filter(([kind]) => kind);
  expect(marked.slice(0, 2)).toEqual([
    ["k", '"name"'],
    ["s", '"a \\"b\\": 1"'],
  ]);
  expect(marked.filter(([kind]) => kind === "n").map(([, text]) => text)).toEqual([
    "-1.5",
    "true",
    "null",
  ]);
});

describe("the assistant", () => {
  /** A response whose text arrives in pieces that ignore where an event ends. */
  const streamed = (text: string, size = 7) => {
    const bytes = new TextEncoder().encode(text);
    return new Response(
      new ReadableStream({
        start(controller) {
          for (let i = 0; i < bytes.length; i += size) controller.enqueue(bytes.slice(i, i + size));
          controller.close();
        },
      }),
    );
  };
  const answerWith = (response: Response) =>
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response));

  it("reads an answer however the network cuts it", async () => {
    const source = { id: "preloved", title: "PreLoved", url: "/work/preloved" };
    answerWith(
      streamed(
        `event: token\ndata: {"text": "Yes – "}\n\nevent: token\ndata: {"text": "he did [preloved]."}\n\n` +
          `event: sources\ndata: ${JSON.stringify({ sources: [source] })}\n\n`,
      ),
    );
    const seen: string[] = [];
    const result = await askQuestion("Has he?", (text) => seen.push(text));
    expect(seen).toEqual(["Yes – ", "Yes – he did [preloved]."]);
    expect(result).toEqual({ status: "answered", sources: [source] });
  });

  it("hides source marks, also half finished ones", () => {
    expect(withoutMarks("He did [preloved]. Yes [pre")).toBe("He did. Yes");
  });

  it("explains a limit and stays calm about everything else", async () => {
    const error = { code: "rate_limited", message: "Too many questions. Try again in 9 minutes." };
    answerWith(Response.json({ error }, { status: 429 }));
    expect(await askQuestion("Has he?", () => undefined)).toMatchObject({ message: error.message });
    for (const response of [
      Response.json({ error }, { status: 503 }),
      streamed('event: error\ndata: {"message": "x"}\n\n'),
      streamed('event: token\ndata: {"text": "cut o'),
    ]) {
      answerWith(response);
      expect(await askQuestion("Has he?", () => undefined)).toMatchObject({
        message: "The assistant isn’t available right now. Email me instead.",
      });
    }
  });
});
