"use client";

import { useEffect, useRef, useState } from "react";

/** The bits of pdf.js this viewer uses. */
interface PdfPage {
  getViewport(o: { scale: number }): { width: number; height: number };
  render(o: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }): { promise: Promise<void> };
  cleanup?: () => boolean;
}
interface PdfDoc {
  numPages: number;
  getPage(n: number): Promise<PdfPage>;
}
/** The loading task owns the document: closing it (destroy) frees the file and stops the worker. The document itself has no destroy. */
interface PdfTask {
  promise: Promise<PdfDoc>;
  destroy(): Promise<void>;
}

/**
 * Reads the brochure inside the page: every page is drawn on a canvas, so the visitor reads it here without the browser's PDF viewer
 * (and its download button). Saving a copy goes through the enquiry form. This stops casual downloading; it cannot stop a screenshot.
 */
export function BrochureViewer({ url, onDownload }: { url: string; onDownload: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(0);
  const [ratio, setRatio] = useState(1.414);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [zoom, setZoom] = useState(1);
  const doc = useRef<PdfDoc | null>(null);
  const task = useRef<PdfTask | null>(null);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const t = pdfjs.getDocument({ url, disableRange: true }) as unknown as PdfTask;
        task.current = t;
        const d = await t.promise;
        if (dead) return;
        doc.current = d;
        const first = await d.getPage(1);
        const v = first.getViewport({ scale: 1 });
        setRatio(v.height / v.width);
        setPages(d.numPages);
        setState("ready");
      } catch {
        if (!dead) setState("error");
      }
    })();
    return () => {
      dead = true;
      doc.current = null;
      // Never let closing the reader raise an error: a failure here would replace the whole page with the error screen.
      try {
        void task.current?.destroy().catch(() => undefined);
      } catch {
        /* nothing to free */
      }
      task.current = null;
    };
  }, [url]);

  // Draw each page only when it is near the screen.
  useEffect(() => {
    const root = box.current;
    if (!root || state !== "ready") return;
    // A new zoom redraws every visible page at its new size.
    root.querySelectorAll<HTMLElement>(".bv-page").forEach((el) => el.replaceChildren());
    // gen[n] changes when page n leaves the screen area, so a drawing still in progress is dropped.
    const drawn = new Set<number>();
    const gen = new Map<number, number>();
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) {
          const el = e.target as HTMLDivElement;
          const n = Number(el.dataset.n);
          if (!e.isIntersecting) {
            // Free pages far from the screen, so a long brochure does not hold dozens of large canvases.
            if (drawn.delete(n)) {
              gen.set(n, (gen.get(n) ?? 0) + 1);
              el.replaceChildren();
            }
            continue;
          }
          if (drawn.has(n) || !doc.current) continue;
          drawn.add(n);
          const mine = gen.get(n) ?? 0;
          void (async () => {
            try {
              const page = await doc.current!.getPage(n);
              const base = page.getViewport({ scale: 1 });
              // Fix the page's shape and widest size first, then draw it at least twice as sharp as it is shown (three times at most),
              // so photos and small print stay crisp, also when zoomed in.
              el.style.setProperty("--mw", base.width > base.height ? "1180px" : "780px");
              el.style.aspectRatio = `${base.width} / ${base.height}`;
              const shown = el.clientWidth || 900;
              const sharp = Math.min(Math.max(window.devicePixelRatio || 1, 2), 3);
              const scale = Math.min((shown / base.width) * sharp, 4200 / base.width);
              const vp = page.getViewport({ scale });
              const canvas = document.createElement("canvas");
              canvas.width = Math.floor(vp.width);
              canvas.height = Math.floor(vp.height);
              const ctx = canvas.getContext("2d");
              if (!ctx) return;
              await page.render({ canvasContext: ctx, viewport: vp }).promise;
              page.cleanup?.(); // lets pdf.js drop the decoded pictures of this page; the canvas keeps the drawing
              if ((gen.get(n) ?? 0) !== mine) return;
              el.replaceChildren(canvas);
            } catch {
              drawn.delete(n);
            }
          })();
        }
      },
      { root, rootMargin: "700px 0px" },
    );
    root.querySelectorAll<HTMLDivElement>("[data-n]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [state, pages, zoom]);

  return (
    <>
      <div className="bv-bar">
        <b>Brochure</b>
        <span className="bv-zoom" role="group" aria-label="Zoom">
          <button type="button" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} disabled={zoom <= 1} aria-label="Zoom out">&minus;</button>
          <span aria-live="polite">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2, z + 0.5))} disabled={zoom >= 2} aria-label="Zoom in">+</button>
        </span>
        <button type="button" className="btn bv-dl" onClick={onDownload}>Download</button>
      </div>
      <div className="bv-pages" ref={box} style={{ "--z": zoom } as React.CSSProperties} onContextMenu={(e) => e.preventDefault()}>
        {state === "loading" ? <p className="bv-msg">Opening the brochure…</p> : null}
        {state === "error" ? <p className="bv-msg">The brochure could not be opened right now. Please try again in a moment.</p> : null}
        {state === "ready"
          ? Array.from({ length: pages }, (_, i) => <div key={i} className="bv-page" data-n={i + 1} style={{ aspectRatio: `1 / ${ratio}` }} />)
          : null}
      </div>
    </>
  );
}
