import { ArrowUpRight } from "lucide-react";
import StudyLink from "../StudyLink";
import Sketch from "./Sketch";

// Prefer distinctive parts like a rover or a microphone over shared storage
// and network symbols. A search for a specific part always shows that part.
const subjects =
  "rover copter board jump campus scanner street crop week record newspaper joint castle weave painting bottles intervals key glasses globe people payment wave pin planner checks mic graph keyboard desk folder highlight gauge terrain robot book".split(
    " ",
  );

export default function BlueprintList({ rows }) {
  return (
    <div className="blue-library">
      {rows.map(({ project, component, step }) => {
        const spec = project.blueprint;
        const part = spec.nodes.find((node) => node.id === component);
        const sketch =
          part?.sketch ??
          subjects.find((kind) => spec.nodes.some((n) => n.sketch === kind)) ??
          spec.nodes[0].sketch;
        const explanation = part?.label ?? spec.flow[step - 1]?.title ?? spec.trace;
        return (
          <StudyLink
            slug={project.slug}
            key={project.slug}
            chapter={project.case || component || step ? "architecture" : undefined}
            component={component}
            step={step}
          >
            <span className="blue-icon blue-paper">
              <Sketch kind={sketch} />
            </span>
            <span>
              <small>
                {project.case?.ongoing && "Ongoing · "}
                {project.stage} · {project.year}
              </small>
              <strong>{project.title}</strong>
              <span>{explanation}</span>
            </span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </StudyLink>
        );
      })}
    </div>
  );
}
