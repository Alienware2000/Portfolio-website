import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, DraftingCompass, Gamepad2, Github, LayoutGrid, List } from "lucide-react";
import { caseStudies, experience, guides, profile, projects } from "../data/profile";
import { focusIndex } from "../lib/anchor.js";
import Media from "./Media";
import Print from "./blueprint/Print";
import "./ArchDiagram.css";
import StudyLink from "./StudyLink";

const BlueprintList = lazy(() => import("./blueprint/BlueprintList.jsx"));
const sharedWork = location.hash === "#work";
const filters = { all: "All", robotics: "Robotics", ai: "AI", product: "Products", game: "Games" };
const featured = caseStudies.filter((p) => p.featured);

// A link to a particular discipline can go in a job application. Preserve the
// chosen gallery on return from a case study without adding a history entry per filter.
function currentView() {
  const params = new URLSearchParams(location.search);
  const focus = params.get("focus");
  return { filter: Object.hasOwn(filters, focus) ? focus : "all", compact: params.get("view") === "list" };
}

function Highlights() {
  return (
    <nav className="work-proof" aria-label="Engineering highlights">
      {experience
        .filter((job) => job.focus)
        .map(({ id, org, focus, highlight, projectSlug }) => {
          const contents = (
            <>
              <strong>
                {focus}
                <ArrowUpRight size={15} aria-hidden="true" />
              </strong>
              <span>{highlight}</span>
            </>
          );
          return projectSlug ? (
            <StudyLink key={org} slug={projectSlug} chapter="results">
              {contents}
            </StudyLink>
          ) : (
            <a
              key={org}
              href="#experience"
              onClick={() => {
                document.getElementById(id).open = true;
              }}
            >
              {contents}
            </a>
          );
        })}
    </nav>
  );
}

function PlanPreview({ spec }) {
  return (
    <span className="blue-paper plan-preview" aria-hidden="true">
      <span className="plan-legend">
        <DraftingCompass size={16} /> System blueprint
      </span>
      <Print spec={spec} />
    </span>
  );
}

function Project({ project: p, compact, eager }) {
  return (
    <article className="feature group">
      <StudyLink slug={p.slug}>
        {!compact && (
          <div className="project-cover">
            <Media project={p} eager={eager} />
            {p.case.arch && <PlanPreview spec={p.case.arch} />}
          </div>
        )}
        <div className="feature-title">
          <span>
            {p.case.ongoing && "Ongoing · "}
            {p.stage} &nbsp;/&nbsp; {p.tags.slice(0, 2).join(" + ")}
          </span>
          <h3>
            {p.title}
            <span className="sr-only"> case study</span>
            <ArrowUpRight aria-hidden="true" />
          </h3>
        </div>
      </StudyLink>
      <p>{p.case.oneLiner}</p>
      <div className="feature-links">
        <StudyLink slug={p.slug} aria-label={`Case study – ${p.title}`}>
          Case study <ArrowRight size={16} />
        </StudyLink>
        {p.case.arch && (
          <StudyLink
            slug={p.slug}
            chapter="architecture"
            className="plan-link"
            aria-label={`Blueprint – ${p.title}`}
          >
            Blueprint <DraftingCompass size={16} />
          </StudyLink>
        )}
        {p.live && (
          <a href={p.live} target="_blank" rel="noreferrer">
            {p.category === "game" ? (
              <>
                <Gamepad2 size={18} /> Play game
              </>
            ) : (
              "Live site"
            )}{" "}
            <ArrowUpRight size={15} />
          </a>
        )}
        {p.code && (
          <a href={p.code} target="_blank" rel="noreferrer">
            <Github size={16} /> Code
          </a>
        )}
      </div>
    </article>
  );
}

export default function Work() {
  const listToggle = useRef(null);
  const [{ filter, compact }, setView] = useState(currentView);
  useEffect(() => {
    const restore = () => setView(currentView());
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function view(next) {
    const state = { filter, compact, ...next };
    const url = new URL(location.href);
    if (state.filter === "all") url.searchParams.delete("focus");
    else url.searchParams.set("focus", state.filter);
    if (state.compact) url.searchParams.set("view", "list");
    else url.searchParams.delete("view");
    url.hash = "work";
    history.replaceState(history.state, "", url);
    setView(state);
  }
  const matches = caseStudies.filter((p) => filter === "all" || p.category === filter);
  const selected = !compact && filter === "all";
  const visible = selected ? featured : matches;
  const related = guides.filter((p) => p.category === filter);
  return (
    <section id="work">
      {sharedWork && (
        <div className="work-byline">
          <a href="#top">{profile.name}</a>
          <span>{profile.status.replace("software engineering", "SWE")}</span>
          <a href={"mailto:" + profile.email}>
            Email David <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      )}
      <div className="work-head">
        <h2>{compact ? "Case studies" : "Selected work"}</h2>
        <div className="work-tools">
          <div className="filters" role="group" aria-label="Filter selected work">
            {Object.entries(filters).map(([id, label]) => (
              <button key={id} aria-pressed={id === filter} onClick={() => view({ filter: id })}>
                {id === "all" && !compact ? "Featured" : label}
              </button>
            ))}
          </div>
          <div className="view-switch" role="group" aria-label="Project layout">
            <button
              aria-label="Gallery"
              title="Gallery"
              aria-pressed={!compact}
              onClick={() => view({ compact: false })}
            >
              <LayoutGrid size={17} />
            </button>
            <button
              ref={listToggle}
              aria-label="List view"
              title="List view"
              aria-pressed={compact}
              onClick={() => view({ compact: true })}
            >
              <List size={19} />
            </button>
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        {visible.length} {visible.length === 1 ? "case study" : "case studies"} shown
        {related.length > 0 &&
          ` and ${related.length} more ${related.length === 1 ? "project" : "projects"} available`}
      </p>
      {selected && <Highlights />}
      <div className={compact ? "feature-list" : "feature-grid"}>
        {visible.map((p, i) => (
          <Project key={p.slug} project={p} compact={compact} eager={i < 2} />
        ))}
      </div>
      {related.length > 0 && (
        <details className="work-related" key={filter} open={related.length <= 4}>
          <summary>
            {related.length} more {related.length === 1 ? "project" : "projects"}
          </summary>
          <Suspense fallback={<p role="status">Loading drawings…</p>}>
            <BlueprintList rows={related.map((project) => ({ project }))} />
          </Suspense>
        </details>
      )}
      <div className="work-more">
        {selected && (
          <button
            className="btn"
            onClick={() => {
              view({ compact: true });
              listToggle.current.closest("section").scrollIntoView({ behavior: "instant" });
              listToggle.current.focus({ preventScroll: true });
            }}
          >
            All {caseStudies.length} case studies <List size={17} />
          </button>
        )}
        <a href="#blueprints">
          All {projects.length} blueprints <DraftingCompass size={17} />
        </a>
        <a href="#projects" onClick={focusIndex}>
          Search the index <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}
