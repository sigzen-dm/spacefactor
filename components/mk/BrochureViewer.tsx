"use client";

import { useEffect, useRef, useState } from "react";

/** The bits of pdf.js this viewer uses. */
interface PdfPage {
  getViewport(o: { scale: number }): { width: number; height: number };
  render(o: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }): { promise: Promise<void> };
}
interface PdfDoc {
  numPages: number;
  getPage(n: number): Promise<PdfPage>;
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
  const doc = useRef<PdfDoc | null>(null);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
        const d = (await pdfjs.getDocument({ url, disableRange: true }).promise) as unknown as PdfDoc;
        if (dead) { void d.destroy(); return; }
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
      void doc.current?.destroy();
      doc.current = null;
    };
  }, [url]);

  // Draw each page only when it is near the screen.
  useEffect(() => {
    const root = box.current;
    if (!root || state !== "ready") return;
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
              const scale = (el.clientWidth / base.width) * Math.min(window.devicePixelRatio || 1, 2);
              const vp = page.getViewport({ scale });
              const canvas = document.createElement("canvas");
              canvas.width = Math.floor(vp.width);
              canvas.height = Math.floor(vp.height);
              const ctx = canvas.getContext("2d");
              if (!ctx) return;
              await page.render({ canvasContext: ctx, viewport: vp }).promise;
              if ((gen.get(n) ?? 0) !== mine) return;
              el.style.aspectRatio = `${base.width} / ${base.height}`;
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
  }, [state, pages]);

  return (
    <>
      <div className="bv-bar">
        <b>Brochure</b>
        <button type="button" className="btn bv-dl" onClick={onDownload}>Download</button>
      </div>
      <div className="bv-pages" ref={box} onContextMenu={(e) => e.preventDefault()}>
        {state === "loading" ? <p className="bv-msg">Opening the brochure…</p> : null}
        {state === "error" ? <p className="bv-msg">The brochure could not be opened right now. Please try again in a moment.</p> : null}
        {state === "ready"
          ? Array.from({ length: pages }, (_, i) => <div key={i} className="bv-page" data-n={i + 1} style={{ aspectRatio: `1 / ${ratio}` }} />)
          : null}
      </div>
    </>
  );
}
