import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DraftingCompass, X, ScanSearch, ArrowRight, ChevronRight, ChevronLeft } from "lucide-react";
import { frameBlueprint, studyAddress } from "../lib/anchor.js";
import { messages, describeStep } from "../data/blueprint.js";
import Print from "./blueprint/Print";
import Transport from "./blueprint/Transport";
import useFlow from "./blueprint/useFlow";
import Sketch from "./blueprint/Sketch";

// The phone drawing leaves the wires free of tiny type. Name the receiving
// part and the payload here, including both halves of a split or join.
function received(spec, step) {
  const deliveries = new Map();
  for (const { to, label } of messages(spec.edges)) {
    if (!step.via.includes(label)) continue;
    if (!deliveries.has(to)) deliveries.set(to, []);
    deliveries.get(to).push(label);
  }
  return Array.from(deliveries, ([id, labels]) => (
    <span key={id}>
      {labels.join(" + ")} → {spec.nodes.find((node) => node.id === id).label}
    </span>
  ));
}

export default function ArchDiagram({ spec }) {
  const [selected, select] = useState(() => {
    if (location.hash !== "#architecture") return null;
    const key = new URLSearchParams(location.search).get("component");
    return key === "mine" || spec.nodes.some((n) => n.id === key) ? key : null;
  });
  const [hover, inspect] = useState(null);
  const details = useRef(null);
  const transferFocus = useRef(false);
  const [compact, setCompact] = useState(() => matchMedia("(max-width: 640px)").matches);
  useEffect(() => {
    const query = matchMedia("(max-width: 640px)");
    const update = () => setCompact(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const { nodes, edges, caption, trace, example } = spec;
  const board = useRef(null);
  const flow = useFlow(board, spec.flow, selected);
  const step = selected ? undefined : flow.current;
  const frames = [{ title: trace, detail: example }, ...spec.flow];
  const sharedStep = !selected && !flow.playing ? flow.step : null;
  useEffect(() => {
    if (selected || location.hash !== "#architecture") return;
    const href = studyAddress("architecture", null, sharedStep);
    if (href !== location.href) window.history.replaceState(window.history.state, "", href);
  }, [sharedStep, selected]);
  const index = nodes.findIndex((n) => n.id === selected);
  const part = nodes[index];
  const mine = selected === "mine";
  useLayoutEffect(() => {
    const panel = details.current;
    if (transferFocus.current) {
      board.current.querySelector(part ? ".trace-next" : ".trace-start")?.focus({ preventScroll: true });
      // Returning from the inspector reinstates the timeline below the
      // drawing. Keep it and its caption within reach before the next drag.
      if (!part && !mine) frameBlueprint(panel, true);
      transferFocus.current = false;
    }
    if (part || mine) frameBlueprint(panel);
  }, [part, mine]);
  const title = (id) => nodes.find((n) => n.id === id).label;
  const choose = (id) => {
    flow.pause();
    const key = selected === id ? null : id;
    select(key);
    inspect(null);
    window.history.replaceState(
      window.history.state,
      "",
      studyAddress("architecture", key, key ? null : flow.step),
    );
  };
  const related = messages(edges).filter((e) => e.from === selected || e.to === selected);
  return (
    <figure
      className="arch"
      data-component={selected}
      data-step={(!selected && flow.step) || undefined}
      data-playing={flow.playing}
    >
      <div className="blue-paper" ref={board}>
        <div className="board-head">
          <strong>
            <DraftingCompass size={17} aria-hidden="true" /> {compact ? "Blueprint" : "System blueprint"}
          </strong>
          <div role="group" aria-label="Explore components">
            <button
              type="button"
              className="trace-start"
              aria-label={selected ? "Return to flow" : "Inspect parts"}
              onClick={() => {
                transferFocus.current = true;
                choose(selected ? null : nodes[0].id);
              }}
            >
              <ScanSearch size={16} aria-hidden="true" />
              {selected ? "Flow" : compact ? "Inspect" : "Inspect parts"}
            </button>
            <button
              className="ownership"
              aria-pressed={mine}
              aria-controls="part-description"
              onClick={() => choose("mine")}
            >
              <i aria-hidden="true" /> My work
            </button>
          </div>
        </div>
        <Print
          Sketch={Sketch}
          spec={spec}
          active={selected || (!step && hover)}
          step={step}
          progress={flow.progress}
          selected={selected}
          choose={choose}
          inspect={inspect}
          compact={compact}
        />
        {!selected && <Transport flow={flow} spec={spec} frame={() => frameBlueprint(details.current)} />}
        <div className="connections" data-active={!!selected} ref={details}>
          <div id="part-description" aria-live={flow.playing ? "off" : "polite"} aria-atomic="true">
            {part ? (
              <>
                <div className="component-title">
                  <span>
                    {String(index + 1).padStart(2, "0")} / {String(nodes.length).padStart(2, "0")}
                  </span>
                  <b>{part.label}</b>
                </div>
                {part.detail && <p>{part.detail}</p>}
                <div className="ports">
                  {related.map((e) => (
                    <span key={e.label}>
                      {title(e.from)}
                      <ArrowRight aria-hidden="true" size={15} />
                      <span className="sr-only"> to </span>
                      {title(e.to)}
                      {e.label && <small> ({e.label})</small>}
                    </span>
                  ))}
                </div>
              </>
            ) : mine ? (
              <p>{spec.ownership}</p>
            ) : (
              <div className="flow-notes">
                {frames.map(({ title, detail }, i) => (
                  <div key={title} aria-hidden={i !== flow.step}>
                    <b>{title}</b>
                    {i > 0 && i === flow.step && <span className="sr-only">{describeStep(spec, step)}</span>}
                    {i > 0 && compact && (
                      <small className="flow-route" aria-hidden="true">
                        {received(spec, spec.flow[i - 1])}
                      </small>
                    )}
                    <p>{detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
          {selected && (
            <div className="trace-controls">
              {part && (
                <div role="group" aria-label="Blueprint tour">
                  <button
                    aria-label="Previous component"
                    aria-disabled={index === 0}
                    onClick={() => {
                      if (index > 0) choose(nodes[index - 1].id);
                    }}
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    className="trace-next"
                    aria-label="Next component"
                    aria-disabled={index === nodes.length - 1}
                    onClick={() => {
                      if (index < nodes.length - 1) choose(nodes[index + 1].id);
                    }}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
              <button
                aria-label="Clear diagram selection"
                onClick={() => {
                  transferFocus.current = true;
                  choose(null);
                }}
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
