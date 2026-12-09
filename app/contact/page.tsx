import { ContactPills } from "@/components/ui/ContactPills";
import { PageHead, Pages, StayInTouch } from "@/components/mk/Parts";
import { JsonLd } from "@/components/ui/JsonLd";
import { getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { breadcrumbs } from "@/lib/schema";
import { SITE_URL, meta } from "@/lib/seo";

export const metadata = meta({
  title: "Contact Space Factor \u2013 South Bopal, Ahmedabad",
  description: "Call, WhatsApp or visit Space Factor in South Bopal, Ahmedabad, or send an enquiry and we will call you back.",
  path: "/contact",
});

/** Brief 6.8: one primary phone, a WhatsApp number, email, full address, a directions link and a general enquiry form. */
export default async function ContactPage({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project } = await searchParams;
  const [s, projects, services] = await Promise.all([getSiteSettings(), getProjects({ page_length: 100 }), getServices()]);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }];
  const q = encodeURIComponent(`${s.company_name}, ${s.address_line}, ${s.address_locality} ${s.postal_code}`);
  return (
    <Pages>
      <PageHead
        crumbs={crumbs.map((c) => ({ name: c.name, href: c.path }))}
        eyebrow="Contact"
        h1="Call, message or"
        em="visit us"
        lead="Tell us what you are looking for and the team will call you back. You can also call, WhatsApp or visit our South Bopal office."
      />
      <StayInTouch s={s} projects={projects.items.map((p) => p.name)} services={services.map((x) => x.title)} initial={projects.items.some((p) => p.name === project) ? project : undefined} />
      <section className="sec">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">Find us</span>
            <h2>Visit our South Bopal office</h2>
            <p className="intro" style={{ marginTop: 18 }}>{s.address_line}, {s.address_locality} {s.postal_code}, {s.address_region}</p>
            <p style={{ marginTop: 18 }}><a className="btn btn-k" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener">Get directions</a></p>
          </div>
          <ul className="clist">
            <li><small>Phone</small><ContactPills phone={s.phone} phoneTel={s.phone_tel} whatsapp={s.whatsapp} /></li>
            <li><small>Email</small><a href={`mailto:${s.email}`}>{s.email}</a></li>
            <li><small>RERA</small><span>{s.agent_rera ? `GujRERA agent registration no.: ${s.agent_rera}` : "GujRERA agent registration no.: [client to provide]"}</span></li>
          </ul>
        </div>
      </section>
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "ContactPage", name: "Contact Space Factor", url: `${SITE_URL}/contact` }, breadcrumbs(crumbs)]} />
    </Pages>
  );
}
