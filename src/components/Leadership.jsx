import { ArrowRight } from "lucide-react";
import { leadership, projectBySlug } from "../data/profile.js";
import StudyLink from "./StudyLink.jsx";
import SectionHeading from "./SectionHeading.jsx";

export default function Leadership() {
  return (
    <section id="leadership" className="py-16">
      <SectionHeading id="leadership" title="Leadership" />
      <ul className="divide-y divide-line border-y border-line">
        {leadership.map((g) => (
          <li key={g.org} className="grid gap-x-8 gap-y-1 py-5 md:grid-cols-[18rem_1fr]">
            <div>
              <h3 className="font-semibold text-ink">{g.org}</h3>
              <p className="text-sm text-ember">{g.role}</p>
              <p className={`mt-1 font-mono text-xs ${g.active ? "text-mint" : "text-mute"}`}>{g.dates}</p>
            </div>
            <div>
              <p className="text-[15px] leading-relaxed text-ink/85">{g.text}</p>
              {g.projectSlug && (
                <StudyLink
                  slug={g.projectSlug}
                  className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-ember hover:text-gold"
                >
                  {projectBySlug.get(g.projectSlug).case ? "Case study" : "Blueprint"}{" "}
                  <ArrowRight size={12} aria-hidden="true" />
                </StudyLink>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
