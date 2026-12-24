"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DevLogo } from "@/components/ui/DevLogo";

export interface DevItem {
  slug: string;
  name: string;
  logo: string;
  count: number;
}

/**
 * The home page's partner developers: one row of logo cards, so the section keeps the same height however many developers are added.
 * When the cards do not fit, the row drifts slowly and loops. Hover, touch, keyboard focus or the arrows pause it. With reduced motion
 * it does not move by itself and is simply scrolled.
 */
export function DevRail({ items, head }: { items: DevItem[]; head: ReactNode }) {
  const rail = useRef<HTMLUListElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [still, setStill] = useState(true);
  const loop = overflows && !still;

  // Does one copy of the list fit in the row? Checked again when the window is resized.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const check = () => {
      const real = el.querySelectorAll<HTMLElement>("li:not([aria-hidden])");
      if (!real.length) return;
      const first = real[0];
      const end = real[real.length - 1];
      setOverflows(end.offsetLeft + end.offsetWidth - first.offsetLeft > el.clientWidth + 1);
      setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [items.length]);

  useEffect(() => {
    const el = rail.current;
    if (!el || !loop) return;
    const n = items.length;
    let pos = 0;
    let hover = false;
    let holdUntil = 0;
    let last = 0;
    let raf = 0;
    const width = () => {
      const a = el.children as HTMLCollectionOf<HTMLElement>;
      return a.length > n ? a[n].offsetLeft - a[0].offsetLeft : 0;
    };
    // The list is there three times and the middle one is the real one; the position is kept inside the middle copy.
    const wrap = (x: number) => {
      const w = width();
      if (!w || el.contains(document.activeElement)) return x;
      if (x >= 2 * w) return x - w;
      if (x < w) return x + w;
      return x;
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, t - (last || t));
      last = t;
      const r = el.getBoundingClientRect();
      if (document.hidden || r.bottom < 0 || r.top > innerHeight) return;
      if (hover || el.contains(document.activeElement) || performance.now() < holdUntil) {
        pos = el.scrollLeft;
        return;
      }
      pos = wrap(pos + (36 * dt) / 1000);
      el.scrollLeft = pos;
    };
    el.scrollLeft = width();
    pos = el.scrollLeft;
    raf = requestAnimationFrame(frame);

    const onScroll = () => {
      const x = el.scrollLeft;
      const w = wrap(x);
      if (w !== x) {
        el.scrollLeft = w;
        pos = w;
      }
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hover = true;
    };
    const leave = () => {
      hover = false;
    };
    const hold = () => {
      holdUntil = performance.now() + 3000;
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", hold);
    el.addEventListener("pointerup", hold);
    el.addEventListener("touchstart", hold, { passive: true });
    el.addEventListener("touchend", hold, { passive: true });
    el.addEventListener("wheel", hold, { passive: true });
    el.addEventListener("dv-step", hold);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", hold);
      el.removeEventListener("pointerup", hold);
      el.removeEventListener("touchstart", hold);
      el.removeEventListener("touchend", hold);
      el.removeEventListener("wheel", hold);
      el.removeEventListener("dv-step", hold);
      el.scrollLeft = 0;
    };
  }, [loop, items.length]);

  const step = (dir: number) => {
    const el = rail.current;
    const card = el?.querySelector<HTMLElement>("li");
    if (!el || !card) return;
    el.dispatchEvent(new Event("dv-step"));
    el.scrollBy({ left: dir * (card.offsetWidth + 16) * 2, behavior: still ? "auto" : "smooth" });
  };

  const card = (d: DevItem, clone: boolean, key: string) => (
    <li key={key} aria-hidden={clone || undefined}>
      <Link href={`/developers/${d.slug}`} tabIndex={clone ? -1 : undefined}>
        <span className="dl"><DevLogo name={d.name} logo={d.logo} width={120} height={48} sizes="120px" /></span>
        <span className="dn">{d.name}</span>
        <small>{d.count ? `${d.count} ${d.count === 1 ? "project" : "projects"}` : "Partner developer"}</small>
      </Link>
    </li>
  );

  return (
    <>
      <div className="dv-head">
        {head}
        {overflows ? (
          <div className="arrows">
            <button type="button" className="arrow" aria-label="Previous developers" onClick={() => step(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" className="arrow" aria-label="More developers" onClick={() => step(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
          </div>
        ) : null}
      </div>
      <ul className={overflows ? "dv-rail is-over" : "dv-rail"} ref={rail}>
        {loop ? items.map((d) => card(d, true, `a-${d.slug}`)) : null}
        {items.map((d) => card(d, false, d.slug))}
        {loop ? items.map((d) => card(d, true, `b-${d.slug}`)) : null}
      </ul>
    </>
  );
}
