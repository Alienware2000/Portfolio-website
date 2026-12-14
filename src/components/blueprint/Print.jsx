import { useId, useMemo } from "react";
import { arrange } from "./arrange";

// Only interactive boards and social cards need the animated drawings.
const partTime = (t, start, end) => {
  const k = Math.min(1, Math.max(0, (t - start) / (end - start)));
  return k * k * (3 - 2 * k);
};

function Arrow({ id, color }) {
  return (
    <marker
      id={id}
      viewBox="0 0 8 8"
      refX="7"
      refY="4"
      markerWidth="5"
      markerHeight="5"
      orient="auto-start-reverse"
    >
      <path d="M0 0L8 4L0 8L2 4Z" fill={color} />
    </marker>
  );
}

// A normalized distance also works on the curved elbow joints, with no
// layout reads. The tail retraces the exact same path when scrubbing back.
function Signal({ d, t }) {
  if (t <= 0 || t >= 1) return null;
  return (
    <g className="in-transit" fill="none" strokeLinecap="round">
      <path
        d={d}
        pathLength="1"
        stroke="var(--signal)"
        strokeWidth="7"
        opacity=".32"
        strokeDasharray=".19 2"
        strokeDashoffset={0.19 - t}
      />
      <path
        d={d}
        pathLength="1"
        stroke="var(--signal)"
        strokeWidth="13"
        strokeDasharray=".001 2"
        strokeDashoffset={-t}
      />
      <path
        d={d}
        pathLength="1"
        stroke="#ebfff8"
        strokeWidth="5"
        strokeDasharray=".001 2"
        strokeDashoffset={-t}
      />
    </g>
  );
}

export default function Print({
  spec,
  compact = false,
  active,
  selected,
  choose,
  inspect,
  step,
  progress,
  Sketch,
}) {
  const tip = useId();
  const illustrated = Boolean(Sketch);
  const { width, height, nodeW, nodeH, wires, pos } = useMemo(
    () => arrange(spec, compact, illustrated),
    [spec, compact, illustrated],
  );
  const Node = choose ? "button" : "span";
  const mine = active === "mine";
  const related = (edge) => edge.from === active || edge.to === active;
  const near = new Set(wires.filter(related).flatMap(({ from, to }) => [from, to]));
  const routes = wires.map((w) => (w.reverse && step?.via.includes(w.reply) ? w.reverse : w));
  const pulse = routes.filter((w) => step?.via.includes(w.label));
  const from = new Set(pulse.map((w) => w.from)),
    to = new Set(pulse.map((w) => w.to));
  return (
    <span
      className={`system-print ${compact ? "vertical" : "wide"}`}
      style={{ aspectRatio: `${width}/${height}`, "--print-height": height + "px" }}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="traces"
      >
        <defs>
          <Arrow id={tip} color="#195bb1" />
          <Arrow id={tip + "-lit"} color="var(--signal)" />
        </defs>
        {routes.map((wire) => {
          const exchange = pulse.indexOf(wire);
          const sending = exchange >= 0;
          const highlight = active && !mine && related(wire);
          const mode = sending ? "sending" : highlight ? "live" : step || (active && !mine) ? "dim" : "";
          const marker = `url(#${tip}${sending || highlight ? "-lit" : ""})`;
          const duplex = illustrated && wire.reply && !sending;
          return (
            <g key={wire.label} className={mode} data-link={wire.label}>
              <path
                d={wire.d}
                className="arch-wire"
                markerEnd={marker}
                markerStart={duplex ? marker : undefined}
              />
              {!duplex && (
                <circle
                  cx={wire.x1}
                  cy={wire.y1}
                  r={compact ? 2.75 : 3.5}
                  fill={highlight || sending ? "var(--signal)" : "#1b70b4"}
                />
              )}
              {!compact && (
                <text x={wire.lx} y={wire.ly} textAnchor={wire.align}>
                  {wire.label}
                </text>
              )}
              {sending && (
                <Signal d={wire.d} t={partTime(progress, 0.11 + 0.055 * exchange, 0.55 + 0.055 * exchange)} />
              )}
            </g>
          );
        })}
      </svg>
      {spec.nodes.map(({ id, label, tech, sketch, mine: own }) => {
        const { x, y } = pos[id];
        const muted = active ? (mine ? !own : !near.has(id)) : step && !from.has(id) && !to.has(id);
        const role = from.has(id) ? "sender" : to.has(id) ? "receiver" : undefined;
        const t =
          role === "sender"
            ? partTime(progress, 0, 0.4)
            : role === "receiver"
              ? partTime(progress, 0.4, 0.83)
              : undefined;
        return (
          <Node
            key={id}
            data-node={id}
            data-flow={role}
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
                if (e.pointerType === "mouse" && !step) inspect(id);
              },
              onPointerLeave: () => inspect(null),
              "aria-pressed": selected === id,
            })}
          >
            {illustrated && (
              <span className="sketch-holder">
                <Sketch kind={sketch} t={t} />
              </span>
            )}
            <b>{label}</b>
            {tech && <small>{tech}</small>}
            {illustrated && own && <span className="sr-only">My work</span>}
          </Node>
        );
      })}
    </span>
  );
}
