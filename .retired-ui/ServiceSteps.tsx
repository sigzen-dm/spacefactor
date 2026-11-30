"use client";

import { useState } from "react";

/**
 * "How it works" as in the Anarock service pages: pill tabs, a large title with its text and an Enquire button on the left,
 * and a grid of small cards on the right. Choosing a pill or a card changes the left side. Every step stays in the page text.
 */
export function ServiceSteps({ steps }: { steps: { title: string; text: string }[] }) {
  const [on, setOn] = useState(0);
  const cur = steps[on] ?? steps[0];
  // The live API has no steps for a service, so render nothing until they are added in ERPNext.
  if (!cur) return null;
  return (
    <div className="az-steps">
      <div className="az-pills" role="tablist" aria-label="Steps">
        {steps.map((s, i) => (
          <button key={s.title} type="button" role="tab" aria-selected={on === i} className={on === i ? "on" : ""} onClick={() => setOn(i)}>{s.title}</button>
        ))}
      </div>
      <div className="az-panel">
        <div className="az-left">
          <span className="az-num" aria-hidden="true">0{on + 1}</span>
          <h3>{cur.title}</h3>
          <p>{cur.text}</p>
          <a className="az-outline" href="#enquire">Enquire now <span aria-hidden="true">&#8599;</span></a>
        </div>
        <ol className="az-cards">
          {steps.map((s, i) => (
            <li key={s.title}>
              <button type="button" className={on === i ? "on" : ""} onClick={() => setOn(i)} aria-label={`Show step ${i + 1}: ${s.title}`}>
                <b><i aria-hidden="true">0{i + 1}</i> {s.title}</b>
                <span>{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
