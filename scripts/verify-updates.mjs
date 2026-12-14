// Exercise the author's local progress workflow with a disposable history.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";

const dir = await mkdtemp(join(tmpdir(), "portfolio-progress-"));
try {
  await mkdir(join(dir, "scripts"));
  for (const file of ["src/data", "scripts/add-note.mjs", "scripts/agent-files.mjs", "package.json"]) {
    await cp(new URL("../" + file, import.meta.url), join(dir, file), { recursive: true });
  }
  const first = {
    date: "2020-01-01",
    slug: "drone-swarm",
    tag: "Drone swarm",
    text: "A previous measurement.",
  };
  await writeFile(join(dir, "src/data/updates.json"), JSON.stringify([first]));
  const note = (...args) =>
    execFileSync(process.execPath, ["scripts/add-note.mjs", ...args], {
      cwd: dir,
      encoding: "utf8",
      stdio: "pipe",
    });
  const update = 'An example with <svg> & "quotes".';
  assert.match(note(), /drone-swarm/);
  assert.match(note(first.slug, update), /Added a local update/);
  assert.match(note(first.slug, update), /already the most recent/);
  assert.match(note("ember-run", "A second project."), /Added a local update/);
  const change = "A new note on a short project.";
  assert.match(note("plan-it", change), /Added a local update/);
  assert.throws(() => note("missing-project", "Example"));
  assert.throws(() => note(first.slug));
  const { building, projectBySlug } = await import(pathToFileURL(join(dir, "src/data/profile.js")));
  const outputs = await import(pathToFileURL(join(dir, "scripts/agent-files.mjs")));
  const drone = building.find((item) => item.slug === first.slug);
  assert.equal(building.length, 3);
  assert.equal(drone.text, update);
  assert.deepEqual(drone.previous, [first]);
  const project = projectBySlug.get(first.slug);
  const guide = projectBySlug.get("plan-it");
  for (const body of [outputs.toCaseMarkdown(guide), outputs.toCaseHtml(guide), outputs.toLlmsFull()]) {
    assert.ok(body.includes(change));
  }
  for (const html of [outputs.toStaticHtml(), outputs.toCaseHtml(project)]) {
    assert.ok(!html.includes(update));
    assert.ok(html.includes("&lt;svg&gt;"));
    assert.ok(html.includes(first.text));
  }
  for (const text of [outputs.toCaseMarkdown(project), outputs.toMarkdown(), outputs.toLlmsFull()]) {
    assert.ok(text.includes(update));
    assert.ok(text.includes(first.text));
  }
  console.log("Verified local updates, duplicate handling and progress history in every reading format.");
} finally {
  await rm(dir, { recursive: true, force: true });
}
