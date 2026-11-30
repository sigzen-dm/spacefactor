"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Developer } from "@/lib/types";

/**
 * Partner developers as one calm line of logos that scrolls slowly. It pauses on hover or focus and with the Pause button
 * (WCAG 2.2.2), and is a static, wrapped row for prefers-reduced-motion. The repeated set is hidden from assistive tech.
 */
export function LogoMarquee({ developers, counts }: { developers: Developer[]; counts: Record<string, number> }) {
  const [paused, setPaused] = useState(false);
  const item = (d: Developer, hidden: boolean) => {
    const n = counts[d.slug] ?? 0;
    return (
      <li key={`${d.slug}${hidden ? "-b" : ""}`} aria-hidden={hidden || undefined}>
        <Link className="mq-i" href={`/developers/${d.slug}`} tabIndex={hidden ? -1 : undefined} aria-label={`${d.name}${n ? `, ${n} project${n === 1 ? "" : "s"} listed` : ""}`}>
          <Image src={d.logo} alt="" width={180} height={64} sizes="180px" style={{ width: "auto", height: "auto", maxHeight: 60 }} />
          <small>{n ? `${n} project${n === 1 ? "" : "s"}` : d.name}</small>
        </Link>
      </li>
    );
  };
  return (
    <div className={`mq${paused ? " paused" : ""}`}>
      <div className="mq-view"><ul className="mq-track">
        {developers.map((d) => item(d, false))}
        {developers.map((d) => item(d, true))}
      </ul></div>
      <button type="button" className="mq-pause" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
        {paused ? "Play" : "Pause"} scrolling
      </button>
    </div>
  );
}
