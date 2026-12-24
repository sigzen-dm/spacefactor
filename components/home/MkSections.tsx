import { ContactPills } from "@/components/ui/ContactPills";
import Image from "next/image";
import Link from "next/link";
import { DevLogo } from "@/components/ui/DevLogo";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import type { Developer, PostTeaser, SiteSettings } from "@/lib/types";

const svg = (d: React.ReactNode) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">{d}</svg>
);

/** Four facts from the data: partner developers, localities, projects listed and the agent RERA registration. */
export function TrustStrip({ s, developers, localities, projects }: { s: SiteSettings; developers: number; localities: number; projects: number }) {
  return (
    <section className="trust" aria-label="Space Factor at a glance">
      <div className="wrap trust-row">
        <Link className="tc" href="/developers"><b>{developers}</b><span>Partner developers</span></Link>
        <Link className="tc" href="#localities"><b>{localities}</b><span>Localities covered</span></Link>
        <Link className="tc" href="/projects"><b>{projects}</b><span>Projects listed</span></Link>
        {s.agent_rera ? <Link className="tc" href="/about#verify"><b>RERA</b><span>Registered agent</span></Link> : null}
      </div>
    </section>
  );
}

export interface StatusEntry {
  key: "ready-to-move" | "under-construction";
  count: number;
  img: string;
  imgAlt: string;
}

/** Choose by status: ready to move or still being built. A card is shown only for a status that has projects. */
export function StatusBand({ entries }: { entries: StatusEntry[] }) {
  const shown = entries.filter((e) => e.count > 0);
  if (!shown.length) return null;
  return (
    <section id="status" aria-labelledby="statusTitle">
      <div className="wrap">
        <div className="s-head">
          <div>
            <span className="kicker">Choose by status</span>
            <h2 id="statusTitle">Move in now, or plan ahead</h2>
          </div>
        </div>
        <div className="entry">
          {shown.map((e) => {
            const ready = e.key === "ready-to-move";
            return (
              <Link key={e.key} className={`ecard${ready ? "" : " dark"}`} href={`/projects/status/${e.key}`}>
                <div className="eimg">{e.img ? <Image src={e.img} alt={e.imgAlt} fill sizes="(max-width: 760px) 100vw, 320px" /> : null}</div>
                <div className="ebody">
                  <span className="kicker">{ready ? "Ready to move" : "Under construction"}</span>
                  <h3>{ready ? "Homes you can visit and move into" : "Projects still being built"}</h3>
                  <p>{e.count} {e.count === 1 ? "project" : "projects"} {ready ? "ready to move" : "under construction"}</p>
                  <span className="ego">{ready ? "See ready projects" : "See projects"} <i aria-hidden="true">&rarr;</i></span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * Partner developers as a logo wall that never grows past two rows on a desktop (three on a phone): developers with the most projects
 * come first, and the last tile leads to the full list. A developer's name and project count slide up over the logo on hover.
 */
export function DevelopersBand({ developers, counts }: { developers: Developer[]; counts: Record<string, number> }) {
  const ranked = [...developers].sort((a, b) => (counts[b.slug] ?? 0) - (counts[a.slug] ?? 0) || a.name.localeCompare(b.name));
  const shown = ranked.slice(0, 11);
  const phone = Math.min(shown.length, 8);
  // The last tile takes whatever is left of its row, so the wall is always a full rectangle.
  const span = (n: number, columns: number) => columns - (n % columns);
  const tile = { "--s6": span(shown.length, 6), "--s4": span(shown.length, 4), "--s3": span(phone, 3) } as React.CSSProperties;
  return (
    <section className="soft" id="developers" aria-labelledby="devTitle">
      <div className="wrap">
        <div className="dv-head">
          <div className="dv-l">
            <span className="kicker">Partner developers</span>
            <h2 id="devTitle">Developers we work with</h2>
          </div>
          <p>Projects from {developers.length} partner {developers.length === 1 ? "developer" : "developers"} across West Ahmedabad.</p>
        </div>
        <ul className="dv-wall">
          {shown.map((d) => (
            <li key={d.slug}>
              <Link href={`/developers/${d.slug}`}>
                <span className="dl"><DevLogo name={d.name} logo={d.logo} width={120} height={48} sizes="120px" /></span>
                <span className="dt">
                  <b>{d.name}</b>
                  <small>{counts[d.slug] ? `${counts[d.slug]} ${counts[d.slug] === 1 ? "project" : "projects"}` : "Partner developer"}</small>
                </span>
              </Link>
            </li>
          ))}
          <li className="dv-more" style={tile}>
            <Link href="/developers">
              {developers.length > shown.length ? <b className="wide">+{developers.length - shown.length}</b> : null}
              {developers.length > phone ? <b className="narrow">+{developers.length - phone}</b> : null}
              <span>All developers <i aria-hidden="true">&rarr;</i></span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

export function WhyBand() {
  const items = [
    { d: "M3 11l9-7 9 7M5 10v10h14V10M9 15l2 2 4-4", t: "We work directly with partner developers.", p: "Our good association with prominent developers gives you an edge when you buy or sell." },
    { d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5", t: "You get transparent, professional advice.", p: "We help you buy or sell with utmost transparency and professionalism." },
    { d: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11z", c: true, t: "We focus on West Ahmedabad.", p: "We cover Shela, South Bopal, Bopal-Ambli, Sanand and Wapa." },
    { d: "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5", t: "One team from first visit to paperwork.", p: "Site visits, comparison and paperwork guidance, all in one place." },
  ];
  return (
    <section id="why" aria-labelledby="whyTitle">
      <div className="wrap why2">
        <div className="why-l">
          <span className="kicker">Why Space Factor</span>
          <h2 id="whyTitle">Why buy through a local consultant?</h2>
          <p>We are consultants in South Bopal, working with developers across West Ahmedabad.</p>
          <Link className="btn btn-blue" href="/contact#enquire">Talk to our team</Link>
        </div>
        <div className="wlist">
          {items.map((w) => (
            <div className="witem" key={w.t}>
              {svg(<><path d={w.d} />{w.c ? <circle cx="12" cy="10" r="2.5" /> : null}</>)}
              <h3>{w.t}</h3>
              <p>{w.p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function BlogBand({ posts }: { posts: PostTeaser[] }) {
  if (!posts.length) return null;
  return (
    <section id="blog" aria-labelledby="blogTitle">
      <div className="wrap">
        <div className="s-head">
          <div>
            <span className="kicker">Latest from the blog</span>
            <h2 id="blogTitle">Read before you decide</h2>
          </div>
          <Link className="link-arrow" href="/blog">All articles</Link>
        </div>
        <div className="bl">
          {posts.map((p) => (
            <Link key={p.slug || p.title} className="brow" href="/blog">
              <div className="bimg">{p.cover ? <Image src={p.cover} alt="" fill sizes="(max-width: 760px) 40vw, 220px" /> : null}</div>
              <div className="btxt">
                {p.category ? <span className="ptag">{p.category}</span> : null}
                <h3>{p.title}</h3>
                {p.excerpt ? <p>{p.excerpt}</p> : null}
              </div>
              <i className="barrow" aria-hidden="true">&rarr;</i>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Stay in touch: the head office, email and phone, next to the call-back form. */
export function ContactBand({ s, projects, services }: { s: SiteSettings; projects: string[]; services: string[] }) {
  return (
    <section id="contact" className="ctc" aria-labelledby="ctTitle">
      <div className="wrap ctc-in" id="enquire">
        <div className="ctc-l">
          <span className="ctc-eye">Keep connected</span>
          <h2 id="ctTitle">Stay <em>in touch</em> with us</h2>
          <p className="ctc-lead">Tell us what you are looking for. We will call you back with project details and arrange a visit.</p>
          <ul className="ctc-cards">
            <li>
              <i>{svg(<><path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></>)}</i>
              <div><b>Head office</b><span>{s.address_line}, {s.address_locality} {s.postal_code}</span></div>
            </li>
            <li>
              <i>{svg(<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></>)}</i>
              <div><b>Email</b><a href={`mailto:${s.email}`}>{s.email}</a></div>
            </li>
            <li>
              <i>{svg(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />)}</i>
              <div>
                <b>Telephone</b>
                <div style={{ marginTop: 8 }}><ContactPills phone={s.phone} phoneTel={s.phone_tel} whatsapp={s.whatsapp} /></div>
              </div>
            </li>
          </ul>
        </div>
        <EnquiryForm variant="ctc" title="Request a call back" intro="Leave your number and our team will call you." enquiryType="General" projects={projects} services={services} whatsapp={s.whatsapp} />
      </div>
    </section>
  );
}

export function FaqBand({ faqs }: { faqs: { q: string; a: string }[] }) {
  return (
    <section id="faq" style={{ paddingTop: 0 }}>
      <div className="wrap ask">
        <div>
          <span className="kicker">Questions</span>
          <h2 style={{ fontSize: "clamp(24px,2.5vw,34px)", fontWeight: 500, lineHeight: 1.1, marginTop: 14 }}>Quick answers</h2>
        </div>
        <div className="faq">
          {faqs.map((f, i) => (
            <details key={f.q} open={i === 0}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
