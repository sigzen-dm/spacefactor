import Link from "next/link";
import { notFound } from "next/navigation";
import { Collection } from "@/components/ui/Collection";
import { areaCopy } from "@/lib/areas";
import { getLocalities, getLocality, getProjects, getSiteSettings } from "@/lib/erp";
import { localityFaqs } from "@/lib/faqs";
import { meta, pattern } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getLocalities()).map((l) => ({ locality: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ locality: string }> }) {
  const { locality } = await params;
  const l = await getLocality(locality);
  if (!l) return {};
  const { total } = await getProjects({ locality });
  return meta({ ...pattern.locality(l.name, total), path: `/projects-in/${l.slug}` });
}

/** Brief 6.4: H1 "Projects in {Locality}, Ahmedabad", intro, project grid, FAQs and nearby localities. */
export default async function LocalityPage({ params }: { params: Promise<{ locality: string }> }) {
  const { locality } = await params;
  const [l, all, res, settings] = await Promise.all([getLocality(locality), getLocalities(), getProjects({ locality, page_length: 100 }), getSiteSettings()]);
  if (!l) notFound();
  const path = `/projects-in/${l.slug}`;
  const here = areaCopy(l.slug, l.name);
  // Only localities that have a position on the map are pinned; the landmarks are the ones the site already lists for the area (no distances are invented).
  const pins = all.map((x) => ({ x, c: areaCopy(x.slug, x.name) })).filter((p) => p.c.x != null && p.c.y != null);
  const about = here.about ? (
    <section className="sec" aria-labelledby="area-about">
      <div className="wrap" style={{ maxWidth: 860 }}>
        <span className="eyebrow">About the area</span>
        <h2 id="area-about" style={{ fontSize: "clamp(24px,2.6vw,34px)", maxWidth: "none" }}>{here.about.title}</h2>
        {here.about.subtitle ? <p className="intro" style={{ marginTop: 10, fontWeight: 600 }}>{here.about.subtitle}</p> : null}
        <div style={{ marginTop: 20 }}>
          {here.about.paragraphs.map((p) => (
            <p key={p} className="intro" style={{ marginBottom: 16 }}>{p}</p>
          ))}
        </div>
        <p className="intro" style={{ marginTop: 22, fontWeight: 600, color: "var(--ink)" }}>{here.about.tagline}</p>
      </div>
    </section>
  ) : null;
  const facts =
    pins.length || here.near.length ? (
      <section className="sec">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Quick facts</span>
            <h2 style={{ fontSize: "clamp(22px,2.3vw,30px)" }}>Getting around from {l.name}</h2>
            {here.near.length ? (
              <div className="facts" style={{ gridTemplateColumns: "repeat(2,1fr)" }}>
                {here.near.map((n) => (
                  <div className="fact" key={n}><small>Near</small><b>{n}</b></div>
                ))}
              </div>
            ) : null}
          </div>
          {pins.length ? (
            <div>
              <div className="mapc">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/map.jpg" alt="Map of West Ahmedabad showing the localities Space Factor covers" loading="lazy" />
                {pins.map((p) => (
                  <Link key={p.x.slug} className={`mp${p.x.slug === l.slug ? " on" : ""}`} style={{ "--x": p.c.x, "--y": p.c.y } as React.CSSProperties} href={`/projects-in/${p.x.slug}`}>
                    <i /><span>{p.x.name}</span>
                  </Link>
                ))}
              </div>
              <p className="note">Map data &copy; OpenStreetMap contributors. Pins are approximate.</p>
            </div>
          ) : null}
        </div>
      </section>
    ) : null;
  return (
    <Collection
      before={<>{about}{facts}</>}
      faqTitle={`${l.name} questions`}
      path={path}
      crumbs={[{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }, { name: l.name, path }]}
      h1={`Projects in ${l.name}, Ahmedabad`}
      eyebrow="Locality"
      listTitle={`Projects in ${l.name}`}
      lead={l.intro}
      projects={res.items}
      faqs={localityFaqs(l.faqs, l.name, res.items.map((x) => x.name), settings)}
      related={l.nearby.map((s) => all.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x).map((x) => ({ label: `Projects in ${x.name}`, href: `/projects-in/${x.slug}` }))}
    />
  );
}
