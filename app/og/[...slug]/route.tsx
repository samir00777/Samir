import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { getContent, getProject, getProjects } from "@/lib/content";
import { getNotes } from "@/lib/notes";

export const dynamic = "force-static";
export const dynamicParams = false;

const PAGES = ["about", "work", "resume", "now", "uses", "contact"] as const;

export function generateStaticParams() {
  return [
    ...["home", ...PAGES].map((name) => ({ slug: [name] })),
    ...getProjects().map(({ slug }) => ({ slug: ["work", slug] })),
    ...getNotes().map(({ slug }) => ({ slug: ["notes", slug] })),
  ];
}

/** The big line and the small line above it. Only known pages have an image. */
function textFor([section, slug]: string[]): { label: string; title: string } | null {
  const { role } = getContent("profile");
  if (section === "home") return { label: role, title: getContent("home").hero.headline_first };
  if (section === "work" && slug) {
    const project = getProject(slug);
    return project ? { label: "Case study", title: project.title } : null;
  }
  if (section === "notes" && slug) {
    const note = getNotes().find((item) => item.slug === slug);
    return note ? { label: "Note", title: note.title } : null;
  }
  const page = PAGES.find((name) => name === section);
  return page ? { label: role, title: getContent("pages")[page].title } : null;
}

// Whole paths, written out: with a variable in them the bundler would search the entire project.
const loadFonts = () =>
  Promise.all([
    readFile(path.join(process.cwd(), "fonts/clash/ClashDisplay-Semibold.woff")),
    readFile(path.join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans/Geist-Medium.ttf")),
  ]);

/** The preview that appears when a link to the site is shared. */
export async function GET(_: Request, { params }: RouteContext<"/og/[...slug]">) {
  const text = textFor((await params).slug);
  if (!text) return new Response(null, { status: 404 });
  const { name } = getContent("profile");
  const [clash, geist] = await loadFonts();

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "72px 80px",
        background: "#07090f",
        color: "#edf1f7",
        fontFamily: "Geist",
      }}
    >
      <div style={{ display: "flex", fontSize: 32, color: "#a3aec2" }}>{text.label}</div>
      <div
        style={{
          display: "flex",
          fontFamily: "Clash",
          fontSize: text.title.length > 24 ? 92 : 124,
          lineHeight: 1,
          letterSpacing: "-0.03em",
          maxWidth: 1000,
        }}
      >
        {text.title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            display: "flex",
            width: 220,
            height: 6,
            background: "linear-gradient(90deg, #3776ab, #ffd43b)",
          }}
        />
        <div style={{ display: "flex", fontSize: 32 }}>{name}</div>
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Clash", data: clash, weight: 600 },
        { name: "Geist", data: geist, weight: 500 },
      ],
    },
  );
}
