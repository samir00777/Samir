import type { Architecture, ArchitectureEdge, ArchitectureNode } from "@/types/content";

export interface PlacedNode extends ArchitectureNode {
  column: number;
  row: number;
}

export interface DiagramLayout {
  columns: number;
  rows: number;
  nodes: PlacedNode[];
  edges: ArchitectureEdge[];
}

const LONGEST_ROW = 4;

/** True when every node leads to exactly the next one. */
function isChain({ nodes, edges }: Architecture): boolean {
  return (
    edges.length === nodes.length - 1 &&
    edges.every((edge, i) => edge.from === nodes[i]?.id && edge.to === nodes[i + 1]?.id)
  );
}

/** A long chain turns at the end of a row, like a line of text read in both directions. */
function placeChain(nodes: ArchitectureNode[]): PlacedNode[] {
  const perRow = nodes.length <= LONGEST_ROW ? nodes.length : nodes.length > 6 ? 4 : 3;
  return nodes.map((node, index) => {
    const row = Math.floor(index / perRow);
    const step = index % perRow;
    return { ...node, row, column: row % 2 === 0 ? step : perRow - 1 - step };
  });
}

/** Other diagrams: the column is the longest way to a node, and branches get their own row. */
function placeBranches({ nodes, edges }: Architecture): PlacedNode[] {
  const depth = new Map<string, number>();
  const depthOf = (id: string): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    depth.set(id, 0);
    const before = edges.filter((edge) => edge.to === id).map((edge) => depthOf(edge.from) + 1);
    const result = Math.max(0, ...before);
    depth.set(id, result);
    return result;
  };

  const placed = new Map<string, PlacedNode>();
  const taken = new Set<string>();
  let lastRow = -1;
  for (const node of nodes) {
    const column = depthOf(node.id);
    const parents = edges.filter((edge) => edge.to === node.id).map(({ from }) => from);
    let row = parents.map((id) => placed.get(id)?.row).find((value) => value !== undefined);
    row ??= lastRow + 1;
    while (taken.has(`${column}:${row}`)) row += 1;
    taken.add(`${column}:${row}`);
    lastRow = Math.max(lastRow, row);
    placed.set(node.id, { ...node, column, row });
  }
  return [...placed.values()];
}

/**
 * Places the nodes of an architecture diagram on a grid. It reads from left to right, or from
 * top to bottom with `down`, for narrow places.
 */
export function layoutDiagram(architecture: Architecture, down = false): DiagramLayout {
  const nodes = down
    ? placeBranches(architecture).map((node) => ({ ...node, column: node.row, row: node.column }))
    : isChain(architecture)
      ? placeChain(architecture.nodes)
      : placeBranches(architecture);
  return {
    columns: Math.max(...nodes.map(({ column }) => column)) + 1,
    rows: Math.max(...nodes.map(({ row }) => row)) + 1,
    nodes,
    edges: architecture.edges,
  };
}

/** Every way through the diagram, as lists of labels. This is the text version. */
export function diagramPaths({ nodes, edges }: Architecture): ArchitectureNode[][] {
  const walk = (node: ArchitectureNode): ArchitectureNode[][] => {
    const next = edges
      .filter((edge) => edge.from === node.id)
      .flatMap((edge) => nodes.find(({ id }) => id === edge.to) ?? []);
    if (next.length === 0) return [[node]];
    return next.flatMap((child) => walk(child).map((path) => [node, ...path]));
  };
  return nodes.filter(({ id }) => !edges.some((edge) => edge.to === id)).flatMap(walk);
}

/** Breaks a label into at most two lines of roughly equal length. */
export function splitLabel(label: string, longest = 15): string[] {
  if (label.length <= longest) return [label];
  const words = label.split(" ");
  let best = [label];
  let bestWidth = label.length;
  for (let i = 1; i < words.length; i += 1) {
    const lines = [words.slice(0, i).join(" "), words.slice(i).join(" ")];
    const width = Math.max(...lines.map((line) => line.length));
    if (width < bestWidth) [best, bestWidth] = [lines, width];
  }
  return best;
}
