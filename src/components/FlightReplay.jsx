import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Quadcopter } from "./blueprint/Vehicles.jsx";
import { samplesPerSecond, startSeconds, targetRadiusCm, trace } from "../data/flight-trace.js";
import "./FlightReplay.css";

// Both views share a scale, origin and rotation. Only the position comes
// from a different column of the recording. Icons mark centers, not sizes.
const angle = (40 * Math.PI) / 180;
const scale = 3.45;
const c = Math.cos(angle) * scale;
const s = Math.sin(angle) * scale;
const origin = [207, 107];
function project(x, y) {
  return [origin[0] + x * c + y * s, origin[1] + x * s - y * c];
}
const tracks = [0, 2].map((i) => trace.map((row) => project(row[i], row[i + 1])));
const last = trace.length - 1;
const bookmark = Math.round((110 - startSeconds) * samplesPerSecond);
function time(index) {
  const tenths = Math.round(10 * (startSeconds + index / samplesPerSecond));
  return (
    Math.floor(tenths / 600) +
    ":" +
    String(Math.floor((tenths % 600) / 10)).padStart(2, "0") +
    "." +
    (tenths % 10)
  );
}

function Goal({ x, y, inside }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke="#06755c">
      <circle
        r={targetRadiusCm * scale}
        fill={inside ? "#b2eed1" : "#d7f5e4"}
        strokeDasharray="5 3"
        strokeWidth="2"
      />
      <path d="M0 -7V7M-7 0H7" fill="none" strokeWidth="1.6" />
    </g>
  );
}

function Dot({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="18" fill="#2575f7" opacity=".18" />
      <circle r="10" fill="#1358d0" stroke="white" strokeWidth="3" />
    </g>
  );
}

function FlightView({ index, estimated = false }) {
  const track = tracks[Number(estimated)];
  const [x, y] = track[index];
  const offset = estimated ? 2 : 0;
  const distance = Math.hypot(trace[index][offset], trace[index][offset + 1]);
  const inside = distance < targetRadiusCm;
  return (
    <div className="flight-view">
      <b>{estimated ? "Where it thought it was" : "Where it was"}</b>
      <svg viewBox="0 0 294 216" aria-hidden="true">
        <Goal x={origin[0]} y={origin[1]} inside={inside} />
        <polyline
          points={track
            .slice(0, index + 1)
            .map((p) => p.join(","))
            .join(" ")}
          stroke={estimated ? "#1360d6" : "#174778"}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={estimated ? "5 6" : undefined}
          strokeWidth="2.6"
          fill="none"
        />
        {estimated ? (
          <Dot x={x} y={y} />
        ) : (
          <Quadcopter transform={`translate(${x} ${y}) scale(.36)`} spin={index * 17} />
        )}
      </svg>
      <span data-inside={inside}>
        {distance.toFixed(1)} cm · {inside ? "inside" : "outside"}
      </span>
    </div>
  );
}

// A scale drawing, separate from the recorded flight. Turn the view so the
// nearest wall is vertical. While within 50 cm of the goal, the mean position
// error parallel to this wall was 9.7 cm and perpendicular to it was 17.2 cm.
function WallView({ corrected }) {
  const dx = 17.2 * scale;
  const dy = -9.7 * scale;
  const x = 123 + (corrected ? dx : 0);
  const y = 120 + (corrected ? dy : 0);
  const wall = 123 + 30.6 * scale;
  const radius = 18.5 * scale;
  return (
    <div className="flight-view">
      <b>{corrected ? "If the dot reached the goal" : "At the actual goal"}</b>
      <svg viewBox="0 0 294 210" aria-hidden="true">
        <rect x={wall} width="39" height="210" fill="#d2e8f8" />
        <text
          x={wall + 25}
          y="182"
          transform={`rotate(-90 ${wall + 25} 182)`}
          fontFamily="var(--mono)"
          fontSize="19"
          fill="#174778"
        >
          Wall
        </text>
        <Goal x={123} y={120} inside={corrected} />
        <circle
          cx={x}
          cy={y}
          r={radius}
          stroke="#246195"
          strokeWidth="1.5"
          fill="#4584bd"
          fillOpacity=".09"
        />
        <Quadcopter transform={`translate(${x} ${y}) rotate(45) scale(${radius / 83})`} />
        <circle
          cx="123"
          cy="120"
          r={targetRadiusCm * scale}
          stroke="#06755c"
          strokeDasharray="5 3"
          strokeWidth="2.2"
          fill="none"
        />
        <Dot x={x - dx} y={y - dy} />
        {corrected && (
          <svg x={wall} width="39" height="210" overflow="hidden">
            <circle
              cx={x - wall}
              cy={y}
              r={radius}
              fill="#c44819"
              fillOpacity=".55"
              stroke="#ac3015"
              strokeWidth="2"
            />
          </svg>
        )}
        <path d={`M${wall} 0V210`} stroke="#174778" strokeWidth="3" />
      </svg>
    </div>
  );
}

export function WallClearance({ caption }) {
  return (
    <figure className="flight-figure">
      <div className="blue-paper flight-views">
        <WallView />
        <WallView corrected />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function FlightReplay({ caption }) {
  // Preview the key moment. Play starts the whole clip unless the reader
  // paused or scrubbed to a specific sample (including that same moment).
  const [cursor, setCursor] = useState(null);
  const index = cursor ?? bookmark;
  const [playing, setPlaying] = useState(false);
  const figure = useRef(null);

  useEffect(() => {
    if (!playing) return;
    function pause() {
      setPlaying(false);
    }
    const visibility = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    });
    visibility.observe(figure.current);
    document.addEventListener("visibilitychange", pause);
    return () => {
      visibility.disconnect();
      document.removeEventListener("visibilitychange", pause);
    };
  }, [playing]);
  useEffect(() => {
    if (!playing || index >= last) return;
    const timer = setTimeout(() => {
      setCursor(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, 1000 / samplesPerSecond);
    return () => clearTimeout(timer);
  }, [index, playing]);

  const [x, y, u, v] = trace[index];
  const label =
    time(index) +
    " into the flight. Actual distance " +
    Math.hypot(x, y).toFixed(1) +
    " centimeters. Estimated distance " +
    Math.hypot(u, v).toFixed(1) +
    " centimeters.";
  return (
    <figure
      className="flight-figure flight-replay"
      aria-label="Two views of the same simulated flight"
      ref={figure}
    >
      <div className="blue-paper">
        <div className="flight-views">
          <FlightView index={index} />
          <FlightView index={index} estimated />
        </div>
        <div className="replay-controls">
          <button
            type="button"
            aria-label={playing ? "Pause flight" : index === last ? "Replay flight" : "Play flight"}
            onClick={() => {
              if (cursor === null || index === last) setCursor(0);
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Pause size={16} fill="currentColor" />
            ) : index === last ? (
              <RotateCcw size={17} />
            ) : (
              <Play size={16} fill="currentColor" />
            )}
          </button>
          <span>{time(index)}</span>
          <input
            type="range"
            min={0}
            max={last}
            step={1}
            value={index}
            aria-label="Flight time"
            aria-valuetext={label}
            onChange={(e) => {
              setPlaying(false);
              setCursor(Number(e.target.value));
            }}
          />
          <button
            type="button"
            onClick={() => {
              setCursor(null);
              setPlaying(false);
            }}
            aria-label="Return to 1:50 in the flight"
          >
            <RotateCcw size={15} aria-hidden="true" />
            1:50
          </button>
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
