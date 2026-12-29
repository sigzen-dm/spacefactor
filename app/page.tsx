import Link from "next/link";
import { FeaturedRail } from "@/components/home/FeaturedRail";
import { HomeHero } from "@/components/home/HomeHero";
import { LocalityMap, type MapArea } from "@/components/home/LocalityMap";
import { BlogBand, ContactBand, DevelopersBand, FaqBand, StatusBand, TrustStrip, WhyBand } from "@/components/home/MkSections";
import { SecondOpinion } from "@/components/home/SecondOpinion";
import { ServicesScene } from "@/components/home/ServicesScene";
import { JsonLd } from "@/components/ui/JsonLd";
import { getBlogTeasers, getDevelopers, getFaqs, getFeaturedProjects, getFilterOptions, getLocalities, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { areaCopy, AREA_COPY } from "@/lib/areas";
import { SHOW_BLOG } from "@/lib/flags";
import { cardType, cover, locFull, STATUS_PAGES, TYPE_PAGES } from "@/lib/format";
import { faqPage } from "@/lib/schema";
import { meta, pattern } from "@/lib/seo";
import "./mk/home.css";

export const metadata = meta({ ...pattern.home, path: "/" });

// The newest project comes first, then the rest: the hero shows the newest projects that have a cover photo and the row shows the newest 12.
// With the Project API this is get_featured_projects (newest published first); a project added in the ERP appears first with nothing to change here.
const FEATURED_COUNT = 12;
const HERO_COUNT = 4;

export default async function HomePage() {
  const [settings, featured, all, localities, services, developers, posts, faqs, options] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(FEATURED_COUNT),
    getProjects({ page_length: 100 }),
    getLocalities(),
    getServices(),
    getDevelopers(),
    SHOW_BLOG ? getBlogTeasers() : Promise.resolve([]),
    getFaqs(),
    getFilterOptions(),
  ]);

  const slides = featured
    .filter((p) => !!cover(p))
    .slice(0, HERO_COUNT)
    .map((p) => ({ slug: p.slug, name: p.name, meta: `${p.locality?.name ?? "Ahmedabad"} · ${p.status}`, img: cover(p) }));

  const rail = featured.map((p) => ({ slug: p.slug, name: p.name, loc: locFull(p), type: cardType(p), img: cover(p) }));

  const order = Object.keys(AREA_COPY);
  const areas: MapArea[] = [...localities]
    .sort((a, b) => (order.indexOf(a.slug) + 1 || 99) - (order.indexOf(b.slug) + 1 || 99) || a.name.localeCompare(b.name))
    .map((l) => {
      const c = areaCopy(l.slug, l.name);
      const ps = all.items.filter((p) => p.locality?.slug === l.slug);
      const lead = ps.find((p) => !!cover(p));
      return {
        slug: l.slug,
        name: l.name,
        count: ps.length || l.count,
        x: c.x,
        y: c.y,
        text: c.text,
        near: c.near,
        projects: ps.map((p) => ({ slug: p.slug, name: p.name })),
        lead: lead ? { slug: lead.slug, name: lead.name, img: cover(lead) } : null,
      };
    });

  const devCounts: Record<string, number> = {};
  all.items.forEach((p) => {
    if (p.developer) devCounts[p.developer.slug] = (devCounts[p.developer.slug] ?? 0) + 1;
  });

  const withStatus = (s: string) => all.items.filter((p) => p.status === s);
  const lead = (s: string) => withStatus(s).find((p) => !!cover(p));
  const ready = lead("Ready to Move");
  const building = lead("Under Construction");

  const types = options.types ? TYPE_PAGES.filter((t) => options.types!.includes(t.slug)) : TYPE_PAGES;
  const statuses = options.statuses ? STATUS_PAGES.filter((s) => options.statuses!.includes(s.slug)) : STATUS_PAGES;

  return (
    <div className="mk-home">
      <HomeHero slides={slides} localities={localities.map((l) => ({ slug: l.slug, name: l.name }))} types={[...types]} statuses={[...statuses]} />

      <TrustStrip s={settings} developers={developers.length} localities={localities.length} projects={all.total} />

      <section id="projects">
        <div className="wrap">
          <div className="s-head">
            <div>
              <span className="kicker">Featured projects</span>
              <h2>Featured properties</h2>
            </div>
            <div className="fp-ctl">
              <span className="fp-hint">
                <span className="hov">Hover a project to see its location and type</span>
                <span className="tap">Tap a project to see its location and type</span>
              </span>
              <div className="arrows">
                <button type="button" className="arrow" id="fpPrev" aria-label="Previous projects"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" /></svg></button>
                <button type="button" className="arrow" id="fpNext" aria-label="More projects"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" /></svg></button>
              </div>
              <Link className="fp-all" href="/projects">View all properties</Link>
            </div>
          </div>
          <FeaturedRail items={rail} />
        </div>
      </section>

      <LocalityMap areas={areas} />

      <StatusBand
        entries={[
          { key: "ready-to-move", count: withStatus("Ready to Move").length, img: ready ? cover(ready) : "", imgAlt: ready ? `${ready.name}, a ready to move project` : "" },
          { key: "under-construction", count: withStatus("Under Construction").length, img: building ? cover(building) : "", imgAlt: building ? `${building.name}, an under construction project` : "" },
        ]}
      />

      <ServicesScene services={services} />
      <DevelopersBand developers={developers} counts={devCounts} />
      <WhyBand />
      {SHOW_BLOG ? <BlogBand posts={posts.map((p, i) => ({ ...p, cover: p.cover ?? rail[i % Math.max(rail.length, 1)]?.img }))} /> : null}
      <ContactBand s={settings} projects={all.items.map((p) => p.name)} services={services.map((s) => s.title)} />
      <FaqBand faqs={faqs} />
      <SecondOpinion />
      <JsonLd data={faqPage(faqs)} />
    </div>
  );
}
