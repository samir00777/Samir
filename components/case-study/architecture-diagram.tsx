import { cn } from "@/lib/cn";
import { diagramPaths, layoutDiagram, type PlacedNode, splitLabel } from "@/lib/diagram";
import type { Architecture } from "@/types/content";

import { NodeIcon } from "../ui/node-icon";

const BOX = 52;
const TOP = 14;
/** Reading right, labels sit under the boxes. Reading down, they sit beside them. */
const CELLS = { right: { width: 176, height: 136 }, down: { width: 232, height: 104 } };

type Direction = keyof typeof CELLS;

const centre = ({ column, row }: PlacedNode, direction: Direction) => {
  const cell = CELLS[direction];
  return {
    x: column * cell.width + (direction === "down" ? BOX / 2 + 2 : cell.width / 2),
    y: row * cell.height + TOP + BOX / 2,
  };
};

interface Line {
  path: string;
  label: { x: number; y: number; anchor: "start" | "middle" };
}

/** A straight line in a row, a drop at the end of a row, or a step to another row. */
function connect(from: PlacedNode, to: PlacedNode, reading: Direction): Line {
  const a = centre(from, reading);
  const b = centre(to, reading);
  if (reading === "down") {
    const start = a.y + BOX / 2 + 6;
    const end = b.y - BOX / 2 - 6;
    const middle = b.y - CELLS.down.height / 2;
    const side = Math.sign(b.x - a.x) * 8;
    return {
      path:
        a.x === b.x
          ? `M${a.x} ${start}V${end}`
          : `M${a.x} ${start}V${middle - 8}Q${a.x} ${middle} ${a.x + side} ${middle}H${b.x - side}Q${b.x} ${middle} ${b.x} ${middle + 8}V${end}`,
      label: { x: a.x + 12, y: (start + end) / 2 + 4, anchor: "start" },
    };
  }
  if (from.column === to.column) {
    const labelLines = splitLabel(from.label).length;
    const start = a.y + BOX / 2 + 10 + labelLines * 15;
    const end = b.y - BOX / 2 - 6;
    return {
      path: `M${a.x} ${start}V${end}`,
      label: { x: a.x + 10, y: (start + end) / 2 + 4, anchor: "start" },
    };
  }
  const direction = b.x > a.x ? 1 : -1;
  const start = a.x + direction * (BOX / 2 + 6);
  const end = b.x - direction * (BOX / 2 + 6);
  if (from.row === to.row) {
    return {
      path: `M${start} ${a.y}H${end}`,
      label: { x: (start + end) / 2, y: a.y - 9, anchor: "middle" },
    };
  }
  const middle = (start + end) / 2;
  const turn = b.y > a.y ? 1 : -1;
  const r = 8;
  return {
    path: `M${start} ${a.y}H${middle - direction * r}Q${middle} ${a.y} ${middle} ${a.y + turn * r}V${b.y - turn * r}Q${middle} ${b.y} ${middle + direction * r} ${b.y}H${end}`,
    label: { x: middle + 8, y: (a.y + b.y) / 2 + 4, anchor: "start" },
  };
}

/**
 * A project's architecture, drawn from its data. Wide screens get the drawing, whose lines light
 * up in order once. Phones and screen readers get every path as a numbered list.
 */
export function ArchitectureDiagram({
  architecture,
  label,
  direction = "right",
  className,
}: {
  architecture: Architecture;
  /** Names the figure, for example "How GainzFit handles a request". */
  label: string;
  direction?: Direction;
  className?: string;
}) {
  const down = direction === "down";
  const { columns, rows, nodes, edges } = layoutDiagram(architecture, down);
  const width = columns * CELLS[direction].width;
  const lastRow = BOX + (down ? 2 : 4) * TOP;
  const height = (rows - 1) * CELLS[direction].height + lastRow;
  const find = (id: string) => nodes.find((node) => node.id === id);

  return (
    <figure aria-label={label} data-reveal="" className={className}>
      <svg
        aria-hidden
        viewBox={`0 0 ${width} ${height}`}
        className="diagram hidden w-full overflow-visible md:block"
        style={{ maxWidth: width * 1.15 }}
      >
        {edges.map((edge, index) => {
          const [from, to] = [find(edge.from), find(edge.to)];
          if (!from || !to) return null;
          const line = connect(from, to, direction);
          return (
            <g
              key={`${edge.from}-${edge.to}`}
              style={{ "--step": index } as React.CSSProperties}
              fill="none"
            >
              <path d={line.path} className="stroke-line-strong" strokeWidth={1.5} />
              <path d={line.path} pathLength={1} className="beam stroke-link" strokeWidth={1.5} />
              <circle
                r={3}
                className="beam-head fill-yellow-text"
                style={{ offsetPath: `path("${line.path}")` }}
              />
              {edge.label && (
                <text
                  x={line.label.x}
                  y={line.label.y}
                  textAnchor={line.label.anchor}
                  className="fill-subtle font-mono text-[10.5px]"
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}
        {nodes.map((node) => {
          const { x, y } = centre(node, direction);
          const lines = splitLabel(node.label);
          return (
            <g key={node.id}>
              <rect
                x={x - BOX / 2}
                y={y - BOX / 2}
                width={BOX}
                height={BOX}
                rx={12}
                className="fill-surface-2 stroke-line-strong"
              />
              <NodeIcon name={node.icon} x={x - 11} y={y - 11} size={22} className="text-ink" />
              {lines.map((text, i) => (
                <text
                  key={text}
                  x={down ? x + BOX / 2 + 14 : x}
                  y={down ? y + 5 + (i - (lines.length - 1) / 2) * 17 : y + BOX / 2 + 18 + i * 15}
                  textAnchor={down ? "start" : "middle"}
                  className={cn("fill-ink", down ? "text-[14px]" : "text-[12.5px]")}
                >
                  {text}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      <div className="flex flex-col gap-8 md:sr-only">
        {diagramPaths(architecture).map((path, index) => (
          <ol key={index} className="flex flex-col">
            {path.map((node) => (
              <li
                key={node.id}
                className={cn(
                  "relative flex items-center gap-4 pb-5 last:pb-0",
                  "before:absolute before:top-10 before:bottom-0 before:left-5 before:w-px before:bg-line-strong last:before:hidden",
                )}
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-md border border-line-strong bg-surface-2">
                  <NodeIcon name={node.icon} className="size-4.5" />
                </span>
                <span>{node.label}</span>
              </li>
            ))}
          </ol>
        ))}
      </div>
    </figure>
  );
}
