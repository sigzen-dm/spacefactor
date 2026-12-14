import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapLoad } from "@/components/mk/MapLoad";
import { BrochureAsk } from "@/components/mk/BrochureAsk";
import { ProjectGallery } from "@/components/mk/ProjectGallery";
import { ProjectScene } from "@/components/mk/ProjectScene";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { JsonLd } from "@/components/ui/JsonLd";
import { getProject, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { projectFaqs } from "@/lib/faqs";
import { cardType, cover, locFull, typeLine } from "@/lib/format";
import { brochureFile } from "@/lib/brochure";
import { detailBlocks } from "@/lib/detail-cards";
import { breadcrumbs, faqPage, projectSchema } from "@/lib/schema";
import { meta, pattern } from "@/lib/seo";
import "@/app/mk/project.css";

// The brochure download block is switched off for now. Set to true to show it again.
const SHOW_BROCHURE = false;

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
  "Water Conservation": "M12 3c3 4 5 6.5 5 9a5 5 0 01-10 0c0-2.5 2-5 5-9zM10 14a2 2 0 002 2M4 21h16",
  "Drinking Water": "M7 3h10l-1.5 17a1 1 0 01-1 1h-5a1 1 0 01-1-1zM7.5 9h9",
  "Disposal of sewage Water": "M3 9h12a3 3 0 013 3v3M18 15v6M3 9v4h6M15 21h6",
  "Renewable Energy": "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1",
  Road: "M8 3L5 21M16 3l3 18M12 4v3M12 10v4M12 17v3",
  Elevator: "M6 3h12v18H6zM10 9l2-2 2 2M10 15l2 2 2-2",
  "Laundry Unit": "M5 3h14v18H5zM5 7h14M9 5h.01M12 18a4 4 0 100-8 4 4 0 000 8z",
  Clubhouse: "M5 21V9h14v12M3 21h18M12 9V3l4 1.5L12 6M9 13h2M13 13h2M9 17h2M13 17h2",
  Games: "M4 4h16v16H4zM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01",
  Track: "M7 6h10a6 6 0 010 12H7A6 6 0 017 6zM8.5 10h7a2 2 0 010 4h-7a2 2 0 010-4z",
  Yoga: "M12 3.5a1.8 1.8 0 100 3.6 1.8 1.8 0 000-3.6zM12 8.5v5M5 11.5l7 2 7-2M6 20c1.5-3 3.5-4.5 6-4.5s4.5 1.5 6 4.5",
  Racket: "M15 3a6 6 0 11-.01 0zM10.8 10.8L4 17.6a1.8 1.8 0 002.5 2.5l6.8-6.8",
  Library: "M5 4h4v16H5zM9 4h4v16H9zM15 6l4 1-3.5 13-4-1z",
  Cafe: "M4 8h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5zM16 9h2a2.5 2.5 0 010 5h-2M7 3v2M10 3v2M13 3v2",
  Theatre: "M3 7h18v13H3zM3 7l3-4h4l-3 4M10 7l3-4h4l-3 4M10 11.5v5l4-2.5z",
  Lounge: "M4 12V9a3 3 0 013-3h10a3 3 0 013 3v3M3 12a2 2 0 014 0v2h10v-2a2 2 0 014 0v5H3zM6 17v2M18 17v2",
  Studio: "M12 3a9 9 0 100 18c1.5 0 2-1 2-2s-1-2 0-3 2-1 4-1a2 2 0 002-2c0-5-4-10-8-10zM7.5 11h.01M10 7.5h.01M15 7.5h.01",
  Snooker: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 9a3 3 0 100 6 3 3 0 000-6z",
  Music: "M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z",
  Spa: "M8 3c-1 2 1 3 0 5M12 3c-1 2 1 3 0 5M16 3c-1 2 1 3 0 5M4 12h16v3a5 5 0 01-5 5H9a5 5 0 01-5-5z",
  Sports: "M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  Cricket: "M15 3l6 6-11 11-4 1 1-4zM4 20l2-2",
  Cycling: "M6 18a3 3 0 100-6 3 3 0 000 6zM18 18a3 3 0 100-6 3 3 0 000 6zM6 15l4-7h5l3 7M10 8l2 7M14 6h2",
  Amphitheatre: "M3 18c0-6 4-10 9-10s9 4 9 10M7 18c0-3 2-5 5-5s5 2 5 5M3 18h18",
  Business: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  Banquet: "M7 3v8M5 3v5a2 2 0 004 0V3M7 11v10M17 3c-2 1-3 4-3 8h3v10",
  EV: "M9 3v5M15 3v5M7 8h10v3a5 5 0 01-10 0zM12 16v5",
  CCTV: "M3 8l12-3 1 5L4 13zM16 8l5-1v6l-5-1M9 14l-1 5",
  Wifi: "M2 9a15 15 0 0120 0M5 12.5a10 10 0 0114 0M8.5 16a5 5 0 017 0M12 19.5h.01",
  Garbage: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5",
  Temple: "M12 3l8 5H4zM6 8v10M18 8v10M10 18v-5h4v5M4 21h16",
  Golf: "M12 3v14M12 3l6 3-6 3M8 20c0-2 8-2 8 0z",
  Pet: "M7 11a1.6 1.6 0 100-3.2A1.6 1.6 0 007 11zM17 11a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2zM10.2 7.8a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2zM13.8 7.8a1.6 1.6 0 100-3.2 1.6 1.6 0 000 3.2zM12 12c-3 0-5 2.5-5 4.5 0 1.5 1.2 2 2.5 2 1 0 1.7-.5 2.5-.5s1.5.5 2.5.5c1.3 0 2.5-.5 2.5-2C17 14.5 15 12 12 12z",
  Terrace: "M3 11l9-7 9 7M5 10v10h14V10M9 20v-5h6v5",
};

/** The icon for an amenity: the exact name first, then keywords (so a new ERP name still gets a fitting symbol), then a star. */
const AM_WORDS: [RegExp, string][] = [
  [/snooker|billiard|foosball/i, "Snooker"], [/badminton|tennis|squash|racket/i, "Racket"], [/cricket/i, "Cricket"],
  [/basketball|volleyball|football|sports?\b|court/i, "Sports"], [/jogging|running|walking|track/i, "Track"], [/cycl|bicycle|bike/i, "Cycling"],
  [/yoga|meditat|aerobic|zumba/i, "Yoga"], [/gym|fitness|workout/i, "Gym"], [/pool|swim/i, "Pool"],
  [/child|kid|play ?(area|ground|zone)|sand ?pit/i, "Children Park"], [/indoor|game|gaming|arcade|play ?station/i, "Games"],
  [/library|reading/i, "Library"], [/caf|coffee|restaurant|dining|food/i, "Cafe"], [/theat|cinema|movie|screening/i, "Theatre"],
  [/music|dance|karaoke/i, "Music"], [/studio|art\b|craft|hobby|multi-?purpose/i, "Studio"], [/spa\b|sauna|steam|jacuzzi|massage/i, "Spa"],
  [/terrace|sky ?deck|sit-?out|seating|gazebo|bench|lounge/i, "Lounge"], [/business|co-?work|office/i, "Business"],
  [/banquet|party|event/i, "Banquet"], [/amphi/i, "Amphitheatre"], [/club ?house/i, "Clubhouse"], [/hall|community|club/i, "Community Hall"],
  [/\bev\b|e-?vehicle|charging/i, "EV"], [/cctv|surveillance|camera/i, "CCTV"], [/secur|guard|intercom/i, "Security"],
  [/wi-?fi|internet|broadband/i, "Wifi"], [/garbage|waste|trash|disposal of (solid|garbage)/i, "Garbage"], [/temple|mandir|puja|prayer/i, "Temple"],
  [/golf/i, "Golf"], [/\bpets?\b|\bdog/i, "Pet"], [/lift|elevator/i, "Lift"], [/garden|lawn|park\b|landscap|green/i, "Garden"], [/fire/i, "Fire Safety"],
  [/bbq|barbe/i, "BBQ Area"], [/power|backup|generator/i, "Power Backup"], [/parking|garage/i, "Closed Car Parking"],
  [/drink/i, "Drinking Water"], [/sewage|drain/i, "Disposal of sewage Water"], [/solar|renewable|energy/i, "Renewable Energy"],
  [/rain|harvest|conserv/i, "Water Conservation"], [/water/i, "Water Supply"], [/road|street/i, "Road"], [/laundry|wash/i, "Laundry Unit"],
];
const amKey = (a: string): string => (AM[a] ? a : AM_WORDS.find(([re]) => re.test(a))?.[1] ?? "");
const amIcon = (a: string): string => AM[amKey(a)] ?? SI.Amenities;
/** Each kind of amenity has its own soft colour. An amenity the page has no symbol for still gets a colour, picked from its name. */
const TONE: Record<string, string> = {
  Pool: "blue", "Drinking Water": "blue", "Water Supply": "blue", "Water Conservation": "blue", "Laundry Unit": "blue", Wifi: "blue",
  "Disposal of sewage Water": "teal", "Closed Car Parking": "teal", Track: "teal", Lounge: "teal", Spa: "teal", Terrace: "teal",
  Garden: "green", "Renewable Energy": "green", Cricket: "green", EV: "green", Golf: "green", Pet: "green",
  Gym: "violet", Yoga: "violet", Studio: "violet",
  Security: "indigo", Library: "indigo", Clubhouse: "indigo", Amphitheatre: "indigo",
  "Fire Safety": "red", "BBQ Area": "red", Theatre: "red",
  "Children Park": "amber", "Power Backup": "amber", Racket: "amber", Sports: "amber", Cafe: "amber", Temple: "amber", Cycling: "amber",
  "Community Hall": "rose", Games: "rose", Music: "rose", Banquet: "rose", Snooker: "rose",
  Lift: "slate", Elevator: "slate", Road: "slate", Business: "slate", CCTV: "slate", Garbage: "slate",
};
const TONES = ["blue", "teal", "green", "violet", "indigo", "red", "amber", "rose"];
const amTone = (a: string): string => TONE[amKey(a)] ?? TONES[[...a].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];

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
  // The file itself is never put in the page: the visitor gets it after sending the brochure form.
  const hasFile = SHOW_BROCHURE && Boolean(p.brochure || (await brochureFile(p.name)));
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

            {SHOW_BROCHURE ? (
            <section className="blk" id="brochure" aria-label="Brochure">
              <div className="bro-in">
                <i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM15 3v4h4M12 11v6M9.5 14.5L12 17l2.5-2.5" /></svg></i>
                <div>
                  <small>Brochure</small>
                  <h2>{hasFile ? `Download the ${short} brochure` : `Get the ${short} brochure`}</h2>
                  <p>{hasFile ? `Tell us a little about yourself and the ${p.name} brochure opens straight away.` : "Share your details and the Space Factor team will send it to you."}</p>
                </div>
                <BrochureAsk project={p.name} short={short} hasFile={hasFile} projects={waProject.includes(p.name) ? waProject : [p.name, ...waProject]} services={services.map((s) => s.title)} whatsapp={settings.whatsapp} />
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
