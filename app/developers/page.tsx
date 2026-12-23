import Link from "next/link";
import { DevMarquee, Faqs, PageHead, Pages, StayInTouch } from "@/components/mk/Parts";
import { DevLogo } from "@/components/ui/DevLogo";
import { JsonLd } from "@/components/ui/JsonLd";
import { getDevelopers, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { developersFaqs } from "@/lib/faqs";
import { faqPage } from "@/lib/schema";
import { meta } from "@/lib/seo";

export const metadata = meta({
  title: "Partner Developers in Ahmedabad – Space Factor",
  description: "Developers whose projects Space Factor lists in Shela, South Bopal and West Ahmedabad.",
  path: "/developers",
});

/** Developers index: a wall of logo tiles with the number of projects listed for each. */
export default async function DevelopersPage() {
  const [developers, all, settings, services] = await Promise.all([getDevelopers(), getProjects({ page_length: 100 }), getSiteSettings(), getServices()]);
  const count = (slug: string) => all.items.filter((p) => p.developer?.slug === slug).length;
  const crumbs = [{ name: "Home", href: "/" }, { name: "Developers", href: "/developers" }];
  const faqs = developersFaqs(
    [{ q: "Why do some developers show no projects?", a: "Only projects confirmed in the Space Factor system are shown. As more are added, they appear on the developer’s page." }],
    developers.map((d) => d.name),
  );
  return (
    <Pages>
      <PageHead
        crumbs={crumbs}
        eyebrow="Partner developers"
        h1="Developers we"
        em="work with"
        lead={`${developers.length} partner ${developers.length === 1 ? "developer" : "developers"} across West Ahmedabad. Each page lists the projects of that developer that Space Factor represents.`}
      />
      <section className="sec">
        <div className="wrap">
          <div className="dwall">
            {developers.map((d) => {
              const n = count(d.slug);
              return (
                <Link key={d.slug} className="dtile rv" href={`/developers/${d.slug}`} aria-label={`${d.name}, ${n} ${n === 1 ? "project" : "projects"}`}>
                  <span className="dplate"><DevLogo name={d.name} logo={d.logo} width={160} height={64} sizes="160px" /></span>
                  <span>
                    <b>{d.name}</b>
                    <small>{n ? `${n} ${n === 1 ? "project" : "projects"} listed` : "Partner developer"}</small>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="sec soft">
        <div className="wrap two-col">
          <div>
            <span className="eyebrow">For developers</span>
            <h2>Want to list a project with us?</h2>
            <p className="intro">Space Factor works as a project consultant on viability, financial planning and sales execution.</p>
            <p><Link className="btn btn-k" href="/services/project-consultancy">Project consultant</Link></p>
          </div>
          <Faqs faqs={faqs} />
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <span className="eyebrow">Partner developers</span>
          <DevMarquee developers={developers} />
        </div>
      </section>
      <StayInTouch s={settings} projects={all.items.map((p) => p.name)} services={services.map((x) => x.title)} />
      <JsonLd data={faqPage(faqs)} />
    </Pages>
  );
}
