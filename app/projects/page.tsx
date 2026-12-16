import Link from "next/link";
import { Faqs, PageHead, Pages, ProjectCardMk, StayInTouch } from "@/components/mk/Parts";
import { ProjectsToolbar } from "@/components/mk/ProjectsToolbar";
import { JsonLd } from "@/components/ui/JsonLd";
import { getDevelopers, getFilterOptions, getLocalities, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { projectsIndexFaqs } from "@/lib/faqs";
import { cardType, STATUS_PAGES, TYPE_PAGES } from "@/lib/format";
import { breadcrumbs, collectionPage, faqPage } from "@/lib/schema";
import { meta } from "@/lib/seo";

// Filter and pagination variants canonicalise to /projects (brief 5.1, 8.2).
export const metadata = meta({
  title: "Residential & Commercial Projects in Ahmedabad",
  description: "Browse residential and commercial projects in Shela, South Bopal and West Ahmedabad. Filter by locality, type, status and developer.",
  path: "/projects",
});

const PAGE_SIZE = 12;
const FAQS = [
  { q: "How do I get the price of a project?", a: "Prices are shown on request. Open a project and use the enquiry form, call or WhatsApp, and our team will share price details and the brochure." },
  { q: "Which localities do these projects cover?", a: "Projects are listed across Shela, South Bopal, Bopal-Ambli, Sanand and Wapa in West Ahmedabad." },
];

type SP = { locality?: string; type?: string; status?: string; developer?: string; configuration?: string; sort?: string; view?: string; page?: string };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const list = sp.view === "list";
  const [matched, all, localities, developers, options, settings, services] = await Promise.all([
    // All matching projects are fetched so that Sort applies to the whole list, then the page is cut from it.
    getProjects({ locality: sp.locality, type: sp.type, status: sp.status, developer: sp.developer, configuration: sp.configuration, page: 1, page_length: 500 }),
    getProjects({ page_length: 100 }),
    getLocalities(),
    getDevelopers(),
    getFilterOptions(true),
    getSiteSettings(),
    getServices(),
  ]);
  const faqs = projectsIndexFaqs(FAQS, settings);
  // With the Project API, only types and statuses that a published project uses are offered, so no filter returns zero results.
  const types = options.types ? TYPE_PAGES.filter((t) => options.types!.includes(t.slug)) : TYPE_PAGES;
  const statuses = options.statuses ? STATUS_PAGES.filter((s) => options.statuses!.includes(s.slug)) : STATUS_PAGES;
  const total = matched.total;
  const ordered = sp.sort === "newest" ? [...matched.items].sort((a, b) => (b.published_on ?? b.modified).localeCompare(a.published_on ?? a.modified)) : matched.items;
  const items = ordered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = (n: number) => {
    const q = new URLSearchParams();
    (Object.entries(sp) as [string, string | undefined][]).forEach(([k, v]) => {
      if (v && k !== "page") q.set(k, v);
    });
    if (n > 1) q.set("page", String(n));
    return `/projects${q.size ? `?${q}` : ""}`;
  };
  const crumbs = [{ name: "Home", href: "/" }, { name: "Projects", href: "/projects" }];

  return (
    <Pages>
      <PageHead crumbs={crumbs} eyebrow="Project directory" h1="Residential & Commercial Projects" em="in Ahmedabad" />
      <ProjectsToolbar
        localities={localities.map((l) => ({ slug: l.slug, label: l.name }))}
        types={types.map((t) => ({ slug: t.slug, label: t.label }))}
        statuses={statuses.map((s) => ({ slug: s.slug, label: s.label }))}
        developers={developers.map((d) => ({ slug: d.slug, label: d.name }))}
        configurations={options.configurations}
        current={{ locality: sp.locality, type: sp.type, status: sp.status, developer: sp.developer, configuration: sp.configuration, sort: sp.sort, view: sp.view }}
        total={total}
      />
      <section className="sec">
        <div className="wrap">
          <p className="intro" style={{ marginBottom: 48 }}>
            Space Factor represents residential and commercial projects across Shela, South Bopal, Bopal-Ambli, Sanand and Wapa in West Ahmedabad. Filter by locality, type, status, developer or configuration, then call, WhatsApp or send an enquiry for price details and the brochure. Prices are shown on request. Our team can arrange a site visit and help you compare options. Images are artistic impressions.
          </p>
          {items.length && list ? (
            <div className="lst">
              {items.map((p, i) => (
                <Link key={p.slug} className="lrow" href={`/projects/${p.slug}`}>
                  <span className="i">{String((page - 1) * PAGE_SIZE + i + 1).padStart(2, "0")}</span>
                  <span className="n">{p.name}</span>
                  <span className="c"><small>Locality</small>{p.locality?.name ?? "Ahmedabad"}</span>
                  <span className="t"><small>Configuration</small>{cardType(p)}</span>
                  <span><small>Status</small>{p.status}</span>
                  <span className="a" aria-hidden="true">&rarr;</span>
                </Link>
              ))}
            </div>
          ) : items.length ? (
            <div className="grid3">
              {items.map((p) => (
                <ProjectCardMk key={p.slug} p={p} />
              ))}
            </div>
          ) : (
            <p className="note">No project matches these filters yet. <Link className="lnk" href="/projects">Show all projects</Link></p>
          )}
          {pages > 1 ? (
            <nav className="pager" aria-label="Pagination">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link key={n} href={qs(n)} aria-current={n === page ? "page" : undefined}>{n}</Link>
              ))}
            </nav>
          ) : null}
        </div>
      </section>
      <section className="sec soft">
        <div className="wrap split">
          <div>
            <span className="eyebrow">FAQ</span>
            <h2>Before you shortlist</h2>
          </div>
          <Faqs faqs={faqs} />
        </div>
      </section>
      <StayInTouch s={settings} projects={all.items.map((p) => p.name)} services={services.map((x) => x.title)} />
      <JsonLd data={[breadcrumbs([{ name: "Home", path: "/" }, { name: "Projects", path: "/projects" }]), collectionPage("Projects in Ahmedabad", "/projects", items), faqPage(faqs)]} />
    </Pages>
  );
}
