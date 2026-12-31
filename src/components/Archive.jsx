import { lazy, Suspense, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  DraftingCompass,
  ExternalLink,
  Github,
  Newspaper,
  Play,
  Plus,
  Search,
  X,
} from "lucide-react";
import {
  projects,
  projectBySlug,
  categories,
  experience,
  articles,
  building,
  profile,
} from "../data/profile.js";
import PreviewModal from "./PreviewModal.jsx";
import StudyLink from "./StudyLink.jsx";
import { projectSections } from "../data/blueprint.js";

const BlueprintList = lazy(() => import("./blueprint/BlueprintList.jsx"));

const SHOWN = 6;
const NOTES = "Engineering notes";
const BOARDS = "Blueprints";
const views = new Map([
  ["#notes", NOTES],
  ["#blueprints", BOARDS],
]);
const sharedView = () => views.get(location.hash);

// Return to the normal index when a reader edits a shared search.
function leaveView() {
  if (sharedView()) history.replaceState(history.state, "", "#projects");
}

const glossary = Object.fromEntries(categories.map((c) => [c.id, c.label]));

// A search should find the paragraph or component that explains a term.
// Keep one result per article and take the reader straight to its best chapter.
function chapterIndex(project) {
  const progress = building.find((b) => b.slug === project.slug);
  return projectSections(project).map((s) => {
    const passages = [
      ...s.body,
      ...(s.after || []),
      s.kicker,
      s.figure?.caption,
      ...(project.case?.results || []).filter((r) => r.to === s.id).map((r) => r.value + " " + r.label),
      s.exercise?.question,
      ...(s.exercise?.scenarios ?? []).map((v) => [v.label, v.answer, v.reason].join(" ")),
      ...(s.blueprint?.nodes || []).map((n) => [n.label, n.tech, n.detail].join(" · ")),
      ...(s.media || []).map((m) => m.caption),
      s.comparison?.summary,
      s.blueprint?.trace,
      s.blueprint?.summary,
      s.blueprint?.example,
      ...(s.blueprint?.flow || []).map((step) => [step.title, step.detail].join(" · ")),
      s.blueprint?.ownership,
      s.blueprint?.caption,
      ...((s.id === "status" || !project.case) && progress
        ? [progress, ...progress.previous].map((e) => e.text)
        : []),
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
  const parts = entry.project.blueprint.nodes.filter((n) =>
    [n.label, ...n.tech.split(" · ")].some((word) => word.toLowerCase() === query),
  );
  if (parts.length === 1) {
    const [node] = parts;
    return {
      ...entry,
      subtitle: entry.project.title,
      chapter: "architecture",
      component: node.id,
      title: node.label,
      body: [node.detail],
    };
  }
  const steps = entry.project.blueprint.flow;
  const index = steps.findIndex((s) => s.title.toLowerCase() === query);
  if (index !== -1) {
    const step = steps[index];
    return {
      ...entry,
      subtitle: entry.project.title,
      chapter: "architecture",
      step: index + 1,
      title: step.title,
      body: [step.detail],
    };
  }
  if (entry.kind === "Projects" && !entry.chapters[0].index.includes(query)) return entry;
  const score = (text) => terms.filter((t) => text.includes(t)).length;
  const best = entry.chapters.reduce((a, b) => (score(a.index) >= score(b.index) ? a : b));
  if (best.id === "challenge" || !score(best.index)) return entry;
  const matches = best.passages.filter((p) => score(p.toLowerCase()) > 0);
  if (entry.kind === "Projects") {
    return matches.length ? { ...entry, body: [entry.body[0], matches[0]], chapter: best.id } : entry;
  }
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
      chapters: p.case ? undefined : chapterIndex(p),
      year: p.year,
      project: p,
    })),
  ...articles.map((p) => ({
    kind: NOTES,
    title: p.case.noteTitle,
    subtitle: p.title,
    tags: p.tags,
    body: [p.case.oneLiner],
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
    project: projectBySlug.get(job.projectSlug),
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

// The library has one row per project, even when an article also appears
// separately under Engineering notes.
const boardChapters = new Map(
  records
    .filter((r) => r.chapters)
    .map((r) => [r.project.slug, r.chapters.find((section) => section.id === "architecture")]),
);

function ArticleLinks({ project }) {
  const { slug, case: study } = project;
  return (
    <div className="article-index">
      <div>
        <StudyLink slug={slug} chapter="challenge">
          Read from the start <ArrowUpRight size={15} aria-hidden="true" />
        </StudyLink>
        <StudyLink slug={slug} chapter="architecture">
          <DraftingCompass size={16} aria-hidden="true" /> Blueprint
        </StudyLink>
      </div>
      {study.relatedNotes.length > 0 && (
        <>
          <span className="eyebrow">Further reading</span>
          {study.relatedNotes.map((s) => (
            <StudyLink key={s.id} slug={slug} chapter={s.id}>
              {s.title} <ArrowUpRight size={15} aria-hidden="true" />
            </StudyLink>
          ))}
        </>
      )}
    </div>
  );
}

function Links({ p, preview, note, chapter, component, step }) {
  if (!p) return null;
  return (
    <div className="index-links">
      <StudyLink
        slug={p.slug}
        chapter={chapter || (note ? "challenge" : undefined)}
        component={component}
        step={step}
      >
        {note || chapter ? "Read in context" : p.case ? "Case study" : "Project guide"}{" "}
        <ArrowUpRight size={15} aria-hidden="true" />
      </StudyLink>
      {!note && !chapter && (
        <StudyLink slug={p.slug} chapter="architecture">
          <DraftingCompass size={16} aria-hidden="true" /> Blueprint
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
  const [kind, setKind] = useState(() => sharedView() ?? "All");
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(() => Boolean(sharedView()));
  const [preview, setPreview] = useState(null);
  const terms = query.trim().toLowerCase().split(/\s+/);
  const boards = kind === BOARDS;
  const library = boards || kind === NOTES;
  const searching = Boolean(terms[0]);
  const matching = records.filter(
    (record) =>
      ((kind === "All" && (record.kind !== NOTES || searching)) ||
        record.kind === kind ||
        (boards && record.kind === "Projects") ||
        (kind === "Prototypes" &&
          record.kind === "Projects" &&
          /prototype|experiment|development/i.test(record.project.stage))) &&
      terms.every(
        (word) =>
          record.index.includes(word) ||
          (boards && boardChapters.get(record.project.slug).index.includes(word)),
      ),
  );
  // Rank exact matches before truncating. A short step title like "Check
  // the turn" would otherwise lose to unrelated mentions of "return".
  const phrase = terms.join(" ");
  const ranked = phrase
    ? matching.map((row) => {
        if (!boards) return showChapter(row, terms);
        const hit = showChapter({ ...row, chapters: [boardChapters.get(row.project.slug)] }, terms);
        return { ...hit, subtitle: row.subtitle };
      })
    : matching;
  if (phrase) {
    const rank = (row) => (row.title.toLowerCase() === phrase ? 2 : Number(row.index.includes(phrase)));
    ranked.sort((a, b) => rank(b) - rank(a));
  }
  if (boards && !phrase) {
    // Keep a shared library in gallery order before the rest of the index.
    ranked.sort((a, b) => (a.project.featured ?? Infinity) - (b.project.featured ?? Infinity));
  }
  const rows = all || library ? ranked : ranked.slice(0, SHOWN);
  function reset() {
    leaveView();
    setKind("All");
    setQuery("");
    setAll(false);
    input.current.focus({ preventScroll: true });
  }
  useEffect(() => {
    function followLink(event) {
      if (sharedView()) {
        setKind(sharedView());
        setQuery("");
        setAll(true);
      } else if (location.hash === "#projects" && views.has(new URL(event.oldURL).hash)) {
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
          <h2 id="blueprints">{library ? kind : "Index"}</h2>
          <p>
            {boards
              ? `${projects.length} interactive walkthroughs by ${profile.name}`
              : kind === NOTES
                ? `${articles.length} project stories by ${profile.name}`
                : `${projects.length} projects · ${articles.length} engineering notes · ${experience.length} roles`}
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
              leaveView();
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
          {["All", "Projects", BOARDS, NOTES, "Experience", "Prototypes"].map((tab) => (
            <button
              key={tab}
              aria-pressed={kind === tab}
              onClick={() => {
                leaveView();
                if (!query && (tab === BOARDS || tab === NOTES))
                  history.replaceState(history.state, "", tab === BOARDS ? "#blueprints" : "#notes");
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
      {boards ? (
        <Suspense fallback={<p role="status">Loading drawings…</p>}>
          <BlueprintList rows={rows} />
        </Suspense>
      ) : (
        <div className="index-rows">
          {rows.map((row) => (
            <details key={row.kind + (row.kind === NOTES ? row.project.slug + row.title : row.title)}>
              <summary>
                <span>{row.year}</span>
                <h3>{row.title}</h3>
                <span>
                  {row.kind === NOTES && kind !== NOTES ? "Note · " : ""}
                  {row.subtitle}
                </span>
                <Plus size={18} />
              </summary>
              <div className="index-entry">
                {row.body.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                {row.kind === NOTES && !row.chapter ? (
                  <ArticleLinks project={row.project} />
                ) : (
                  <>
                    {row.project?.award && <p className="text-ember">{row.project.award}</p>}
                    <div className="flex flex-wrap gap-2">
                      {row.tags.map((tag) => (
                        <button
                          className="chip"
                          key={tag}
                          onClick={() => {
                            leaveView();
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
                  </>
                )}
              </div>
            </details>
          ))}
        </div>
      )}
      {!matching.length && (
        <div className="my-8">
          No matches.{" "}
          <button className="text-ember" onClick={reset}>
            Clear filters
          </button>
        </div>
      )}
      {!library && matching.length > SHOWN && (
        <button
          className="btn mt-6"
          onClick={() => {
            leaveView();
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
