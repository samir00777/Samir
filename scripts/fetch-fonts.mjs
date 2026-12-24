// Downloads the Clash Display weight the site uses into fonts/clash/.
//
// The ITF Free Font License allows self-hosting on your own site, but not sharing the
// files through a repository. So they are fetched at install time and ignored by Git.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const CDN = "https://cdn.fontshare.com/wf";
const SEMIBOLD = `${CDN}/FPDAZ2S6SW4QMSRIIKNNGTPM6VIXYMKO/5HNPQ453FRLIQWV2FNOBUU3FKTDZQVSG/Z3MGHFHX6DCTLQ55LJYRJ5MDCZPMFZU6`;
const FONTS = [
  { file: "ClashDisplay-Semibold.woff2", url: `${SEMIBOLD}.woff2`, starts: "wOF2" },
  // The preview images are drawn on the server, and that library cannot read woff2.
  { file: "ClashDisplay-Semibold.woff", url: `${SEMIBOLD}.woff`, starts: "wOFF" },
];

const directory = path.join(import.meta.dirname, "..", "fonts", "clash");
await mkdir(directory, { recursive: true });

for (const { file, url, starts } of FONTS) {
  const target = path.join(directory, file);
  if (existsSync(target)) continue;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not download ${file}: HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (data.subarray(0, 4).toString("latin1") !== starts) {
    throw new Error(`${file} is not the expected font.`);
  }
  await writeFile(target, data);

  const hash = createHash("sha256")
    .update(await readFile(target))
    .digest("hex");
  console.log(`${file}: ${data.length} bytes, sha256 ${hash.slice(0, 12)}`);
}
