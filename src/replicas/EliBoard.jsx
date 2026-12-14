import { useState } from "react";
import { CalendarDays, Mail, Utensils } from "lucide-react";
import "./EliBoard.css";

// A small, local demonstration of the matching rule in Eli's lib/identity.ts.
// Only evening start times are needed for this example. All four posts are fictional.
const posts = [
  {
    title: "Game night",
    time: "6:00 PM",
    venue: "Tsai CITY",
    source: "Campus calendar",
    Icon: CalendarDays,
    text: "Game night at Tsai CITY. Drop in at 6:00 PM for tabletop games and pizza.",
    pin: [175, 143],
  },
  {
    title: "Game night!",
    time: "6 pm",
    venue: "Tsai CITY",
    source: "Club email",
    Icon: Mail,
    text: "Bring your favorite board game to Tsai CITY at 6 pm. We’ll take care of pizza!",
    pin: [175, 143],
  },
  {
    title: "Jazz on the lawn",
    time: "7:30 PM",
    venue: "Cross Campus",
    source: "Club email",
    Icon: Mail,
    text: "Bring a blanket. The student jazz quartet starts at 7:30 PM on Cross Campus.",
    pin: [335, 319],
  },
  {
    title: "Dumpling bar",
    time: "5:00 PM",
    venue: "Commons",
    source: "Dining menu",
    Icon: Utensils,
    text: "Commons dinner special from 5:00 PM until 8:00 PM. Ginger and vegetable dumplings.",
    pin: [473, 164],
  },
];

function identity({ title, time, venue }) {
  const clean = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const [, hour, minutes = "00", suffix] = time.toLowerCase().match(/(\d+)(?::(\d+))?\s*(am|pm)/);
  return [clean(title), hour + ":" + minutes + suffix, clean(venue)].join("|");
}
const board = posts.filter((post, i) => posts.findIndex((p) => identity(p) === identity(post)) === i);

// Draw a stylized campus using a single oblique projection. The street plan
// and buildings remain static while the interactive pins change above them.
const project = (u, v, z = 0) => [315 + 0.92 * u - 0.56 * v, 275 + 0.4 * u + 0.64 * v - z];
function buildCampus() {
  const buildings = [];
  const lots = [];
  for (let i = -4; i < 4; i++) {
    for (let j = -4; j < 4; j++) {
      const x = i * 124 + 9,
        y = j * 112 + 9;
      const park = j === 0 && (i === -1 || i === 0);
      const seed = Math.abs(i * 23 + j * 71);
      lots.push(
        <g key={i + "," + j} transform={`translate(${x} ${y})`}>
          <rect
            width="106"
            height="94"
            rx="5"
            fill={park ? "#1d4c49" : "#232e42"}
            stroke="#455472"
            strokeWidth="1.2"
          />
          {park && <path d="M0 0L106 94 M0 94L106 0 M53 0V94" fill="none" stroke="#448072" strokeWidth="3" />}
        </g>,
      );
      if (park) continue;
      const block = (dx, dy, w, d, h) => {
        const p = (a, b, z = h) => project(x + dx + a, y + dy + b, z);
        const roof = ["#485879", "#354866", "#34435b", "#3d5174"][seed % 4];
        buildings.push({
          depth: p(w, d, 0)[1],
          shape: (
            <g key={x + dx + "," + (y + dy)} strokeLinejoin="round" strokeWidth="1">
              <path
                d={`M${p(0, d)} L${p(w, d)} L${p(w, d, 0)} L${p(0, d, 0)} Z`}
                fill="#202f4b"
                stroke="#111d32"
              />
              <path
                d={`M${p(w, 0)} L${p(w, d)} L${p(w, d, 0)} L${p(w, 0, 0)} Z`}
                fill="#121c2f"
                stroke="#0d1729"
              />
              <path d={`M${p(0, 0)} L${p(w, 0)} L${p(w, d)} L${p(0, d)} Z`} fill={roof} stroke="#66799b" />
              {h > 12 && (
                <path
                  d={`M${p(4, d, h - 7)} L${p(w - 4, d, h - 7)}`}
                  stroke={seed % 3 ? "#91a6cd" : "#f2c579"}
                  strokeWidth="2.5"
                  strokeDasharray="4 5"
                />
              )}
            </g>
          ),
        });
      };
      block(8, 8, 90, 22, 14 + (seed % 21));
      block(8, 34, 24, 50, 12 + (seed % 8));
      block(54, 62, 44, 22, 8 + (seed % 27));
      if (i === -1 && j === -1) block(68, 40, 19, 19, 68);
    }
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 640 538" preserveAspectRatio="none">
      <g transform="matrix(.92 .4 -.56 .64 315 275)">{lots}</g>
      {buildings.sort((a, b) => a.depth - b.depth).map((b) => b.shape)}
    </svg>
  );
}

const campus = buildCampus();

export default function EliBoard({ mode }) {
  const [raw, setRaw] = useState(false);
  const [active, setSelected] = useState(posts[0]);
  const rows = raw ? posts : board;
  const hasMatch = posts.some((p) => p !== active && identity(p) === identity(active));

  function changeMode(next) {
    setRaw(next);
    if (!next) setSelected(board.find((post) => identity(post) === identity(active)));
  }

  return (
    <div className={`eli-board eli-${mode}`}>
      <div className="eli-top">
        <b>Eli</b>
        <span>New Haven, CT</span>
        <span>Sample events</span>
      </div>
      <div className="eli-content">
        <div className="eli-map">
          {campus}
          {rows.map((post, i) => (
            <button
              type="button"
              key={post.text}
              className="eli-pin"
              aria-label={`${i + 1}. ${post.title}, ${post.source}`}
              aria-pressed={active === post}
              style={{
                left: `${(post.pin[0] / 640) * 100}%`,
                top: `${(post.pin[1] / 538) * 100}%`,
                "--offset":
                  raw && identity(post) === identity(posts[0]) ? (i === 0 ? "-105%" : "5%") : "-50%",
              }}
              onClick={() => setSelected(post)}
            >
              {i + 1}
            </button>
          ))}
          <div className="eli-source" aria-live="polite">
            <b>
              <active.Icon size={16} /> {active.source}
            </b>
            <p>{active.text}</p>
          </div>
        </div>
        <div className="eli-feed">
          <strong>On campus tonight</strong>
          <div className="eli-switch" role="group" aria-label="Match announcements">
            <button type="button" aria-pressed={raw} onClick={() => changeMode(true)}>
              Sources · {posts.length}
            </button>
            <button type="button" aria-pressed={!raw} onClick={() => changeMode(false)}>
              Board · {board.length}
            </button>
          </div>
          {rows.map((post, i) => (
            <button
              key={post.text}
              type="button"
              className="eli-row"
              aria-pressed={active === post}
              onClick={() => setSelected(post)}
            >
              <span>{i + 1}</span>
              <span>
                <b>{post.title}</b>
                <small>
                  {post.time} · {post.venue}
                </small>
              </span>
            </button>
          ))}
          <p>
            {hasMatch
              ? "Two posts share a title, start time and place. Eli keeps one pin."
              : "This post has a unique title, start time and place."}
          </p>
        </div>
      </div>
    </div>
  );
}
