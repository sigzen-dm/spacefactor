"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

export interface CatalogItem {
  slug: string;
  name: string;
  loc: string;
  status: string;
  img: string;
}

/** Horizontal rail of project photos with previous and next buttons. Native scroll-snap, so touch and keyboard scrolling work too. */
export function CatalogRail({ items }: { items: CatalogItem[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * Math.max(260, ref.current.clientWidth * 0.7), behavior: "smooth" });
  return (
    <div className="ab-rail">
      <ul ref={ref} className="ab-rail-track" tabIndex={0} aria-label="Projects Space Factor represents">
        {items.map((p) => (
          <li key={p.slug}>
            <Link className="ab-rc" href={`/projects/${p.slug}`}>
              <Image src={p.img} alt="" fill sizes="(max-width:700px) 70vw, 260px" />
              <span className="ab-rc-t"><small>{p.status} &middot; {p.loc}</small><b>{p.name}</b></span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="ab-rail-btns">
        <button type="button" onClick={() => go(-1)} aria-label="Previous projects">&larr;</button>
        <button type="button" onClick={() => go(1)} aria-label="Next projects">&rarr;</button>
      </div>
    </div>
  );
}
