// Content checks: every file matches its schema, nothing is unfinished, every image exists.
import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import type { CodeExcerpt, Note, Project } from "../types/content";
import { highlightAll, outputFile } from "./highlight-code";

const root = path.join(import.meta.dirname, "..");
const content = path.join(root, "content");
const problems: string[] = [];
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const read = (file: string) => readFile(path.join(content, file), "utf8");
const readJson = async <T>(file: string) => JSON.parse(await read(file)) as T;

async function checkSchema(schemaName: string, file: string) {
  const validate = ajv.compile(await readJson<object>(`schemas/${schemaName}.schema.json`));
  if (validate(await readJson(file))) return;
  for (const error of validate.errors ?? []) {
    problems.push(`${file}${error.instancePath}: ${error.message}`);
  }
}

const schemaFiles = (await readdir(path.join(content, "schemas"))).sort();
for (const schemaFile of schemaFiles) {
  const name = schemaFile.replace(".schema.json", "");
  ajv.removeSchema();
  if (name !== "project" && name !== "note") await checkSchema(name, `${name}.json`);
}

const projectFiles = (await readdir(path.join(content, "projects"))).sort();
const slugs = new Set<string>();
for (const file of projectFiles.filter((name) => name.endsWith(".json"))) {
  ajv.removeSchema();
  await checkSchema("project", `projects/${file}`);
  const project = await readJson<Project>(`projects/${file}`);
  if (project.slug !== file.replace(".json", ""))
    problems.push(`${file}: slug is not the file name`);
  if (slugs.has(project.slug)) problems.push(`${file}: slug is used twice`);
  slugs.add(project.slug);
  if (!projectFiles.includes(`${project.slug}.mdx`))
    problems.push(`${file}: no .mdx file beside it`);
  for (const { src } of project.screenshots) {
    if (!existsSync(path.join(root, "public", src))) problems.push(`${file}: missing image ${src}`);
  }
}

const noteFiles = await readdir(path.join(content, "notes"));
for (const file of noteFiles.filter((name) => name.endsWith(".json"))) {
  ajv.removeSchema();
  await checkSchema("note", `notes/${file}`);
  const { slug } = await readJson<Note>(`notes/${file}`);
  if (slug !== file.replace(".json", "")) problems.push(`${file}: slug is not the file name`);
  if (!noteFiles.includes(`${slug}.mdx`)) problems.push(`${file}: no .mdx file beside it`);
}

for (const excerpt of await readJson<CodeExcerpt[]>("code.json")) {
  const file = path.join(content, "code", `${excerpt.id}.txt`);
  if (!existsSync(file)) {
    problems.push(`code.json: missing content/code/${excerpt.id}.txt`);
    continue;
  }
  const lines = (await readFile(file, "utf8")).trimEnd().split("\n").length;
  if (lines < 5 || lines > 26)
    problems.push(`code/${excerpt.id}.txt: ${lines} lines, keep 5 to 26`);
  if (Math.max(0, ...excerpt.highlight) > lines) {
    problems.push(`code.json: ${excerpt.id} highlights a line that does not exist`);
  }
}

const generated = existsSync(outputFile) ? await readFile(outputFile, "utf8") : "";
if (generated !== `${JSON.stringify(await highlightAll())}\n`)
  problems.push("generated/code.json is out of date, run: pnpm gen:code");

const unfinished = /\bTODO\b|lorem|\{\{/i;
const banned =
  /\b(passionate|guru|ninja|rockstar|wizard|cutting-edge|seamless|robust|leverage|synergy|world-class|hard-working|team player|quick learner|hi there)\b/i;
for (const entry of await readdir(content, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(json|mdx|txt)$/.test(entry.name)) continue;
  const file = path.join(entry.parentPath, entry.name);
  const relative = path.relative(content, file).replaceAll("\\", "/");
  if (/^(schemas|generated)\//.test(relative)) continue;
  const text = await readFile(file, "utf8");
  if (unfinished.test(text)) problems.push(`${relative}: contains unfinished text`);
  const word = relative.startsWith("code/") ? null : banned.exec(text);
  if (word) problems.push(`${relative}: uses the banned word "${word[0]}"`);
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}
console.log(`Content is fine: ${schemaFiles.length} kinds of files, ${slugs.size} projects.`);
