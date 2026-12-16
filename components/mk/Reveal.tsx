"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Adds the "in" class to every ".rv" element as it scrolls into view, for the fade-up of the design.
 * Filters and sorting only change the query string (the path stays the same), and the new project cards appear without a page load,
 * so the page is watched for new ".rv" elements instead of being scanned once per path. Otherwise the cards of a filtered list
 * stay invisible and the grid looks empty.
 */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const io =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const e of entries) {
                if (e.isIntersecting) {
                  e.target.classList.add("in");
                  io?.unobserve(e.target);
                }
              }
            },
            { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
          )
        : null;
    const watched = new WeakSet<Element>();
    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(".rv:not(.in)").forEach((e) => {
        if (watched.has(e)) return;
        // Anything already on screen is shown at once; the rest fades up as it scrolls into view.
        if (!io || e.getBoundingClientRect().top < vh * 0.92) {
          e.classList.add("in");
          return;
        }
        watched.add(e);
        io.observe(e);
      });
    };
    scan();
    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [pathname]);
  return null;
}
