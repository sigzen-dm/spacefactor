import Link from "next/link";
import { Faqs, PageHead, Pages, ProjectCardMk, StayInTouch } from "@/components/mk/Parts";
import { JsonLd } from "./JsonLd";
import { getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { breadcrumbs, collectionPage, faqPage } from "@/lib/schema";
import type { Project } from "@/lib/types";

export interface Crumb {
  name: string;
  path: string;
}

interface Props {
  path: string;
  crumbs: Crumb[];
  h1: string;
  lead: string;
  projects: Project[];
  faqs?: { q: string; a: string }[];
  related?: { label: string; href: string }[];
  /** Small label above the H1 and the title of the project list. */
  eyebrow?: string;
  listTitle?: string;
  /** Shown inside the title bar, under the lead (the developer's logo and facts). */
  hero?: React.ReactNode;
  /** A section shown between the title bar and the project list (the locality page's "getting around" and map). */
  before?: React.ReactNode;
  /** A section shown just above the "Stay in touch" block (the developer page's "Other partners" row). */
  after?: React.ReactNode;
  faqTitle?: string;
}

/** Locality, developer, status and type pages share this template: title bar, project grid, FAQs, links (brief 6.4, 6.5, 5.2). */
export async function Collection({ path, crumbs, h1, lead, projects, faqs, related, eyebrow, listTitle, hero, before, after, faqTitle }: Props) {
  const [settings, services, all] = await Promise.all([getSiteSettings(), getServices(), getProjects({ page_length: 100 })]);
  // "Projects in Shela, Ahmedabad" is shown as "Projects in" + the grey second line "Shela, Ahmedabad".
  const cut = h1.indexOf(" in ");
  const head = cut > 0 ? h1.slice(0, cut + 3) : h1;
  const em = cut > 0 ? h1.slice(cut + 4) : undefined;
  return (
    <Pages>
      <PageHead crumbs={crumbs.map((c) => ({ name: c.name, href: c.path }))} eyebrow={eyebrow} h1={head} em={em} lead={lead}>
        {hero}
      </PageHead>
      {before}
      <section className="sec soft">
        <div className="wrap">
          <div className="sec-h">
            <div>
              <span className="eyebrow">{projects.length} {projects.length === 1 ? "project" : "projects"} listed</span>
              <h2>{listTitle ?? "Projects"}</h2>
            </div>
          </div>
          {projects.length ? (
            <div className="grid3">
              {projects.map((p) => (
                <ProjectCardMk key={p.slug} p={p} />
              ))}
            </div>
          ) : (
            <p className="note">No project is listed here yet. <Link className="lnk" href="/projects">See all projects</Link></p>
          )}
        </div>
      </section>
      {faqs?.length ? (
        <section className="sec">
          <div className="wrap split">
            <div>
              <span className="eyebrow">FAQ</span>
              <h2>{faqTitle ?? "Questions"}</h2>
            </div>
            <Faqs faqs={faqs} />
          </div>
        </section>
      ) : null}
      {related?.length ? (
        <section className="sec">
          <div className="wrap">
            <span className="eyebrow">Explore nearby</span>
            <ul className="tags">
              {related.map((r) => (
                <li key={r.href}><Link href={r.href}>{r.label}</Link></li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
      {after}
      <StayInTouch s={settings} projects={all.items.map((p) => p.name)} services={services.map((x) => x.title)} />
      <JsonLd data={[breadcrumbs(crumbs), collectionPage(h1, path, projects), ...(faqs?.length ? [faqPage(faqs)] : [])]} />
    </Pages>
  );
}
