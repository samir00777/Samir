import { describe, expect, it } from "vitest";

import { getProjects, getProjectText } from "@/lib/content";
import { formatDate } from "@/lib/format";
import { getHeadings, headingId, splitHeading } from "@/lib/headings";
import { parseWorkQuery, selectProjects, workFilters, workHref } from "@/lib/work";

const projects = getProjects();
const slugs = (tag: string | null, sort: "featured" | "recent" = "featured") =>
  selectProjects(projects, { tag, sort }).map(({ slug }) => slug);

describe("work filters", () => {
  it("reads the address and ignores what it does not know", () => {
    expect(parseWorkQuery({})).toEqual({ tag: null, sort: "featured" });
    expect(parseWorkQuery({ tag: "payments", sort: "recent" })).toEqual({
      tag: "payments",
      sort: "recent",
    });
    expect(parseWorkQuery({ tag: ["auth", "java"], sort: "oldest" })).toEqual({
      tag: "auth",
      sort: "featured",
    });
    expect(parseWorkQuery({ tag: "" }).tag).toBeNull();
  });

  it("writes an address that reads back the same", () => {
    expect(workHref({ tag: null, sort: "featured" })).toBe("/work");
    for (const sort of ["featured", "recent"] as const) {
      const query = { tag: "a&b", sort };
      const { searchParams } = new URL(workHref(query), "https://example.com");
      expect(parseWorkQuery(Object.fromEntries(searchParams))).toEqual(query);
    }
  });

  it("keeps the set order, or puts the newest commit first and unknown dates last", () => {
    expect(slugs(null)).toEqual(projects.map(({ slug }) => slug));
    const recent = slugs(null, "recent");
    expect(recent[0]).toBe("gainzfit");
    expect(recent.at(-1)).toBe("balmoral-running");
    expect(slugs("payments")).toEqual(["gainzfit", "preloved"]);
    expect(slugs("nothing")).toEqual([]);
  });

  it("offers only filters that lead to a project, with the right number", () => {
    const filters = workFilters(projects);
    expect(filters.map(({ tag }) => tag)).not.toContain("fastapi");
    for (const { tag, count } of filters) expect(slugs(tag)).toHaveLength(count);
  });
});

describe("headings", () => {
  it("splits a kicker from its title and links to the short name", () => {
    expect(splitHeading("What I built")).toEqual({ kicker: null, title: "What I built" });
    expect(splitHeading("The hard part: Fair order")).toEqual({
      kicker: "The hard part",
      title: "Fair order",
    });
    expect(headingId("The hard part: Fair order")).toBe("the-hard-part");
    expect(headingId("What I’d do next")).toBe("what-id-do-next");
  });

  it("gives every full case study unique sections, starting with the problem", () => {
    for (const { slug, depth } of projects) {
      const ids = getHeadings(getProjectText(slug)).map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      if (depth === "full") {
        expect(ids.slice(0, 4)).toEqual([
          "the-problem",
          "what-i-built",
          "architecture",
          "the-hard-part",
        ]);
      }
    }
  });
});

it("writes dates in full", () => {
  expect(formatDate("2026-12-04")).toBe("4 December 2026");
});
