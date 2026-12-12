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
import { detailBlocks } from "@/lib/detail-cards";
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
/** Line icons for the "Key details" cards (24x24, stroked). */
const SI: Record<string, string> = {
  Check: "M5 12.5l4.5 4.5L19 7.5",
  Info: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 100 18 9 9 0 000-18z",
  Pin: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z",
  Configuration: "M3 19V6M3 14h18v5M21 19v-7a3 3 0 00-3-3h-7v5M7 11.5h.01",
  "Average carpet area": "M4 4h16v16H4zM4 12h16M12 4v16",
  Possession: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  "Land area": "M4 4h16v16H4zM4 12h16M12 4v16",
  Towers: "M6 21V8l6-4 6 4v13M10 21v-5h4v5M10 11h4",
  Units: "M4 21V10l8-6 8 6v11zM9 21v-6h6v6",
  Floors: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5",
  Amenities: "M12 3l2.2 5.3L20 9l-4.3 3.8 1.3 5.7-5-2.9-5 2.9 1.3-5.7L4 9l5.8-.7z",
  Gallery: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M9 9.5h.01",
  Location: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z",
  "Listed on": "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  "Last updated": "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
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
  "Drinking Water": "M7 3h10l-1.5 17a1 1 0 01-1 1h-5a1 1 0 01-1-1zM7.5 9h9",
  "Disposal of sewage Water": "M3 9h12a3 3 0 013 3v3M18 15v6M3 9v4h6M15 21h6",
  "Renewable Energy": "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1",
  Road: "M8 3L5 21M16 3l3 18M12 4v3M12 10v4M12 17v3",
  Elevator: "M6 3h12v18H6zM10 9l2-2 2 2M10 15l2 2 2-2",
  "Laundry Unit": "M5 3h14v18H5zM5 7h14M9 5h.01M12 18a4 4 0 100-8 4 4 0 000 8z",
};

/** The icon for an amenity: the exact name first, then keywords (so a new ERP name still gets a fitting symbol), then a star. */
const AM_WORDS: [RegExp, string][] = [
  [/pool|swim/i, "Pool"], [/lift|elevator/i, "Lift"], [/garden|lawn|park|landscap/i, "Garden"], [/gym|fitness/i, "Gym"],
  [/child|kid|play/i, "Children Park"], [/hall|club|banquet|lounge/i, "Community Hall"], [/fire/i, "Fire Safety"],
  [/secur|cctv|guard/i, "Security"], [/bbq|barbe/i, "BBQ Area"], [/power|backup|generator/i, "Power Backup"], [/parking|garage/i, "Closed Car Parking"],
  [/drink/i, "Drinking Water"], [/sewage|drain/i, "Disposal of sewage Water"], [/solar|renewable|energy/i, "Renewable Energy"],
  [/water/i, "Water Supply"], [/road|street/i, "Road"], [/laundry|wash/i, "Laundry Unit"],
];
const amKey = (a: string): string => (AM[a] ? a : AM_WORDS.find(([re]) => re.test(a))?.[1] ?? "");
const amIcon = (a: string): string => AM[amKey(a)] ?? SI.Amenities;
/** Each kind of amenity has its own soft colour (water blue, greenery green, safety red and so on). */
const TONE: Record<string, string> = {
  Pool: "blue", "Drinking Water": "blue", "Water Supply": "blue", "Water Conservation": "blue", "Laundry Unit": "blue",
  "Disposal of sewage Water": "teal", "Closed Car Parking": "teal",
  Garden: "green", "Renewable Energy": "green",
  Gym: "violet", Security: "indigo", "Fire Safety": "red", "BBQ Area": "red",
  "Children Park": "amber", "Power Backup": "amber",
  "Community Hall": "rose", Lift: "slate", Elevator: "slate", Road: "slate",
};
const amTone = (a: string): string => TONE[amKey(a)] ?? "slate";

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
  const short = p.name.replace(/^the\s+/i, ""); // "The Masterpiece" -> "Masterpiece", so "the" is not doubled in sentences
  const blocks = p.details_html ? detailBlocks(p.details_html) : [];
  const steps = [
    { k: "Overview", h: `About ${p.name}`, body: <>{p.overview.map((t) => <p key={t}>{t}</p>)}</> },
    p.highlights.length
      ? { k: "Highlights", h: "What stands out", body: <ul>{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul> }
      : { k: "Highlights", h: "Project snapshot", body: <ul><li>{cardType(p)}</li><li>{p.status}</li><li>{locFull(p)}</li></ul> },
  ];
  const faqs = projectFaqs(p, settings);
  const published = p.published_on ?? p.modified;
  const waProject = all.items.map((x) => x.name);
  // "Configurations & details" cards: every configuration from the ERP (with its size when the ERP has one), then the other
  // details the ERP holds. Anything not in the ERP is left out. The hero and the strip above do not repeat these.
  const sf = p.facts ?? {};
  // A configuration card only appears when the ERP supplies its size; the plain BHK labels are already in the strip above.
  const cfgCards = p.configurations.filter((c) => c.size).map((c) => ({ k: "Configuration", v: c.unit_type, size: c.size, cfg: true }));
  const extra: { k: string; v: string }[] = [
    ...(p.possession ? [{ k: "Possession", v: p.possession }] : []),
    ...(sf.land_area ? [{ k: "Land area", v: sf.land_area }] : []),
    ...(sf.carpet_area ? [{ k: "Average carpet area", v: sf.carpet_area }] : []),
    ...(sf.towers ? [{ k: "Towers", v: String(sf.towers) }] : []),
    ...(sf.units ? [{ k: "Units", v: String(sf.units) }] : []),
    ...(sf.floors ? [{ k: "Floors", v: String(sf.floors) }] : []),
  ];
  const snap = [...cfgCards.map((c) => ({ ...c })), ...extra.map((m) => ({ ...m, size: undefined as string | undefined, cfg: false }))];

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

      <section className="bro" id="brochure" aria-label="Brochure">
        <div className="wrap">
          <div className="bro-in">
            <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM15 3v4h4M12 11v6M9.5 14.5L12 17l2.5-2.5" /></svg></i>
            <div>
              <small>Brochure</small>
              <h2>{p.brochure ? `Download the ${short} brochure` : `Get the ${short} brochure`}</h2>
              <p>{p.brochure ? `Read the full details of ${p.name} at your own pace.` : "Share your number and the Space Factor team will send it to you."}</p>
            </div>
            {p.brochure ? (
              <a className="btn btn-white" href={p.brochure} target="_blank" rel="noopener" download data-event="brochure_download">Download brochure</a>
            ) : (
              <a className="btn btn-white" href="#enquire" data-event="brochure_request">Get the brochure</a>
            )}
          </div>
        </div>
      </section>

      <ProjectScene img={img} alt={`${p.name} project visual, artistic impression`} steps={steps} />

      <div className="light">
        <div className="wrap lay">
          <div className="main">
            {p.amenities.length ? (
              <section className="blk" id="amen">
                <div className="s-head"><span className="kicker">Amenities</span><h2>What the project offers</h2></div>
                <ul className="agrid">
                  {p.amenities.map((a) => (
                    <li key={a}><span className={`ai t-${amTone(a)}`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={amIcon(a)} /></svg></span>{a}</li>
                  ))}
                </ul>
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

            {snap.length || blocks.length ? (
              <section className="blk" id="details">
                <div className="s-head"><span className="kicker">Project details</span><h2>More about {p.name}</h2></div>
                {snap.length ? (
                  <ul className="sgrid">
                    {snap.map((x) => {
                      const inner = (
                        <>
                          <i className="si" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={SI[x.k] ?? "M12 5v14M5 12h14"} /></svg></i>
                          <span>
                            <small>{x.k}</small>
                            <b>{x.v}</b>
                            {x.cfg ? <em>{x.size}</em> : null}
                          </span>
                        </>
                      );
                      return (
                        <li key={`${x.k}-${x.v}`}>
                          <div className="sc">{inner}</div>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                {blocks.length ? (
                  <div className="dgrid">
                    {blocks.map((b, n) =>
                      b.kind === "heading" ? (
                        <h3 className="dhead" key={n}>{b.text}</h3>
                      ) : b.kind === "point" ? (
                        <article className="dcard dpoint" key={n}>
                          <i className="si" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={b.title && /bhk|rk/i.test(b.title) ? SI.Configuration : SI.Check} /></svg></i>
                          {b.title ? <h4>{b.title}</h4> : null}
                          <p>{b.text}</p>
                        </article>
                      ) : b.kind === "text" ? (
                        <article className="dcard" key={n}>
                          <i className="si" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={SI.Info} /></svg></i>
                          <p>{b.text}</p>
                        </article>
                      ) : (
                        <article className="dcard dlist" key={n}>
                          {b.title ? <h3>{b.title}</h3> : null}
                          <ul>
                            {b.items.map((it) => (
                              <li key={it.name}>
                                <i className="si" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={SI.Pin} /></svg></i>
                                <span>{it.name}</span>
                                <b>{it.value.replace(/\bminutes?\b/i, "min").replace(/\bkms\b/i, "km")}</b>
                              </li>
                            ))}
                          </ul>
                        </article>
                      ),
                    )}
                  </div>
                ) : null}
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
