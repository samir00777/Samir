import { describe, expect, it, vi } from "vitest";

import { getContent, getExcerpt, getProject, getProjects } from "@/lib/content";
import { projectAddress } from "@/lib/project";
import { describeReceipt } from "@/lib/receipt";
import { copyText, TOAST_EVENT } from "@/lib/toast";

describe("content", () => {
  it("lists published projects in order and leaves out the ones held back", () => {
    const projects = getProjects();
    expect(projects.map((project) => project.slug).slice(0, 4)).toEqual([
      "gainzfit",
      "preloved",
      "balmoral-running",
      "blood-bank",
    ]);
    expect(projects.every((project) => project.published)).toBe(true);
    expect(getProject("task-api")).toBeUndefined();
    expect(getProject("gainzfit")?.title).toBe("GainzFit");
  });

  it("reads one file by name", () => {
    expect(getContent("profile").name).toBe("Samir Karavadara");
  });

  it("joins an excerpt with its coloured lines and its plain text", () => {
    const excerpt = getExcerpt("preloved-mark-paid");
    expect(excerpt.text.split("\n")).toHaveLength(excerpt.lines.length);
    expect(excerpt.text).toContain("select_for_update");
    expect(() => getExcerpt("nothing")).toThrow("Unknown code excerpt: nothing");
  });
});

describe("describeReceipt", () => {
  const receipt = (url: string | null) => ({ label: "Proof", path: "x.py", url });
  const blob = "https://github.com/samir00777/GYM/blob/abc/apps/core/mixins.py";

  it.each([
    [`${blob}#L11-L27`, "public", "GYM on GitHub · apps/core/mixins.py, lines 11–27"],
    [`${blob}#L4`, "public", "GYM on GitHub · apps/core/mixins.py, line 4"],
    [blob, "public", "GYM on GitHub · apps/core/mixins.py"],
    ["https://github.com/samir00777/GYM", "public", "GYM on GitHub · repository"],
    ["https://example.com/proof", "public", "example.com"],
    ["/work/gainzfit#testing", "internal", "On this site"],
  ])("explains %s", (url, kind, source) => {
    expect(describeReceipt(receipt(url))).toEqual({ kind, source });
  });

  it("says that private code is private", () => {
    expect(describeReceipt(receipt(null)).kind).toBe("private");
  });
});

describe("projectAddress", () => {
  const repo = { url: "https://github.com/samir00777/GYM", public: true, paused: false };
  const hidden = { url: null, public: false, paused: false };

  it("prefers the live site, then the repository, then the name", () => {
    expect(projectAddress({ title: "A", live: "https://www.a.com", repo })).toBe("a.com");
    expect(projectAddress({ title: "A", live: null, repo })).toBe("github.com/samir00777/GYM");
    expect(projectAddress({ title: "A", live: null, repo: hidden })).toBe("A");
  });
});

describe("copyText", () => {
  const listen = () => {
    const messages: string[] = [];
    const add = (event: Event) => messages.push((event as CustomEvent<string>).detail);
    window.addEventListener(TOAST_EVENT, add, { once: true });
    return messages;
  };

  it("copies and confirms", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    const messages = listen();
    expect(await copyText("a@b.c", "Email copied")).toBe(true);
    expect(writeText).toHaveBeenCalledWith("a@b.c");
    expect(messages).toEqual(["Email copied"]);
  });

  it("says so when the browser blocks copying", async () => {
    vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn().mockRejectedValue("no") } });
    const messages = listen();
    expect(await copyText("a@b.c", "Email copied")).toBe(false);
    expect(messages[0]).toMatch(/Copying is blocked/);
  });
});
