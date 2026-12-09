import Image from "next/image";
import Link from "next/link";
import { DevLogo } from "@/components/ui/DevLogo";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { cover } from "@/lib/format";
import type { Developer, Project, SiteSettings } from "@/lib/types";
import "@/app/mk/pages.css";
import { Reveal } from "./Reveal";

/** Wraps every inner page: scopes the design's page styles and starts the scroll reveal. */
export function Pages({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`mk-pages${className ? ` ${className}` : ""}`}>
      <Reveal />
      {children}
    </div>
  );
}

export interface Crumb {
  name: string;
  href?: string;
}

/** The light title bar at the top of an inner page: breadcrumb, small label, the one H1 (the part in `em` is the grey second line) and a lead. */
export function PageHead({ crumbs, eyebrow, h1, em, lead, children }: { crumbs: Crumb[]; eyebrow?: string; h1: string; em?: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="ab-head">
      <div className="wrap">
        <ol className="ab-crumb">
          {crumbs.map((c, i) => (
            <li key={c.name}>{c.href && i < crumbs.length - 1 ? <Link href={c.href}>{c.name}</Link> : <span aria-current={i === crumbs.length - 1 ? "page" : undefined}>{c.name}</span>}</li>
          ))}
        </ol>
        {eyebrow ? <span className="ab-eye">{eyebrow}</span> : null}
        <h1>
          {h1}
          {em ? <> <em>{em}</em></> : null}
        </h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {children}
      </div>
    </section>
  );
}

/** A project card: photo with a status pill, name, place and developer, chips, "Price on request" and View / Enquire. */
export function ProjectCardMk({ p }: { p: Project }) {
  const img = cover(p);
  const sub = [p.locality?.name ?? "Ahmedabad", p.developer?.name].filter(Boolean).join(" \u00b7 ");
  return (
    <article className="pc rv">
      <Link className="pc-img" href={`/projects/${p.slug}`}>
        <span className="pill">{p.status}</span>
        {img ? <Image src={img} alt={`${p.name} project visual, artistic impression`} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 380px" /> : null}
      </Link>
      <div className="pc-b">
        <h3><Link href={`/projects/${p.slug}`}>{p.name}</Link></h3>
        <p className="pc-sub">{sub}</p>
        <ul className="chips">
          <li>{p.summary_type}</li>
          {p.possession ? <li>Possession: {p.possession}</li> : null}
          {p.rera_number ? <li>RERA: {p.rera_number}</li> : null}
        </ul>
        <div className="pc-f">
          <b>Price on request</b>
          <span>
            <Link className="lnk" href={`/projects/${p.slug}`}>View</Link>
            <Link className="lnk" href={`/contact?project=${encodeURIComponent(p.name)}#enquire`}>Enquire</Link>
          </span>
        </div>
      </div>
    </article>
  );
}

const ico = (d: React.ReactNode) => <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>;

/** The "Stay in touch" band that closes most inner pages: head office, email and phone beside the message form. */
export function StayInTouch({ s, projects, services, initial }: { s: SiteSettings; projects: string[]; services: string[]; initial?: string }) {
  return (
    <section className="st" id="talk">
      <div className="wrap st-in" id="enquire">
        <div className="st-l">
          <span className="st-eye">Keep connected</span>
          <h2>Stay <em>in touch</em> with us</h2>
          <p className="st-lead">Tell us what you need and our team will call you back with project details and arrange a visit.</p>
          <ul className="st-cards">
            <li>
              <i>{ico(<><path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></>)}</i>
              <div><b>Head office</b><span>{s.address_line}, {s.address_locality} {s.postal_code}</span></div>
            </li>
            <li>
              <i>{ico(<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></>)}</i>
              <div><b>Email</b><a href={`mailto:${s.email}`}>{s.email}</a></div>
            </li>
            <li>
              <i>{ico(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />)}</i>
              <div>
                <b>Telephone</b>
                <span className="st-pills">
                  <a href={`tel:${s.phone_tel}`} data-event="call_click" aria-label={`Call ${s.phone}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg>
                    {s.phone}
                  </a>
                  <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" data-event="whatsapp_click" aria-label="Chat with us on WhatsApp">
                    <svg className="wa" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.39c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29Z" /></svg>
                    WhatsApp
                  </a>
                </span>
              </div>
            </li>
          </ul>
        </div>
        <EnquiryForm variant="st" title="Leave a message for us" intro="We reply during office hours. Your details stay with Space Factor." enquiryType="General" projects={projects} services={services} whatsapp={s.whatsapp} initial={initial} />
      </div>
    </section>
  );
}

export function Faqs({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <div className="faq">
      {faqs.map((f, i) => (
        <details key={f.q} open={i === 0}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

/** A slowly moving row of the partner developers' logos. */
export function DevMarquee({ developers }: { developers: Developer[] }) {
  const row = [...developers, ...developers];
  return (
    <div className="mq">
      <div className="mq-t">
        {row.map((d, i) => (
          <DevLogo key={`${d.slug}-${i}`} name={d.name} logo={d.logo} alt={i < developers.length ? d.name : ""} width={120} height={48} sizes="120px" hidden={i >= developers.length} full />
        ))}
      </div>
    </div>
  );
}
