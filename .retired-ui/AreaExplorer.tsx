"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Arrow } from "../ui/Icons";

export interface AreaProject {
  slug: string;
  name: string;
  locality: string | null; // locality slug
  status: "Ready to Move" | "Under Construction" | "Upcoming";
}
export interface AreaLocality {
  slug: string;
  name: string;
}

type Filter = "all" | "ready-to-move" | "under-construction";
const FILTERS: { id: Filter; label: string; match: (s: AreaProject["status"]) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "ready-to-move", label: "Ready to move", match: (s) => s === "Ready to Move" },
  { id: "under-construction", label: "Under construction", match: (s) => s === "Under Construction" },
];

/** Schematic positions on a 160 x 110 map (not to scale). */
const POS: Record<string, { x: number; y: number }> = {
  "bopal-ambli": { x: 98, y: 22 },
  "south-bopal": { x: 108, y: 46 },
  shela: { x: 84, y: 60 },
  wapa: { x: 134, y: 66 },
  sanand: { x: 28, y: 26 },
};

/**
 * "Find your area": a schematic map of West Ahmedabad. Pin size follows the number of projects, the status switch
 * re-counts every locality, and hovering or focusing a pin or a list row opens a small card with that area's projects.
 * Counts come from the project data (ERPNext in production).
 */
export function AreaExplorer({ localities, projects }: { localities: AreaLocality[]; projects: AreaProject[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const match = FILTERS.find((f) => f.id === filter)!.match;

  const rows = useMemo(
    () =>
      localities.map((l) => {
        const list = projects.filter((p) => p.locality === l.slug && match(p.status));
        return { ...l, list, count: list.length };
      }),
    [localities, projects, match],
  );
  const max = Math.max(1, ...rows.map((r) => r.count));
  const firstWith = rows.find((r) => r.count > 0)?.slug ?? rows[0]?.slug;
  const [hover, setHover] = useState<string | null>(null);
  const activeSlug = hover ?? firstWith;
  const active = rows.find((r) => r.slug === activeSlug) ?? rows[0];
  const href = (slug: string) => (filter === "all" ? `/projects-in/${slug}` : `/projects?locality=${slug}&status=${filter}`);
  const total = rows.reduce((n, r) => n + r.count, 0);

  return (
    <div className="area">
      <div className="area-map" onPointerLeave={() => setHover(null)}>
        <svg className="area-roads" viewBox="0 0 160 110" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
          <path className="rd" d="M44 104 C70 88 94 72 118 66 S150 56 158 44" />
          <path className="rd" d="M118 2 C124 26 140 58 156 108" />
          <path className="rd dash" d="M28 26 C46 34 66 48 84 60" />
          <circle className="halo" cx={POS[activeSlug ?? ""]?.x ?? 84} cy={POS[activeSlug ?? ""]?.y ?? 60} r="16" />
        </svg>
        <span className="area-road" style={{ left: "58%", top: "90%" }}>VIP Road</span>
        <span className="area-road" style={{ left: "76%", top: "8%" }}>SG Highway</span>
        <span className="area-road far" style={{ left: "5%", top: "40%" }}>Further out</span>

        {rows.map((r) => {
          const p = POS[r.slug];
          if (!p) return null;
          const size = 44 + Math.round((r.count / max) * 26);
          const on = r.slug === activeSlug;
          return (
            <Link
              key={r.slug}
              href={href(r.slug)}
              className={`pin${on ? " on" : ""}${r.count === 0 ? " zero" : ""}`}
              style={{ left: `${(p.x / 160) * 100}%`, top: `${(p.y / 110) * 100}%`, ["--sz" as string]: `${size}px` }}
              onPointerEnter={() => setHover(r.slug)}
              onFocus={() => setHover(r.slug)}
              aria-label={`${r.name}, ${r.count} project${r.count === 1 ? "" : "s"}`}
            >
              <span className="pin-dot">{r.count}</span>
              <span className="pin-name">{r.name}</span>
            </Link>
          );
        })}

        <div className="area-pop" aria-live="polite">
          <p className="pop-k">{active.count} project{active.count === 1 ? "" : "s"}{filter === "all" ? "" : ` · ${FILTERS.find((f) => f.id === filter)!.label}`}</p>
          <h3>{active.name}</h3>
          {active.list.length ? (
            <ul>{active.list.slice(0, 3).map((p) => <li key={p.slug}><Link href={`/projects/${p.slug}`}>{p.name}</Link></li>)}</ul>
          ) : (
            <p className="pop-n">No projects match this filter here yet.</p>
          )}
          <Link className="pop-go" href={href(active.slug)}>View projects in {active.name} <Arrow /></Link>
        </div>
        <span className="area-note">Schematic map, not to scale</span>
      </div>

      <div className="area-side">
        <div className="seg" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>
          ))}
        </div>
        <ul className="area-list">
          {rows.map((r) => (
            <li key={r.slug}>
              <Link
                className={`area-row${r.slug === activeSlug ? " on" : ""}`}
                href={href(r.slug)}
                onPointerEnter={() => setHover(r.slug)}
                onFocus={() => setHover(r.slug)}
              >
                <b>{r.name}</b>
                <span className="bar" aria-hidden="true"><i style={{ width: `${(r.count / max) * 100}%` }} /></span>
                <span className="cnt">{r.count > 0 ? `${r.count} project${r.count === 1 ? "" : "s"}` : "Explore"}</span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
        <Link className="lnk" href="/projects">View all {total} projects</Link>
      </div>
    </div>
  );
}
