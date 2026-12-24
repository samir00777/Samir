// Downloads the two Clash Display weights the site uses into fonts/clash/.
//
// The ITF Free Font License allows self-hosting on your own site, but not sharing the
// files through a repository. So they are fetched at install time and ignored by Git.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const CDN = "https://cdn.fontshare.com/wf";
const FONTS = [
  {
    file: "ClashDisplay-Medium.woff2",
    url: `${CDN}/2GQIT54GKQY3JRFTSHS4ARTRNRQISSAA/3CIP5EBHRRHE5FVQU3VFROPUERNDSTDF/JTSL5QESUXATU47LCPUNHZQBDDIWDOSW.woff2`,
  },
  {
    file: "ClashDisplay-Semibold.woff2",
    url: `${CDN}/FPDAZ2S6SW4QMSRIIKNNGTPM6VIXYMKO/5HNPQ453FRLIQWV2FNOBUU3FKTDZQVSG/Z3MGHFHX6DCTLQ55LJYRJ5MDCZPMFZU6.woff2`,
  },
];

const directory = path.join(import.meta.dirname, "..", "fonts", "clash");
await mkdir(directory, { recursive: true });

for (const { file, url } of FONTS) {
  const target = path.join(directory, file);
  if (existsSync(target)) continue;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${file}: HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (data.subarray(0, 4).toString("latin1") !== "wOF2") {
    throw new Error(`${file} is not a woff2 font.`);
  }
  await writeFile(target, data);

  const hash = createHash("sha256")
    .update(await readFile(target))
    .digest("hex");
  console.log(`${file}: ${data.length} bytes, sha256 ${hash.slice(0, 12)}`);
}
