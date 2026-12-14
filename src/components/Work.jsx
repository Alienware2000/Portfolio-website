import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, DraftingCompass, Gamepad2, Github, LayoutGrid, List } from "lucide-react";
import { caseStudies } from "../data/profile";
import { focusIndex } from "../lib/anchor.js";
import Media from "./Media";
import { PlanPreview } from "./ArchDiagram";
import StudyLink from "./StudyLink";

const filters = { all: "All", robotics: "Robotics", ai: "AI", product: "Products", game: "Games" };
const featured = caseStudies.filter((p) => p.featured);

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
  const [filter, setFilter] = useState("all");
  const [compact, setCompact] = useState(false);
  const matches = caseStudies.filter((p) => filter === "all" || p.category === filter);
  const selected = !compact && filter === "all";
  const visible = selected ? featured : matches;
  return (
    <section id="work">
      <div className="work-head">
        <h2>{compact ? "Case studies" : "Selected work"}</h2>
        <div className="work-tools">
          <div className="filters" role="group" aria-label="Filter selected work">
            {Object.entries(filters).map(([id, label]) => (
              <button key={id} aria-pressed={id === filter} onClick={() => setFilter(id)}>
                {id === "all" && !compact ? "Featured" : label}
              </button>
            ))}
          </div>
          <div className="view-switch" role="group" aria-label="Project layout">
            <button
              aria-label="Gallery"
              title="Gallery"
              aria-pressed={!compact}
              onClick={() => setCompact(false)}
            >
              <LayoutGrid size={17} />
            </button>
            <button
              ref={listToggle}
              aria-label="List view"
              title="List view"
              aria-pressed={compact}
              onClick={() => setCompact(true)}
            >
              <List size={19} />
            </button>
          </div>
        </div>
      </div>
      <p className="sr-only" role="status">
        {visible.length} case studies shown
      </p>
      <div className={compact ? "feature-list" : "feature-grid"}>
        {visible.map((p, i) => (
          <Project key={p.slug} project={p} compact={compact} eager={i < 2} />
        ))}
      </div>
      <div className="work-more">
        {selected && (
          <button
            className="btn"
            onClick={() => {
              setCompact(true);
              listToggle.current.closest("section").scrollIntoView({ behavior: "instant" });
              listToggle.current.focus({ preventScroll: true });
            }}
          >
            All {caseStudies.length} case studies <List size={17} />
          </button>
        )}
        <a href="#projects" onClick={focusIndex}>
          Search the index <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}
