"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Skyline } from "../ui/Icons";
import type { FeaturedItem } from "./FeaturedGrid";

const SPEED = 40; // pixels per second

/**
 * Featured projects as a row that drifts slowly to the left by itself and loops without a jump (the list is repeated three
 * times, the copies are hidden from screen readers and the keyboard). Hovering, touching, keyboard focus, the mouse wheel or the
 * arrows pause it, and it carries on a moment after the visitor lets go. The row is a normal scrollable list, so swiping works.
 * With reduced motion it does not move by itself and the copies are hidden. Fewer than four projects: a plain scrollable row.
 */
export function FeaturedMarquee({ items }: { items: FeaturedItem[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const n = items.length;
  const loop = n >= 4;

  useEffect(() => {
    const el = rail.current;
    if (!el || !loop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let loopW = 0;
    let pos = 0;
    let hold = 0;
    let hover = false;
    let last = 0;
    let raf = 0;
    const kids = () => Array.from(el.children) as HTMLElement[];
    const measure = () => {
      const k = kids();
      loopW = k[n] ? k[n].offsetLeft - k[0].offsetLeft : 0;
    };
    const wrap = (x: number) => (x >= 2 * loopW ? x - loopW : x < loopW ? x + loopW : x);
    const holdFor = (ms: number) => {
      hold = performance.now() + ms;
    };
    measure();
    el.scrollLeft = loopW;
    pos = el.scrollLeft;

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, t - (last || t));
      last = t;
      if (document.hidden || !loopW) return;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return; // only move while the row is on screen
      if (hover || performance.now() < hold) {
        pos = el.scrollLeft;
        return;
      }
      pos = wrap(pos + (SPEED * dt) / 1000);
      el.scrollLeft = pos;
    };
    raf = requestAnimationFrame(frame);

    const onScroll = () => {
      const x = el.scrollLeft;
      const w = wrap(x);
      if (w !== x) {
        el.scrollLeft = w;
        pos = w;
      }
    };
    const fine = window.matchMedia("(hover: hover)");
    const onEnter = () => {
      if (fine.matches) hover = true;
    };
    const onLeave = () => {
      hover = false;
      holdFor(500);
    };
    const onDown = () => holdFor(4000);
    const onUp = () => holdFor(2500);
    const onFocus = () => holdFor(6000);
    const onResize = () => {
      const k = loopW ? (el.scrollLeft - loopW) / loopW : 0;
      measure();
      el.scrollLeft = loopW + k * loopW;
      pos = el.scrollLeft;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("mouseenter", onEnter);
    el.addEventListener("mouseleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("touchstart", onDown, { passive: true });
    el.addEventListener("touchend", onUp, { passive: true });
    el.addEventListener("wheel", onUp, { passive: true });
    el.addEventListener("focusin", onFocus);
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("mouseenter", onEnter);
      el.removeEventListener("mouseleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("touchstart", onDown);
      el.removeEventListener("touchend", onUp);
      el.removeEventListener("wheel", onUp);
      el.removeEventListener("focusin", onFocus);
      window.removeEventListener("resize", onResize);
    };
  }, [n, loop]);

  function step(dir: 1 | -1) {
    const el = rail.current;
    if (!el || el.children.length < 2) return;
    const a = el.children[0] as HTMLElement;
    const b = el.children[1] as HTMLElement;
    el.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: "smooth" });
    // the drift stays paused for a few seconds after the arrows are used
    el.dispatchEvent(new Event("pointerup"));
  }

  const rows = loop ? [...items.map((p) => ({ p, clone: false })), ...items.map((p) => ({ p, clone: true })), ...items.map((p) => ({ p, clone: true }))] : items.map((p) => ({ p, clone: false }));

  return (
    <div className="fm">
      <div className="fm-ctl">
        <button type="button" aria-label="Previous project" onClick={() => step(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
        <button type="button" aria-label="Next project" onClick={() => step(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      </div>
      <ul className="fm-rail" ref={rail} aria-label="Featured projects">
        {rows.map(({ p, clone }, i) => (
          <li key={`${p.slug}-${i}`} className={clone ? "clone" : undefined} aria-hidden={clone ? true : undefined}>
            <Link className="fg-card" href={`/projects/${p.slug}`} tabIndex={clone ? -1 : undefined}>
              <div className={`fg-img${p.img ? "" : " ph"}`}>
                {p.img ? <Image src={p.img} alt={clone ? "" : `${p.name} – project visual`} fill sizes="(max-width:760px) 82vw, 380px" /> : <Skyline />}
              </div>
              <div className="fg-bd">
                <h3>{p.name}</h3>
                <p className="fg-loc">{p.loc}</p>
                {p.mark ? <p className="fg-mark">{p.mark}</p> : null}
                <ul className="fg-tags" aria-label="Project details">
                  <li>{p.type}</li>
                  <li>{p.status}</li>
                  <li>Price on request</li>
                </ul>
                <span className="fg-go">View project <i aria-hidden="true">&rarr;</i></span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
