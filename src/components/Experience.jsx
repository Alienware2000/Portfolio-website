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
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-ember">
                <StudyLink slug={job.projectSlug} className="inline-flex items-center gap-2">
                  {projectBySlug.get(job.projectSlug).case ? "Case study" : "Project guide"}
                  <ArrowRight size={16} aria-hidden="true" />
                </StudyLink>
                {job.example && (
                  <StudyLink
                    slug={job.projectSlug}
                    chapter={job.example.chapter}
                    className="inline-flex items-center gap-2"
                  >
                    {job.example.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </StudyLink>
                )}
              </div>
            )}
          </div>
        </details>
      ))}
    </section>
  );
}
