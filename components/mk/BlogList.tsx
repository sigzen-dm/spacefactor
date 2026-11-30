"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PostTeaser } from "@/lib/types";

/** The blog index: a featured guide, a category row and a grid of cards. Guides that are not published yet show "Coming soon" and do not link. */
export function BlogList({ posts, categories }: { posts: PostTeaser[]; categories: string[] }) {
  const [cat, setCat] = useState<string | null>(null);
  const list = cat ? posts.filter((p) => p.category === cat) : posts;
  const feat = list.find((p) => p.published) ?? null;
  const rest = list.filter((p) => p !== feat);

  const card = (p: PostTeaser) => {
    const inner = (
      <>
        <div className="im">{p.cover ? <Image src={p.cover} alt="" fill sizes="(max-width: 760px) 100vw, 380px" /> : null}</div>
        <span className="cat">{p.category}{p.published ? null : <span className="draft">Coming soon</span>}</span>
        <h3>{p.title}</h3>
        {p.excerpt ? <p>{p.excerpt}</p> : null}
      </>
    );
    return p.published ? (
      <Link key={p.slug || p.title} className="bc rv" href={`/blog/${p.slug}`}>{inner}</Link>
    ) : (
      <div key={p.slug || p.title} className="bc rv">{inner}</div>
    );
  };

  return (
    <>
      {feat ? (
        <section className="sec">
          <div className="wrap">
            <Link className="feat rv" href={`/blog/${feat.slug}`}>
              <div className="im">{feat.cover ? <Image src={feat.cover} alt="" fill sizes="(max-width: 900px) 100vw, 640px" priority /> : null}</div>
              <div className="tx">
                <div>
                  <span className="cat">Featured &middot; {feat.category}</span>
                  <h2>{feat.title}</h2>
                  {feat.excerpt ? <p>{feat.excerpt}</p> : null}
                </div>
                <span className="lnk">Read the guide</span>
              </div>
            </Link>
          </div>
        </section>
      ) : null}
      <section className="sec">
        <div className="wrap">
          <ul className="tags" aria-label="Blog categories">
            <li><button type="button" aria-pressed={cat === null} onClick={() => setCat(null)}>All</button></li>
            {categories.map((c) => (
              <li key={c}><button type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button></li>
            ))}
          </ul>
          {rest.length ? <div className="grid3">{rest.map(card)}</div> : <p className="note">{cat ? `No guides in ${cat} yet. They are on the way.` : "More guides are on the way."}</p>}
        </div>
      </section>
    </>
  );
}
