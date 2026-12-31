import { ContactPills } from "@/components/ui/ContactPills";
import Link from "next/link";
import { SHOW_BLOG } from "@/lib/flags";
import type { SiteSettings } from "@/lib/types";

/**
 * Brief 6 (common): short about text, one primary phone, email and address, agent RERA number, quick links, locality links,
 * services, social (when supplied), Privacy, Terms, copyright. Laid out like the shared footer of the design (demo: spacefactor-demo).
 */
export function Footer({ s, localities, services }: { s: SiteSettings; localities: { slug: string; name: string }[]; services: { slug: string; title: string }[] }) {
  return (
    <footer className="sff">
      <div className="sff-in">
        <div className="sff-grid">
          <div>
            <Link className="sff-brand" href="/" aria-label={`${s.company_name}, home`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo.png" alt="" width={54} height={54} />
              <span className="bt"><b>{s.company_name}</b><small>Rewarded Realty Experience</small></span>
            </Link>
            <p>{s.tagline}. We help you buy, sell and lease property with transparency and professionalism.</p>
            <p className="sff-rera">{s.agent_rera ? `Agent RERA: ${s.agent_rera}` : "Agent RERA: [client to provide]"}</p>
          </div>
          <div>
            <h4>Explore</h4>
            <Link href="/projects">Projects</Link>
            <Link href="/services">Services</Link>
            <Link href="/developers">Developers</Link>
            {SHOW_BLOG ? <Link href="/blog">Blog</Link> : null}
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>
          <div>
            <h4>Services</h4>
            {services.map((x) => (
              <Link key={x.slug} href={`/services/${x.slug}`}>{x.title}</Link>
            ))}
          </div>
          <div>
            <h4>Localities</h4>
            {localities.map((l) => (
              <Link key={l.slug} href={`/projects-in/${l.slug}`}>{l.name}</Link>
            ))}
          </div>
          <div>
            <h4>Visit or call</h4>
            <Link href="/contact">{s.address_line}, {s.address_locality} {s.postal_code}</Link>
            <div style={{ margin: "6px 0 4px" }}><ContactPills tone="dark" phone={s.phone} phoneTel={s.phone_tel} whatsapp={s.whatsapp} /></div>
            <a href={`mailto:${s.email}`}>{s.email}</a>
            {s.social.facebook ? <a href={s.social.facebook} rel="noopener">Facebook</a> : null}
            {s.social.instagram ? <a href={s.social.instagram} rel="noopener">Instagram</a> : null}
            {s.social.linkedin ? <a href={s.social.linkedin} rel="noopener">LinkedIn</a> : null}
            {s.social.youtube ? <a href={s.social.youtube} rel="noopener">YouTube</a> : null}
          </div>
        </div>
        <div className="sff-legal">
          <span>&copy; {new Date().getFullYear()} {s.company_name}</span>
          <span>
            <Link href="/privacy-policy" style={{ display: "inline", padding: 0 }}>Privacy policy</Link> &middot; <Link href="/terms" style={{ display: "inline", padding: 0 }}>Terms</Link>
          </span>
          <span>Project images are artistic impressions. Prices are on request.</span>
        </div>
      </div>
    </footer>
  );
}
