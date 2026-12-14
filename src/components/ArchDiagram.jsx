import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { DraftingCompass, X, ArrowRight, ChevronRight, ChevronLeft } from "lucide-react";
import { frameBlueprint, studyAddress } from "../lib/anchor.js";
import "./ArchDiagram.css";

// Each diagram has a three-column print and a two-column phone print. Both
// use the same component IDs, wires and ownership data. Coordinates are in
// drawing units, with HTML buttons registered over the SVG connection layer.
function arrange(spec, compact) {
  const width = compact ? 400 : 864;
  const nodeW = compact ? 158 : 200;
  const nodeH = compact ? 86 : 85;
  const gapY = compact ? 38 : 69;
  const inset = compact ? 13 : 24;
  const rows = compact ? spec.narrow : spec.grid;
  const height = rows.length * (nodeH + gapY) - gapY + inset * 2;
  const pitch = (width - 2 * inset - nodeW) / (compact ? 1 : 2);
  const pos = {};
  rows.forEach((row, j) =>
    row.split(" ").forEach((id, i) => {
      if (id !== ".")
        pos[id] = { x: inset + nodeW / 2 + i * pitch, y: inset + nodeH / 2 + j * (gapY + nodeH) };
    }),
  );
  const wires = spec.edges.map((edge) => {
    const a = pos[edge.from],
      b = pos[edge.to];
    const dx = Math.sign(b.x - a.x),
      dy = Math.sign(b.y - a.y);
    const alongRow = dy === 0;
    // Feed adjacent ports separately when several outputs meet one node.
    const offset = compact ? 30 : 78;
    const x1 = a.x + (alongRow ? (dx * nodeW) / 2 : dx * offset);
    const x2 = b.x - (alongRow ? (dx * nodeW) / 2 : dx * offset);
    const y1 = a.y + (dy * nodeH) / 2,
      y2 = b.y - (dy * nodeH) / 2;
    const mx = (x1 + x2) / 2,
      my = (y1 + y2) / 2;
    const d =
      dx && dy
        ? `M${x1} ${y1}V${my - dy * 6}Q${x1} ${my} ${x1 + dx * 6} ${my}H${x2 - dx * 6}Q${x2} ${my} ${x2} ${my + dy * 6}V${y2 - dy * 3}`
        : `M${x1} ${y1}L${x2 - dx * 3} ${y2 - dy * 3}`;
    const rightBranch =
      !dx &&
      spec.edges.some(
        (other) =>
          (edge.from === other.from && pos[other.to].x > a.x && pos[other.to].y === b.y) ||
          (edge.to === other.to && pos[other.from].x > a.x && pos[other.from].y === a.y),
      );
    return {
      ...edge,
      d,
      x1,
      y1,
      lx: mx + (dx ? 0 : rightBranch ? -11 : 11),
      ly: my + (dy && !dx ? 6 : -9),
      align: dx ? "middle" : rightBranch ? "end" : "start",
    };
  });
  return { width, height, nodeW, nodeH, wires, pos };
}

function Print({ spec, compact = false, active, selected, choose, inspect }) {
  const tip = useId();
  const { width, height, nodeW, nodeH, wires, pos } = arrange(spec, compact);
  const Node = choose ? "button" : "span";
  const mine = active === "mine";
  const related = (edge) => edge.from === active || edge.to === active;
  const near = new Set(wires.filter(related).flatMap(({ from, to }) => [from, to]));
  return (
    <span
      className={`system-print ${compact ? "vertical" : "wide"}`}
      style={{ aspectRatio: `${width}/${height}` }}
    >
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="traces">
        <defs>
          <marker id={tip} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0L8 4L0 8L2 4Z" fill="#195bb1" />
          </marker>
        </defs>
        {wires.map((wire) => (
          <g
            key={wire.from + wire.to}
            className={active && !mine ? (related(wire) ? "live" : "dim") : undefined}
          >
            <path d={wire.d} className="arch-wire" markerEnd={`url(#${tip})`} />
            <circle cx={wire.x1} cy={wire.y1} r="3.5" fill="#1b70b4" />
            {!compact && wire.label && (
              <text x={wire.lx} y={wire.ly} textAnchor={wire.align}>
                {wire.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      {spec.nodes.map(({ id, label, tech, mine: own }) => {
        const { x, y } = pos[id];
        const muted = active && (mine ? !own : !near.has(id));
        return (
          <Node
            key={id}
            style={{
              left: (x * 100) / width + "%",
              top: (y * 100) / height + "%",
              width: (nodeW * 100) / width + "%",
              height: (nodeH * 100) / height + "%",
            }}
            className={`part ${own ? "own" : ""} ${muted ? "dim" : ""}`}
            {...(choose && {
              type: "button",
              onClick: () => choose(id),
              "aria-controls": "part-description",
              onPointerMove: (e) => {
                if (e.pointerType === "mouse") inspect(id);
              },
              onPointerLeave: () => inspect(null),
              "aria-pressed": selected === id,
              "aria-label": [label, tech, own ? "My work" : ""].filter(Boolean).join(", "),
            })}
          >
            <b>{label}</b>
            {tech && <small>{tech}</small>}
          </Node>
        );
      })}
    </span>
  );
}

export function PlanPreview({ spec }) {
  return (
    <span className="blue-paper plan-preview" aria-hidden="true">
      <span className="plan-legend">
        <DraftingCompass size={16} /> System blueprint
      </span>
      <Print spec={spec} />
    </span>
  );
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
  const { nodes, edges, caption, trace } = spec;
  const index = nodes.findIndex((n) => n.id === selected);
  const part = nodes[index];
  const mine = selected === "mine";
  useLayoutEffect(() => {
    const panel = details.current;
    if (transferFocus.current) {
      panel.querySelector(part ? ".trace-next" : ".trace-start")?.focus({ preventScroll: true });
      transferFocus.current = false;
    }
    if (part || mine) frameBlueprint(panel);
  }, [part, mine]);
  const title = (id) => nodes.find((n) => n.id === id).label;
  const choose = (id) => {
    const key = selected === id ? null : id;
    select(key);
    inspect(null);
    window.history.replaceState(window.history.state, "", studyAddress("architecture", key));
  };
  const related = edges.filter((e) => e.from === selected || e.to === selected);
  return (
    <figure className="arch" data-component={selected}>
      <div className="blue-paper">
        <div className="board-head">
          <strong>
            <DraftingCompass size={17} aria-hidden="true" /> System blueprint
          </strong>
          <button
            className="ownership"
            aria-pressed={mine}
            aria-controls="part-description"
            onClick={() => choose("mine")}
          >
            <i aria-hidden="true" /> My work
          </button>
        </div>
        <Print
          spec={spec}
          active={selected || hover}
          selected={selected}
          choose={choose}
          inspect={inspect}
          compact={compact}
        />
        <div className="connections" data-active={!!selected} ref={details}>
          <div id="part-description" aria-live="polite" aria-atomic="true">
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
                    <span key={e.from + e.to}>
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
              <p>Select any part to see how it works.</p>
            )}
          </div>
          <div className="trace-controls">
            {part ? (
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
            ) : (
              !mine && (
                <button
                  className="trace-start"
                  onClick={() => {
                    transferFocus.current = true;
                    choose(nodes[0].id);
                  }}
                >
                  {trace || "Walk through it"} <ArrowRight size={16} />
                </button>
              )
            )}
            {selected && (
              <button
                aria-label="Clear diagram selection"
                onClick={() => {
                  transferFocus.current = true;
                  choose(null);
                }}
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
