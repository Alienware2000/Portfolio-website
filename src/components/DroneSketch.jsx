import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import StudyLink from "./StudyLink";
import { cases } from "../data/cases.js";

const results = cases["drone-swarm"].comparison;
const count = new Intl.NumberFormat("en-US");

// Cast rays against the drawn wall and doorway. The geometry illustrates
// sensing. The four counts, separately, are the measured flight outcomes.
const rays = Array.from({ length: 52 }, (_, i) => {
  const t = (Math.PI * 2 * i) / 52;
  const dx = Math.cos(t),
    dy = Math.sin(t);
  const x = 150,
    y = 136;
  const hit = 91 / dx;
  const inDoor = y + dy * hit > 165 && y + dy * hit < 246;
  const range = Math.min(
    (dx < 0 ? -130 : 158) / dx,
    (dy < 0 ? -113 : 153) / dy,
    dx > 0 && !inDoor ? hit : Infinity,
  );
  return [x + range * dx, y + range * dy];
});

function Quadcopter() {
  return (
    <g transform="translate(150 136)" stroke="#103f83" fill="#e7f6ff" strokeWidth="1.7">
      <path d="M-74 0H78M0 -74V78" fill="none" strokeDasharray="4 3" opacity=".54" />
      {[45, 135, 225, 315].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M-9 0L-4 -53H4L9 0Z" fill="#3375ae" />
          <circle cy="-55" r="28" fill="#e6f5ff" fillOpacity=".86" />
          <circle cy="-55" r="24" fill="none" stroke="#477fc0" strokeWidth="1" strokeDasharray="3 2" />
          <path
            d="M0 -55Q8 -79 0 -79Q-8 -79 0 -55Q-8 -31 0 -31Q8 -31 0 -55"
            transform={`rotate(${a % 4 === 1 ? 36 : 3} 0 -55)`}
            fill="#69a1cc"
          />
          <circle cy="-55" r="5" />
        </g>
      ))}
      <path d="M-28 -18H26L32 -12V12L26 18H-28Z" fill="#194f90" />
      <path d="M-12 -22H12L21 -13V13L12 22H-12L-21 13V-13Z" />
      <circle r="15" fill="#d0edff" />
      <circle r="10" fill="#114a91" />
      <circle r="4" fill="#65eaca" />
      <path d="M-4 -34L0 -40L4 -34M-4 33L0 39L4 33" fill="none" />
    </g>
  );
}

export default function DroneSketch() {
  const [brake, setBrake] = useState(true);
  const [changed, setChanged] = useState(false);
  const sweep = useId();
  const difference = results.rows.map(([, off, on]) => Math.abs(off - on));
  const col = brake ? 2 : 1;
  const total = results.rows.reduce((sum, r) => sum + r[col], 0);
  const hatch = useId();
  return (
    <>
      <div className="flight-sketch" aria-hidden="true">
        <svg viewBox="0 0 326 320" className="technical-sketch">
          <defs>
            <clipPath id={sweep}>
              <polygon points={rays.map(([x, y]) => x + "," + y).join(" ")} />
            </clipPath>
            <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 6L6 0" stroke="#377bc2" strokeWidth="1.5" />
            </pattern>
          </defs>
          <g stroke="#387fbc" fill="none">
            <path d="M20 23H308V289H20Z" />
            <path d={rays.map(([x, y]) => `M150 136L${x} ${y}`).join("")} opacity=".48" />
            {rays.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="1.8" fill="#2564b0" />
            ))}
            <path
              d="M241 23H257V165H241ZM241 246H257V289H241Z"
              stroke="#144b8c"
              strokeWidth="2"
              fill={`url(#${hatch})`}
            />
            <path d="M242 165H300M242 246A60 60 0 0 0 302 186" strokeDasharray="4 3" />
            <g className="brake-region" data-brake={brake}>
              <path d="M150 136L241 85V165Z" fill="currentColor" opacity=".21" />
              <path d="M241 85V165" stroke="currentColor" strokeWidth="4" />
              <circle cx="241" cy="165" r="6" strokeWidth="3" stroke="currentColor" fill="white" />
            </g>
          </g>
          {changed && (
            <g key={String(brake)} clipPath={`url(#${sweep})`}>
              <g className="lidar-sweep">
                <path d="M150 136L358 41L382 136Z" fill="#0f9e96" fillOpacity=".16" />
                <path d="M150 136H384" stroke="#008475" strokeWidth="2.5" />
              </g>
            </g>
          )}
          <Quadcopter />
          <path d="M187 262H212L246 216" fill="none" stroke="#306dae" strokeWidth="1.5" />
          <text x="181" y="268" textAnchor="end" className="sketch-text">
            Doorway
          </text>
        </svg>
        <div className="flight-readings">
          {results.rows.map(([label, ...counts]) => (
            <div key={label}>
              <span key={col} className={changed ? "sketch-count change" : "sketch-count"}>
                {count.format(counts[col - 1])}
              </span>
              {label}
            </div>
          ))}
        </div>
      </div>
      <div className="brake-select" role="group" aria-label="Lidar brake">
        <span>Lidar brake</span>
        {[false, true].map((on) => (
          <button
            key={String(on)}
            aria-pressed={brake === on}
            onClick={() => {
              if (on !== brake) {
                setChanged(true);
                setBrake(on);
              }
            }}
          >
            {on ? "On" : "Off"}
          </button>
        ))}
      </div>
      <figcaption>
        <strong>
          <StudyLink slug="drone-swarm" chapter="comparison">
            {count.format(total)} simulated flights per setting <ArrowUpRight size={18} />
          </StudyLink>
        </strong>
        <p aria-live="polite" aria-atomic="true">
          <span className="sr-only">
            {results.rows.map((row) => row[0] + " " + count.format(row[col])).join(". ")}.{" "}
          </span>
          {brake
            ? `With the brake on, ${difference[1]} fewer flights crashed and ${difference[0]} more reached the goal. The tradeoff was ${difference[2]} more timeouts.`
            : `With the brake off, ${difference[2]} fewer flights timed out. But ${difference[1]} more crashed and ${difference[0]} fewer reached the goal.`}
        </p>
      </figcaption>
    </>
  );
}
