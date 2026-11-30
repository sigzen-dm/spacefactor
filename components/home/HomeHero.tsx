"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export interface HeroSlide {
  slug: string;
  name: string;
  meta: string;
  img: string;
}

interface Props {
  slides: HeroSlide[];
  localities: { slug: string; name: string }[];
  types: { slug: string; label: string }[];
  statuses: { slug: string; label: string }[];
}

/** Brief 6.1: hero with the H1 and a search (locality, type, status), next to the featured projects. Search opens the Projects page filtered. */
export function HomeHero({ slides, localities, types, statuses }: Props) {
  const router = useRouter();
  const [i, setI] = useState(0);
  const cur = slides[i];

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const q = new URLSearchParams();
    for (const k of ["locality", "type", "status"]) {
      const v = String(f.get(k) ?? "");
      if (v) q.set(k, v);
    }
    router.push(`/projects${q.size ? `?${q}` : ""}`);
  }

  return (
    <div className="hero" id="top">
      <div className="wrap hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">Real estate consultancy &middot; South Bopal, Ahmedabad</span>
          <h1>
            Residential &amp; Commercial Projects in <em>Shela, South Bopal &amp; West Ahmedabad</em>
          </h1>
          <p className="sub">Browse projects from our partner developers, visit with our team, and get price details on request.</p>
          <form className="hsearch" onSubmit={onSearch} role="search" aria-label="Search projects">
            <div className="pfield">
              <label htmlFor="fLoc">Locality</label>
              <select id="fLoc" name="locality" defaultValue="">
                <option value="">All localities</option>
                {localities.map((l) => (
                  <option key={l.slug} value={l.slug}>{l.name}</option>
                ))}
              </select>
            </div>
            <div className="pfield">
              <label htmlFor="fType">Property type</label>
              <select id="fType" name="type" defaultValue="">
                <option value="">All types</option>
                {types.map((t) => (
                  <option key={t.slug} value={t.slug}>{t.label}</option>
                ))}
              </select>
            </div>
            <div className="pfield">
              <label htmlFor="fStat">Status</label>
              <select id="fStat" name="status" defaultValue="">
                <option value="">Any status</option>
                {statuses.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.label}</option>
                ))}
              </select>
            </div>
            <button className="btn" type="submit">Search</button>
          </form>
        </div>
      </div>

      {slides.length ? (
        <div className="hero-media" role="group" aria-label="Featured projects">
          <div className="hm-slides">
            {slides.map((s, k) => (
              <Image key={s.slug} className={k === i ? "on" : undefined} src={s.img} alt={`Artistic impression of ${s.name}`} fill priority={k === 0} sizes="(max-width: 900px) 100vw, 50vw" />
            ))}
          </div>
          <div className="hm-shade" aria-hidden="true" />
          <div className="hm-cap" aria-live="polite">
            <span className="hm-k">Featured project</span>
            <b>{cur.name}</b>
            <span>{cur.meta}</span>
            <Link className="hm-view" href={`/projects/${cur.slug}`} style={{ textDecoration: "none" }}>
              View project <i aria-hidden="true">&rarr;</i>
            </Link>
          </div>
          <div className="hm-bars">
            {slides.map((s, k) => (
              <button key={s.slug} type="button" className={k === i ? "on" : undefined} aria-label={`Show ${s.name}`} aria-pressed={k === i} onClick={() => setI(k)} />
            ))}
          </div>
          <span className="hm-note">Artistic impression</span>
        </div>
      ) : null}
    </div>
  );
}
