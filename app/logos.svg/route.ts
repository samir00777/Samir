import { LOGOS } from "@/lib/logos";

export const dynamic = "force-static";

/** All logos in one file. Inside the page they would travel four times. */
export function GET() {
  const symbols = Object.values(LOGOS).map(
    ({ slug, path }) => `<symbol id="${slug}" viewBox="0 0 24 24"><path d="${path}"/></symbol>`,
  );
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("")}</svg>`, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
