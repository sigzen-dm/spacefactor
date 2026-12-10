"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export interface SceneStep {
  k: string;
  h: string;
  body: React.ReactNode;
}

/**
 * The project story: the photo stays pinned and grows as you scroll while the cards (overview, highlights) change, with a small
 * section menu on the right. With reduced motion, or no photo, it is a plain stacked list.
 */
export function ProjectScene({ img, alt, steps }: { img: string; alt: string; steps: SceneStep[] }) {
  const scene = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("static");
      return;
    }
    const cards = Array.from(el.querySelectorAll<HTMLElement>(".step"));
    const side = Array.from(el.querySelectorAll<HTMLElement>("#side a"));
    const n = cards.length;
    let last = -1;
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    const update = () => {
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, total > 0 ? -r.top / total : 0));
      el.style.setProperty("--p", p.toFixed(3));
      el.style.setProperty("--e", ease(Math.min(1, p * 4)).toFixed(3));
      const i = Math.min(n - 1, Math.floor(p * n));
      if (i !== last) {
        last = i;
        cards.forEach((c, j) => c.classList.toggle("on", j === i));
        side.forEach((a, j) => a.classList.toggle("on", j === i));
      }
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
    const handlers = side.map((a, j) => {
      const h = (e: Event) => {
        e.preventDefault();
        const top = el.getBoundingClientRect().top + window.scrollY;
        const total = el.offsetHeight - window.innerHeight;
        window.scrollTo({ top: top + total * ((j + 0.5) / n), behavior: "smooth" });
      };
      a.addEventListener("click", h);
      return h;
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      side.forEach((a, j) => a.removeEventListener("click", handlers[j]));
    };
  }, [steps.length]);

  return (
    <section className="scene" id="scene" aria-label="Project details" ref={scene}>
      <div className="sticky">
        <div className="frame">{img ? <Image src={img} alt={alt} fill sizes="100vw" quality={85} /> : null}</div>
        <nav className="side" id="side" aria-label="Project sections">
          {steps.map((s, i) => (
            <a key={s.k} href="#scene" className={i === 0 ? "on" : undefined}>{s.k}</a>
          ))}
        </nav>
        <div className="wrap steps" id="steps">
          {steps.map((s, i) => (
            <div key={s.k} className={`step${i === 0 ? " on" : ""}`}>
              <div className="card">
                <span className="kicker">{s.k}</span>
                <h2>{s.h}</h2>
                {s.body}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
