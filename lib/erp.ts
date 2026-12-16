import "server-only";
import * as mock from "./mock/data";
import { articles } from "./mock/posts";
import * as live from "./erp-live";
import * as proj from "./erp-projects";
import { TYPE_PAGES } from "./format";
import type {
  Developer,
  EnquiryPayload,
  Locality,
  Post,
  PostTeaser,
  Project,
  ProjectFilters,
  Service,
  SiteSettings,
} from "./types";

/**
 * Server-only data layer (brief sections 4 and 10.6).
 *
 * - With PROJECT_API_BASE_URL set, projects, areas and developers come from the Space Factor Project API
 *   (lib/erp-projects.ts, docs: Space Factor Project API Documentation.pdf). The rest follows the next rule.
 * - With ERP_BASE_URL set, every call goes to the Sigzen website API (lib/erp-live.ts, docs: website_api.pdf).
 *   The endpoints are guest-allowed, so ERP_API_KEY and ERP_API_SECRET are optional. For a local bench also set
 *   ERP_HOST_HEADER (the site name, e.g. "real").
 * - Without ERP_BASE_URL, the same functions return the mock data in lib/mock/data.ts, so the site runs locally.
 *
 * The browser never calls ERPNext. Live responses are cached with tags, so the /api/revalidate webhook can refresh
 * only the pages that changed, with a 1-hour time-based fallback. If the API is down, throwing keeps Next.js
 * serving the last good cached page.
 */

const LIVE = Boolean(process.env.ERP_BASE_URL);
/** With PROJECT_API_BASE_URL set, projects, areas and developers come from the Space Factor Project API (lib/erp-projects.ts). */
const PROJECTS = Boolean(process.env.PROJECT_API_BASE_URL ?? process.env.ERP_API_URL);

export const usingErp = LIVE || PROJECTS;

export async function getSiteSettings(): Promise<SiteSettings> {
  return LIVE ? live.getSiteSettings() : mock.settings;
}

export async function getProjects(f: ProjectFilters = {}): Promise<{ items: Project[]; total: number }> {
  if (PROJECTS) return proj.getProjects(f);
  if (LIVE) return live.getProjects(f);
  let items = [...mock.projects];
  if (f.locality) items = items.filter((p) => p.locality?.slug === f.locality);
  if (f.developer) items = items.filter((p) => p.developer?.slug === f.developer);
  if (f.status) items = items.filter((p) => slugify(p.status) === f.status);
  if (f.type) items = items.filter((p) => slugify(p.type) === f.type);
  if (f.configuration) items = items.filter((p) => p.configurations.some((c) => c.unit_type.toLowerCase() === f.configuration!.toLowerCase()));
  if (f.featured) items = items.filter((p) => p.featured);
  if (f.q) {
    const q = f.q.toLowerCase();
    items = items.filter((p) => `${p.name} ${p.locality?.name ?? ""} ${p.developer?.name ?? ""}`.toLowerCase().includes(q));
  }
  items.sort((a, b) => a.sort_order - b.sort_order);
  const total = items.length;
  const size = f.page_length ?? 12;
  const page = Math.max(1, f.page ?? 1);
  return { items: items.slice((page - 1) * size, page * size), total };
}

/** The newest published projects, newest first. With the Project API this is get_featured_projects; otherwise the first of the list. */
export async function getFeaturedProjects(limit: number): Promise<Project[]> {
  if (PROJECTS) return proj.getFeatured(limit);
  return (await getProjects({ page_length: limit })).items;
}

/** Values for the project filters. Types and statuses are only set when the API says which ones are in use (otherwise show all). */
export type FilterOptions = { types?: string[]; statuses?: string[]; configurations: string[] };
/** The property types for the Projects menu and the type pages: from the ERP when connected, otherwise the site's own list. */
export async function getPropertyTypes(): Promise<{ slug: string; label: string }[]> {
  const fallback = TYPE_PAGES.map((t) => ({ slug: t.slug, label: t.label }));
  if (!PROJECTS) return fallback;
  try {
    const list = await proj.getPropertyTypes();
    return list && list.length ? list : fallback;
  } catch {
    return fallback;
  }
}

/** withText: also offer BHK sizes that projects only mention in their ERP text (used by the Projects page filter). */
export async function getFilterOptions(withText = false): Promise<FilterOptions> {
  if (PROJECTS) return (await proj.getFilterOptions(withText)) ?? { configurations: [] };
  return { configurations: [] };
}

export async function getProject(slug: string): Promise<Project | null> {
  if (PROJECTS) return proj.getProject(slug);
  if (LIVE) return live.getProject(slug);
  return mock.projects.find((p) => p.slug === slug) ?? null;
}

export async function getLocalities(): Promise<(Locality & { count: number })[]> {
  if (PROJECTS) return proj.getLocalities();
  if (LIVE) return live.getLocalities();
  return mock.localities.map((l) => ({ ...l, count: mock.projects.filter((p) => p.locality?.slug === l.slug).length }));
}

export async function getLocality(slug: string): Promise<Locality | null> {
  if (PROJECTS) return proj.getLocality(slug);
  if (LIVE) return live.getLocality(slug);
  return mock.localities.find((l) => l.slug === slug) ?? null;
}

export async function getDevelopers(): Promise<Developer[]> {
  if (PROJECTS) return proj.getDevelopers();
  return LIVE ? live.getDevelopers() : mock.developers;
}

export async function getDeveloper(slug: string): Promise<Developer | null> {
  if (PROJECTS) return proj.getDeveloper(slug);
  if (LIVE) return live.getDeveloper(slug);
  return mock.developers.find((d) => d.slug === slug) ?? null;
}

export async function getServices(): Promise<Service[]> {
  if (LIVE) return live.getServices();
  return [...mock.services].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getService(slug: string): Promise<Service | null> {
  if (LIVE) return live.getService(slug);
  return mock.services.find((s) => s.slug === slug) ?? null;
}

export async function getBlogTeasers(): Promise<PostTeaser[]> {
  if (!LIVE) return mock.posts;
  // Until the ERP has published articles, the guides written for the site are listed.
  const fromErp = await live.getBlogTeasers();
  return fromErp.length ? fromErp : mock.posts;
}

/** One article by its slug (the guides written for the site; the ERP's article body is not wired in yet). */
export async function getPost(slug: string): Promise<Post | null> {
  return articles.find((a) => a.slug === slug) ?? null;
}

export async function getFaqs(): Promise<{ q: string; a: string }[]> {
  return LIVE ? live.getFaqs() : mock.faqs;
}

export async function getSitemapEntries(): Promise<{ type: string; slug: string; modified: string }[]> {
  if (PROJECTS) {
    const services = await getServices();
    return [...(await proj.getSitemapEntries()), ...services.map((s) => ({ type: "service", slug: s.slug, modified: s.modified }))];
  }
  if (LIVE) return live.getSitemapEntries();
  return [
    ...mock.projects.map((p) => ({ type: "project", slug: p.slug, modified: p.modified })),
    ...mock.localities.map((l) => ({ type: "locality", slug: l.slug, modified: l.modified })),
    ...mock.developers.map((d) => ({ type: "developer", slug: d.slug, modified: d.modified })),
    ...mock.services.map((s) => ({ type: "service", slug: s.slug, modified: s.modified })),
  ];
}

/** Old name -> new slug, for /property_detail/<Name> redirects (brief 5.3). */
export async function legacyProjectRedirects(): Promise<{ from: string; to: string }[]> {
  if (PROJECTS) return proj.legacyProjectRedirects();
  if (LIVE) return live.legacyProjectRedirects();
  return mock.projects.map((p) => ({ from: p.name.toLowerCase(), to: `/projects/${p.slug}` }));
}

/** Creates (or updates) a Lead. Called only from the Next.js server (brief 10.4 and 10.6). */
export async function createEnquiry(payload: EnquiryPayload): Promise<{ ok: boolean; lead?: string; error?: string }> {
  if (LIVE) return live.createEnquiry(payload);
  if (PROJECTS) return proj.createLead(payload); // the ERP's insert method, saved as a Lead
  // Local development: keep enquiries in a JSON-lines file instead of ERPNext.
  const line = JSON.stringify({ ...payload, source: "Website", created: new Date().toISOString() }) + "\n";
  try {
    const { appendFile, mkdir } = await import("node:fs/promises");
    await mkdir(".data", { recursive: true });
    await appendFile(".data/enquiries.jsonl", line);
  } catch {
    // Read-only filesystem (serverless preview): the mock layer cannot store it, so only log it.
    console.log("[enquiry not stored: mock data layer]", line.trim());
  }
  return { ok: true, lead: "LOCAL-" + Date.now() };
}

export function slugify(s: string): string {
  return s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
