"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Service } from "@/lib/types";

const ICON: Record<Service["icon"], string> = {
  buy: "M7 7h11l-3-3M17 17H6l3 3",
  lease: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5",
  invest: "M4 17l6-6 4 4 6-7M15 8h5v5",
  proj: "M5 21V5l7-2v18M12 8l7 2v11M8 9h1M8 13h1M15 13h1M15 17h1",
  manage: "M3 11l9-7 9 7M5 10v10h14V10M9 15l2 2 4-4",
  interior: "M5 11V8a2 2 0 012-2h10a2 2 0 012 2v3M3 13a2 2 0 014 0v2h10v-2a2 2 0 014 0v5H3zM6 18v2M18 18v2",
};

type Lit = [number, number];
function Box({ kind, w, d, h, x, y, z, lits = [] }: { kind: string; w: number; d: number; h: number; x: number; y: number; z: number; lits?: Lit[] }) {
  return (
    <div className={`box ${kind}`} style={{ "--w": `${w}em`, "--d": `${d}em`, "--h": `${h}em`, transform: `translate3d(${x}em,${-y}em,${z}em)` } as React.CSSProperties}>
      <i className="bface ft" />
      <i className="bface fb" />
      <i className="bface fl" />
      <i className="bface fr" />
      <i className="bface ff">
        {lits.map((c, i) => (
          <b key={i} className="lit" style={{ left: `calc(${c[0]} * 1.5em + .6em)`, bottom: `calc(${c[1]} * 1.7em + .6em)` }} />
        ))}
      </i>
    </div>
  );
}

/**
 * The services band: a big "Services" word and a small building that turns as the page scrolls past; the service whose column the
 * building is in front of lights up. On small screens, and with reduced motion, it is a plain list of the six services.
 */
export function ServicesScene({ services }: { services: Service[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const svs = root.current;
    if (!svs) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wide = window.matchMedia("(min-width: 1101px)");
    const cols = Array.from(svs.querySelectorAll<HTMLElement>(".svs-col"));
    const update = () => {
      if (reduce || !wide.matches) {
        svs.style.removeProperty("--p");
        cols.forEach((c) => c.classList.remove("on"));
        return;
      }
      const r = svs.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total));
      svs.style.setProperty("--p", p.toFixed(3));
      const box = svs.querySelector(".svs-stage")?.getBoundingClientRect();
      const tr = svs.querySelector(".tower")?.getBoundingClientRect();
      if (!box || !tr) return;
      const cx = tr.left + tr.width / 2 - box.left;
      const i = p > 0.03 && p < 0.97 ? Math.min(cols.length - 1, Math.max(0, Math.floor((cx / box.width) * cols.length))) : -1;
      cols.forEach((c, j) => c.classList.toggle("on", j === i));
    };
    let tick = false;
    const onScroll = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        update();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, [services.length]);

  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  return (
    <section id="services" className="svs" aria-labelledby="svsTitle" ref={root}>
      <div className="svs-sticky">
        <div className="svs-top">
          <div className="wrap svs-stage">
            <h2 className="svs-word" id="svsTitle">Services</h2>
            <div className="tower" aria-hidden="true">
              <div className="tshadow" />
              <div className="rot">
                <Box kind="pd" w={26} d={16} h={3.4} x={0} y={0} z={0} />
                <Box kind="tw" w={12} d={10} h={21} x={-4} y={3.4} z={-1} lits={[[2, 9], [5, 4], [6, 11], [1, 6], [4, 14]]} />
                <Box kind="tw" w={9} d={8} h={14.4} x={5.6} y={3.4} z={1.6} lits={[[1, 5], [4, 2], [3, 7]]} />
                <Box kind="rf" w={5} d={4} h={1.6} x={-4} y={24.4} z={-1} />
                <Box kind="rf" w={4} d={3.5} h={1.2} x={5.6} y={17.8} z={1.6} />
              </div>
            </div>
          </div>
        </div>
        <div className="svs-panel">
          <div className="wrap">
            <div className="svs-row">
              <span className="kicker" style={{ color: "#fff" }}>Support from first visit to final paperwork</span>
              <Link className="btn btn-white" href="/contact#enquire">Talk to our team</Link>
            </div>
            <div className="svs-cols">
              {services.map((s) => (
                <Link key={s.slug} className="svs-col" href={`/services/${s.slug}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[s.icon] ?? ICON.buy} /></svg>
                  <h3>{s.title}</h3>
                  <p>{s.short}</p>
                  {s.who ? <span className="who">{cap(s.who)}</span> : null}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
