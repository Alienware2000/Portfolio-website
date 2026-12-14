import { useState } from "react";
import "./FlightResults.css";

const colors = ["#1955c7", "#c04425", "#c48805", "#73889f"];
const across = 80;
const count = new Intl.NumberFormat("en-US");
const delta = new Intl.NumberFormat("en-US", { signDisplay: "exceptZero" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

// Each four-unit dash is one flight. Split at row boundaries so an outcome
// only needs one path, even when it contains thousands of flights.
function squares(start, end) {
  let path = "";
  while (start < end) {
    const column = start % across;
    const length = Math.min(end - start, across - column);
    path += `M${column * 4} ${Math.floor(start / across) * 4 + 2}h${length * 4}`;
    start += length;
  }
  return path;
}

function Flights({ title, values, selected }) {
  const totals = [0];
  for (const value of values) totals.push(totals.at(-1) + value);
  const total = totals.at(-1);
  const value = values[selected];
  return (
    <div>
      <div className="flight-label">
        <strong>{title}</strong>
        <span>
          {selected === null
            ? count.format(total)
            : `${count.format(value)} · ${percent.format(value / total)}`}
        </span>
      </div>
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${across * 4} ${Math.ceil(total / across) * 4}`}
        fill="none"
        strokeWidth="3"
        strokeDasharray="3 1"
      >
        {values.map((_, i) => (
          <path
            key={i}
            d={squares(totals[i], totals[i + 1])}
            stroke={colors[i]}
            opacity={selected === null || selected === i ? 1 : 0.13}
          />
        ))}
      </svg>
    </div>
  );
}

export default function FlightResults({ comparison: { title, summary, columns, rows } }) {
  const [selected, setSelected] = useState(null);
  return (
    <section id="comparison">
      <h2>{title}</h2>
      <p>{summary}</p>
      <figure>
        <div className="flight-grid" aria-live="polite" aria-atomic="true">
          {selected !== null && <span className="sr-only">{rows[selected][0]}</span>}
          {[1, 2].map((col) => (
            <Flights
              key={col}
              title={columns[col]}
              values={rows.map((row) => row[col])}
              selected={selected}
            />
          ))}
        </div>
        <figcaption>
          <span>
            {selected === null
              ? "One square per flight. Select an outcome below to compare."
              : "One square per flight, grouped by outcome."}
          </span>
          {selected !== null && <button onClick={() => setSelected(null)}>Show all</button>}
        </figcaption>
      </figure>
      <table aria-label={title}>
        <thead>
          <tr>
            {[...columns, "Change"].map((name) => (
              <th key={name} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, before, after], i) => (
            <tr key={label} data-highlighted={i === selected}>
              <th scope="row">
                <button aria-pressed={i === selected} onClick={() => setSelected(i === selected ? null : i)}>
                  <span style={{ backgroundColor: colors[i] }} />
                  {label}
                </button>
              </th>
              <td>{count.format(before)}</td>
              <td>{count.format(after)}</td>
              <td>{delta.format(after - before)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
