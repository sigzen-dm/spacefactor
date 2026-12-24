import { notFound, permanentRedirect } from "next/navigation";
import { DevMarquee } from "@/components/mk/Parts";
import { Collection } from "@/components/ui/Collection";
import { DevLogo } from "@/components/ui/DevLogo";
import { getDeveloper, getDevelopers, getProjects } from "@/lib/erp";
import { meta, pattern } from "@/lib/seo";

export async function generateStaticParams() {
  return (await getDevelopers()).map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = await getDeveloper(slug);
  if (!d) return {};
  return meta({ ...pattern.developer(d.name), path: `/developers/${d.slug}` });
}

/** Brief 6.5: H1 "{Developer} Projects in Ahmedabad", logo, short profile, their projects listed with Space Factor. */
export default async function DeveloperPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d0 = await getDeveloper(slug);
  if (!d0) notFound();
  // The page answers to the partner's own address, so an older or fuller spelling does not show an empty duplicate.
  if (d0.slug !== slug) permanentRedirect(`/developers/${d0.slug}`);
  const d = d0;
  const [res, everyone] = await Promise.all([getProjects({ developer: d.slug, page_length: 100 }), getDevelopers()]);
  const path = `/developers/${d.slug}`;
  return (
    <Collection
      before={
        d.about?.length || d.key_projects?.length ? (
          <>
            {d.about?.length ? (
              <section className="sec">
                <div className="wrap">
                  <span className="eyebrow">About the developer</span>
                  <h2 style={{ fontSize: "clamp(22px,2.3vw,30px)" }}>About {d.name}</h2>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))", gap: "0 48px", marginTop: 18 }}>
                    {d.about.map((t) => (
                      <p key={t} className="intro">{t}</p>
                    ))}
                  </div>
                </div>
              </section>
            ) : null}
            {d.key_projects?.length ? (
              <section className="sec">
                <div className="wrap">
                  <span className="eyebrow">Key projects</span>
                  <h2 style={{ fontSize: "clamp(22px,2.3vw,30px)" }}>Well-known projects by {d.name}</h2>
                  <ul className="tags" style={{ marginTop: 22 }}>
                    {d.key_projects.map((k) => (
                      <li key={k}><span className="kp">{k}</span></li>
                    ))}
                  </ul>
                </div>
              </section>
            ) : null}
          </>
        ) : null
      }
      after={
        everyone.length > 1 ? (
          <section className="sec soft">
            <div className="wrap">
              <span className="eyebrow">Other partners</span>
              <div style={{ marginTop: 28 }}><DevMarquee developers={everyone} /></div>
            </div>
          </section>
        ) : null
      }
      path={path}
      crumbs={[{ name: "Home", path: "/" }, { name: "Developers", path: "/developers" }, { name: d.name, path }]}
      h1={`${d.name} Projects in Ahmedabad`}
      lead={d.description}
      projects={res.items}
      eyebrow="Developer"
      listTitle={`Projects by ${d.name}`}
      hero={
        <div className="dhero">
          <span className="dplate"><DevLogo name={d.name} logo={d.logo} alt={d.name} width={180} height={72} /></span>
          <div className="meta3">
            <div><small>Listed with Space Factor</small><b>{res.total} {res.total === 1 ? "project" : "projects"}</b></div>
            {d.established ? <div><small>Established</small><b>{d.established}</b></div> : null}
            {d.website ? <div><small>Website</small><b><a href={d.website} rel="noopener">Visit</a></b></div> : null}
          </div>
        </div>
      }
    />
  );
}
