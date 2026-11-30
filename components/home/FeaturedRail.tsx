"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export interface RailItem {
  slug: string;
  name: string;
  loc: string;
  type: string;
  img: string;
}

const Plus = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
);

/**
 * The featured row of the design: photo cards that drift slowly to the left and loop. The card nearest the middle opens (its name,
 * place and type appear on a card above the photo). Hover, touch, keyboard focus, the wheel or the arrows pause the drift. On touch
 * screens a tap opens a card and a second tap opens the project. With reduced motion the row does not move by itself.
 */
export function FeaturedRail({ items }: { items: RailItem[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [loop, setLoop] = useState(false);

  // With four or more projects the list is repeated three times so the row can drift and loop without a jump.
  useEffect(() => {
    setLoop(items.length >= 4 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, [items.length]);

  useEffect(() => {
    const slider = rail.current;
    if (!slider) return;
    const touch = window.matchMedia("(hover: none)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = items.length;
    const copies = loop ? 3 : 1;
    let loopW = 0;
    let pos = 0;
    let hover = false;
    let holdUntil = 0;
    let last = 0;
    let raf = 0;
    let curEl: HTMLElement | null = null;
    const fps = () => Array.from(slider.querySelectorAll<HTMLElement>(".fp"));
    const hold = (ms: number) => {
      holdUntil = performance.now() + ms;
    };
    const open = (el: HTMLElement | null | undefined) => {
      if (!el || el === curEl) return;
      curEl?.classList.remove("is-on");
      curEl = el;
      el.classList.add("is-on");
    };
    const measure = () => {
      const a = fps();
      loopW = copies > 1 && a[n] ? a[n].offsetLeft - a[0].offsetLeft : 0;
    };
    const center = () => {
      const mid = slider.scrollLeft + slider.clientWidth / 2;
      let best: HTMLElement | null = null;
      let bd = 1e9;
      for (const el of fps()) {
        const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid);
        if (d < bd) {
          bd = d;
          best = el;
        }
      }
      return best;
    };
    const wrap = (x: number) => {
      if (copies < 2 || !loopW) return x;
      if (x >= 2 * loopW) return x - loopW;
      if (x < loopW) return x + loopW;
      return x;
    };
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(64, t - (last || t));
      last = t;
      if (copies < 2 || document.hidden) return;
      const r = slider.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return; // only move while the row is on screen
      if (hover || performance.now() < holdUntil) {
        pos = slider.scrollLeft;
        return;
      }
      pos = wrap(pos + (40 * dt) / 1000);
      slider.scrollLeft = pos;
      open(center());
    };

    measure();
    slider.scrollLeft = copies > 1 ? loopW : 0;
    pos = slider.scrollLeft;
    const all = fps();
    open(copies > 1 ? center() : all[0]);
    if (copies > 1) raf = requestAnimationFrame(frame);

    const onScroll = () => {
      if (copies < 2) return;
      const x = slider.scrollLeft;
      const w = wrap(x);
      if (w !== x) {
        slider.scrollLeft = w;
        pos = w;
      }
    };
    const onEnter = () => {
      if (!touch.matches) hover = true;
    };
    const onLeave = () => {
      hover = false;
      hold(500);
    };
    const onOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".fp");
      if (el && !touch.matches) open(el);
    };
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".fp");
      if (el) {
        hold(6000);
        open(el);
      }
    };
    const down = () => hold(4000);
    const up = () => hold(2500);
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>(".fp");
      if (!el || !touch.matches) return;
      if (!el.classList.contains("is-on")) {
        e.stopPropagation();
        e.preventDefault();
        hold(6000);
        open(el);
        slider.scrollTo({ left: Math.max(0, el.offsetLeft - (slider.clientWidth - el.offsetWidth) / 2), behavior: reduce ? "auto" : "smooth" });
      }
    };
    const onResize = () => {
      const k = loopW ? (slider.scrollLeft - loopW) / loopW : 0;
      measure();
      if (copies > 1) {
        slider.scrollLeft = loopW + k * loopW;
        pos = slider.scrollLeft;
      }
    };
    const step = (dir: number) => {
      const a = fps();
      if (a.length < 2) return;
      const w = a[1].offsetLeft - a[0].offsetLeft;
      hold(3500);
      slider.scrollBy({ left: dir * w, behavior: reduce ? "auto" : "smooth" });
      setTimeout(() => open(center()), reduce ? 0 : 450);
    };
    const prev = document.getElementById("fpPrev");
    const next = document.getElementById("fpNext");
    const onPrev = () => step(-1);
    const onNext = () => step(1);

    slider.addEventListener("scroll", onScroll, { passive: true });
    slider.addEventListener("mouseenter", onEnter);
    slider.addEventListener("mouseleave", onLeave);
    slider.addEventListener("mouseover", onOver);
    slider.addEventListener("focusin", onFocus);
    slider.addEventListener("pointerdown", down);
    slider.addEventListener("pointerup", up);
    slider.addEventListener("touchstart", down, { passive: true });
    slider.addEventListener("touchend", up, { passive: true });
    slider.addEventListener("wheel", up, { passive: true });
    slider.addEventListener("click", onClick, true);
    window.addEventListener("resize", onResize);
    prev?.addEventListener("click", onPrev);
    next?.addEventListener("click", onNext);
    return () => {
      cancelAnimationFrame(raf);
      slider.removeEventListener("scroll", onScroll);
      slider.removeEventListener("mouseenter", onEnter);
      slider.removeEventListener("mouseleave", onLeave);
      slider.removeEventListener("mouseover", onOver);
      slider.removeEventListener("focusin", onFocus);
      slider.removeEventListener("pointerdown", down);
      slider.removeEventListener("pointerup", up);
      slider.removeEventListener("touchstart", down);
      slider.removeEventListener("touchend", up);
      slider.removeEventListener("wheel", up);
      slider.removeEventListener("click", onClick, true);
      window.removeEventListener("resize", onResize);
      prev?.removeEventListener("click", onPrev);
      next?.removeEventListener("click", onNext);
    };
  }, [loop, items]);

  const card = (p: RailItem, clone: boolean, key: string) => (
    <Link
      key={key}
      className="fp"
      role="listitem"
      href={`/projects/${p.slug}`}
      aria-label={`${p.name}, ${p.loc}, ${p.type}. View project`}
      {...(clone ? { "aria-hidden": true, tabIndex: -1 } : {})}
    >
      <span className="fp-card" aria-hidden="true">
        <span className="fc-t"><b>{p.name}</b><em>{p.loc}</em></span>
        <span className="fc-b">
          <span className="fc-ty"><small>Type</small><b>{p.type}</b></span>
          <span className="fc-plus"><Plus /></span>
        </span>
      </span>
      <span className="fp-img">
        {p.img ? (
          <Image src={p.img} alt={`${p.name} project visual, artistic impression`} fill sizes="(max-width: 700px) 60vw, 320px" />
        ) : (
          <div className="ph"><b>{p.name}</b><span>Project photo pending</span></div>
        )}
      </span>
      <span className="fp-cap"><b>{p.name}</b><span>{p.loc}</span><span className="ty">{p.type}</span></span>
    </Link>
  );

  return (
    <div className="fprail" id="slider" role="list" aria-label="All featured projects" ref={rail}>
      {items.map((p) => card(p, false, p.slug))}
      {loop ? [1, 2].flatMap((c) => items.map((p) => card(p, true, `${p.slug}-${c}`))) : null}
    </div>
  );
}
