"use client";

import Link from "next/link";
import { useState } from "react";
import { DevLogo } from "@/components/ui/DevLogo";

export interface SpotItem {
  slug: string;
  name: string;
  logo: string;
  description: string;
  established?: number;
  count: number;
}

/**
 * The home page's partner developers, one at a time: a large logo and profile, with the names below to switch between them. All the
 * panels sit on top of each other, so the card keeps one height while switching, and the whole section stays the same size however
 * many developers there are. `total` counts every developer, including those not named here.
 */
export function DevSpotlight({ items, total }: { items: SpotItem[]; total: number }) {
  const [on, setOn] = useState(0);
  const active = Math.min(on, items.length - 1);
  return (
    <div className="dsp">
      <div className="dsp-stage">
        {items.map((d, i) => (
          <article key={d.slug} id={`dsp-${d.slug}`} className={i === active ? "dsp-panel is-on" : "dsp-panel"}>
            <div className="dsp-logo"><DevLogo name={d.name} logo={d.logo} alt={`${d.name} logo`} width={200} height={100} sizes="200px" /></div>
            <div className="dsp-text">
              <h3>{d.name}</h3>
              <p>{d.description}</p>
              <div className="dsp-foot">
                <Link className="btn btn-k" href={`/developers/${d.slug}`} aria-label={`${d.name}: view developer and projects`}>View developer</Link>
                {d.count ? <span><b>{d.count}</b> {d.count === 1 ? "project" : "projects"} listed</span> : null}
                {d.established ? <span>Since <b>{d.established}</b></span> : null}
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="dsp-names" role="group" aria-label="Choose a developer">
        {items.map((d, i) => (
          <button key={d.slug} type="button" aria-pressed={i === active} aria-controls={`dsp-${d.slug}`} onClick={() => setOn(i)}>{d.name}</button>
        ))}
        {total > items.length ? <Link className="dsp-more" href="/developers">+{total - items.length} more</Link> : null}
      </div>
    </div>
  );
}
