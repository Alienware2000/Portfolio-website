import { memo, useId, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import StudyLink from "./StudyLink";

// An illustrative 300 m terrain patch. The camera's 120 m square and its
// 15 m recenter threshold come from the simulator. The route is a diagram,
// not a track from one of the reported trials.
const side = 300;
const half = 60;
const limit = 15;
const last = 174;
const initial = 84;
const hill = (x, y, width) => Math.exp(-(x * x + y * y) / (2 * width * width));
function project(x, y) {
  const z =
    43 * hill(x - 64, y - 85, 33) +
    37 * hill(x - 223, y - 245, 36) +
    25 * hill(x - 248, y - 45, 37) +
    19 * hill(x - 290, y - 203, 21) +
    2.5 * Math.cos(y / 12) * Math.sin(x / 9);
  return [
    Math.round((197 + 0.978 * x - 0.563 * y) * 10) / 10,
    Math.round((37 + 0.316 * x + 0.494 * y - z) * 10) / 10,
  ];
}
const path = (points) => "M" + points.join("L");
function wireframe(minX, minY, extent, spacing) {
  const lines = [];
  for (let t = 0; t <= extent; t += spacing) {
    const a = [],
      b = [];
    for (let k = 0; k <= extent; k += 5) {
      a.push(project(minX + t, minY + k));
      b.push(project(minX + k, minY + t));
    }
    lines.push(path(a), path(b));
  }
  return lines.join("");
}
const surface = wireframe(0, 0, side, 10);
const edge = [
  ...Array.from({ length: 61 }, (_, i) => project(5 * i, side)),
  ...Array.from({ length: 60 }, (_, i) => project(side, side - 5 * i)),
];
const underside =
  path(edge) +
  "L" +
  [...edge]
    .reverse()
    .map(([x, y]) => [x, y + 11])
    .join("L") +
  "Z";
const route = Array.from({ length: last + 1 }, (_, n) => {
  const x = 63 + n,
    y = 206 - 0.61 * n + 16 * Math.sin(n * 0.038);
  return { x, y, p: project(x, y) };
});
const offsetFrom = (position, center) =>
  Math.max(Math.abs(center.x - position.x), Math.abs(center.y - position.y));
const points = route.map((r) => r.p);
const routeLine = path(points);
const distance = [0];
points.slice(1).forEach(([x, y], i) => {
  const [u, v] = points[i];
  distance.push(distance[i] + Math.hypot(x - u, y - v));
});

// The renderer reuses one patch while the wheels move inside the threshold.
// Keep that same behavior in the drawing, even when reversing direction.
const Square = memo(function Square({ center: { x, y }, moved }) {
  const x0 = x - half,
    y0 = y - half;
  const corners = [
    [x0, y0],
    [x0 + 120, y0],
    [x0 + 120, y0 + 120],
    [x0, y0 + 120],
  ];
  const boundary = corners.flatMap(([x, y], i) => {
    const [u, v] = corners[(i + 1) % 4];
    return Array.from({ length: 24 }, (_, n) => project(x + ((u - x) * n) / 24, y + ((v - y) * n) / 24));
  });
  const perimeter = path(boundary) + "Z";
  const [left, front] = corners[3];
  const guideX = 197 + 0.978 * left - 0.563 * front,
    guideY = 37 + 0.316 * left + 0.494 * front;
  return (
    <g className="camera-patch">
      <path d={perimeter} fill="#3787e5" fillOpacity=".16" />
      <path d={wireframe(x0, y0, 120, 10)} fill="none" stroke="#1369bc" strokeWidth="1.04" />
      <path d={perimeter} fill="none" stroke="#d4edff" strokeWidth="3.5" />
      <path d={perimeter} fill="none" stroke="#1248bd" strokeWidth="2.4" strokeDasharray="6 3" />
      <g
        transform={`translate(${guideX} ${guideY}) rotate(17.9)`}
        fill="none"
        stroke="#0b4997"
        strokeWidth="1.3"
      >
        <path d="M0 4V31M123 4V31M0 23H123M6 20L1 23L6 26M117 20L122 23L117 26" />
        <text x="61" y="29" textAnchor="middle" className="sketch-text">
          120 m
        </text>
      </g>
      {corners.map(([px, py], i) => {
        const [u, v] = project(px, py);
        return (
          <g key={i} transform={`translate(${u} ${v})`}>
            <rect x="-3" y="-3" width="6" height="6" fill="#1248bd" />
            {moved && <circle r="4" fill="none" strokeWidth="1.8" className="register" />}
          </g>
        );
      })}
    </g>
  );
});

function Rover({ step }) {
  const [x, y] = points[step];
  const [px, py] = points[Math.max(0, step - 10)];
  const [nx, ny] = points[Math.min(last, step + 10)];
  const pitch = Math.atan2(ny - py, nx - px) * 21;
  const spin = (distance[step] * 180) / (Math.PI * 9);
  return (
    <g
      className="rover-model"
      transform={`translate(${x} ${y - 10}) rotate(${pitch} 0 10)`}
      stroke="#0e407f"
      strokeLinejoin="round"
      strokeWidth="1.65"
      fill="#f6fcff"
    >
      <ellipse cy="10" rx="36" ry="9" fill="#2662af" stroke="none" opacity=".16" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${20 * s} ${s * -5})`}>
          <ellipse cx="5" cy="-1" rx="8" ry="9" fill="#12427c" />
          <path fill="#a0cee9" d="M-4 9V-9L9 -5V9Z" />
        </g>
      ))}
      <path d="M-30 -11L10 -22L30 -13V-1L-10 10L-30 1Z" fill="#a1c8eb" />
      <path d="M-30 -11L10 -22L30 -13L-10 -2Z" />
      <path d="M-10 -2V10L30 -1V-13Z" fill="#3f77ba" />
      <path d="M-26 5L-5 -1L16 -5M-5 -1v7" fill="none" strokeWidth="3" />
      <path d="M-11 -15V-30H-6V-14Z" />
      <path d="M-19 -31V-38L-3 -42L5 -38V-30L-11 -26Z" />
      <path d="M-19 -38L-11 -34L5 -38M-11 -34V-26M10 -17v-14" fill="none" />
      <path d="M-19 -11L-8 -6L17 -13L7 -17Z" fill="#286ab9" />
      <circle cx="-7" cy="-31" r="1" fill="#00a480" />
      <circle cx="1" cy="-33" r="1" fill="#00a480" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${18 * s - 4} ${7 - s * 5})`}>
          <path fill="#3562a1" d="M-9 -2L-9 -4A9 10 0 0 1 4 -14L10 -11L4 8Z" />
          <ellipse cx="4" cy="-1" rx="9" ry="10" fill="#154480" />
          <circle
            cx="4"
            cy="-1"
            r="6"
            fill="#d9f0ff"
            stroke="#79b8df"
            strokeDasharray="1.4 1.4"
            strokeWidth="2"
          />
          <path d="M-1 -1H9M4 -6V4" transform={`rotate(${spin} 4 -1)`} fill="none" stroke="#4380c6" />
          <circle cx="4" cy="-1" r="2" fill="#4672ac" />
        </g>
      ))}
    </g>
  );
}

export default function RoverSketch({ embedded = false }) {
  const [{ step, center, moved }, setPose] = useState({
    step: initial,
    center: route[initial],
    moved: false,
  });
  const drag = useRef(null);
  function move(n) {
    setPose((previous) => {
      if (previous.step === n) return previous;
      if (offsetFrom(route[n], previous.center) > limit) return { step: n, center: route[n], moved: true };
      return { ...previous, step: n };
    });
  }
  function pointerX(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    return ((event.clientX - rect.left) * 520) / rect.width;
  }
  function scrub(event) {
    if (drag.current?.id !== event.pointerId) return;
    const x = pointerX(event) - drag.current.offset;
    // The route is monotone on screen but its grade and projected step size
    // vary. Snap to the nearest sample, not a percentage of the terrain.
    let best = 0;
    for (let i = 1; i < points.length; i++) {
      if (Math.abs(points[i][0] - x) < Math.abs(points[best][0] - x)) best = i;
    }
    move(best);
  }

  const stripe = useId();
  const offset = offsetFrom(route[step], center);
  const [first, goal] = [route[0], route[last]];
  return (
    <>
      <svg
        className="technical-sketch terrain"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          const dx = pointerX(event) - points[step][0];
          drag.current = { id: event.pointerId, offset: event.target.closest(".rover-model") ? dx : 0 };
        }}
        onPointerMove={scrub}
        onPointerUp={scrub}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        viewBox="0 0 520 320"
        role="img"
        aria-label="Rover on an illustrative wireframe terrain map. The blue square shows the area rendered for its cameras."
      >
        <defs>
          <pattern id={stripe} width="5" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 6L5 0" stroke="#4d8acc" strokeWidth="1" />
          </pattern>
        </defs>
        <path d={underside} fill={`url(#${stripe})`} stroke="#4178b6" />
        <path d={surface} fill="none" stroke="#79a9d4" strokeWidth=".83" />
        <Square key={center.x} center={center} moved={moved} />
        <path d={routeLine} fill="none" stroke="#f0fcfc" strokeWidth="5" />
        <path d={routeLine} fill="none" stroke="#0d6b66" strokeWidth="2.5" strokeDasharray="6 5" />
        {step > 0 && (
          <path d={path(points.slice(0, step + 1))} fill="none" stroke="#00826c" strokeWidth="3.1" />
        )}
        <circle cx={first.p[0]} cy={first.p[1]} r="4.5" fill="white" stroke="#007369" strokeWidth="2" />
        <g transform={`translate(${goal.p})`} fill={step === last ? "#ffc648" : "#14897b"} stroke="#106963">
          <circle r="4.5" fill="#fff" strokeWidth="2" />
          <path d="M0 0V-30L18 -26L0 -20Z" strokeWidth="2" />
        </g>
        <Rover step={step} />
        <g className="sketch-text">
          <path d="M97 47H120L151 75" stroke="#347abc" strokeWidth="1.35" fill="none" />
          <circle cx="151" cy="75" r="3.2" fill="#195eaa" />
          <text x="21" y="52">
            Terrain
          </text>
          <text x="498" y="293" textAnchor="end" className="sketch-key">
            Camera window
          </text>
          <rect x="352" y="281" width="12" height="12" fill="#8dbbfd" stroke="#1e60bd" strokeWidth="2" />
        </g>
      </svg>
      <label className="rover-scrub">
        Move rover
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={step}
          style={{ "--distance": (step * 100) / last + "%" }}
          onChange={(event) => move(Number(event.target.value))}
          aria-valuetext={`${Math.round((100 * step) / last)} percent along the illustrated route. Camera offset ${Math.round(offset)} m on the farther axis.`}
        />
      </label>
      <figcaption>
        <strong>
          {embedded ? (
            "Rover camera window"
          ) : (
            <StudyLink slug="mars-rover-autonomy" chapter="decisions">
              Rover camera window <ArrowUpRight size={18} />
            </StudyLink>
          )}
        </strong>
        <p>
          Drag the rover along the route. The simulator shifts the 120 m camera window when the rover moves
          more than 15 m off center on either axis. The wheels still use the full map.
        </p>
      </figcaption>
    </>
  );
}
