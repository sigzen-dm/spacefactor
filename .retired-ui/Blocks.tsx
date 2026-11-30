import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Project } from "@/lib/types";
import { cover, locLabel, statusLabel } from "@/lib/format";
import { Breadcrumbs, type Crumb } from "./Breadcrumbs";
import { Skyline } from "./Icons";

/**
 * Light title bar at the top of every inner page: breadcrumbs, the single H1 and a short answer-first line.
 * Optional `aside` puts a graphic or collage on the right; `actions` adds buttons under the lead.
 */
export function PageHero({ crumbs, h1, lead, eyebrow, aside, actions }: { crumbs: Crumb[]; h1: string; lead?: string; eyebrow?: string; aside?: ReactNode; actions?: ReactNode }) {
  return (
    <section className="phero">
      <div className={`wrap${aside ? " phero-2" : ""}`}>
        <div>
          <Breadcrumbs items={crumbs} />
          {eyebrow ? <span className="phero-k">{eyebrow}</span> : null}
          <h1>{h1}</h1>
          {lead ? <p className="lead">{lead}</p> : null}
          {actions ? <div className="phero-acts">{actions}</div> : null}
        </div>
        {aside ? <div className="phero-aside">{aside}</div> : null}
      </div>
    </section>
  );
}

/** Project card (brief 6.2): cover, name, developer, locality, status badge, type, "Price on request", View and Enquire. */
export function ProjectCard({ p }: { p: Project }) {
  const img = cover(p);
  return (
    <article className="pc">
      <div className={`pc-media${img ? "" : " ph"}`}>
        {img ? <Image src={img} alt={`${p.name} – project visual`} fill sizes="(max-width:640px) 100vw, (max-width:1000px) 50vw, 380px" /> : (<><Skyline /><span className="ph-txt">Photo coming soon</span></>)}
        <span className={`badge${p.status === "Ready to Move" ? " ready" : ""}`}>{statusLabel(p.status)}</span>
      </div>
      <div className="pc-body">
        <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
        <ul className="pc-meta">
          <li>{locLabel(p)}</li>
          <li>{p.summary_type}{p.developer ? ` · ${p.developer.name}` : ""}</li>
        </ul>
        <p className="pc-price">Price on request</p>
        <div className="pc-actions">
          <Link className="btn" href={`/projects/${p.slug}`}>View</Link>
          <Link className="btn line" href={`/projects/${p.slug}#enquire`}>Enquire</Link>
        </div>
      </div>
    </article>
  );
}

export function ProjectGrid({ projects }: { projects: Project[] }) {
  if (!projects.length) return <p className="empty">No projects match these filters yet. Try another locality or status, or call us and we will help.</p>;
  return (
    <ul className="pgrid2">
      {projects.map((p) => (
        <li key={p.slug}><ProjectCard p={p} /></li>
      ))}
    </ul>
  );
}

export function FaqList({ faqs, open = true }: { faqs: { q: string; a: string }[]; open?: boolean }) {
  return (
    <div className="faq">
      {faqs.map((f, i) => (
        <details key={f.q} open={open && i === 0}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}
