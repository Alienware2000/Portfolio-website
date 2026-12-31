// Check the built site locally, without relying on a live API or browser.
import { readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import {
  profile,
  projects,
  caseStudies,
  notebook,
  experience,
  leadership,
  achievements,
  building,
  updated,
} from "../src/data/profile.js";
import { FILES } from "./agent-files.mjs";
import { samplesPerSecond, startSeconds, targetRadiusCm, trace } from "../src/data/flight-trace.js";
import { describeStep, messages, projectSections } from "../src/data/blueprint.js";

const url = (name) => new URL("../dist/" + name, import.meta.url);
const read = (name) => readFile(url(name), "utf8");
const schema = (html) =>
  JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/)[1]);
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const includes = (body, text) => assert.ok(body.includes(text), "Missing " + text);

async function checkPage(path, slug) {
  const html = await read(path);
  const jpg = await readFile(url(`og/${slug}.jpg`));
  const version = createHash("sha256").update(jpg).digest("hex").slice(0, 12);
  const card = `og/${slug}-${version}.jpg`;
  assert.ok(jpg.equals(await readFile(url(card))), card);
  // Chromium emits baseline JPEG images. The frame header gives height and width.
  const header = jpg.indexOf(Buffer.from([0xff, 0xc0]));
  assert.notEqual(header, -1, card);
  assert.deepEqual([jpg.readUInt16BE(header + 7), jpg.readUInt16BE(header + 5)], [1200, 630], card);
  for (const tag of ["og:image", "twitter:image"]) {
    includes(html, `"${tag}" content="https://davidantwi.vercel.app/${card}"`);
    includes(html, `"${tag}:alt" content="${slug === "home" ? profile.name : schema(html).name}`);
  }
  assert.doesNotMatch(html, /__DAVID_TAGLINE__|\bundefined\b|\[object Object\]/);
  assert.equal((html.match(/<h1>/g) ?? []).length, 1, path);
  for (const [, file] of html.matchAll(/(?:href|src)="\/([^"#?]+)/g)) {
    const info = await stat(url(file));
    if (info.isDirectory()) await stat(url(file + "/index.html"));
    else assert.ok(info.size > 0, file);
  }
  return html;
}

for (const [file, generate] of Object.entries(FILES)) {
  assert.equal(await read(file), generate(), file);
}
const home = await checkPage("index.html", "home");
const resume = JSON.parse(await read("resume.json"));
const full = await read("llms-full.txt");
for (const note of building) {
  assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(note.date) && note.date <= updated, note.tag);
  includes(home, escape(note.text));
  includes(full, note.text);
  let date = note.date;
  for (const older of note.previous) {
    assert.ok(older.date <= date, note.tag + " progress order");
    includes(home, escape(older.text));
    includes(full, older.text);
    date = older.date;
  }
  if (note.slug) includes(await read("work/" + note.slug + ".md"), note.text);
}
for (const [name, url] of [
  ["Beakr, Inc.", profile.beakr],
  ["SynovAI", profile.synovai],
]) {
  assert.equal(resume.work.find((job) => job.name === name).url, url);
  includes(full, url);
  includes(home, url);
}
const index = await read("llms.txt");
const sitemap = await read("sitemap.xml");
assert.equal(schema(home).description, profile.tagline);
assert.equal(schema(home).subjectOf.url, profile.essay.url);
for (const text of [home, full, index]) includes(text, profile.essay.url);
for (const award of achievements.filter((a) => a.press)) {
  includes(home, award.press.url);
  includes(full, award.press.url);
  assert.ok(resume.awards.some((entry) => entry.title === award.title && entry.url === award.press.url));
}
assert.equal(resume.meta.lastModified, updated);
for (const body of [resume.basics.summary, full, index, home]) {
  includes(body, profile.tagline);
  includes(body, profile.status);
}
assert.equal(new Set(projects.map((p) => p.title)).size, projects.length);
assert.deepEqual(
  resume.projects.map((p) => p.name),
  projects.map((p) => p.title),
);
for (const [i, project] of projects.entries()) {
  assert.ok(project.stage && project.year && project.description && project.tags.length, project.title);
  includes(full, `### ${project.title}\n\n${project.stage} · ${project.year}`);
  includes(
    home,
    `<a href="/work/${project.slug}"><strong>${escape(project.title)}</strong></a> (${escape(project.stage)})`,
  );
  includes(home, `href="/work/${project.slug}#architecture"`);
  assert.match(project.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.equal(resume.projects[i].description, `${project.stage}. ${project.description}`);
  if (project.featured) assert.ok(project.case, project.title);
}
const slugs = new Set(projects.map((p) => p.slug));
assert.equal(slugs.size, projects.length);
assert.equal((sitemap.match(/<loc>/g) || []).length, projects.length + 1);
for (const item of [...experience, ...leadership, ...achievements]) {
  if (item.projectSlug) assert.ok(slugs.has(item.projectSlug), item.projectSlug);
}
for (const { projectSlug, example } of experience) {
  if (!example) continue;
  const project = projects.find((p) => p.slug === projectSlug);
  assert.ok(projectSections(project).some((s) => s.id === example.chapter), projectSlug);
  const path = "/work/" + projectSlug + "#" + example.chapter;
  includes(home, '<a href="' + path + '">' + escape(example.label) + "</a>");
  includes(full, "[" + example.label + "](https://davidantwi.vercel.app" + path + ")");
}
for (const item of [...building, ...notebook]) {
  if (item.slug) assert.ok(slugs.has(item.slug), item.slug);
}
includes(home, 'id="notes"');
includes(home, 'id="blueprints"');
for (const { slug, title, case: study, stage, cover, code, blueprint } of projects) {
  const html = await checkPage(`work/${slug}/index.html`, slug);
  const markdown = await read(`work/${slug}.md`);
  assert.equal(schema(html).name, title);
  assert.equal(schema(html).creativeWorkStatus, stage);
  includes(html, `href="/work/${slug}.md"`);
  includes(sitemap, `/work/${slug}</loc>`);
  includes(index, `/work/${slug}.md) · ${stage}`);
  includes(full, markdown);
  includes(html, 'id="architecture"');
  includes(html, `href="${profile.resume}"`);
  includes(html, `href="mailto:${profile.email}"`);
  assert.ok(
    blueprint?.nodes.some((node) => node.mine),
    slug + " has no contribution marked",
  );
  assert.equal(
    new Set(blueprint.flow.map(({ title }) => title)).size,
    blueprint.flow.length,
    slug + " duplicate step title",
  );
  if (study) {
    includes(home, `/work/${slug}#challenge`);
    includes(index, `/work/${slug}#challenge`);
    includes(markdown, study.noteTitle);
    includes(markdown, study.scope);
    assert.ok(study.relatedNotes.length <= 3, slug + " too many index links");
    for (const { id, figure } of study.sections) {
      if (!figure) continue;
      includes(html, escape(figure.caption));
      includes(markdown, figure.caption);
      includes(markdown, "/work/" + slug + "#" + id);
    }
    const sections = study.sections.map(({ id }) => id);
    assert.equal(new Set(sections).size, sections.length, slug + " duplicate chapter");
    assert.deepEqual(
      sections,
      [...study.walkthrough, ...study.notes].map((s) => s.id),
    );
    assert.equal(study.walkthrough[0].id, "challenge", slug + " start with the question");
    assert.equal(study.walkthrough.at(-1).id, "status", slug + " end with current status");
    assert.ok(
      study.walkthrough.some((s) => s.id === "architecture" && s.blueprint === blueprint),
      slug,
    );
    for (const { value, label, to } of study.results) {
      assert.ok(sections.includes(to), slug + " needs a section explaining " + value);
      const result = value + " " + label;
      includes(html, '<a href="#' + to + '">' + escape(result) + "</a>");
      includes(markdown, "[" + result + "](https://davidantwi.vercel.app/work/" + slug + "#" + to + ")");
    }
    for (const chapter of [
      "demo",
      "challenge",
      "solution",
      "results",
      "decisions",
      "architecture",
      "status",
    ]) {
      includes(html, `id="${chapter}"`);
    }
    if (cover.replica) await stat(new URL(`../src/replicas/${cover.replica}.jsx`, import.meta.url));
    for (const file of [
      cover.img,
      cover.video,
      ...(study.media || []).flatMap((m) => [m.poster, m.img, m.video]),
    ]) {
      if (file) assert.ok((await stat(url(file.slice(1)))).size, file);
    }
  } else {
    assert.ok(blueprint.summary && blueprint.caption, slug + " missing project context");
    assert.ok(blueprint.question && blueprint.intro, slug + " missing walkthrough setup");
    const passages = [
      blueprint.summary,
      blueprint.question,
      blueprint.intro,
      blueprint.example,
      blueprint.caption,
    ];
    assert.equal(new Set(passages).size, passages.length, slug + " repeats its setup");
    if (code) assert.ok(blueprint.source, slug + " missing a code example");
    for (const sentence of passages) {
      includes(markdown, sentence);
      includes(html, escape(sentence));
    }
  }
  for (const {
    id,
    title,
    nav,
    body,
    after = [],
    source,
    interactive,
    exercise,
    demoLink,
    table,
    kicker,
  } of projectSections({
    case: study,
    blueprint,
  })) {
    assert.ok(id && title && nav && body, slug + " missing chapter data");
    assert.match(id, /^[a-z][a-z-]*$/);
    includes(html, `id="${id}"`);
    for (const sentence of [title, ...body, ...after, ...(kicker ? [kicker] : [])]) {
      includes(markdown, sentence);
      includes(html, escape(sentence));
    }
    if (exercise) {
      const { question, columns, scenarios } = exercise;
      assert.ok(scenarios.length >= 2, slug + " needs a comparison");
      assert.equal(new Set(scenarios.map((s) => s.label)).size, scenarios.length, slug);
      assert.equal(columns.length, 3);
      includes(markdown, question);
      includes(html, escape(question));
      for (const { label, rows, answer, reason } of scenarios) {
        assert.ok(label && rows.length && answer && reason, slug + " incomplete example");
        for (const row of rows) {
          assert.equal(row.length, columns.length);
          includes(markdown, row.join(" | "));
        }
        for (const sentence of [label, answer, reason, ...columns, ...rows.flat()]) {
          includes(markdown, sentence);
          includes(html, escape(sentence));
        }
      }
    }
    if (demoLink) {
      includes(markdown, `[${demoLink}](https://davidantwi.vercel.app/work/${slug}#demo)`);
      includes(html, `<a href="#demo">${escape(demoLink)}</a>`);
    }
    for (const [label, ...cells] of table?.rows ?? []) {
      includes(markdown, [label, ...cells].join(" | "));
      includes(html, `<th scope="row">${escape(label)}</th>`);
    }
    if (source) {
      assert.ok(source.url.startsWith(code + "/blob/"), slug + " source is outside the public code link");
      assert.match(source.url, /\/blob\/[0-9a-f]{40}\//, slug + " source needs a GitHub permalink");
      includes(markdown, source.url);
      includes(html, source.url);
    }
    if (interactive) assert.ok(["focus", "ghost", "rover", "parking"].includes(interactive), slug);
  }
  const nodes = new Set(blueprint.nodes.map((node) => node.id));
  assert.ok(blueprint.ownership && !nodes.has("mine"), slug + " needs a distinct contribution summary");
  includes(html, escape(blueprint.ownership));
  includes(markdown, blueprint.ownership);
  assert.equal(nodes.size, blueprint.nodes.length);
  const { flow, trace, example, edges } = blueprint;
  assert.ok(trace && example && flow.length > 0, slug + " needs a blueprint example");
  includes(markdown, example);
  includes(html, escape(example));
  const links = messages(edges).map((edge) => edge.label);
  assert.equal(new Set(links).size, links.length, slug + " ambiguous connection label");
  assert.deepEqual(
    flow.flatMap((step) => step.via).sort(),
    links.sort(),
    slug + " trace every input and reply exactly once",
  );
  for (const [i, step] of flow.entries()) {
    assert.ok(step.title && step.detail && step.via.length, slug + " incomplete step " + (i + 1));
    const route = describeStep(blueprint, step);
    for (const passage of [step.title, route, step.detail]) {
      includes(markdown, passage);
      includes(html, escape(passage));
    }
    includes(markdown, "/work/" + slug + "?step=" + (i + 1) + "#architecture");
  }
  for (const node of blueprint.nodes) {
    assert.ok(node.sketch, slug + " missing illustration for " + node.id);
    assert.ok(node.detail && node.tech && node.label, slug + " missing explanation for " + node.id);
    assert.ok(
      blueprint.edges.some((e) => [e.from, e.to].includes(node.id)),
      slug + " disconnected part " + node.id,
    );
    includes(html, escape(node.detail));
    includes(markdown, node.detail);
  }
  for (const layout of [blueprint.grid, blueprint.narrow]) {
    for (const row of layout)
      assert.equal(row.split(" ").length, layout === blueprint.grid ? 3 : 2, slug + " row width");
    const ids = layout
      .join(" ")
      .split(" ")
      .filter((s) => s !== ".");
    assert.deepEqual(ids.sort(), [...nodes].sort(), slug + " blueprint component mismatch");
    for (const { from, to, label } of blueprint.edges) {
      assert.ok(label, slug + " missing connection label");
      assert.ok(nodes.has(from) && nodes.has(to), slug);
      const cell = (id) =>
        layout.flatMap((row, y) => row.split(" ").map((key, x) => ({ key, x, y }))).find((n) => n.key === id);
      const a = cell(from),
        b = cell(to);
      assert.ok(Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1, slug + " diagram skips a grid cell");
    }
  }
  if (study?.comparison) {
    for (const row of study.comparison.rows) {
      includes(markdown, row.join(" | "));
      includes(html, row[0]);
    }
  }
}
// The excerpt starts before the first entrance. The blue dot stays out of
// the circle even on the second pass, the opening frame at 1:50.
assert.equal((trace.length - 1) / samplesPerSecond, 8);
const inside = trace.map(([x, y]) => Math.hypot(x, y) < targetRadiusCm);
assert.deepEqual(
  inside.flatMap((v, i) => (v && !inside[i - 1] ? [(startSeconds + i / samplesPerSecond).toFixed(1)] : [])),
  ["106.0", "109.4"],
);
assert.ok(trace.every(([, , x, y]) => Math.hypot(x, y) > targetRadiusCm));
const [x, y, u, v] = trace[Math.round((110 - startSeconds) * samplesPerSecond)];
assert.deepEqual([Math.hypot(x, y), Math.hypot(u, v)].map(Math.round), [3, 18]);

// The two cohorts are paired runs over the same set of courses.
const { rows: flights, paired } = caseStudies.find((p) => p.slug === "drone-swarm").case.comparison;
assert.deepEqual(
  flights.map((row) => row.slice(1)),
  [
    [1419, 1548],
    [259, 0],
    [93, 214],
    [149, 158],
  ],
);
assert.deepEqual(paired[1], [161, 0, 77, 21]);
for (const column of [1, 2])
  assert.equal(
    flights.reduce((total, row) => total + row[column], 0),
    1920,
  );
console.log(
  `Verified ${projects.length} projects, ${caseStudies.length} case studies, ${slugs.size} interactive blueprints, ${slugs.size + 1} share cards and ${Object.keys(FILES).length} generated files.`,
);
