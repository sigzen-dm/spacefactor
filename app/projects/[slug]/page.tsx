import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapLoad } from "@/components/mk/MapLoad";
import { ProjectGallery } from "@/components/mk/ProjectGallery";
import { ProjectScene } from "@/components/mk/ProjectScene";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { getProject, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { projectFaqs } from "@/lib/faqs";
import { cardType, cover, locFull, typeLine } from "@/lib/format";
import { sanitizeHtml } from "@/lib/sanitize";
import { breadcrumbs, faqPage, projectSchema } from "@/lib/schema";
import { meta, pattern } from "@/lib/seo";
import "@/app/mk/project.css";

export async function generateStaticParams() {
  const { items } = await getProjects({ page_length: 500 });
  return items.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  const m = pattern.project(p);
  return meta({ ...m, path: `/projects/${p.slug}`, image: p.seo?.og_image ?? cover(p) });
}

// Icons for the amenities the project pages know; any other amenity gets a plain plus.
/** Line icons for the "at a glance" card (24x24, stroked). */
const FI: Record<string, string> = {
  Configurations: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  Possession: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  "Land area": "M4 4h16v16H4zM4 12h16M12 4v16",
  Towers: "M6 21V8l6-4 6 4v13M10 21v-5h4v5M10 11h4",
  Units: "M4 21V10l8-6 8 6v11zM9 21v-6h6v6",
  Floors: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  "RERA number": "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
  Amenities: "M12 3l2.2 5.3L20 9l-4.3 3.8 1.3 5.7-5-2.9-5 2.9 1.3-5.7L4 9l5.8-.7z",
  Gallery: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M9 9.5h.01",
  Location: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z",
  "Same developer": "M5 21V5l8-2v18M13 9h6v12M8 8h2M8 12h2M8 16h2",
};

const AM: Record<string, string> = {
  Pool: "M3 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M3 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2M9 12V6a2 2 0 014 0",
  Lift: "M6 3h12v18H6zM10 9l2-2 2 2M10 15l2 2 2-2",
  Garden: "M12 21v-8M12 13c-4 0-6-3-6-7 4 0 6 3 6 7zM12 13c4 0 6-3 6-7-4 0-6 3-6 7z",
  Gym: "M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12",
  "Children Park": "M5 3v18M19 3v18M5 3h14M9 3l-1 10M15 3l1 10M7 13h4M13 13h4",
  "Community Hall": "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6",
  "Fire Safety": "M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-3 2-4 2-6 1 1 2 1 3-4z",
  Security: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
  "BBQ Area": "M5 11h14M7 11a5 5 0 0010 0M8 16l-2 5M16 16l2 5M12 3v4M9 4v2M15 4v2",
  "Power Backup": "M13 3L5 13h6l-1 8 8-10h-6z",
  "Closed Car Parking": "M5 15l1.5-5h11L19 15M4 15h16v4H4zM7 19v2M17 19v2",
  "Water Supply": "M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z",
  "Water Conservation": "M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z",
};

/**
 * Brief 6.3: the most important template. Everything on this page comes from the project API (name, area, developer, type, status,
 * RERA number, configurations, description, highlights, amenities, photos with captions, address, map link, the details text, SEO fields,
 * the published date and similar projects), so the client edits it in the ERP and the site follows. Sections without data are left out.
 * Prices are never shown ("Price on request").
 */
export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) notFound();
  const [settings, all, services] = await Promise.all([getSiteSettings(), getProjects({ page_length: 100 }), getServices()]);
  const img = cover(p);
  const where = p.locality?.name ?? "Ahmedabad";
  const words = p.name.split(" ");
  const last = words.pop() ?? "";
  const h1sub = `${p.developer ? `by ${p.developer.name}, ` : ""}${p.locality ? `${where}, ` : ""}Ahmedabad`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    ...(p.locality ? [{ name: p.locality.name, path: `/projects-in/${p.locality.slug}` }] : []),
    { name: p.name, path: `/projects/${p.slug}` },
  ];
  // The API sends its own similar projects; only if it sends none do we fall back to the same locality or developer.
  const fallback = all.items.filter((x) => x.slug !== p.slug && (x.locality?.slug === p.locality?.slug || x.developer?.slug === p.developer?.slug));
  const more = (p.similar?.length ? p.similar : fallback).filter((x) => x.slug !== p.slug).slice(0, 3);
  const devCount = p.developer ? all.items.filter((x) => x.developer?.slug === p.developer?.slug).length : 0;
  const hasAddress = Boolean(p.address.line);
  const mapHref =
    p.map_url || (hasAddress ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.name}, ${p.address.line}, Ahmedabad ${p.address.pincode}`)}` : "");
  const details = p.details_html ? sanitizeHtml(p.details_html) : "";
  const ready = p.status === "Ready to Move";
  // The strip shows only what the hero does not (the hero already has status, type, locality, developer and price).
  // Tiles that point to a section on this page carry a link to it.
  const f = p.facts ?? {};
  const facts: { k: string; v: string; href?: string }[] = [
    ...(p.configurations.length ? [{ k: "Configurations", v: p.configurations.map((c) => c.unit_type).join(", ") }] : []),
    ...(p.possession ? [{ k: "Possession", v: p.possession }] : []),
    ...(f.land_area ? [{ k: "Land area", v: f.land_area }] : []),
    ...(f.towers ? [{ k: "Towers", v: String(f.towers) }] : []),
    ...(f.units ? [{ k: "Units", v: String(f.units) }] : []),
    ...(f.floors ? [{ k: "Floors", v: String(f.floors) }] : []),
    ...(p.rera_number ? [{ k: "RERA number", v: p.rera_number, ...(p.rera_url ? { href: p.rera_url } : {}) }] : []),
    ...(p.amenities.length ? [{ k: "Amenities", v: `${p.amenities.length} to enjoy`, href: "#amen" }] : []),
    ...(p.gallery.length > 1 ? [{ k: "Gallery", v: `${p.gallery.length} photos`, href: "#gallery" }] : []),
    ...(hasAddress || mapHref ? [{ k: "Location", v: p.address.pincode ? `Ahmedabad ${p.address.pincode}` : "See on map", href: "#location" }] : []),
    ...(p.developer && devCount > 1 ? [{ k: "Same developer", v: `${devCount} projects listed`, href: "#developer" }] : []),
  ];
  const steps = [
    { k: "Overview", h: `About ${p.name}`, body: <>{p.overview.map((t) => <p key={t}>{t}</p>)}</> },
    p.highlights.length
      ? { k: "Highlights", h: "What stands out", body: <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul> }
      : { k: "Highlights", h: "Project snapshot", body: <ul><li>{cardType(p)}</li><li>{p.status}</li><li>{locFull(p)}</li></ul> },
  ];
  const faqs = projectFaqs(p, settings);
  const published = p.published_on ?? p.modified;
  const waProject = all.items.map((x) => x.name);

  return (
    <div className="mk-proj">
      <section className="hero" id="top">
        <div className="hero-bg">
          {img ? <Image src={img} alt={`${p.name} project visual, artistic impression`} fill priority quality={85} sizes="100vw" /> : <div className="ph-bg"><b>{p.name}</b><span>Project photo pending</span></div>}
        </div>
        <div className="wrap hero-in">
          <div>
            <div className="crumb">
              <Link href="/">Home</Link> / <Link href="/projects">Projects</Link> / {p.locality ? <><Link href={`/projects-in/${p.locality.slug}`}>{p.locality.name}</Link> / </> : null}{p.name}
            </div>
            <h1>
              {words.length ? `${words.join(" ")} ` : ""}<em>{last}</em> <span className="h1s">{h1sub}</span>
            </h1>
            <div className="chips">
              <span className={`chip${ready ? " rd" : ""}`}>{p.status}</span>
              <span className="chip">{where}</span>
              <span className="chip">{typeLine(p)}</span>
            </div>
          </div>
          <aside className="info" aria-label="Price">
            <dl>
              <div><dt>Price</dt><dd>Price on request</dd></div>
            </dl>
            <a className="btn btn-k" href="#enquire" data-event="get_price_click">Get price details</a>
          </aside>
        </div>
        <div className="cue" aria-hidden="true">Scroll<i /></div>
      </section>

      {facts.length ? (
        <section className="facts" aria-label="Project at a glance">
          <div className="wrap">
            <ul className="fcard">
              {facts.map((x) => {
                const inner = (
                  <>
                    <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d={FI[x.k] ?? "M12 5v14M5 12h14"} /></svg></i>
                    <span><small>{x.k}</small><b>{x.v.split("/").map((part, i) => (i ? ["/", <wbr key={i} />, part] : part))}</b></span>
                  </>
                );
                return (
                  <li key={x.k} className={x.v.length > 18 ? "wide" : undefined}>
                    {x.href ? (
                      x.href.startsWith("#") ? <a href={x.href}>{inner}</a> : <a href={x.href} target="_blank" rel="noopener">{inner}</a>
                    ) : (
                      <div className="fi">{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      <ProjectScene img={img} alt={`${p.name} project visual, artistic impression`} steps={steps} />

      <div className="light">
        <div className="wrap lay">
          <div className="main">
            {p.amenities.length ? (
              <section className="blk" id="amen">
                <div className="s-head"><span className="kicker">Amenities</span><h2>What the project offers</h2></div>
                <ul className="agrid">
                  {p.amenities.map((a) => (
                    <li key={a}><span className="ai"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={AM[a] ?? "M12 5v14M5 12h14"} /></svg></span>{a}</li>
                  ))}
                </ul>
              </section>
            ) : null}

            {details ? (
              <section className="blk" id="details">
                <div className="s-head"><span className="kicker">Project details</span><h2>More about {p.name}</h2></div>
                <div className="rich" dangerouslySetInnerHTML={{ __html: details }} />
              </section>
            ) : null}

            {p.gallery.length > 1 ? (
              <section className="blk" id="gallery">
                <div className="s-head"><span className="kicker">Gallery</span><h2>Photos of {p.name}</h2></div>
                <ProjectGallery photos={p.gallery.map((g) => ({ url: g.url, alt: g.alt, caption: g.caption }))} name={p.name} />
              </section>
            ) : null}

            {hasAddress || mapHref ? (
              <section className="blk" id="location">
                <div className="s-head"><span className="kicker">Location</span><h2>Where it is</h2></div>
                <p className="addr2">{hasAddress ? `${p.address.line}, Ahmedabad${p.address.pincode ? ` ${p.address.pincode}` : ""}, Gujarat` : `${where}, Ahmedabad`}</p>
                <MapLoad query={`${p.name}, ${hasAddress ? `${p.address.line}, ` : ""}Ahmedabad${p.address.pincode ? ` ${p.address.pincode}` : ""}`} label={p.name} />
                {mapHref ? <p style={{ marginTop: 14 }}><a className="link2" href={mapHref} target="_blank" rel="noopener">Get directions</a></p> : null}
              </section>
            ) : null}

            {p.developer ? (
              <section className="blk" id="developer">
                <div className="s-head"><span className="kicker">Developer</span><h2>{p.developer.name}</h2></div>
                <div className="devb">
                  <div>
                    <p>{devCount} {devCount === 1 ? "project" : "projects"} with Space Factor.</p>
                    <Link className="link2" href={`/developers/${p.developer.slug}`}>View developer page</Link>
                  </div>
                </div>
              </section>
            ) : null}

            <section className="blk" id="faq">
              <div className="s-head"><span className="kicker">FAQ</span><h2>Questions about {p.name}</h2></div>
              <div className="faq">
                {faqs.map((f, i) => (
                  <details key={f.q} open={i === 0}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          <aside className="enq" id="enquire">
            <EnquiryForm
              variant="proj"
              title="Get price details"
              intro="Price on request. We will call you back with details."
              enquiryType="Price Request"
              project={p.name}
              projects={waProject.includes(p.name) ? waProject : [p.name, ...waProject]}
              services={services.map((s) => s.title)}
              whatsapp={settings.whatsapp}
            />
          </aside>
        </div>

        {more.length ? (
          <section className="pad" style={{ paddingTop: 0 }}>
            <div className="wrap">
              <div className="s-head"><span className="kicker">More projects</span><h2>You may also like</h2></div>
              <div className="rel">
                {more.map((x) => (
                  <Link key={x.slug} className="rc" href={`/projects/${x.slug}`}>
                    <div className="rp">
                      {cover(x) ? <Image src={cover(x)} alt="" fill sizes="(max-width: 700px) 100vw, 360px" /> : <div className="gp"><b>{x.name}</b><span>Project photo pending</span></div>}
                    </div>
                    <b>{x.name}</b>
                    <span>{x.locality?.name ?? "Ahmedabad"} &middot; {typeLine(x)}</span>
                    <span className="pr">Price on request</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="pad disc">
          <div className="wrap">
            <p>Images are artistic impressions. Please check the project&rsquo;s RERA registration before you decide.{settings.agent_rera ? ` Agent RERA: ${settings.agent_rera}.` : ""}</p>
            {published ? <p>{p.published_on ? "Published" : "Last updated"}: {new Date(published).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}.</p> : null}
          </div>
        </section>
      </div>
      <JsonLd data={[projectSchema(p), breadcrumbs(crumbs), faqPage(faqs)]} />
    </div>
  );
}
