"use client";

import { useState } from "react";

/**
 * The project map. Nothing is requested from Google until the visitor asks for it (brief: keep the page fast and avoid third-party calls on load).
 * The embed is a plain address search, so it needs no key.
 */
export function MapLoad({ query, label }: { query: string; label: string }) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <div className="mapload mapon">
        <iframe
          title={`Map of ${label}`}
          src={`https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    );
  }
  return (
    <div className="mapload">
      <button type="button" className="btn btn-k" onClick={() => setOn(true)}>Load map</button>
      <span>The map loads only when you ask for it, to keep the page fast.</span>
    </div>
  );
}
