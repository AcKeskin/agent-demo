// Bundles the reviewed summaries in data/*.md into src/generated/data.json.
// data/side-projects.md feeds get_side_projects; the rest feed get_private_work_summary.
// Drafts (*.draft.md) are skipped: rename a draft only after reviewing it.
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const SIDE_PROJECTS = "side-projects.md";

const files = (await readdir("data")).filter((f) => f.endsWith(".md") && !f.endsWith(".draft.md")).sort();
const privateSummary = await bundle(files.filter((f) => f !== SIDE_PROJECTS));
const sideProjects = await bundle(files.filter((f) => f === SIDE_PROJECTS));

await mkdir("src/generated", { recursive: true });
await writeFile("src/generated/data.json", JSON.stringify({ privateSummary, sideProjects }));
console.log(`src/generated/data.json: ${files.join(", ") || "no summaries"}`);

async function bundle(names: string[]): Promise<string> {
  const parts = await Promise.all(names.map((f) => readFile(join("data", f), "utf8")));
  return parts.map(stripFrontMatter).join("\n\n").trim();
}

function stripFrontMatter(md: string): string {
  return md.replace(/\r\n/g, "\n").replace(/^---\n[\s\S]*?\n---\n?/, "").trim();
}
