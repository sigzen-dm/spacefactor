"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Adds the "in" class to every ".rv" element as it scrolls into view, for the fade-up of the design. */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".rv:not(.in)"));
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("in"));
      return;
    }
    // Anything already on screen is shown at once; the rest fades up as it scrolls into view.
    const vh = window.innerHeight;
    for (const e of els) if (e.getBoundingClientRect().top < vh * 0.92) e.classList.add("in");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.filter((e) => !e.classList.contains("in")).forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
