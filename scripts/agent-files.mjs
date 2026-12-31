// Builds the machine-readable versions of the site from src/data/profile.js,
// so people, search engines, and AI agents all read the same facts.
import * as data from "../src/data/profile.js";
import { describeStep, projectSections } from "../src/data/blueprint.js";

const SITE = "https://davidantwi.vercel.app";
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

// "Jul 2026" -> "2026-07"; "Present"/"Now" -> undefined
const iso = (text) => {
  const m = /([A-Za-z]{3})[a-z]*\s+(\d{4})/.exec(text || "");
  if (!m) return undefined;
  return `${m[2]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}`;
};
// The latest public progress entry supplies the portfolio review date.
const UPDATED = data.updated;
const AGENT_LINKS = [
  ["/llms.txt", "Profile for AI agents (Markdown, start here)"],
  ["/llms-full.txt", "Everything in one file: profile, case studies, project blueprints and current work"],
  ["/resume.md", "Full profile (Markdown)"],
  ["/resume.json", "Full profile (JSON Resume schema)"],
  ["/sitemap.xml", "Every page"],
];
// Every current role (the hero's "Now" line only shows three)
const CURRENT = [
  ...data.experience.filter((j) => j.active).map((j) => `${j.role}, ${j.org}`),
  ...data.leadership.filter((g) => g.active).map((g) => `${g.role}, ${g.org}`),
];
const range = (dates) => dates.split("→").map((d) => d.trim());
const links = (p) =>
  [
    p.live && `[live](${p.live})`,
    p.code && `[code](${p.code})`,
    p.press && `[${p.press.name}](${p.press.url})`,
  ]
    .filter(Boolean)
    .join(" · ");

export function toMarkdown() {
  const { profile: p, experience, leadership, projects, achievements, skills, education, about } = data;
  const out = [];
  out.push(
    `# ${p.name}`,
    "",
    `> ${p.role}. ${p.focus}. ${p.school}. ${p.status}. ${p.prev}.`,
    "",
    p.tagline,
    "",
    `Last updated: ${UPDATED}`,
    "",
  );
  out.push("## Currently", "", ...CURRENT.map((n) => `- ${n}`), "");
  out.push(
    "## Contact",
    "",
    `- Email: ${p.email}`,
    `- Website: ${SITE}`,
    `- GitHub: ${p.github}`,
    `- LinkedIn: ${p.linkedin}`,
    `- X: ${p.x}`,
    `- Resume (PDF): ${SITE}${p.resume}`,
    `- Location: ${p.location}`,
    "",
  );
  out.push("## Experience", "");
  for (const j of experience) {
    out.push(
      `### ${j.role}, ${j.url ? `[${j.org}](${j.url})` : j.org} (${j.start} to ${j.end})`,
      "",
      j.context,
      "",
      ...j.bullets.map((b) => `- ${b}`),
      "",
      `Stack: ${j.stack.join(", ")}`,
      "",
    );
    if (j.example) out.push(`[${j.example.label}](${SITE}/work/${j.projectSlug}#${j.example.chapter})`, "");
  }
  out.push(
    `## Building now (as of ${UPDATED})`,
    "",
    ...data.building.flatMap((b) => [
      `- **${b.tag}${b.org ? ` (${b.org})` : ""}** (${b.date}) · ${b.text}`,
      ...b.previous.map((e) => `  - ${e.date} · ${e.text}`),
    ]),
    "",
  );
  out.push("## Leadership and activities", "");
  for (const g of leadership)
    out.push(`- **${g.role}, ${g.org}** (${range(g.dates).join(" to ")}): ${g.text}`);
  out.push("", "## Projects", "");
  for (const pr of projects) {
    out.push(`### ${pr.title}`, "", `${pr.stage} · ${pr.year}`, "", pr.description, "");
    if (pr.award) out.push(`Recognition: ${pr.award}`, "");
    if (pr.metric) out.push(`Scale: ${pr.metric}`, "");
    if (pr.highlights) out.push(...pr.highlights.map((h) => `- ${h}`), "");
    out.push(
      `[${pr.case ? "Case study" : "Project blueprint"}](${SITE}/work/${pr.slug}) · [Markdown](${SITE}/work/${pr.slug}.md)`,
      "",
    );
    out.push(`Tech: ${pr.tags.join(", ")}${links(pr) ? `. Links: ${links(pr)}` : ""}`, "");
  }
  out.push(
    "## Awards",
    "",
    ...achievements.map(
      (a) =>
        `- ${a.title}, ${a.event} (${a.year}): ${a.detail}${a.press ? ` ([${a.press.name}](${a.press.url}))` : ""}`,
    ),
    "",
  );
  out.push(
    "## Skills",
    "",
    ...skills.map((s) => `- ${s.title}: ${s.items.join(", ")}`),
    "- Spoken languages: English (native), French (working)",
    "",
  );
  out.push(
    "## Education",
    "",
    ...education.map((e) => `- ${e.school}, ${e.degree} (${e.dates})${e.detail ? `. ${e.detail}` : ""}`),
    "",
  );
  out.push("## About", "", ...about, "", `Personal essay · [${p.essay.title}](${p.essay.url})`, "");
  return out.join("\n");
}

// The llmstxt.org shape: who, the key facts, and links. Detail lives in llms-full.txt.
export function toLlmsTxt() {
  const { profile: p, experience, achievements } = data;
  const wins = achievements.filter((a) => a.tier === "gold");
  return [
    `# ${p.name}`,
    "",
    `> ${p.role}, ${p.school}. ${p.status}. ${p.prev}. ${p.tagline}`,
    "",
    `Current as of ${UPDATED}. Everything here is generated from the data that renders the site. Contact: ${p.email}.`,
    "",
    "## At a glance",
    "",
    ...data.stats.map((st) => `- ${st.value} ${st.label}`),
    "",
    "## Currently",
    "",
    ...CURRENT.map((n) => `- ${n}`),
    "",
    "## Experience",
    "",
    ...experience.map(
      (j) => `- ${j.role}, ${j.url ? `[${j.org}](${j.url})` : j.org} (${j.start} to ${j.end})`,
    ),
    "",
    "## Building now",
    "",
    ...data.building.map((b) => `- **${b.tag}${b.org ? ` (${b.org})` : ""}:** ${b.text}`),
    "",
    "## Engineering notes",
    "",
    ...data.articles.map((pr) => `- [${pr.case.noteTitle}](${SITE}/work/${pr.slug}#challenge) · ${pr.title}`),
    "",
    "## Case studies",
    "",
    ...data.caseStudies.map(
      (c) => `- [${c.title}](${SITE}/work/${c.slug}.md) · ${c.stage}. ${c.case.oneLiner}`,
    ),
    "",
    "## Project blueprints",
    "",
    ...data.guides.map(
      (pr) => `- [${pr.title}](${SITE}/work/${pr.slug}.md) · ${pr.stage}. ${pr.blueprint.summary}`,
    ),
    "",
    "## Awards",
    "",
    ...wins.map((a) => `- ${a.title}, ${a.event} (${a.year}): ${a.detail}`),
    "",
    "## More",
    "",
    `- [${p.essay.title}](${p.essay.url}) · Personal essay`,
    "",
    ...AGENT_LINKS.filter(([href]) => href !== "/llms.txt").map(
      ([href, label]) => `- [${label}](${SITE}${href})`,
    ),
    `- [Resume, PDF](${SITE}${p.resume})`,
    `- [GitHub](${p.github}) · [LinkedIn](${p.linkedin}) · [X](${p.x})`,
    "",
  ].join("\n");
}

// https://jsonresume.org/schema
// One file with everything, for agents that would rather not follow links
export function toLlmsFull() {
  return [
    toMarkdown(),
    "---",
    "",
    "# Case studies",
    "",
    ...data.caseStudies.flatMap((pr) => [toCaseMarkdown(pr), "---", ""]),
    "# Project blueprints",
    "",
    ...data.guides.flatMap((pr) => [toCaseMarkdown(pr), "---", ""]),
  ].join("\n");
}

export function toSitemap() {
  const urls = ["/", ...data.projects.map((pr) => `/work/${pr.slug}`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${UPDATED}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`;
}

export function toJsonResume() {
  const { profile: p, experience, leadership, projects, achievements, skills, education } = data;
  return {
    $schema: "https://raw.githubusercontent.com/jsonresume/resume-schema/v1.0.0/schema.json",
    basics: {
      name: p.name,
      label: p.role,
      email: p.email,
      url: SITE,
      summary: `${p.tagline} ${p.status}.`,
      location: { city: "New Haven", region: "CT", countryCode: "US" },
      profiles: [
        { network: "GitHub", username: p.github.split("/").pop(), url: p.github },
        { network: "LinkedIn", url: p.linkedin },
        { network: "X", username: p.x.split("/").pop(), url: p.x },
      ],
    },
    work: experience.map((j) => ({
      name: j.org,
      url: j.url,
      position: j.role,
      description: j.context,
      startDate: iso(j.start),
      endDate: iso(j.end),
      highlights: j.bullets,
      keywords: j.stack,
    })),
    volunteer: leadership.map((g) => {
      const [start, end] = range(g.dates);
      return {
        organization: g.org,
        position: g.role,
        startDate: iso(start),
        endDate: iso(end),
        summary: g.text,
      };
    }),
    education: education.map((e) => ({
      institution: e.school,
      area: e.degree,
      endDate: iso(e.dates),
      courses: e.detail ? [e.detail] : [],
    })),
    awards: achievements.map((a) => ({
      title: a.title,
      awarder: a.event,
      date: a.year,
      summary: a.detail,
      url: a.press?.url,
    })),
    skills: skills.map((s) => ({ name: s.title, keywords: s.items })),
    languages: [
      { language: "English", fluency: "Native" },
      { language: "French", fluency: "Limited working" },
    ],
    projects: projects.map((pr) => ({
      name: pr.title,
      description: `${pr.stage}. ${pr.description}`,
      highlights: [
        ...(pr.award ? [pr.award] : []),
        ...(pr.metric ? [pr.metric] : []),
        ...(pr.highlights || []),
      ],
      keywords: pr.tags,
      url: pr.live || pr.code || `${SITE}/work/${pr.slug}`,
      repository: pr.code,
      type: pr.category,
    })),
    meta: { canonical: `${SITE}/resume.json`, lastModified: UPDATED },
  };
}

// schema.org Person, embedded in the page head for search engines and agents
export function toJsonLd() {
  const { profile: p, experience, skills } = data;
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.name,
    url: SITE,
    email: `mailto:${p.email}`,
    jobTitle: p.role,
    description: p.tagline,
    image: `${SITE}/images/image.png`,
    sameAs: [p.github, p.linkedin, p.x],
    subjectOf: { "@type": "Article", headline: p.essay.title, url: p.essay.url },
    affiliation: [
      { "@type": "CollegeOrUniversity", name: "Yale University" },
      ...experience.filter((j) => j.active).map((j) => ({ "@type": "Organization", name: j.org })),
    ],
    dateModified: UPDATED,
    knowsAbout: skills.flatMap((s) => s.items),
  };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Plain HTML placed inside #root so the page has real content before (or without)
// JavaScript. React replaces it as soon as the app mounts.
export function toStaticHtml() {
  const { profile: p, experience, leadership, projects, achievements, skills, education } = data;
  const li = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
  return [
    `<h1>${esc(p.name)}</h1>`,
    `<p>${esc(p.role)}. ${esc(p.school)}. ${esc(p.status)}.</p>`,
    `<p>${esc(p.tagline)}</p>`,
    `<p id="contact"><a href="mailto:${p.email}">${p.email}</a> · <a href="${p.github}">GitHub</a> · <a href="${p.linkedin}">LinkedIn</a> · <a href="${p.x}">X</a> · <a href="${p.resume}">Resume (PDF)</a></p>`,
    `<p>For AI agents (last updated ${UPDATED}): ${AGENT_LINKS.map(([href, label]) => `<a href="${href}">${href}</a> (${esc(label)})`).join(" · ")}</p>`,
    "<h2>Currently</h2>",
    li(CURRENT.map(esc)),
    '<h2 id="work">Selected work (case studies)</h2>',
    li(
      data.caseStudies.map(
        (pr) =>
          `<a href="/work/${pr.slug}">${esc(pr.title)}</a> · ${esc(pr.stage)}. ${esc(pr.case.oneLiner)} (<a href="/work/${pr.slug}.md">Markdown</a>)`,
      ),
    ),
    '<h2 id="notes">Engineering notes</h2>',
    li(
      data.articles.map(
        (pr) => `<a href="/work/${pr.slug}#challenge">${esc(pr.case.noteTitle)}</a> · ${esc(pr.title)}`,
      ),
    ),
    `<h2 id="now">Building now (as of ${UPDATED})</h2>`,
    li(
      data.building.map(
        (b) =>
          `<strong>${esc(b.tag)}${b.org ? ` (${esc(b.org)})` : ""}</strong> · ${esc(b.text)}${b.previous.length ? li(b.previous.map((e) => esc(e.date + " · " + e.text))) : ""}`,
      ),
    ),
    '<h2 id="experience">Experience</h2>',
    ...experience.map((j) => {
      const sample = j.example
        ? `<p><a href="/work/${j.projectSlug}#${j.example.chapter}">${esc(j.example.label)}</a></p>`
        : "";
      return `<h3>${esc(j.role)}, ${j.url ? `<a href="${esc(j.url)}">${esc(j.org)}</a>` : esc(j.org)} (${esc(j.start)} to ${esc(j.end)})</h3><p>${esc(j.context)}</p>${li(j.bullets.map(esc))}${sample}`;
    }),
    '<h2 id="projects"><span id="blueprints">Projects and blueprints</span></h2>',
    li(
      projects.map(
        (pr) =>
          `<a href="/work/${pr.slug}"><strong>${esc(pr.title)}</strong></a> (${esc(pr.stage)}) · <a href="/work/${pr.slug}#architecture">Blueprint</a> · <a href="/work/${pr.slug}.md">Markdown</a>. ${esc(pr.description)}${pr.award ? ` (${esc(pr.award)})` : ""}${pr.metric ? ` (${esc(pr.metric)})` : ""}${pr.live ? ` <a href="${pr.live}">Live</a>` : ""}${pr.code ? ` <a href="${pr.code}">Code</a>` : ""}`,
      ),
    ),
    '<h2 id="leadership">Leadership</h2>',
    li(leadership.map((g) => `<strong>${esc(g.role)}, ${esc(g.org)}</strong>: ${esc(g.text)}`)),
    '<h2 id="awards">Awards</h2>',
    li(
      achievements.map(
        (a) =>
          `${esc(a.title)}, ${esc(a.event)} (${esc(a.year)})${a.press ? ` · <a href="${a.press.url}">${esc(a.press.name)}</a>` : ""}`,
      ),
    ),
    "<h2>Skills</h2>",
    li(skills.map((s) => `${esc(s.title)}: ${esc(s.items.join(", "))}`)),
    '<h2 id="skills">About</h2>',
    ...data.about.map((paragraph) => `<p>${esc(paragraph)}</p>`),
    `<p>Personal essay · <a href="${p.essay.url}">${esc(p.essay.title)}</a></p>`,
    "<h2>Education</h2>",
    li(education.map((e) => `${esc(e.school)}, ${esc(e.degree)} (${esc(e.dates)})`)),
  ].join("\n");
}

// One project as a standalone write-up: same sections as the case study page

function renderStudy(pr, html) {
  const c = pr.case;
  const out = [];
  const text = (value) => (html ? esc(String(value)) : String(value));
  const link = (label, url) =>
    html ? '<a href="' + esc(url) + '">' + esc(label) + "</a>" : "[" + label + "](" + url + ")";
  const paragraph = (content) => out.push(html ? "<p>" + content + "</p>" : content, "");
  const heading = (title, id) =>
    out.push(html ? '<h2 id="' + id + '">' + esc(title) + "</h2>" : "## " + title, "");
  const list = (values) =>
    out.push(
      html
        ? "<ul>" + values.map((v) => "<li>" + v + "</li>").join("") + "</ul>"
        : values.map((v) => "- " + v).join("\n"),
      "",
    );
  const table = ({ columns, rows, caption }) => {
    if (html) {
      out.push(
        "<table>" +
          (caption ? "<caption>" + text(caption) + "</caption>" : "") +
          "<thead><tr>" +
          columns.map((cell) => '<th scope="col">' + text(cell) + "</th>").join("") +
          "</tr></thead><tbody>" +
          rows
            .map(
              ([name, ...cells]) =>
                '<tr><th scope="row">' +
                text(name) +
                "</th>" +
                cells.map((cell) => "<td>" + text(cell) + "</td>").join("") +
                "</tr>",
            )
            .join("") +
          "</tbody></table>",
        "",
      );
    } else {
      if (caption) paragraph(caption);
      out.push(
        "| " + columns.join(" | ") + " |",
        "| " + columns.map(() => "---").join(" | ") + " |",
        ...rows.map((row) => "| " + row.join(" | ") + " |"),
        "",
      );
    }
  };
  if (html)
    out.push(
      `<header id="overview">${link(data.profile.name, "/")}${link("Email", "mailto:" + data.profile.email)}${link("Resume", data.profile.resume)}</header>`,
    );
  out.push(html ? "<h1>" + esc(pr.title) + "</h1>" : "# " + pr.title, "");
  paragraph((html ? "" : "> ") + text(c?.oneLiner ?? pr.blueprint.summary));
  paragraph(text([c?.ongoing && "Ongoing", pr.stage, pr.year, c?.scope].filter(Boolean).join(" · ")));
  if (!c) paragraph((html ? "<strong>My role</strong> · " : "**My role** · ") + text(pr.blueprint.ownership));
  if (pr.award) paragraph(text(pr.award));
  if (pr.metric) paragraph(text(pr.metric));
  paragraph(link("System blueprint", html ? "#architecture" : SITE + "/work/" + pr.slug + "#architecture"));
  if (c) {
    paragraph(link(c.noteTitle, html ? "#challenge" : SITE + "/work/" + pr.slug + "#challenge"));
    heading("Results", "results");
    list(
      c.results.map(({ value, label, to }) =>
        link(value + " " + label, (html ? "" : SITE + "/work/" + pr.slug) + "#" + to),
      ),
    );
  }
  for (const chapter of projectSections(pr)) {
    if (chapter.group) heading(chapter.group, "further-reading");
    heading(chapter.title, chapter.id);
    if (chapter.kicker) paragraph(text(chapter.kicker));
    for (const p of chapter.body) paragraph(text(p));
    if (chapter.figure) {
      paragraph(text(chapter.figure.caption));
      if (!html) paragraph(link("View the drawing", SITE + "/work/" + pr.slug + "#" + chapter.id));
    }
    if (chapter.comparison) {
      paragraph(text(chapter.comparison.summary));
      table(chapter.comparison);
      const { rows, paired } = chapter.comparison;
      if (paired)
        table({
          caption:
            "Matched flights by route, pilot and map. Rows show the outcome without braking. Columns show the outcome with braking.",
          columns: ["Without braking", ...rows.map(([outcome]) => outcome)],
          rows: paired.map((counts, i) => [rows[i][0], ...counts]),
        });
    }
    if (chapter.table) table(chapter.table);
    if (chapter.exercise) {
      const { question, columns, scenarios } = chapter.exercise;
      out.push(html ? "<h3>" + text(question) + "</h3>" : "### " + question, "");
      for (const { label, rows, answer, reason } of scenarios) {
        table({ caption: label + " · illustrative example", columns, rows });
        paragraph(text(answer + " " + reason));
      }
    }
    if ((chapter.interactive || chapter.experiment || chapter.exercise) && !html)
      paragraph(link("Explore the interactive example", SITE + "/work/" + pr.slug + "#" + chapter.id));
    if (chapter.blueprint) {
      const { nodes, flow, trace, example, caption, ownership } = chapter.blueprint;
      out.push(html ? "<h3>" + text(trace) + "</h3>" : "### " + trace, "");
      paragraph(text(example));
      const walkthrough = flow.map((step, i) => {
        const route = text(describeStep(chapter.blueprint, step));
        if (html)
          return (
            "<li><strong>" +
            text(step.title) +
            "</strong><br><small>" +
            route +
            "</small><br>" +
            text(step.detail) +
            "</li>"
          );
        const address = SITE + "/work/" + pr.slug + "?step=" + (i + 1) + "#architecture";
        return i + 1 + ". " + link(step.title, address) + "  \n   " + route + "  \n   " + step.detail;
      });
      out.push(html ? "<ol>" + walkthrough.join("") + "</ol>" : walkthrough.join("\n"), "");
      out.push(html ? "<h3>Components</h3>" : "### Components", "");
      if (c) paragraph(text(ownership));
      list(
        nodes.map((n) =>
          text([n.label, n.tech, n.mine && "David’s work", n.detail].filter(Boolean).join(" · ")),
        ),
      );
      if (caption) paragraph(text(caption));
    }
    if (chapter.media)
      list(
        chapter.media.map(
          (m) => link(m.title || "View", SITE + (m.video || m.img)) + " · " + text(m.caption),
        ),
      );
    for (const p of chapter.after || []) paragraph(text(p));
    if (chapter.demoLink)
      paragraph(link(chapter.demoLink, html ? "#demo" : SITE + "/work/" + pr.slug + "#demo"));
    if (chapter.source) paragraph(link(chapter.source.label, chapter.source.url));
  }
  if (c) {
    heading(c.sections[0].demoLink || "Demo", "demo");
    const media = pr.cover.video || pr.cover.img;
    if (media) paragraph(link(pr.cover.alt || pr.title, SITE + media));
    if (pr.cover.replica)
      paragraph(
        html
          ? "The interactive demo uses sample data and requires JavaScript."
          : link("Try the demo with sample data", SITE + "/work/" + pr.slug + "#demo"),
      );
    if (pr.cover.note) paragraph(text(pr.cover.note));
  }
  const progress = data.building.find((b) => b.slug === pr.slug);
  if (progress) {
    heading("Project updates", "updates");
    list([progress, ...progress.previous].map((e) => text(e.date + " · " + e.text)));
  }
  paragraph(text(pr.tags.join(" · ")));
  paragraph(
    [
      pr.live && link("Live", pr.live),
      pr.code && link("Code", pr.code),
      pr.press && link(pr.press.name, pr.press.url),
    ]
      .filter(Boolean)
      .join(" · ") || link("Portfolio", SITE),
  );
  if (html)
    paragraph(
      link("All work", "/#work") +
        " · " +
        link("Markdown", "/work/" + pr.slug + ".md") +
        " · " +
        link("Full profile", "/llms.txt"),
    );
  else paragraph(link("Read on the website", SITE + "/work/" + pr.slug));
  return out.join("\n");
}

export function toCaseMarkdown(pr) {
  return renderStudy(pr, false);
}
export function toCaseHtml(pr) {
  return renderStudy(pr, true);
}

// Share previews: per-project title and description for /work/<slug>
export function caseMeta() {
  return data.projects.map((pr) => ({
    slug: pr.slug,
    title: `${pr.title} | David Antwi`,
    description: pr.case?.oneLiner ?? pr.blueprint.summary,
    image: `${SITE}/og/${pr.slug}.jpg`,
    html: toCaseHtml(pr),
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: pr.title,
      description: pr.case?.oneLiner ?? pr.blueprint.summary,
      url: `${SITE}/work/${pr.slug}`,
      image: `${SITE}/og/${pr.slug}.jpg`,
      creativeWorkStatus: pr.stage,
      author: { "@type": "Person", name: data.profile.name, url: SITE },
      keywords: pr.tags.join(", "),
      dateModified: UPDATED,
    },
  }));
}

export const FILES = {
  "llms.txt": toLlmsTxt,
  "llms-full.txt": toLlmsFull,
  "sitemap.xml": toSitemap,
  "resume.md": toMarkdown,
  "resume.json": () => JSON.stringify(toJsonResume(), null, 2),
  ...Object.fromEntries(data.projects.map((pr) => [`work/${pr.slug}.md`, () => toCaseMarkdown(pr)])),
  "robots.txt": () =>
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n\n# AI agents: start at ${SITE}/llms.txt (everything in one file: ${SITE}/llms-full.txt)\n`,
};
