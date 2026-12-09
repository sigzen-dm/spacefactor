import { ContactPills } from "@/components/ui/ContactPills";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ServiceGraphic } from "@/components/services/ServiceGraphic";
import { ServiceTimeline } from "@/components/services/ServiceTimeline";
import { Faqs, Pages, ProjectCardMk, StayInTouch } from "@/components/mk/Parts";
import { JsonLd } from "@/components/ui/JsonLd";
import { getFaqs, getLocalities, getProjects, getService, getServices, getSiteSettings } from "@/lib/erp";
import { breadcrumbs, faqPage, serviceSchema } from "@/lib/schema";
import { meta, pattern } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getServices()).map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = await getService(slug);
  return s ? meta({ ...pattern.service(s.title, s.intro), path: `/services/${s.slug}` }) : {};
}

const Tick = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

/**
 * Brief 6.6: H1, answer-first intro, who it is for, how it works, what is included, FAQs, a matching enquiry form. No resale or
 * rental listings, no prices, no promised returns. Laid out as: title bar, a section menu, an at-a-glance strip, situations the
 * service suits, what is included, a timeline, what to keep ready, why Space Factor (real facts only), localities, projects,
 * questions, the other services and the enquiry block. Sections without data (a live-API service has fewer fields) are skipped.
 */
export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [s, settings, services, projects, siteFaqs, localities] = await Promise.all([
    getService(slug),
    getSiteSettings(),
    getServices(),
    getProjects({ page_length: 3 }),
    getFaqs(),
    getLocalities(),
  ]);
  if (!s) notFound();
  // The service's own questions first, then questions answered from the service's own details and the site-wide answers.
  const steps = s.steps.map((st, i) => `${i + 1}. ${st.title}: ${st.text}`).join(" ");
  // A service coming from the live API has only a title and description, so skip questions that would have no answer.
  const derived = [
    ...(s.who ? [{ q: `Who is the ${s.title} service for?`, a: `This service is for ${s.who}. ${s.short}` }] : []),
    ...(s.steps.length ? [{ q: `How does ${s.title} work?`, a: steps }] : []),
    ...(s.includes.length ? [{ q: `What is included in ${s.title}?`, a: `${s.includes.join(", ")}.` }] : []),
    ...siteFaqs.filter((f) => /areas|price|office/i.test(f.q)),
  ];
  const faqs = [...s.faqs, ...derived.filter((d) => !s.faqs.some((f) => f.q.toLowerCase() === d.q.toLowerCase()))];
  const others = services.filter((x) => x.slug !== s.slug);
  const situations = s.situations ?? [];
  const checklist = s.checklist ?? [];
  const crumbs = [{ name: "Home", path: "/" }, { name: "Services", path: "/services" }, { name: s.title, path: `/services/${s.slug}` }];
  const menu = [
    { id: "overview", label: "Overview", on: true },
    { id: "fit", label: "Is this for you?", on: situations.length > 0 },
    { id: "included", label: "What is included", on: s.includes.length > 0 },
    { id: "process", label: "How it works", on: s.steps.length > 0 },
    { id: "ready", label: "Keep ready", on: checklist.length > 0 },
    { id: "why", label: "Why Space Factor", on: true },
    { id: "faq", label: "Questions", on: faqs.length > 0 },
    { id: "enquire", label: "Enquire", on: true },
  ].filter((m) => m.on);
  const areas = localities.map((l) => l.name);
  return (
    <Pages>
      <section className="ab-head">
        <div className="wrap">
          <ol className="ab-crumb">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/services">Services</Link></li>
            <li><span aria-current="page">{s.title}</span></li>
          </ol>
          <div className="ab-h2">
            <div>
              <span className="ab-eye">{s.who ? `Service · for ${s.who}` : "Service"}</span>
              <h1>{s.title}</h1>
              <p className="lead">{s.intro}</p>
              <div className="acts">
                <a className="btn btn-w" href="#enquire">Talk to us</a>
                <ContactPills tone="dark" phone={settings.phone} phoneTel={settings.phone_tel} whatsapp={settings.whatsapp} />
              </div>
            </div>
            <div>
              <div className="svimg">
                <ServiceGraphic icon={s.icon} />
                {s.who ? <span>For {s.who.toLowerCase()}</span> : null}
              </div>
            </div>
          </div>
        </div>
      </section>

      <nav className="sx-nav" aria-label="On this page">
        <div className="wrap">
          <ul>
            {menu.map((m) => (
              <li key={m.id}><a href={`#${m.id}`}>{m.label}</a></li>
            ))}
          </ul>
        </div>
      </nav>

      <section className="sx-glance" id="overview" aria-label={`${s.title} at a glance`}>
        <div className="wrap">
          <ul>
            {s.who ? <li><small>Who it is for</small><b>{s.who}</b></li> : null}
            {s.steps[0] ? <li><small>It starts with</small><b>{s.steps[0].title}</b></li> : null}
            {s.steps.length ? <li><small>Steps</small><b>{s.steps.length} {s.steps.length === 1 ? "step" : "steps"}</b></li> : null}
            {areas.length ? <li><small>Where we work</small><b>{areas.length} localities in West Ahmedabad</b></li> : null}
          </ul>
          <p className="sx-short">{s.short}</p>
        </div>
      </section>

      {situations.length > 0 && (
        <section className="sx-sec" id="fit" aria-labelledby="fit-h">
          <div className="wrap">
            <header className="sx-h"><span className="eyebrow">Is this for you?</span><h2 id="fit-h">Situations this service suits</h2></header>
            <ul className="sx-bento">
              {situations.map((x, i) => (
                <li key={x.title} className={`b${i % 4} rv`}>
                  <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{x.title}</h3>
                  <p>{x.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {s.includes.length > 0 && (
        <section className="sx-sec sx-soft" id="included" aria-labelledby="inc-h">
          <div className="wrap sx-two">
            <header className="sx-h">
              <span className="eyebrow">What is included</span>
              <h2 id="inc-h">What you get with {s.title}</h2>
              {s.tags.length > 0 && <ul className="sx-tags">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>}
            </header>
            <ul className="sx-inc">
              {s.includes.map((i) => (
                <li key={i} className="rv"><i><Tick /></i><span>{i}</span></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {s.steps.length > 0 && (
        <section className="sx-sec" id="process" aria-labelledby="how">
          <div className="wrap sx-two">
            <header className="sx-h sx-stick">
              <span className="eyebrow">How it works</span>
              <h2 id="how">From first call to done, in {s.steps.length} {s.steps.length === 1 ? "step" : "steps"}</h2>
              <p>Each step is explained here so you know what happens next. Your advisor will confirm the details for your case.</p>
              <a className="btn btn-k" href="#enquire">Start with a call</a>
            </header>
            <ServiceTimeline steps={s.steps} />
          </div>
        </section>
      )}

      {checklist.length > 0 && (
        <section className="sx-ready" id="ready" aria-labelledby="rd-h">
          <div className="wrap sx-two">
            <header className="sx-h">
              <span className="eyebrow">Before you call</span>
              <h2 id="rd-h">Keep these ready</h2>
              <p>Having these to hand makes the first conversation quicker. You do not need everything on day one; the team will tell you exactly what is needed for your case.</p>
            </header>
            <ul className="sx-check">
              {checklist.map((c) => (
                <li key={c} className="rv"><i><Tick /></i><span>{c}</span></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="sx-sec" id="why" aria-labelledby="why-h">
        <div className="wrap">
          <header className="sx-h"><span className="eyebrow">Why Space Factor</span><h2 id="why-h">Advice you can check</h2></header>
          <ul className="sx-why">
            <li className="rv"><b>{settings.trust.developers}</b><span>partner developers</span><p>Our good association with prominent developers gives you an edge.</p></li>
            <li className="rv"><b>{settings.trust.localities}</b><span>localities covered</span><p>{areas.length ? areas.join(", ") : "West Ahmedabad"}.</p></li>
            <li className="rv"><b>15+</b><span>years in Ahmedabad</span><p>We celebrated 15 years in Ahmedabad&rsquo;s real estate sector in June 2024.</p></li>
            <li className="rv"><b>RERA</b><span>{settings.agent_rera ? "registered agent" : "number to be added"}</span><p>{settings.agent_rera ? settings.agent_rera : "The agent registration number will appear here once supplied."}</p></li>
          </ul>
          {localities.length > 0 && (
            <div className="sx-areas">
              <span>Browse projects by locality</span>
              <ul>{localities.map((l) => <li key={l.slug}><Link href={`/projects-in/${l.slug}`}>{l.name}</Link></li>)}</ul>
            </div>
          )}
        </div>
      </section>

      <section className="sx-sec sx-soft" aria-labelledby="rel">
        <div className="wrap">
          <div className="sec-h">
            <div>
              <span className="eyebrow">Related projects</span>
              <h2 id="rel">Projects to start with</h2>
            </div>
            {others[0] ? <Link className="lnk" href={`/services/${others[0].slug}`}>Next: {others[0].title}</Link> : null}
          </div>
          <div className="grid3">
            {projects.items.map((p) => <ProjectCardMk key={p.slug} p={p} />)}
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="sx-sec sx-soft" id="faq" aria-labelledby="fq">
          <div className="wrap sx-two sx-faq">
            <header className="sx-h sx-stick">
              <span className="eyebrow">Questions</span>
              <h2 id="fq">Frequently asked questions</h2>
              <p>Short, direct answers about {s.title.toLowerCase()}. Still unsure? Call or message us.</p>
              <ContactPills phone={settings.phone} phoneTel={settings.phone_tel} whatsapp={settings.whatsapp} />
            </header>
            <Faqs faqs={faqs} />
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="sx-sec" aria-labelledby="more">
          <div className="wrap">
            <header className="sx-h"><span className="eyebrow">More services</span><h2 id="more">Other ways we can help</h2></header>
            <ul className="sx-more">
              {others.map((o) => (
                <li key={o.slug} className="rv">
                  <Link href={`/services/${o.slug}`}>
                    <span className="sx-mg"><ServiceGraphic icon={o.icon} /></span>
                    <b>{o.title}</b>
                    {o.who ? <small>For {o.who}</small> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <StayInTouch s={settings} projects={projects.items.map((p) => p.name)} services={services.map((x) => x.title)} />
      <JsonLd data={[serviceSchema(s), breadcrumbs(crumbs), faqPage(faqs)]} />
    </Pages>
  );
}
