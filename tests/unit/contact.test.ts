import { afterEach, describe, expect, it, vi } from "vitest";

import { type ContactForm, contactSchema, sendContact } from "@/lib/contact";
import { readingMinutes, visibleNotes } from "@/lib/notes";
import { publicSiteUrl } from "@/lib/site-url";
import type { Note } from "@/types/content";

const form: ContactForm = {
  name: "Asha",
  email: "asha@example.com",
  company: "",
  reason: "internship",
  message: "We have a Django internship open.",
  website: "",
};

describe("contactSchema", () => {
  const errors = (change: Partial<Record<keyof ContactForm, string>>) => {
    const result = contactSchema.safeParse({ ...form, ...change });
    return result.success ? [] : result.error.issues.map(({ path, message }) => [path[0], message]);
  };

  it("accepts a normal message and trims it", () => {
    expect(contactSchema.parse({ ...form, name: "  Asha " }).name).toBe("Asha");
  });

  it.each([
    [{ name: " A " }, "name", "Enter your name."],
    [{ email: "asha@" }, "email", "Enter an email address like name@example.com."],
    [{ company: "x".repeat(121) }, "company", "Keep the company under 120 characters."],
    [{ reason: "spam" }, "reason", "Choose a reason."],
    [{ message: "  too short          " }, "message", "Write at least 20 characters."],
  ])("explains what is wrong: %o", (change, field, message) => {
    expect(errors(change)).toEqual([[field, message]]);
  });
});

describe("sendContact", () => {
  const answer = (status: number, body: unknown) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json(body, { status })),
    );
  afterEach(() => vi.unstubAllGlobals());

  it("sends the form with the time it took", async () => {
    answer(201, { status: "sent" });
    expect(await sendContact(form, 4200.7)).toEqual({ status: "sent" });
    const [url, options] = vi.mocked(fetch).mock.calls[0] ?? [];
    expect(url).toBe("/api/contact");
    expect(JSON.parse(String(options?.body))).toEqual({ ...form, elapsed_ms: 4201 });
  });

  it("passes on field errors and the limit", async () => {
    answer(422, { error: { message: "Check the form.", fields: { email: "Not an address." } } });
    expect(await sendContact(form, 1)).toEqual({
      status: "invalid",
      fields: { email: "Not an address." },
    });
    answer(429, { error: { message: "Too many messages. Try again in 9 minutes." } });
    expect(await sendContact(form, 1)).toEqual({
      status: "limited",
      message: "Too many messages. Try again in 9 minutes.",
    });
  });

  it("fails calmly when the server or the network does", async () => {
    answer(500, { error: { message: "x" } });
    expect(await sendContact(form, 1)).toEqual({ status: "failed" });
    answer(422, { error: { message: "x", fields: {} } });
    expect(await sendContact(form, 1)).toEqual({ status: "failed" });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    expect(await sendContact(form, 1)).toEqual({ status: "failed" });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<html>", { status: 502 })));
    expect(await sendContact(form, 1)).toEqual({ status: "failed" });
  });
});

describe("notes", () => {
  const note = (slug: string, published_on: string | null, draft = false): Note => ({
    slug,
    title: slug,
    summary: "A short summary of the note.",
    draft,
    published_on,
  });

  it("stays hidden until two are published, then shows the newest first", () => {
    const [a, b, c] = [note("a", "2027-01-02"), note("b", "2027-02-01"), note("c", null, true)];
    expect(visibleNotes([a, c])).toEqual([]);
    expect(visibleNotes([a, b, c]).map(({ slug }) => slug)).toEqual(["b", "a"]);
  });

  it("estimates the reading time", () => {
    expect(readingMinutes("one two")).toBe(1);
    expect(readingMinutes("word ".repeat(900))).toBe(5);
  });
});

it("uses only a real public address", () => {
  expect(publicSiteUrl("https://example.com/")).toBe("https://example.com");
  expect(publicSiteUrl("http://localhost:3000")).toBeNull();
  expect(publicSiteUrl("")).toBeNull();
});
