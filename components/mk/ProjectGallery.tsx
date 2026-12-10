"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type Photo = { url: string; alt: string; caption?: string };

/**
 * Photo gallery of a project page: a grid of tiles (the first one large) and a full-screen viewer with
 * previous / next, a counter, a strip of thumbnails, keyboard arrows, Escape and swipe on phones.
 * Every photo of the project is in it, the cover included.
 */
export function ProjectGallery({ photos, name }: { photos: Photo[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const last = useRef<HTMLElement | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const n = photos.length;

  const show = (i: number) => {
    last.current = document.activeElement as HTMLElement;
    setOpen(i);
  };
  const close = useCallback(() => {
    setOpen(null);
    last.current?.focus();
  }, []);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + n) % n)), [n]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  // Keep the thumbnail of the current photo in view.
  useEffect(() => {
    if (open === null) return;
    document.getElementById(`pg-t${open}`)?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [open]);

  const tiles = photos.slice(0, 5);
  const more = n - tiles.length;
  const cur = open === null ? null : photos[open];

  return (
    <>
      <div className={`pg pg${Math.min(tiles.length, 5)}`}>
        {tiles.map((g, i) => (
          <button key={g.url} type="button" className="pgt" onClick={() => show(i)} aria-label={`Open photo ${i + 1} of ${n}${g.caption ? `: ${g.caption}` : ""}`}>
            <Image src={g.url} alt={g.alt} fill sizes={i === 0 ? "(max-width: 700px) 100vw, 560px" : "(max-width: 700px) 50vw, 280px"} />
            {i === tiles.length - 1 && more > 0 ? <span className="pgm">+{more} more</span> : null}
          </button>
        ))}
      </div>
      <p className="pgall">
        <button type="button" className="btn btn-k" onClick={() => show(0)}>
          View all {n} photos
        </button>
      </p>

      {cur ? (
        <div
          className="plb"
          role="dialog"
          aria-modal="true"
          aria-label={`${name} photos`}
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            touchX.current = null;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className="plb-top">
            <span className="plb-n" aria-live="polite">
              {(open ?? 0) + 1} / {n}
            </span>
            <button ref={closeBtn} type="button" className="plb-x" onClick={close} aria-label="Close photos">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
          <div className="plb-stage" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
            {n > 1 ? (
              <button type="button" className="plb-a plb-p" onClick={() => step(-1)} aria-label="Previous photo">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
            ) : null}
            <div className="plb-im">
              <Image key={cur.url} src={cur.url} alt={cur.alt} fill sizes="100vw" quality={85} priority />
            </div>
            {n > 1 ? (
              <button type="button" className="plb-a plb-nx" onClick={() => step(1)} aria-label="Next photo">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
            ) : null}
          </div>
          <p className="plb-cap">{cur.caption || cur.alt}</p>
          {n > 1 ? (
            <div className="plb-strip">
              {photos.map((g, i) => (
                <button key={g.url} id={`pg-t${i}`} type="button" className={i === open ? "on" : ""} onClick={() => setOpen(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === open}>
                  <Image src={g.url} alt="" fill sizes="96px" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </>
  );
}
