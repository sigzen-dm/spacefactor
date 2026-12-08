import Image from "next/image";
import Link from "next/link";
import { Faqs, DevMarquee, Pages } from "@/components/mk/Parts";
import { ServiceCarousel } from "@/components/mk/ServiceCarousel";
import { ServiceGraphic } from "@/components/services/ServiceGraphic";
import { DevLogo } from "@/components/ui/DevLogo";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { AREA_COPY } from "@/lib/areas";
import { getDevelopers, getFaqs, getLocalities, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { breadcrumbs, faqPage } from "@/lib/schema";
import { meta } from "@/lib/seo";

export const metadata = meta({
  title: "Real Estate Services in Ahmedabad – Space Factor",
  description: "Buy and sell advisory, leasing, investment advisory, project consultancy, property management and interior design from Space Factor in South Bopal, Ahmedabad.",
  path: "/services",
});

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const STEPS = [
  ["Tell us what you need", "Share your requirement, budget range and preferred localities."],
  ["We shortlist and advise", "We suggest options that fit, including projects from our partner developers."],
  ["Visit, compare, decide", "Our team arranges site visits and helps you compare the options."],
  ["Close and follow through", "We guide you through the paperwork until the deal is complete."],
];

/** Services index: a title with the six services, a carousel to choose one, a comparison, how we work, why us, where we work and questions. */
export default async function ServicesPage() {
  const [services, settings, localities, developers, faqs, all] = await Promise.all([getServices(), getSiteSettings(), getLocalities(), getDevelopers(), getFaqs(), getProjects({ page_length: 100 })]);
  const crumbs = [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }];
  const bg = ["#f4f4f4", "#ececec", "#e3e3e3", "#d9d9d9"];
  const why = [
    { t: "Transparent from the first call", p: "We keep buying and selling transparent and professional, with prices shared on request.", ul: ["Prices on request", "Paperwork guidance", "Site visits"] },
    { t: "Ties with prominent developers", p: "Our good association with prominent developers gives you an edge.", logos: developers.slice(0, 4) },
    { t: "Rooted in West Ahmedabad", p: "Our office is in South Bopal, and we cover Shela, Bopal-Ambli, Sanand and Wapa.", links: localities.map((l) => ({ href: `/projects-in/${l.slug}`, label: l.name })) },
    { t: "One team, many needs", p: "Buying, leasing, investment advice, property management and interiors come from the same team.", links: services.map((s) => ({ href: `/services/${s.slug}`, label: s.title })) },
  ];
  const counters: [number, string, string][] = [
    [services.length, "Services", "Buy, sell, lease, invest, manage and furnish"],
    [localities.length, "Localities", "From Shela and South Bopal to Sanand"],
    [developers.length, "Partner developers", "Listed with Space Factor"],
  ];
  return (
    <Pages>
      <section className="hero svh">
        <div className="wrap svh-in">
          <div className="svh-l">
            <ol className="crumb" aria-label="Breadcrumb">
              <li><Link href="/">Home</Link></li>
              <li><span aria-current="page">Services</span></li>
            </ol>
            <span className="eyebrow">Real estate services</span>
            <h1>Real estate services <em>in Ahmedabad</em></h1>
            <p className="lead">Buy, sell, lease, invest, manage and furnish with one team in South Bopal. Pick a service to see how it works.</p>
            <div className="acts">
              <a className="btn btn-w" href="#svenq">Talk to us</a>
              <a className="btn btn-o" href={`tel:${settings.phone_tel}`} data-event="call_click">{settings.phone}</a>
            </div>
          </div>
        </div>
        <div className="svh-media" id="svh">
          <ul className="svh-grid" aria-label="Our services">
            {services.map((s) => (
              <li key={s.slug}>
                <Link className="svh-g" href={`/services/${s.slug}`} aria-label={s.title}>
                  <ServiceGraphic icon={s.icon} />
                  <span>{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="sec cv" id="cvsec">
        <div className="wrap">
          <div className="cv-h">
            <div>
              <span className="eyebrow">Choose a service</span>
              <h2>Services built around <em>your property</em></h2>
            </div>
            <p>Six ways we help you buy, sell, lease, invest, manage and furnish, all from one team in South Bopal.</p>
          </div>
          <ServiceCarousel services={services} />
          <div className="cv-logos">
            <span className="eyebrow">Backed by our developer partners</span>
            <div style={{ marginTop: 26 }}><DevMarquee developers={developers} /></div>
          </div>
        </div>
      </section>

      <section className="sec wd">
        <div className="wrap">
          <span className="eyebrow">In short</span>
          <p className="wd-t rv">
            Space Factor is a real estate consultancy in South Bopal, Ahmedabad. We advise <b>buyers, sellers, owners, tenants, investors</b> and <b>developers</b> across <b>West Ahmedabad</b>, from the first shortlist to the final paperwork.
          </p>
          <div className="wd-n">
            {counters.map(([n, t, d]) => (
              <div className="rv" key={t}><b className="cnt">{n}</b><span>{t}</span><small>{d}</small></div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec soft">
        <div className="wrap">
          <div className="sec-h"><div><span className="eyebrow">Compare</span><h2>Which service fits you?</h2></div></div>
          <table className="cmp">
            <caption className="sr">Space Factor services compared by audience and inclusions</caption>
            <thead>
              <tr><th scope="col">Service</th><th scope="col">Best for</th><th scope="col">What is included</th><th scope="col"><span className="sr">Link</span></th></tr>
            </thead>
            <tbody>
              {services.map((s, i) => (
                <tr className="rv" key={s.slug}>
                  <th scope="row"><span className="cn">{String(i + 1).padStart(2, "0")}</span>{s.title}</th>
                  <td data-l="Best for">{s.who ? cap(s.who) : ""}</td>
                  <td data-l="Included">{s.includes.join(" \u00b7 ")}</td>
                  <td><Link className="lnk" href={`/services/${s.slug}`}>Details</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-h"><div><span className="eyebrow">How we work</span><h2>The same simple path</h2></div></div>
          <ol className="hw">
            {STEPS.map(([t, p], i) => (
              <li className="rv" key={t}><span className="hn">{String(i + 1).padStart(2, "0")}</span><h3>{t}</h3><p>{p}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec dark" style={{ background: "var(--black)", color: "#fff", borderRadius: 44 }}>
        <div className="wrap why2">
          <div className="why2-l">
            <span className="eyebrow" style={{ color: "#cfcfcf" }}>Why Space Factor</span>
            <h2 style={{ maxWidth: "12ch" }}>Why people choose us</h2>
            <p>Four reasons buyers, owners, investors and developers work with one team in South Bopal.</p>
            <a className="btn btn-w" href="#svenq">Talk to us</a>
          </div>
          <div className="wstack">
            {why.map((w, i) => (
              <article className="wc" key={w.t} style={{ "--i": i, background: bg[i] } as React.CSSProperties}>
                <span className="wn" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <div><h3>{w.t}</h3><p>{w.p}</p></div>
                {w.ul ? <ul className="wch">{w.ul.map((x) => <li key={x}>{x}</li>)}</ul> : null}
                {w.links ? <ul className="wch">{w.links.map((x) => <li key={x.href}><Link href={x.href}>{x.label}</Link></li>)}</ul> : null}
                {w.logos ? (
                  <div className="wlg">
                    {w.logos.map((d) => (
                      <span className="lg" key={d.slug}><DevLogo name={d.name} logo={d.logo} alt={d.name} width={100} height={40} sizes="100px" /></span>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Where we work</span>
            <h2>Across West Ahmedabad</h2>
            <p className="intro" style={{ marginTop: 18 }}>Space Factor covers Shela, South Bopal, Bopal-Ambli, Sanand and Wapa. Open a locality to see the projects listed there.</p>
            <ul className="tags" style={{ marginTop: 26 }}>
              {localities.map((l) => (
                <li key={l.slug}><Link href={`/projects-in/${l.slug}`}>{l.name}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <div className="mapc">
              <Image src="/images/map.jpg" alt="Map of West Ahmedabad showing the localities Space Factor covers" width={1000} height={560} sizes="(max-width: 900px) 100vw, 560px" />
              {localities.map((l) => {
                const c = AREA_COPY[l.slug];
                return c && c.x !== null && c.y !== null ? (
                  <Link key={l.slug} className="mp" style={{ "--x": c.x, "--y": c.y } as React.CSSProperties} href={`/projects-in/${l.slug}`}><i /><span>{l.name}</span></Link>
                ) : null;
              })}
            </div>
            <p className="note">Map data &copy; OpenStreetMap contributors. Pins are approximate.</p>
          </div>
        </div>
      </section>

      {faqs.length ? (
        <section className="sec soft">
          <div className="wrap split">
            <div className="faq-l">
              <span className="eyebrow">FAQ</span>
              <h2>Questions we hear most</h2>
              <p className="intro" style={{ marginTop: 18, fontSize: 16 }}>Short, direct answers about our services, areas, developers and how to reach us.</p>
            </div>
            <Faqs faqs={faqs} />
          </div>
        </section>
      ) : null}

      <section className="sec" id="svenq">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">Not sure which one?</span>
            <h2 style={{ maxWidth: "14ch" }}>Tell us what you need</h2>
            <p className="intro" style={{ marginTop: 18 }}>Send a short note and the team will call you back, or reach us directly.</p>
            <ul className="clist" style={{ marginTop: 32 }}>
              <li><small>Phone</small><a href={`tel:${settings.phone_tel}`}>{settings.phone}</a></li>
              <li><small>WhatsApp</small><a href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent("Hi, I'd like to know more about your services.")}`} target="_blank" rel="noopener">Message on WhatsApp</a></li>
              <li><small>Visit</small><span>{settings.address_line}, {settings.address_locality} {settings.postal_code}</span></li>
            </ul>
          </div>
          <EnquiryForm variant="fcard" title="Send an enquiry" enquiryType="Service" projects={all.items.map((p) => p.name)} services={services.map((s) => s.title)} whatsapp={settings.whatsapp} />
        </div>
      </section>
      <JsonLd data={[breadcrumbs(crumbs), faqPage(faqs)]} />
    </Pages>
  );
}
