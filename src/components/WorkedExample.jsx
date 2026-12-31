import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import "./WorkedExample.css";

// One controlled comparison per explanation. The same observations and
// conclusions are available as text for readers without JavaScript.
export default function WorkedExample({ example: { question, columns, scenarios } }) {
  const [index, choose] = useState(0);
  const { rows, answer, reason } = scenarios[index];
  return (
    <figure className="worked-example blue-paper">
      <figcaption>
        <SlidersHorizontal size={17} aria-hidden="true" /> {question}
      </figcaption>
      <div role="group" aria-label={question}>
        {scenarios.map(({ label }, i) => (
          <button key={label} type="button" aria-pressed={i === index} onClick={() => choose(i)}>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <table>
          <caption className="sr-only">{scenarios[index].label} · illustrative example</caption>
          <thead>
            <tr>
              {columns.map((label) => (
                <th key={label} scope="col">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, first, last]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{first}</td>
                <td>{first === last ? last : <strong>{last}</strong>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="worked-result">
          <strong>{answer}</strong> {reason}
        </div>
      </div>
    </figure>
  );
}
