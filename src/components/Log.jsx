import { ArrowRight, ArrowUpRight } from "lucide-react";
import { building, updated, projects } from "../data/profile.js";
import StudyLink from "./StudyLink.jsx";
import SectionHeading from "./SectionHeading.jsx";
import DrawingBoard from "./DrawingBoard";

/** Keep the illustrated experiments beside the complete list of current work. */
export default function Log() {
  if (!building.length) return null;
  return (
    <section id="now" className="py-16">
      <SectionHeading title="Building now">
        Updated {new Date(updated).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
      </SectionHeading>
      <div className="workbench">
        <div>
          <DrawingBoard />
          <a
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-ember hover:underline"
            href="#blueprints"
          >
            Browse all {projects.length} blueprints <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        <ul className="updates">
          {building.map((b) => (
            <li key={b.tag}>
              <h3>
                {b.slug ? (
                  <StudyLink slug={b.slug}>
                    {b.tag}
                    <span className="sr-only"> project</span>
                    <ArrowUpRight size={19} aria-hidden="true" />
                  </StudyLink>
                ) : (
                  b.tag
                )}
                {b.org && <span> · {b.org}</span>}
              </h3>
              <p>{b.text}</p>
              {b.previous.length > 0 && (
                <details className="earlier">
                  <summary>Earlier updates ({b.previous.length})</summary>
                  {b.previous.map((entry) => (
                    <p key={entry.date + entry.text}>
                      <time dateTime={entry.date}>{entry.date}</time> {entry.text}
                    </p>
                  ))}
                </details>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
