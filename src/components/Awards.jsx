import { ArrowUpRight, Newspaper, Trophy } from "lucide-react";
import { achievements, projectBySlug } from "../data/profile.js";
import StudyLink from "./StudyLink.jsx";
import SectionHeading from "./SectionHeading.jsx";

export default function Awards() {
  const wins = achievements.filter((a) => a.tier === "gold");
  const others = achievements.filter((a) => a.tier !== "gold");
  return (
    <section id="awards" className="py-16">
      <SectionHeading id="awards" title="Awards" />
      <ul className="grid gap-4 sm:grid-cols-2">
        {wins.map((a, i) => (
          <li
            key={a.title + a.event}
            className={`panel flex items-center gap-4 p-4 ${i === 0 && wins.length % 2 ? "sm:col-span-2" : ""}`}
          >
            <Trophy size={22} className="shrink-0 text-gold" aria-hidden="true" />
            <div className="min-w-0">
              <p className="font-semibold text-gold">{a.title}</p>
              <p className="text-sm text-ink/85">{a.event}</p>
              <p className="mt-0.5 font-mono text-[11px] text-mute">
                {a.year} · {a.detail}
              </p>
              <div className="flex flex-wrap gap-x-4">
                {a.projectSlug && (
                  <StudyLink
                    className="mt-1 inline-flex min-h-[32px] items-center gap-1.5 text-sm font-semibold text-ember hover:underline"
                    slug={a.projectSlug}
                  >
                    {projectBySlug.get(a.projectSlug).case ? "Case study" : "Blueprint"}{" "}
                    <ArrowUpRight size={15} />
                  </StudyLink>
                )}
                {a.press && (
                  <a
                    href={a.press.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex min-h-[32px] items-center gap-1.5 text-sm font-semibold text-ember hover:underline"
                  >
                    <Newspaper size={12} aria-hidden="true" /> In the {a.press.name}
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
      <ul className="mt-8 grid gap-x-10 gap-y-3 text-sm sm:grid-cols-2">
        {others.map((a) => (
          <li key={a.title + a.event} className="flex gap-3">
            <span className="w-10 shrink-0 font-mono text-xs leading-5 text-mute">{a.year}</span>
            <span>
              {a.projectSlug ? (
                <StudyLink className="font-semibold text-ember hover:underline" slug={a.projectSlug}>
                  {a.title}
                </StudyLink>
              ) : (
                <span className="font-medium text-ink">{a.title}</span>
              )}
              <span className="text-mute">, {a.event}</span>
              {a.press && (
                <a
                  href={a.press.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 flex items-center gap-1 text-ember hover:underline"
                >
                  {a.press.name} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
