import { useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail } from "lucide-react";
import { caseStudies, notebook, profile } from "../data/profile.js";
import XMark from "./XMark";
import Sculpture from "./Sculpture";
import Sky from "./Sky";
import StudyLink from "./StudyLink";

export default function Landing({ shot, phase, onLoaded, onReplay }) {
  const landscape = useRef(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(null);
  const mark = (i) => ({
    onPointerEnter: () => setHighlight(i),
    onPointerLeave: () => setHighlight(null),
    onFocus: () => setHighlight(i),
    onBlur: () => setHighlight(null),
    "data-current": highlight === i || undefined,
  });
  return (
    <section id="top" data-phase={phase} data-open={open}>
      <div className="stage">
        <Sky landscape={landscape} opening={phase === "loading" || phase === "reveal"} />
        <div className="shell landing">
          <div className="intro-stack">
            <div className="intro-copy" inert={open}>
              <p className="availability">
                <i aria-hidden="true" />
                {profile.status.replace("software engineering", "SWE")}
              </p>
              <h1>
                {profile.name}
                <span>.</span>
              </h1>
              <h2>
                {profile.role} <span>/</span> Yale EECS ’28
              </h2>
              <div className="summary">
                <p>{profile.tagline}</p>
                <p>
                  I interned at{" "}
                  <a href={profile.beakr} target="_blank" rel="noreferrer">
                    Beakr
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>{" "}
                  and{" "}
                  <a href={profile.synovai} target="_blank" rel="noreferrer">
                    SynovAI
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                  .
                </p>
              </div>
              <div className="actions">
                <a href="#work" className="btn btn-primary">
                  Explore work <ArrowDown size={18} />
                </a>
                <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <Github />
                </a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <Linkedin />
                </a>
                <a href={profile.x} aria-label="X" target="_blank" rel="noreferrer">
                  <XMark />
                </a>
                <a href={`mailto:${profile.email}`} aria-label="Email David">
                  <Mail />
                </a>
              </div>
            </div>
            <div className="notebook" id="notebook" inert={!open}>
              <p className="eyebrow" role="heading" aria-level="1">
                <span className="sr-only">{profile.name}’s </span>Engineering notes
              </p>
              <h2>
                Inside my
                <br />
                projects<span>.</span>
              </h2>
              {notebook.map((note, i) => (
                <StudyLink slug={note.slug} chapter="challenge" key={note.slug} {...mark(i)}>
                  <span className="note-id" aria-hidden="true">
                    0{i + 1}
                  </span>
                  <span>
                    <small>{note.project}</small>
                    {note.title}
                  </span>
                  <ArrowUpRight size={19} aria-hidden="true" />
                </StudyLink>
              ))}
              <div className="note-actions">
                <a href="#work" className="to-work">
                  Explore work <ArrowDown size={16} />
                </a>
                <a href="#notes" className="to-notes">
                  All {caseStudies.length} articles <ArrowDown size={16} />
                </a>
              </div>
            </div>
          </div>
          <Sculpture
            shot={shot}
            landscape={landscape}
            phase={phase}
            open={open}
            setOpen={setOpen}
            mark={mark}
            onLoaded={onLoaded}
            onReplay={onReplay}
          />
        </div>
      </div>
    </section>
  );
}
