import { ContactPills } from "@/components/ui/ContactPills";
import Image from "next/image";
import Link from "next/link";
import { Testimonials } from "@/components/mk/Testimonials";
import { DevMarquee, PageHead, Pages, StayInTouch } from "@/components/mk/Parts";
import { JsonLd } from "@/components/ui/JsonLd";
import { getDevelopers, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { breadcrumbs } from "@/lib/schema";
import { SITE_URL, meta } from "@/lib/seo";

export const metadata = meta({
  title: "About Space Factor – Real Estate Consultants, Ahmedabad",
  description: "Space Factor is a real estate consultancy in South Bopal, Ahmedabad. Meet the company, the services and the partner developers.",
  path: "/about",
});

const PeopleIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" /><path d="M16 5.2a3 3 0 010 5.6M18 14.8c1.8.7 3 2.4 3 5.2" /></svg>
);
const BuildIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 21V6l8-3v18M12 9l8 3v9M2 21h20M8 9h1M8 13h1M8 17h1M16 15h1M16 18h1" /></svg>
);
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" /><path d="M8.5 12l2.4 2.4 4.6-4.8" /></svg>
);

const STEPS = [
  { t: "Every project starts with trust", p: "From our very first project to the milestones we have achieved together, each success story is a testament to your trust and belief in us." },
  { t: "Our home in South Bopal", p: "Our office is at 331\u2013332, Gala Magnus, Safal Parisar Road, South Bopal, Ahmedabad." },
  { t: "Recognised by the developers we work with", p: "Swati Procon welcomed Space Factor as a partner in its Swati Super Partners Programme, and HR Group sent a Certificate of Appreciation for our contribution to its growth story." },
  { t: "15 years in Ahmedabad", p: "On 25 June 2024 we celebrated 15 years of shaping dreams and communities in Ahmedabad\u2019s vibrant real estate sector." },
  { t: "The next chapter", p: "We are excited to embark on the next chapter of growth, bringing more visionary projects to life and contributing positively to Ahmedabad\u2019s skyline." },
];

/** From the client's About Us document. */
const WHY: [string, string][] = [
  ["15+ Years of Real Estate Experience", "Led by Ravi Agarwal’s extensive industry track record, we understand Ahmedabad property valuations, shifting micro-markets, and what makes a neighborhood hold lasting value."],
  ["A Rewarded Realty Experience", "We focus on delivering well-informed decisions, smooth transactions, and lasting value, making every step of the journey truly rewarding for our clients."],
  ["Advice Centered on Your Goals", "We start by understanding your budget, timeline, and priorities so every option you see is genuinely relevant to your needs in the city."],
  ["Smooth Execution From Start to Finish", "From shortlisting properties and coordinating site visits to negotiations and paperwork, we stay involved at every step so you don’t have to second-guess the process."],
  ["Straightforward & Transparent", "Real estate works best when expectations are clear. We focus on honest guidance, realistic assessments, and relationships that last well past handover."],
];

/**
 * Brief 6.7: the main trust (E-E-A-T) page. Items the client must still provide are marked, not invented.
 * Light title bar, a founder intro, four real facts, a photo band with three cards, the journey, the office photos,
 * partner developers and the contact block. The founder message and photos come from the company's own 2024 milestone post.
 */
export default async function AboutPage() {
  const [s, developers, all, services] = await Promise.all([getSiteSettings(), getDevelopers(), getProjects({ page_length: 100 }), getServices()]);
  const crumbs = [{ name: "Home", path: "/" }, { name: "About", path: "/about" }];
  const headCrumbs = crumbs.map((c) => ({ name: c.name, href: c.path }));
  const facts = [
    { v: "15+", l: "Years in Ahmedabad" },
    { v: String(s.trust.developers), l: "Partner developers" },
    { v: String(s.trust.localities), l: "Localities covered" },
    { v: "RERA", l: s.agent_rera ? "Registered agent" : "Number to be added" },
  ];
  const names = developers.slice(0, 3).map((d) => d.name);
  const devLine = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names[0] ?? "";
  return (
    <Pages>
      <PageHead crumbs={headCrumbs} h1="About Space Factor" />

      <section className="ab-intro" aria-labelledby="ab-h">
        <div className="wrap ab-in">
          <div className="ab-ph rv">
            <figure>
              <Image src="/images/about/founder.jpg" alt="Ravi Agarwal, Founder and CEO of Space Factor, seated at his desk" fill sizes="(max-width:900px) 90vw, 480px" priority style={{ objectPosition: "50% 20%" }} />
            </figure>
            <div className="ab-qc">
              <p>&ldquo;15 years of shaping dreams and communities in Ahmedabad&rsquo;s vibrant real estate sector.&rdquo;</p>
              <b>Ravi Agarwal</b>
              <span>Founder &amp; CEO</span>
            </div>
          </div>
          <div className="ab-tx rv">
            <span className="eyebrow">Who we are</span>
            <h2 id="ab-h">More than just square footage</h2>
            <p>At Space Factor, we believe finding the right property is about more than just square footage. It is about discovering a space where your life, family, or business can truly thrive.</p>
            <p>Founded by Ravi Agarwal, Space Factor draws on more than 15 years of hands-on experience in the real estate industry. Over the past 15+ years, we have helped families, first-time buyers, business owners, and investors navigate Ahmedabad&rsquo;s evolving property market with clarity and confidence. Whether you are looking for a home that fits your lifestyle, a commercial address built for growth, or a high-potential long-term investment across the city&rsquo;s established and emerging corridors, our team approaches every deal with practical insight and straightforward advice.</p>
            <Link className="btn btn-k" href="#enquire">Talk to us</Link>
          </div>
        </div>
      </section>

      <section className="ab-stats" aria-label="Space Factor at a glance">
        <div className="wrap">
          <ul className="rv">
            {facts.map((f) => (
              <li key={f.l}><b>{f.v}</b><span>{f.l}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ab-bandw" aria-labelledby="ab-promise">
        <div className="ab-band">
          <Image src="/images/about/office.jpg" alt="" fill sizes="100vw" />
          <div className="ab-bt">
            <span className="eyebrow">Our promise</span>
            <h2 id="ab-promise">Transparency and professionalism, from our first project to today</h2>
            <Link className="btn" href="/projects">Browse projects</Link>
          </div>
        </div>
        <div className="wrap">
          <ul className="ab-cards">
            <li className="rv"><i><PeopleIcon /></i><h3>Every kind of client</h3><p>Buyers, sellers, owners, tenants, investors and developers.</p></li>
            <li className="rv"><i><BuildIcon /></i><h3>Partner developers</h3><p>We work with {s.trust.developers} developers across Ahmedabad{devLine ? `, including ${devLine}` : ""}.</p></li>
            <li className="rv"><i><ShieldIcon /></i><h3>Transparent by default</h3><p>RERA-registered agent. Prices on request, never guessed.</p></li>
          </ul>
        </div>
      </section>

      <section className="sec soft" aria-labelledby="ab-why">
        <div className="wrap split">
          <div className="rv">
            <span className="eyebrow">Why work with us</span>
            <h2 id="ab-why">Why work with Space Factor in Ahmedabad</h2>
          </div>
          <ol className="ab-steps">
            {WHY.map(([t, p], i) => (
              <li key={t} className="ab-st rv"><span className="ab-n">{String(i + 1).padStart(2, "0")}</span><div><h3>{t}</h3><p>{p}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-j" aria-labelledby="ab-jh">
        <div className="wrap ab-jin">
          <div className="ab-jl rv">
            <span className="eyebrow">Our journey</span>
            <h2 id="ab-jh">How Space Factor got here</h2>
            <p className="intro" style={{ margin: "18px 0 26px" }}>From our early roots in South Bopal to advisory across West Ahmedabad, our track record reflects years of trust, consistency, and local expertise. As a real estate consultant, we have guided clients and projects across notable milestones.</p>
            <figure>
              <Image src="/images/about/awards.jpg" alt="A Swati Super Partner certificate and an HR Group certificate of appreciation on a wooden cabinet" width={640} height={480} />
              <figcaption>Partner certificates in our office</figcaption>
            </figure>
          </div>
          <ol className="ab-steps">
            {STEPS.map((st, i) => (
              <li key={st.t} className="ab-st rv"><span className="ab-n">{String(i + 1).padStart(2, "0")}</span><div><h3>{st.t}</h3><p>{st.p}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec soft" aria-labelledby="ab-sp">
        <div className="wrap">
          <div className="sec-h"><div><span className="eyebrow">Our space</span>
          <h2 id="ab-sp">Where it happens</h2></div></div>
          <div className="spc">
            <figure className="spc-a rv"><Image src="/images/about/entrance.jpg" alt="The Space Factor office entrance, with the company name on the wall and a flower arch around the door" fill sizes="(max-width:760px) 100vw, 56vw" /><figcaption>Our office entrance</figcaption></figure>
            <figure className="spc-b rv"><Image src="/images/about/office.jpg" alt="A meeting room at the Space Factor office with a long table and quilted grey chairs" fill sizes="(max-width:760px) 100vw, 40vw" /><figcaption>Where we meet and plan</figcaption></figure>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="ab-vis">
        <div className="wrap split">
          <div className="rv">
            <span className="eyebrow">Our vision &amp; approach</span>
            <h2 id="ab-vis">Buying, selling and investing, made rewarding</h2>
          </div>
          <p className="intro rv">We aim to make buying, selling, and investing in Ahmedabad real estate less overwhelming and far more rewarding. By combining seasoned market judgment with personal accountability, Space Factor delivers a truly rewarded realty experience from your first consultation to final handover.</p>
        </div>
      </section>

      <section className="sec soft" aria-labelledby="ab-say">
        <div className="wrap">
          <div className="rv" style={{ marginBottom: 32 }}>
            <span className="eyebrow">Testimonials</span>
            <h2 id="ab-say">Hear it from our clients</h2>
            <p className="intro" style={{ marginTop: 14 }}>Press play to hear what working with Space Factor has been like, in their own words.</p>
          </div>
          <Testimonials
            videos={[
              { id: "TslcbINPLvk", title: "Customer experience and testimonial" },
              { id: "9hHVmkuMx6I", title: "Gala Project testimonial" },
              { id: "j4OwbBJARKI", title: "Experience with Space Factor" },
            ]}
          />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <span className="eyebrow">Partner developers</span>
          <DevMarquee developers={developers} />
        </div>
      </section>

      <section className="sec soft">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">Visit and verify</span>
            <h2>Find us, check us</h2>
          </div>
          <ul className="clist">
            <li><small>Office</small><span>{s.address_line}, {s.address_locality} {s.postal_code}</span></li>
            <li><small>Phone</small><ContactPills phone={s.phone} phoneTel={s.phone_tel} whatsapp={s.whatsapp} /></li>
            <li><small>Email</small><a href={`mailto:${s.email}`}>{s.email}</a></li>
            <li><small>RERA</small><span>{s.agent_rera ? s.agent_rera : "Agent registration number to be added"}</span></li>
          </ul>
        </div>
      </section>

      <StayInTouch s={s} projects={all.items.map((p) => p.name)} services={services.map((x) => x.title)} />
      <JsonLd data={[{ "@context": "https://schema.org", "@type": "AboutPage", name: "About Space Factor", url: `${SITE_URL}/about`, about: { "@id": `${SITE_URL}/#organization` } }, breadcrumbs(crumbs)]} />
    </Pages>
  );
}
