"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export interface MapArea {
  slug: string;
  name: string;
  count: number;
  x: number | null;
  y: number | null;
  text: string;
  near: string[];
  projects: { slug: string; name: string }[];
  lead: { slug: string; name: string; img: string } | null;
}

/** Browse by locality: a list and a map with a pin per locality. The selected locality shows its projects and a photo of its newest project. */
export function LocalityMap({ areas }: { areas: MapArea[] }) {
  const [sel, setSel] = useState(0);
  const [thumbOn, setThumbOn] = useState(true);
  const a = areas[sel] ?? areas[0];

  useEffect(() => {
    setThumbOn(false);
    const t = setTimeout(() => setThumbOn(true), 160);
    return () => clearTimeout(t);
  }, [sel]);

  if (!a) return null;
  const plural = (n: number) => (n ? `${n} ${n === 1 ? "project" : "projects"}` : "Area covered");

  return (
    <section className="soft" id="localities" aria-labelledby="locTitle">
      <div className="wrap">
        <div className="s-head">
          <div>
            <span className="kicker">Localities</span>
            <h2 id="locTitle">Browse by locality</h2>
          </div>
        </div>
        <div className="lmap">
          <div className="lside">
            <h3 className="lh">Localities</h3>
            <ul className="llist">
              {areas.map((l, i) => (
                <li key={l.slug}>
                  <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>
                    <span className="ln">{l.name}</span>
                    <span className="lc">{plural(l.count)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="mapcol">
            <div className="mapwrap">
              <Image className="basemap" src="/images/map.jpg" alt="Map of West Ahmedabad showing Sanand, Shela, South Bopal and Bopal-Ambli" width={1000} height={560} sizes="(max-width: 1000px) 100vw, 760px" />
              <div className={`lrender${thumbOn && a.lead ? " on" : ""}`} aria-hidden={!a.lead}>
                {a.lead ? (
                  <Link className="lthumb" href={`/projects/${a.lead.slug}`} aria-label={`Open ${a.lead.name}`}>
                    <Image src={a.lead.img} alt="" width={240} height={160} sizes="240px" />
                    <span>{a.lead.name}</span>
                  </Link>
                ) : null}
              </div>
              <div>
                {areas.map((l, i) =>
                  l.x === null || l.y === null ? null : (
                    <button
                      key={l.slug}
                      type="button"
                      className="pin"
                      style={{ "--x": l.x, "--y": l.y } as React.CSSProperties}
                      aria-pressed={i === sel}
                      aria-label={`${l.name}, ${l.count ? `${l.count} projects` : "area covered"}`}
                      onClick={() => setSel(i)}
                    >
                      <i><b>{l.count}</b></i>
                      <span>{l.name}</span>
                    </button>
                  ),
                )}
              </div>
              <p className="mapnote">Map data &copy; OpenStreetMap contributors. Pin positions are approximate.</p>
            </div>
          </div>
          {/* Under the map, full width, so an area with many projects stays short: the names wrap side by side. */}
          <div className="lcard" aria-live="polite">
            <div className="linfo">
              <h3>{a.name}</h3>
              <p>{a.text}</p>
              {a.near.length ? <p className="lnear"><b>Near</b> {a.near.join(" · ")}</p> : null}
              {a.x === null ? <p className="lnear"><b>Map</b> Position to be confirmed</p> : null}
            </div>
            <div className="lbody">
              {a.projects.length ? (
                <>
                  <div className="lprojects">
                    {a.projects.map((p) => (
                      <Link key={p.slug} href={`/projects/${p.slug}`}>{p.name}</Link>
                    ))}
                  </div>
                  <Link className="btn btn-blue" href={`/projects-in/${a.slug}`}>Show {a.name} projects</Link>
                </>
              ) : (
                <Link className="btn btn-blue" href="/contact#enquire">Ask about {a.name}</Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
