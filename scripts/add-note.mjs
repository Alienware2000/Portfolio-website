// A local authoring shortcut. Never call this from a web request.
import { readFile, writeFile, rename } from "node:fs/promises";
import { caseStudies } from "../src/data/profile.js";
import { currentProgress } from "../src/data/progress.js";

const file = new URL("../src/data/updates.json", import.meta.url);
const entries = JSON.parse(await readFile(file, "utf8"));
const choices = new Map(caseStudies.map(({ slug, title }) => [slug, { slug, tag: title }]));
for (const { tag, slug, org } of currentProgress(entries)) {
  choices.set(slug || tag.toLowerCase(), { slug, tag, org });
}

async function main() {
  const [key, ...words] = process.argv.slice(2);
  if (!key || ["--list", "--help", "-h"].includes(key)) {
    console.log('npm run note -- <project> "Write one public update here."\n');
    for (const [slug, item] of choices) console.log(slug.padEnd(28), item.tag);
    return;
  }
  const item = choices.get(key);
  if (!item) throw new Error("Unknown project. Use npm run note to list the available project names.");
  const text = words.join(" ").trim();
  if (!text) throw new Error("Include the public update after the project name.");
  const latest = entries.find((e) => e.tag === item.tag);
  if (latest?.text === text) {
    console.log("That is already the most recent update.");
    return;
  }
  const now = new Date();
  const date = new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  const updated = [{ date, ...item, text }, ...entries].sort((a, b) => b.date.localeCompare(a.date));
  const tmp = new URL(file.href + "." + process.pid + ".tmp");
  await writeFile(tmp, JSON.stringify(updated, null, 2) + "\n", { flag: "wx" });
  await rename(tmp, file);
  console.log("Added a local update for " + item.tag + " in src/data/updates.json.");
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
