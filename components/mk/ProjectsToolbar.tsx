"use client";

import { useRouter } from "next/navigation";

interface Opt {
  slug: string;
  label: string;
}
interface Props {
  localities: Opt[];
  types: Opt[];
  statuses: Opt[];
  developers: Opt[];
  configurations: string[];
  current: { locality?: string; type?: string; status?: string; developer?: string; configuration?: string; sort?: string; view?: string };
  total: number;
}

/** The sticky filter bar of the Projects page. Every change opens the same page with the new filters; filter pages canonicalise to /projects. */
export function ProjectsToolbar({ localities, types, statuses, developers, configurations, current, total }: Props) {
  const router = useRouter();
  const go = (patch: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const next = { ...current, ...patch };
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    // scroll: false keeps the visitor where they are, instead of jumping to the top and hiding the results.
    router.push(`/projects${q.size ? `?${q}` : ""}`, { scroll: false });
  };
  const sel = (id: string, label: string, key: keyof Props["current"], opts: Opt[], all: string) => (
    <div className="sel">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={current[key] ?? ""} onChange={(e) => go({ [key]: e.target.value || undefined })}>
        <option value="">{all}</option>
        {opts.map((o) => (
          <option key={o.slug} value={o.slug}>{o.label}</option>
        ))}
      </select>
    </div>
  );
  return (
    <div className="tool">
      <div className="wrap">
        <div className="tool-in">
          {sel("fl", "Locality", "locality", localities, "All")}
          {sel("ft", "Type", "type", types, "All")}
          {sel("fs", "Status", "status", statuses, "All")}
          {sel("fd", "Developer", "developer", developers, "All")}
          <div className="tool-r">
            <span className="cnt" role="status" aria-live="polite">{total} {total === 1 ? "project" : "projects"}</span>
            <div className="sel" style={{ minWidth: 130 }}>
              <label htmlFor="so">Sort</label>
              <select id="so" value={current.sort ?? ""} onChange={(e) => go({ sort: e.target.value || undefined })}>
                <option value="">Featured</option>
                <option value="newest">Newest</option>
              </select>
            </div>
            <div className="vt" role="group" aria-label="View">
              <button type="button" aria-pressed={current.view !== "list"} onClick={() => go({ view: undefined })}>Grid</button>
              <button type="button" aria-pressed={current.view === "list"} onClick={() => go({ view: "list" })}>Index</button>
            </div>
          </div>
        </div>
        {configurations.length ? (
          <div className="cfg" role="group" aria-label="Filter by configuration">
            {configurations.map((c) => (
              <button key={c} type="button" aria-pressed={current.configuration === c} onClick={() => go({ configuration: current.configuration === c ? undefined : c })}>{c}</button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
