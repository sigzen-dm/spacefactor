"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ServiceGraphic } from "@/components/services/ServiceGraphic";
import type { Service } from "@/lib/types";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Choose a service": a row of cards where the one in the middle is open; arrows, dots, swipe and the arrow keys move it. */
export function ServiceCarousel({ services }: { services: Service[] }) {
  const [cur, setCur] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const n = services.length;
  const go = (i: number) => setCur(((i % n) + n) % n);

  useEffect(() => {
    const set = () => setNarrow(window.innerWidth < 760);
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  useEffect(() => {
    const st = stage.current;
    if (!st) return;
    let x0: number | null = null;
    const down = (e: PointerEvent) => {
      x0 = e.clientX;
    };
    const up = (e: PointerEvent) => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) setCur((c) => (((c + (dx < 0 ? 1 : -1)) % n) + n) % n);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setCur((c) => (c + 1) % n);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setCur((c) => (c - 1 + n) % n);
      }
    };
    st.addEventListener("pointerdown", down);
    st.addEventListener("pointerup", up);
    st.addEventListener("keydown", key);
    return () => {
      st.removeEventListener("pointerdown", down);
      st.removeEventListener("pointerup", up);
      st.removeEventListener("keydown", key);
    };
  }, [n]);

  if (!n) return null;
  const s = services[cur];
  return (
    <>
      <div className="cv-stage" id="cv" tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Services" ref={stage}>
        <span className="cv-ghost" aria-hidden="true">Services</span>
        <div className="cv-track">
          {services.map((x, k) => {
            const d = k - cur;
            return (
              <article
                key={x.slug}
                className={`cc${d === 0 ? " on" : ""}${Math.abs(d) > (narrow ? 1 : 2) ? " far" : ""}`}
                style={{ "--d": d, "--ad": Math.min(Math.abs(d), 3) } as React.CSSProperties}
                aria-label={x.title}
              >
                <Link className="cc-img" href={`/services/${x.slug}`}>
                  <ServiceGraphic icon={x.icon} />
                  <span className="cc-n">{String(k + 1).padStart(2, "0")}</span>
                </Link>
                <div className="cc-t"><b>{x.title}</b>{x.who ? <small>For {x.who.toLowerCase()}</small> : null}</div>
              </article>
            );
          })}
        </div>
        <button type="button" className="cv-ar prev" aria-label="Previous service" onClick={() => go(cur - 1)}>&larr;</button>
        <button type="button" className="cv-ar next" aria-label="Next service" onClick={() => go(cur + 1)}>&rarr;</button>
      </div>
      <div className="cv-info" id="cvInfo" aria-live="polite">
        <div>
          <h3>{s.title}</h3>
          {s.includes.length ? <ul>{s.includes.slice(0, 4).map((i) => <li key={i}>{i}</li>)}</ul> : null}
        </div>
        <p>{s.short}</p>
        <Link className="btn btn-k" href={`/services/${s.slug}`}>See how it works</Link>
      </div>
      <div className="cv-dots" id="cvDots">
        {services.map((x, k) => (
          <button key={x.slug} type="button" className={k === cur ? "on" : undefined} aria-label={x.title} aria-current={k === cur ? "true" : "false"} onClick={() => go(k)} />
        ))}
      </div>
    </>
  );
}

export { cap };
