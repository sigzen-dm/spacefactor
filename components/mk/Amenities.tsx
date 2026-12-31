"use client";

import { useState } from "react";

export interface AmenityItem {
  name: string;
  tone: string;
  icon: string;
}

/** Amenity tiles. A long list shows the first few and a button for the rest, so the section keeps its height however many there are. */
export function Amenities({ items }: { items: AmenityItem[] }) {
  const [all, setAll] = useState(false);
  // 12 are shown on wider screens and 8 on phones (project.css), so the button is only needed past those numbers.
  const long = items.length > 12 ? "long" : items.length > 8 ? "long-sm" : "";
  return (
    <>
      <ul className={`agrid${all ? " open" : ""}`} id="amList">
        {items.map((a) => (
          <li key={a.name}><span className={`ai t-${a.tone}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={a.icon} /></svg></span><span>{a.name}</span></li>
        ))}
      </ul>
      {long ? (
        <button type="button" className={`amore ${long}`} aria-expanded={all} aria-controls="amList" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${items.length} amenities`}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </button>
      ) : null}
    </>
  );
}
