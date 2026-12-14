import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ExternalLink, Github, Newspaper, Play, Plus, Search, X } from "lucide-react";
import { projects, categories, experience, caseStudies, building } from "../data/profile.js";
import PreviewModal from "./PreviewModal.jsx";
import StudyLink from "./StudyLink.jsx";

// A shared #notes URL opens the full notebook. Leave that address once
// the reader chooses a different search, so the link always works again.
function leaveNotes() {
  if (location.hash === "#notes") history.replaceState(history.state, "", "#projects");
}

const SHOWN = 6;
const NOTES = "Engineering notes";
const glossary = Object.fromEntries(categories.map((c) => [c.id, c.label]));

// A search should find the paragraph or component that explains a term.
// Keep one result per article and take the reader straight to its best chapter.
function chapterIndex(project) {
  const progress = building.find((b) => b.slug === project.slug);
  return project.case.sections.map((s) => {
    const passages = [
      ...s.body,
      ...(s.blueprint?.nodes || []).map((n) => [n.label, n.tech, n.detail].join(" · ")),
      ...(s.media || []).map((m) => m.caption),
      s.comparison?.summary,
      s.blueprint?.example,
      ...(s.blueprint?.flow || []).map((step) => [step.title, step.detail].join(" · ")),
      s.blueprint?.ownership,
      s.blueprint?.caption,
      ...(s.id === "status" && progress ? [progress, ...progress.previous].map((e) => e.text) : []),
    ].filter(Boolean);
    const table = s.table || s.comparison;
    const index = [
      s.title,
      s.nav,
      ...passages,
      table?.caption,
      table?.columns.join(" "),
      table?.rows.flat().join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return { id: s.id, title: s.title, index, passages };
  });
}

function showChapter(entry, terms) {
  if (!entry.chapters || !terms[0]) return entry;
  // An exact component name should open that part of the drawing, even if
  // its name occurs earlier in the story.
  const query = terms.join(" ");
  const parts = entry.project.case.arch.nodes.filter((n) =>
    [n.label, ...n.tech.split(" · ")].some((word) => word.toLowerCase() === query),
  );
  if (parts.length === 1) {
    const [node] = parts;
    return {
      ...entry,
      chapter: "architecture",
      component: node.id,
      title: node.label,
      body: [node.detail],
    };
  }
  const steps = entry.project.case.arch.flow;
  const index = steps.findIndex((s) => s.title.toLowerCase() === query);
  if (index !== -1) {
    const step = steps[index];
    return { ...entry, chapter: "architecture", step: index + 1, title: step.title, body: [step.detail] };
  }
  const score = (text) => terms.filter((t) => text.includes(t)).length;
  const best = entry.chapters.reduce((a, b) => (score(a.index) >= score(b.index) ? a : b));
  if (best.id === "challenge") return entry;
  const matches = best.passages.filter((p) => score(p.toLowerCase()) > 0);
  return {
    ...entry,
    chapter: best.id,
    title: best.title,
    body: matches.length ? matches.slice(0, 2) : best.passages.slice(0, 1),
  };
}
const records = [
  ...[...projects]
    // Show the recent work outside the featured gallery first.
    .sort((a, b) => b.year - a.year || Number(!!a.featured) - Number(!!b.featured))
    .map((p) => ({
      kind: "Projects",
      title: p.title,
      subtitle: `${glossary[p.category]} · ${p.case?.ongoing ? "Ongoing · " : ""}${p.stage}`,
      tags: p.tags,
      body: [p.description, ...(p.highlights || [])],
      year: p.year,
      project: p,
    })),
  ...caseStudies.map((p) => ({
    kind: NOTES,
    title: p.case.question,
    subtitle: p.title,
    tags: p.tags,
    body: p.case.hardPart.split("\n"),
    chapters: chapterIndex(p),
    year: p.year,
    project: p,
  })),
  ...experience.map((job) => ({
    kind: "Experience",
    title: job.org,
    url: job.url,
    subtitle: job.role,
    tags: job.stack,
    body: [job.context, ...job.bullets],
    year: job.start.slice(-4),
    project: caseStudies.find((p) => p.slug === job.caseSlug),
  })),
].map((entry) => ({
  ...entry,
  index: [
    entry.title,
    entry.subtitle,
    entry.year,
    ...entry.tags,
    ...entry.body,
    ...(entry.chapters || []).map((s) => s.index),
    entry.project?.award,
    entry.project?.stage,
    entry.project?.case?.oneLiner,
    entry.project?.case?.scope,
    entry.project?.metric,
    entry.project?.press?.name,
  ]
    .join(" ")
    .toLowerCase(),
}));

function Links({ p, preview, note, chapter, component, step }) {
  if (!p) return null;
  return (
    <div className="index-links">
      {p.case && (
        <StudyLink
          slug={p.slug}
          chapter={chapter || (note ? "challenge" : undefined)}
          component={component}
          step={step}
        >
          {note ? "Read in context" : "Case study"} <ArrowUpRight size={15} />
        </StudyLink>
      )}
      {p.live && (
        <a href={p.live} target="_blank" rel="noreferrer">
          Live site <ExternalLink size={14} />
        </a>
      )}
      {p.preview && (
        <button onClick={() => preview(p)}>
          {p.category === "game" ? "Play" : "Preview"} <Play size={14} />
        </button>
      )}
      {p.code && (
        <a href={p.code} target="_blank" rel="noreferrer">
          Code <Github size={15} />
        </a>
      )}
      {p.press && (
        <a href={p.press.url} target="_blank" rel="noreferrer">
          {p.press.name}
          <Newspaper size={15} />
        </a>
      )}
    </div>
  );
}

export default function Archive() {
  const input = useRef(null);
  const [kind, setKind] = useState(() => (location.hash === "#notes" ? NOTES : "All"));
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(() => location.hash === "#notes");
  const [preview, setPreview] = useState(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const matching = records.filter(
    (record) =>
      (kind === "All" ||
        record.kind === kind ||
        (kind === "Prototypes" &&
          record.kind === "Projects" &&
          /prototype|experiment|development/i.test(record.project.stage))) &&
      terms.every((word) => record.index.includes(word)),
  );
  // Rank exact matches before truncating. A short step title like "Check
  // the turn" would otherwise lose to unrelated mentions of "return".
  const phrase = terms.join(" ");
  const ranked = phrase ? matching.map((row) => showChapter(row, terms)) : matching;
  if (phrase) {
    const rank = (row) => (row.title.toLowerCase() === phrase ? 2 : Number(row.index.includes(phrase)));
    ranked.sort((a, b) => rank(b) - rank(a));
  }
  const rows = all ? ranked : ranked.slice(0, SHOWN);
  function reset() {
    leaveNotes();
    setKind("All");
    setQuery("");
    setAll(false);
    input.current.focus({ preventScroll: true });
  }
  useEffect(() => {
    function followLink(event) {
      if (location.hash === "#notes") {
        setKind(NOTES);
        setQuery("");
        setAll(true);
      } else if (location.hash === "#projects" && event.oldURL.endsWith("#notes")) {
        setKind("All");
        setAll(false);
      }
    }
    function onKey(event) {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== "k" ||
        document.documentElement.dataset.overlay === "open"
      )
        return;
      event.preventDefault();
      reset();
      input.current.closest("section").scrollIntoView({ behavior: "instant" });
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", followLink);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", followLink);
    };
  }, []);
  return (
    <section id="projects">
      <div id="notes" className="work-head">
        <div className="index-title">
          <h2>Index</h2>
          <p>
            {projects.length} projects · {caseStudies.length} engineering notes · {experience.length} roles
          </p>
        </div>
        <div className="index-search">
          <Search size={18} />
          <input
            id="search-index"
            type="text"
            ref={input}
            aria-label="Search projects, skills and notes"
            placeholder="Search projects, skills and notes"
            value={query}
            onChange={(e) => {
              leaveNotes();
              setQuery(e.target.value);
              setAll(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") reset();
            }}
          />
          {query ? (
            <button aria-label="Clear search" onClick={reset}>
              <X size={16} />
            </button>
          ) : (
            <kbd>{navigator.platform.includes("Mac") ? "⌘" : "Ctrl "}K</kbd>
          )}
        </div>
      </div>
      <div className="index-tools">
        <div className="filters" role="group" aria-label="Browse index">
          {["All", "Projects", NOTES, "Experience", "Prototypes"].map((tab) => (
            <button
              key={tab}
              aria-pressed={kind === tab}
              onClick={() => {
                leaveNotes();
                setKind(tab);
                setAll(false);
              }}
            >
              {tab}
            </button>
          ))}
        </div>
        <span role="status">
          {matching.length} {matching.length === 1 ? "result" : "results"}
        </span>
      </div>
      <div className="index-rows">
        {rows.map((row) => (
          <details key={row.kind + (row.kind === NOTES ? row.project.slug + row.title : row.title)}>
            <summary>
              <span>{row.year}</span>
              <h3>{row.title}</h3>
              <span>
                {row.kind === NOTES ? "Note · " : ""}
                {row.subtitle}
              </span>
              <Plus size={18} />
            </summary>
            <div className="index-entry">
              {row.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
              {row.project?.award && <p className="text-ember">{row.project.award}</p>}
              <div className="flex flex-wrap gap-2">
                {row.tags.map((tag) => (
                  <button
                    className="chip"
                    key={tag}
                    onClick={() => {
                      leaveNotes();
                      setQuery(tag);
                      setKind("All");
                      setAll(false);
                      input.current.focus({ preventScroll: true });
                      input.current.closest("section").scrollIntoView();
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              {row.url && (
                <div className="index-links">
                  <a href={row.url} target="_blank" rel="noreferrer">
                    Company website <ExternalLink size={14} />
                  </a>
                </div>
              )}
              <Links
                p={row.project}
                note={row.kind === NOTES}
                chapter={row.chapter}
                component={row.component}
                step={row.step}
                preview={setPreview}
              />
            </div>
          </details>
        ))}
      </div>
      {!matching.length && (
        <div className="my-8">
          No matches.{" "}
          <button className="text-ember" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
      {matching.length > SHOWN && (
        <button
          className="btn mt-6"
          onClick={() => {
            leaveNotes();
            if (all) input.current.closest("section").scrollIntoView();
            setAll(!all);
          }}
        >
          {all ? "Show fewer" : `Show all ${matching.length}`}
        </button>
      )}
      {preview && <PreviewModal project={preview} onClose={() => setPreview(null)} />}
    </section>
  );
}
