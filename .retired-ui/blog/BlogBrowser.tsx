"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PostTeaser } from "@/lib/types";
import { Skyline } from "../ui/Icons";

/**
 * Blog home body: "Browse the blog" category row, one featured guide (photo with an overlapping card and a round
 * "latest" badge), then a grid of the rest with vertical category labels. Unpublished starter topics show "Coming soon".
 */
export function BlogBrowser({ posts, categories }: { posts: PostTeaser[]; categories: string[] }) {
  const [cat, setCat] = useState<string | null>(null);
  const list = cat ? posts.filter((p) => p.category === cat) : posts;
  const [feat, ...rest] = list;
  const href = (p: PostTeaser) => (p.published ? `/blog/${p.slug}` : null);

  return (
    <>
      <nav className="bl-browse" aria-label="Blog categories">
        <span className="bl-browse-k">Browse the blog:</span>
        <ul>
          <li><button type="button" aria-pressed={cat === null} onClick={() => setCat(null)}>All</button></li>
          {categories.map((c) => (
            <li key={c}><button type="button" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button></li>
          ))}
        </ul>
      </nav>

      {!feat ? (
        <p className="bl-empty">No guides in {cat} yet. They are on the way.</p>
      ) : (
        <>
          <article className="bl-feat">
            <div className="bl-feat-img">
              {feat.cover ? <Image src={feat.cover} alt="" fill sizes="(max-width:860px) 100vw, 640px" priority /> : <Skyline />}
              <span className="bl-badge" aria-hidden="true">Latest<br />guide</span>
            </div>
            <div className="bl-feat-card">
              <span className="bl-cat">{feat.category}</span>
              <h2>{feat.title}</h2>
              {feat.excerpt ? <p>{feat.excerpt}</p> : null}
              {href(feat) ? <Link className="btn" href={href(feat)!}>Read the guide</Link> : <span className="bl-soon">Coming soon</span>}
            </div>
          </article>

          {rest.length ? (
            <ul className="bl-grid">
              {rest.map((p) => {
                const inner = (
                  <>
                    <div className="bl-card-img">
                      <span className="bl-vert" aria-hidden="true">{p.category}</span>
                      <div className="bl-card-ph">
                        {p.cover ? <Image src={p.cover} alt="" fill sizes="(max-width:640px) 100vw, 360px" /> : <Skyline />}
                      </div>
                    </div>
                    <h3>{p.title}</h3>
                    {p.excerpt ? <p>{p.excerpt}</p> : null}
                    <span className="bl-more">{p.published ? "Read the guide" : "Coming soon"}</span>
                  </>
                );
                return (
                  <li key={p.slug}>
                    {href(p) ? <Link className="bl-card" href={href(p)!}>{inner}</Link> : <div className="bl-card">{inner}</div>}
                  </li>
                );
              })}
            </ul>
          ) : null}
        </>
      )}
    </>
  );
}
