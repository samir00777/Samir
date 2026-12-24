import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ArchitectureDiagram } from "@/components/case-study/architecture-diagram";
import { getContent, getProjects } from "@/lib/content";
import { diagramPaths, layoutDiagram, splitLabel } from "@/lib/diagram";
import type { Architecture } from "@/types/content";

const node = (id: string) => ({ id, label: id, icon: "user" as const });
const chain = (count: number): Architecture => {
  const ids = Array.from({ length: count }, (_, i) => `n${i}`);
  return {
    explanation: [],
    nodes: ids.map(node),
    edges: ids.slice(1).map((to, i) => ({ from: `n${i}`, to })),
  };
};
const places = (architecture: Architecture, down = false) =>
  layoutDiagram(architecture, down).nodes.map(({ column, row }) => `${column},${row}`);

describe("layoutDiagram", () => {
  it("keeps a short chain on one row and turns a long one", () => {
    expect(places(chain(4))).toEqual(["0,0", "1,0", "2,0", "3,0"]);
    expect(places(chain(6))).toEqual(["0,0", "1,0", "2,0", "2,1", "1,1", "0,1"]);
    expect(layoutDiagram(chain(7))).toMatchObject({ columns: 4, rows: 2 });
  });

  it("gives a second route its own row, or its own column when it reads down", () => {
    const { request_flow } = getContent("home");
    expect(layoutDiagram(request_flow)).toMatchObject({ columns: 4, rows: 2 });
    expect(layoutDiagram(request_flow, true)).toMatchObject({ columns: 2, rows: 4 });
  });

  it("never puts two nodes of a real project in one place", () => {
    for (const { architecture } of getProjects()) {
      if (!architecture) continue;
      expect(new Set(places(architecture)).size).toBe(architecture.nodes.length);
    }
  });
});

describe("diagramPaths", () => {
  it("lists every way through", () => {
    const paths = diagramPaths(getContent("home").request_flow);
    expect(paths.map((path) => path.map(({ id }) => id))).toEqual([
      ["browser", "view", "service", "db"],
      ["webhook", "signature", "atomic", "db"],
    ]);
  });
});

describe("splitLabel", () => {
  it("breaks long labels into two even lines", () => {
    expect(splitLabel("Cart service")).toEqual(["Cart service"]);
    expect(splitLabel("Callback and webhook")).toEqual(["Callback", "and webhook"]);
    expect(splitLabel("Verschluesselungsdienst")).toEqual(["Verschluesselungsdienst"]);
  });
});

describe("ArchitectureDiagram", () => {
  it.each(["right", "down"] as const)("draws each edge and lists each path (%s)", (direction) => {
    const { request_flow } = getContent("home");
    const { container } = render(
      <ArchitectureDiagram architecture={request_flow} label="Flow" direction={direction} />,
    );
    expect(container.querySelectorAll("path.beam")).toHaveLength(request_flow.edges.length);
    expect(container.innerHTML).not.toMatch(/NaN|undefined/);
    const lists = within(screen.getByRole("figure", { name: "Flow" })).getAllByRole("list");
    expect(lists.map((list) => within(list).getAllByRole("listitem").length)).toEqual([4, 4]);
  });
});
