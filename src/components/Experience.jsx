import { Plus, ArrowRight, ArrowUpRight } from "lucide-react";
import { experience, projectBySlug } from "../data/profile";
import SectionHeading from "./SectionHeading";
import StudyLink from "./StudyLink.jsx";
export default function Experience() {
  return (
    <section id="experience">
      <SectionHeading title="Experience" />
      {experience.map((job, i) => (
        <details id={job.id} key={job.org} open={i === 0}>
          <summary>
            <span>
              {job.start} — {job.end}
            </span>
            <div>
              <h3>
                {job.org}
                <small>{job.role}</small>
              </h3>
              <p className="role-highlight">{job.highlight}</p>
            </div>
            <Plus size={22} />
          </summary>
          <div className="job-body">
            <p>{job.context}</p>
            {job.url && (
              <a
                href={job.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-ember"
              >
                {new URL(job.url).hostname.replace(/^www\./, "")} <ArrowUpRight size={16} />
              </a>
            )}
            <ul>
              {job.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              {job.stack.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
            {job.projectSlug && (
              <StudyLink slug={job.projectSlug} className="inline-flex items-center gap-2 mt-4 text-ember">
                {projectBySlug.get(job.projectSlug).case ? "Case study" : "Blueprint"}{" "}
                <ArrowRight size={16} />
              </StudyLink>
            )}
          </div>
        </details>
      ))}
    </section>
  );
}
