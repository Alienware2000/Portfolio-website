import { useState } from "react";
import { Timer, MapPin, Footprints } from "lucide-react";
import DrawingBoard from "./DrawingBoard";
import "./StudyExperiment.css";

// These illustrations exercise the small piece of code discussed in the text.
// No user accounts, real locations or game assets are used.
function Plot({ label, value, max, read, marks, guide, children }) {
  const x = (i) => Math.round(26 + (468 * i) / max);
  const y = (i) => Math.round(150 - (122 * read(i)) / read(max));
  const points = Array.from({ length: max + 1 }, (_, i) => [x(i), y(i)]);
  return (
    <svg viewBox="0 0 520 178" width="100%" aria-hidden="true" className="experiment-plot">
      {guide !== undefined && (
        <path
          d={`M${x(guide)} 16V150`}
          stroke="#4185bd"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          fill="none"
        />
      )}
      <path d="M26 14V150H494" fill="none" stroke="#89afd2" strokeWidth="1.4" />
      {points.map(([a, b], i) => (
        <line
          key={i}
          x1={a}
          x2={a}
          y1={b}
          y2="149"
          stroke={i <= value ? "#4e93da" : "#a6c6e4"}
          strokeWidth={Math.min(12, 230 / max)}
        />
      ))}
      <circle cx={x(value)} cy={y(value)} r="7" stroke="#0b624f" strokeWidth="3" fill="#c0f7d4" />
      {marks.map((n) => (
        <text key={n} x={x(n)} y="171" textAnchor="middle">
          {n}
        </text>
      ))}
      <text x="40" y="24">
        {label}
      </text>
      {children}
    </svg>
  );
}

function Example({ icon, title, label, unit, max, start, display, explain, children }) {
  const Icon = icon;
  const [value, setValue] = useState(start);
  return (
    <figure className="blue-paper example">
      <div className="board-head">
        <strong>
          <Icon size={18} aria-hidden="true" />
          {title}
        </strong>
        <output aria-live="off">{display(value)}</output>
      </div>
      {children(value)}
      <label className="rover-scrub">
        {label}
        <input
          type="range"
          min="0"
          max={max}
          value={value}
          step={1}
          onChange={(e) => setValue(Number(e.target.value))}
          style={{ "--distance": (value * 100) / max + "%" }}
          aria-valuetext={`${value} ${unit}. ${display(value)}. ${explain(value)}`}
        />
        <span aria-hidden="true">
          {value} {unit}
        </span>
      </label>
      <figcaption>{explain(value)}</figcaption>
    </figure>
  );
}

// The 30-minute example includes the first focus milestone. Longer sessions
// have additional thresholds, and achievements are awarded separately.
function Focus() {
  const xp = (n) => (n < 15 ? 0 : Math.round(n * 0.6) + (n === 30 ? 5 : 0));
  return (
    <Example
      icon={Timer}
      title="30-minute session"
      label="Time spent"
      unit="min"
      start={15}
      max={30}
      display={(n) => xp(n) + " XP"}
      explain={(n) =>
        n < 15
          ? "Below the halfway mark, this session earns no focus XP."
          : n === 30
            ? "18 XP for time spent, plus 5 XP for reaching the 30-minute milestone."
            : `After ${n} minutes you earn ${xp(n)} XP. The rate is 0.6 XP per minute, rounded to the nearest point.`
      }
    >
      {(n) => (
        <Plot value={n} label="Focus XP" max={30} read={xp} marks={[0, 5, 10, 15, 20, 25, 30]} guide={15}>
          <text x="269" y="25">
            Halfway
          </text>
        </Plot>
      )}
    </Example>
  );
}

function Parking() {
  const score = (hours) => Math.round(100 * (1 - 0.8 ** hours));
  return (
    <Example
      icon={MapPin}
      title="Example street"
      label="Stay"
      unit="h"
      start={2}
      max={12}
      display={(n) => score(n) + " / 100"}
      explain={(n) =>
        `A starting score of 20 gives ${score(n)} after ${n === 1 ? "one hour" : n + " hours"}. This illustration holds the starting hour’s pattern constant for the entire stay.`
      }
    >
      {(n) => <Plot label="Relative score" value={n} max={12} read={score} marks={[0, 2, 4, 6, 8, 10, 12]} />}
    </Example>
  );
}

export default function StudyExperiment({ kind }) {
  if (kind === "focus") return <Focus />;
  if (kind === "parking") return <Parking />;
  if (kind === "rover") return <DrawingBoard subject="Rover" />;
  if (kind === "ghost") return <Replay />;
  return null;
}

// A short original drawing of one jump, a fall, then a checkpoint respawn.
// The game stores pose and direction too. Here only the position changes.
const samples = [
  [34, 106],
  [67, 77],
  [101, 56],
  [134, 45],
  [167, 44],
  [201, 53],
  [234, 73],
  [268, 102],
  [302, 142],
  [336, 190],
  [34, 106],
  [67, 77],
  [101, 56],
];
function Replay() {
  const max = (samples.length - 1) * 50;
  const frame = (t) => {
    const i = Math.floor(t / 50),
      f = (t % 50) / 50;
    const [x, y] = samples[i],
      [u, v] = samples[i + 1] || samples[i];
    const snap = Math.abs(u - x) + Math.abs(v - y) > 250;
    return { x: snap ? x : x + (u - x) * f, y: snap ? y : y + (v - y) * f, snap };
  };
  return (
    <Example
      icon={Footprints}
      title="Ghost replay"
      label="Replay time"
      unit="ms"
      max={max}
      start={225}
      display={(t) => (frame(t).snap ? "Hold" : t === 500 ? "Respawn" : "Interpolate")}
      explain={(t) =>
        frame(t).snap
          ? "The next sample is a checkpoint. Hold the last pose until 500 ms, then jump straight there."
          : t >= 500
            ? "Back at the checkpoint. Interpolation resumes between the new samples."
            : "Each dot is a saved position, 50 ms apart in this example. Scrub past 450 ms to see how a respawn works."
      }
    >
      {(t) => {
        const { x, y } = frame(t);
        return (
          <svg className="experiment-plot" viewBox="0 0 520 218" width="100%" aria-hidden="true">
            <defs>
              <pattern id="strata" width="8" height="8" patternUnits="userSpaceOnUse">
                <path d="M0 8L8 0" stroke="#86b2d9" />
              </pattern>
            </defs>
            <path
              d="M0 108H88V218H0M372 115H520V218H372Z"
              fill="url(#strata)"
              stroke="#2c69a8"
              strokeWidth="2"
            />
            <path d="M0 108H88M372 115H520" fill="none" stroke="#15539f" strokeWidth="5" />
            <path d="M434 115V62L468 72L434 83Z" stroke="#0b6958" strokeWidth="3" fill="#20ad89" />
            <polyline
              points={samples.slice(0, 10).join(" ")}
              fill="none"
              stroke="#4684be"
              strokeDasharray="4 5"
              strokeWidth="2"
            />
            {samples.slice(0, 10).map(([a, b], i) => (
              <circle
                key={i}
                cx={a}
                cy={b}
                r="4.2"
                fill={i * 50 <= t ? "#104ea4" : "#fff"}
                stroke="#104ea4"
                strokeWidth="2"
              />
            ))}
            <g transform={`translate(${x} ${y})`} shapeRendering="crispEdges">
              <path
                d="M-6 -36H9V-33H12V-21H9V-18H-7V-21H-10V-33H-6ZM-6 -18H7V-8H5V-4H10V0H2V-6H-3V0H-10V-4H-7V-10H-14V-15H-6Z"
                fill="#113e7a"
              />
              <path d="M-5 -31H10V-25H-5Z" fill="#b5ecfc" />
              <path d="M-8 -21H7V-16H-9V-18H-21V-22H-28V-25H-17V-23H-8Z" fill="#008373" />
            </g>
          </svg>
        );
      }}
    </Example>
  );
}
