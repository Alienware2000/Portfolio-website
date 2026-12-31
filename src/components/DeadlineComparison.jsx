import { useState } from "react";

// Only offer the two deadlines David tested.
export default function DeadlineComparison({ table: { caption, columns, rows } }) {
  const [index, choose] = useState(0);
  const [, pilot, planner] = rows[index];
  const gap = (parseFloat(pilot) - parseFloat(planner)).toFixed(1);
  return (
    <figure className="deadline blue-paper">
      <figcaption className="deadline-head">
        <span>{caption}</span>
        <div role="group" aria-label={columns[0]}>
          {rows.map(([limit], i) => (
            <button type="button" key={limit} aria-pressed={index === i} onClick={() => choose(i)}>
              {limit}
            </button>
          ))}
        </div>
      </figcaption>
      <div aria-live="polite" aria-atomic="true">
        {[pilot, planner].map((rate, i) => (
          <div key={columns[i + 1]} className="deadline-rate">
            {columns[i + 1]}
            <div aria-hidden="true">
              <i style={{ width: rate }} />
            </div>
            <strong>{rate}</strong>
          </div>
        ))}
        <div className="deadline-gap">
          PPO led by <b>{gap} percentage points</b> at {rows[index][0]}.
        </div>
      </div>
    </figure>
  );
}
