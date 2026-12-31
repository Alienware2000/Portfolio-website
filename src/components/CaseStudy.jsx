import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  Mail,
  DraftingCompass,
  Github,
  Link2,
  Play,
} from "lucide-react";
import { profile, building } from "../data/profile.js";
import { navigate } from "../lib/route.js";
import { alignInitialAnchor, studyAddress } from "../lib/anchor.js";
import { useOverlay } from "../lib/overlay.js";
import StudyExperiment from "./StudyExperiment";
import FlightResults from "./FlightResults.jsx";
import FlightReplay, { WallClearance } from "./FlightReplay.jsx";
import DeadlineComparison from "./DeadlineComparison.jsx";
import ArchDiagram from "./ArchDiagram.jsx";
import Media from "./Media.jsx";
import { useOnScreen } from "../lib/useOnScreen.js";
import "./ProjectStory.css";

function CopyLink({ getAddress }) {
  const [done, setDone] = useState(false);
  const [manual, setManual] = useState("");
  const copy = async () => {
    const address = getAddress();
    try {
      await navigator.clipboard.writeText(address);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      setManual(address);
    }
  };
  if (manual)
    return (
      <input
        className="copy-url"
        aria-label="Copy this project link"
        readOnly
        value={manual}
        ref={(el) => el?.select()}
        onBlur={() => setManual("")}
      />
    );
  return (
    <button
      type="button"
      aria-label={done ? "Link copied" : "Copy link"}
      onClick={copy}
      className="btn !px-3 !py-1.5"
    >
      {done ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />}
      <span className="hidden sm:inline">{done ? "Copied" : "Copy link"}</span>
    </button>
  );
}

/** A muted clip that plays only while on screen (or a still figure), with a caption under it */
function Clip({ video, poster, img, alt, caption, title, width, height }) {
  const ref = useRef(null);
  const onScreen = useOnScreen(ref);
  useEffect(() => {
    const v = ref.current;
    if (!v || !video) return;
    if (onScreen && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
    else if (!v.paused) v.pause();
  }, [onScreen, video]);
  return (
    <figure className="min-w-0">
      {video ? (
        <video
          ref={ref}
          aria-label={title}
          width={width}
          height={height}
          className="w-full border border-line bg-black"
          muted
          loop
          playsInline
          controls
          preload={onScreen ? "metadata" : "none"}
          poster={poster}
        >
          <source src={video} type="video/mp4" />
        </video>
      ) : (
        <img
          ref={ref}
          src={img}
          width={width}
          height={height}
          alt={alt || ""}
          loading="lazy"
          decoding="async"
          className="w-full border border-line bg-white"
        />
      )}
      <figcaption className="mt-2 text-sm leading-relaxed text-mute">{caption}</figcaption>
    </figure>
  );
}

function Gallery({ items }) {
  const [active, setActive] = useState(0);
  if (items.length === 1)
    return (
      <div className="gallery">
        <Clip {...items[0]} />
      </div>
    );
  return (
    <div className="gallery">
      {items[active].title && (
        <div className="figure-title">
          <span>
            {active + 1} / {items.length}
          </span>{" "}
          {items[active].title}
        </div>
      )}
      <Clip key={active} {...items[active]} />
      <div className="thumbs">
        {items.map((item, i) => (
          <button
            key={item.img || item.video}
            aria-pressed={active === i}
            aria-label={item.title || item.caption}
            title={item.title}
            onClick={() => setActive(i)}
          >
            <img src={item.img || item.poster} alt="" loading="lazy" />
            {item.video && <Play size={15} />}
          </button>
        ))}
      </div>
    </div>
  );
}

function StudyTable({ table }) {
  return (
    <table className="evidence">
      <caption>{table.caption}</caption>
      <thead>
        <tr>
          {table.columns.map((col) => (
            <th scope="col" key={col}>
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map(([name, ...cells]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {cells.map((cell, i) => (
              <td key={i}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function SourceLink({ source }) {
  return (
    <a className="chapter-source" href={source.url} target="_blank" rel="noreferrer">
      <Github size={16} aria-hidden="true" />
      {source.label}
      <ExternalLink size={14} aria-hidden="true" />
    </a>
  );
}

function BlueprintLink({ jump }) {
  return (
    <a
      className="reader-blueprint"
      href="#architecture"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        jump("architecture");
      }}
    >
      <DraftingCompass size={17} aria-hidden="true" /> Blueprint
    </a>
  );
}

function Passage({ section: s, showDemo, showMedia = true }) {
  return (
    <>
      {s.body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {s.figure?.kind === "flight" && <FlightReplay caption={s.figure.caption} />}
      {s.figure?.kind === "clearance" && <WallClearance caption={s.figure.caption} />}
      {s.blueprint && <ArchDiagram spec={s.blueprint} />}
      {s.comparison && <FlightResults comparison={s.comparison} />}
      {s.experiment === "deadline" ? (
        <DeadlineComparison table={s.table} />
      ) : (
        s.table && <StudyTable table={s.table} />
      )}
      {showMedia && s.interactive && <StudyExperiment kind={s.interactive} />}
      {showMedia && s.media && <Gallery items={s.media} />}
      {s.after?.map((p) => (
        <p key={p}>{p}</p>
      ))}
      {s.demoLink && (
        <a className="chapter-source" href="#demo" onClick={showDemo}>
          {s.demoLink} <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      )}
      {s.source && <SourceLink source={s.source} />}
    </>
  );
}

function Chapter({ section: s, progress, project, showDemo, jump, entry }) {
  const [open, setOpen] = useState(entry);
  const start = entry && s.id !== "challenge" && (
    <button type="button" className="story-start" onClick={() => jump("challenge")}>
      <ArrowLeft size={15} aria-hidden="true" /> {project.case.noteTitle}
    </button>
  );
  // Keep text and tables in the document for find-in-page and native
  // disclosure sizing. Defer interactive sketches and footage until needed.
  if (s.optional)
    return (
      <section id={s.id} className="field-note">
        {start}
        <details open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
          <summary>
            <h2>{s.title}</h2>
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          {s.kicker && <span className="eyebrow note-marker">{s.kicker}</span>}
          <Passage section={s} showDemo={showDemo} showMedia={open} />
        </details>
      </section>
    );
  const opening = s.id === "challenge";
  return (
    <section id={s.id}>
      {start}
      {!opening && s.kicker && <span className="eyebrow note-marker">{s.kicker}</span>}
      <h2 tabIndex={-1}>{s.title}</h2>
      {opening && (
        <div className="byline">
          <img src="/images/portrait-192.jpg" width="42" height="42" alt="" />
          <div>
            <span>{profile.name}</span>
            <span> · {s.kicker || project.year}</span>
            <button type="button" className="article-brief" onClick={() => jump("overview")}>
              {project.title} <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          </div>
          <BlueprintLink jump={jump} />
        </div>
      )}
      <Passage section={s} showDemo={showDemo} />
      {s.id === "status" && progress && <Updates progress={progress} />}
    </section>
  );
}

function Updates({ progress }) {
  return (
    <details className="progress-notes">
      <summary>Project updates ({progress.previous.length + 1})</summary>
      {[progress, ...progress.previous].map((entry) => (
        <p key={entry.date + entry.text}>
          <time dateTime={entry.date}>{entry.date}</time>
          {entry.text}
        </p>
      ))}
    </details>
  );
}

function Guide({ project, progress, jump }) {
  const { blueprint, title, stage, year, tags, award, code, live } = project;
  return (
    <div className="project-guide">
      <header>
        <div className="guide-topline">
          <p className="eyebrow">
            {stage} &nbsp; / &nbsp; {year}
          </p>
          <BlueprintLink jump={jump} />
        </div>
        <h1>{title}</h1>
        <p className="deck">{blueprint.summary}</p>
        {award && (
          <p className="guide-award">
            {project.press ? (
              <a href={project.press.url} target="_blank" rel="noreferrer">
                {award}
                <ExternalLink size={15} className="shrink-0" aria-hidden="true" />
              </a>
            ) : (
              award
            )}
          </p>
        )}
        <div className="guide-role">
          <h2 className="eyebrow">My role · {profile.name}</h2>
          <p>{blueprint.ownership}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <span className="chip" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        {(code || live) && (
          <div className="flex flex-wrap gap-4">
            {code && (
              <a href={code} target="_blank" rel="noreferrer">
                <Github size={16} aria-hidden="true" /> View code
              </a>
            )}
            {live && (
              <a href={live} target="_blank" rel="noreferrer">
                Visit site <ExternalLink size={15} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
        {progress && <Updates progress={progress} />}
      </header>
      <section id="architecture" aria-label={blueprint.trace}>
        <ArchDiagram spec={blueprint} />
        {blueprint.source && <SourceLink source={blueprint.source} />}
      </section>
    </div>
  );
}

function FullStudy({ project, progress, jump }) {
  const [live, setLive] = useState(false);
  const [entry] = useState(() => window.location.hash.slice(1));
  const demo = useRef(null);
  const c = project.case;
  const game = project.category === "game";

  function showDemo(event) {
    if (
      event.currentTarget.tagName === "A" &&
      (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
    )
      return;
    event.preventDefault();
    jump("demo");
    demo.current.focus({ preventScroll: true });
    demo.current
      .querySelector("video")
      ?.play()
      .catch(() => {});
  }
  return (
    <>
      <header id="overview" className="study-heading">
        <div>
          <p className="eyebrow">
            {c.ongoing && <span className="running-project">Ongoing</span>}
            {project.stage} &nbsp; / &nbsp; {project.year}
          </p>
          <h1>{project.title}</h1>
          <p className="deck">{c.oneLiner}</p>
          <a
            className="study-question"
            href="#challenge"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
              event.preventDefault();
              jump("challenge");
            }}
          >
            {c.noteTitle} <ArrowDownRight size={18} />
          </a>
        </div>
        <aside>
          <p className="eyebrow">My role · {profile.name}</p>
          <p>{c.scope}</p>
          <div className="flex flex-wrap gap-2 my-5">
            {project.tags.map((t) => (
              <span className="chip" key={t}>
                {t}
              </span>
            ))}
          </div>
          <div className="flex gap-3 flex-wrap">
            <button className="btn btn-primary" onClick={showDemo}>
              {project.cover?.replica ? "Try demo" : project.cover?.video ? "Watch demo" : "View project"}{" "}
              <ArrowRight size={16} />
            </button>
            <button type="button" className="btn blueprint-jump" onClick={() => jump("architecture")}>
              <DraftingCompass size={16} aria-hidden="true" /> Blueprint
            </button>
            {c.comparison && (
              <button className="btn" onClick={() => jump("comparison")}>
                Compare flights <ArrowDownRight size={16} />
              </button>
            )}
            {project.live && (
              <a href={project.live} target="_blank" rel="noreferrer" className="btn">
                {game ? "Play game" : "Live site"} <ExternalLink size={15} />
              </a>
            )}
            {project.code && (
              <a href={project.code} target="_blank" rel="noreferrer" className="btn">
                <Github size={15} /> Code
              </a>
            )}
            {project.press && (
              <a href={project.press.url} target="_blank" rel="noreferrer" className="btn">
                {project.press.name} <ExternalLink size={15} />
              </a>
            )}
          </div>
        </aside>
      </header>
      <ul className="outcomes blue-paper" id="results" aria-label="Results">
        {c.results?.map((r) => (
          <li key={r.label}>
            <strong>{r.value}</strong>
            {r.label}
          </li>
        ))}
      </ul>
      <div id="demo" ref={demo} role="group" aria-label={`${project.title} demo`} tabIndex={-1}>
        {live ? (
          <iframe
            src={project.live}
            title={project.title + " live"}
            className="aspect-video w-full"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            allow="autoplay; fullscreen; gamepad"
          />
        ) : (
          <Media project={project} eager full />
        )}
        <div className="demo-note">
          <p>
            {project.cover?.replica && <strong>Interactive demo. </strong>}
            {project.cover?.note}
          </p>
          {project.preview && (
            <button className="btn" onClick={() => setLive(!live)}>
              {live ? "Back to preview" : game ? "Play here" : "Load live site"}
            </button>
          )}
        </div>
      </div>
      <div className="reading chapters">
        {c.sections.map((section) => (
          <Fragment key={section.id}>
            {section.group && <h2 className="more-stories">{section.group}</h2>}
            <Chapter
              section={section}
              progress={progress}
              project={project}
              entry={entry === section.id}
              showDemo={showDemo}
              jump={jump}
            />
          </Fragment>
        ))}
      </div>
    </>
  );
}

function revealChapter(target) {
  const note = target.querySelector(":scope.field-note > details");
  if (note && !note.open) note.open = true;
  // Start keyboard reading at the article, skipping the project demo.
  target.querySelector(":scope > h2[tabindex]")?.focus({ preventScroll: true });
}

export default function CaseStudy({ project, prev, next, onClose }) {
  const { ref: scroller, onCancel } = useOverlay(onClose);
  const c = project.case;
  const progress = building.find((entry) => entry.slug === project.slug);
  const chapters = c && [
    ["overview", "Overview"],
    ["results", "Results"],
    ["demo", "Demo"],
    ...c.sections.map((s) => [s.id, s.blueprint ? "System blueprint" : s.nav]),
  ];
  const currentSection = useRef();
  const ruler = useRef(null);
  useEffect(() => {
    if (!c) return;
    const scroll = scroller.current;
    // Closed notes have visible headings but should never take over Copy link.
    const parts = Array.from(
      scroll.querySelectorAll("#overview, #results, #demo, .chapters > section"),
      (section) => ({ section, note: section.querySelector(":scope.field-note > details") }),
    );
    const meter = ruler.current;
    const track = () => {
      const y = scroll.scrollTop;
      const length = scroll.scrollHeight - scroll.clientHeight;
      meter.style.transform = `scaleX(${length > 0 ? Math.min(1, Math.max(0, y / length)) : 0})`;
      // The final chapter can be too short to reach the top of a tall screen.
      const atEnd = length > 0 && length - y < 1;
      const part = parts.findLast(
        ({ section, note }) => (!note || note.open) && (atEnd || section.getBoundingClientRect().top < 132),
      );
      currentSection.current = y > 0 ? part?.section.id : undefined;
    };
    scroll.addEventListener("scroll", track, { passive: true });
    const size = new ResizeObserver(track);
    size.observe(scroll.querySelector(".study"));
    size.observe(scroll);
    track();
    return () => {
      size.disconnect();
      scroll.removeEventListener("scroll", track);
    };
  }, [c, scroller]);

  useEffect(() => {
    document.title = `${project.title} | ${profile.name}`;
    return () => {
      document.title = `${profile.name} | ${profile.role}`;
    };
  }, [project]);

  useLayoutEffect(() => {
    const study = scroller.current.querySelector(".study");
    scroller.current.scrollTo(0, 0);
    // Following a second link to this project can change only the fragment.
    let stop;
    const follow = () => {
      stop?.();
      const target = document.getElementById(location.hash.slice(1));
      if (!study.contains(target)) return;
      revealChapter(target);
      stop = alignInitialAnchor(study);
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => {
      window.removeEventListener("hashchange", follow);
      stop?.();
    };
  }, [project, scroller]);

  const address = (id, share = false) => {
    const diagram = scroller.current.querySelector(".arch")?.dataset;
    return studyAddress(id, diagram?.component, share ? diagram?.step : null);
  };
  const jump = (id) => {
    const target = scroller.current.querySelector("#" + id);
    if (!target) return;
    window.history.replaceState(window.history.state, "", address(id));
    revealChapter(target);
    target.scrollIntoView({
      block: "start",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };
  return (
    <dialog
      ref={scroller}
      onCancel={onCancel}
      aria-label={project.title + (c ? " case study" : " project blueprint")}
      className="case-sheet fixed inset-0 z-50 overflow-y-auto bg-night outline-none"
    >
      <div className="reader-bar">
        <div className="shell">
          <button type="button" onClick={onClose}>
            <ArrowLeft size={18} /> All work
          </button>
          <span className={c ? undefined : "guide-crumb"}>
            <span className="reader-name">{profile.name} &nbsp; / &nbsp; </span>
            {project.title}
          </span>
          {c && (
            <label className="choose-chapter">
              Sections <ChevronDown size={15} />
              <select aria-label="Jump to a section" value="" onChange={(event) => jump(event.target.value)}>
                <option value="" disabled>
                  Sections
                </option>
                {chapters.map(([id, title]) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="reader-actions">
            <a href={"mailto:" + profile.email} aria-label="Email David Antwi" title="Email David Antwi">
              <Mail size={17} aria-hidden="true" />
              <span>Email</span>
            </a>
            <a
              href={profile.resume}
              aria-label="David Antwi’s resume"
              title="Resume (PDF)"
              target="_blank"
              rel="noreferrer"
            >
              <FileText size={17} aria-hidden="true" />
              <span>Resume</span>
            </a>
            <CopyLink getAddress={() => address(c ? currentSection.current : "architecture", true)} />
          </div>
        </div>
        {c && <i ref={ruler} aria-hidden="true" className="reading-progress" />}
      </div>
      <article className="shell study">
        {c ? (
          <FullStudy project={project} progress={progress} jump={jump} />
        ) : (
          <Guide project={project} progress={progress} jump={jump} />
        )}
        <nav
          className="mt-6 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
          aria-label={c ? "More case studies" : "More project blueprints"}
        >
          {prev && (
            <button
              type="button"
              onClick={() => navigate(`/work/${prev.slug}`, { replace: true })}
              className="panel panel-hover p-4 text-left"
            >
              <span className="label inline-flex items-center gap-2">
                <ArrowLeft size={12} aria-hidden="true" /> Previous
              </span>
              <span className="mt-1 block font-semibold text-ink">{prev.title}</span>
            </button>
          )}
          {next && (
            <button
              type="button"
              onClick={() => navigate(`/work/${next.slug}`, { replace: true })}
              className="panel panel-hover p-4 text-right sm:col-start-2"
            >
              <span className="label inline-flex items-center gap-2">
                Next <ArrowRight size={12} aria-hidden="true" />
              </span>
              <span className="mt-1 block font-semibold text-ink">{next.title}</span>
            </button>
          )}
        </nav>
        <p className="mt-10 text-sm text-mute">
          <a href={`/work/${project.slug}.md`} className="text-ember mr-5">
            Read as Markdown ↗
          </a>
          Want the details?{" "}
          <a className="text-ember hover:text-gold" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </p>
      </article>
    </dialog>
  );
}
