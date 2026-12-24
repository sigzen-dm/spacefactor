import "server-only";
import * as mock from "./mock/data";
import { slugify, stripHtml, toStatus, toType } from "./erp-live";
import { TYPE_PAGES } from "./format";
import type { Configuration, Developer, EnquiryPayload, Locality, Project, ProjectFilters } from "./types";

/**
 * Data layer for the Space Factor Project API (docs: "Space Factor Project API Documentation.pdf", Nov 28, 2026).
 *
 *   {PROJECT_API_BASE_URL}/api/method/sigzen_realestate.api.project_api.<endpoint>
 *
 * Four guest endpoints: get_featured_projects, get_projects, get_filter_options, get_project_detail. They return
 * published projects only, newest first (published_on desc). Only this server-side module calls them; the browser never does.
 *
 * The API has no endpoints for areas or developers, so those lists are built from the projects themselves.
 * Area intros, area FAQs, developer descriptions and developer logos are merged from the site's own copy by slug.
 */

// ERP_API_URL, ERP_API_KEY and ERP_API_SECRET are accepted as the developer's names for the same settings.
const BASE = (process.env.PROJECT_API_BASE_URL ?? process.env.ERP_API_URL ?? "").replace(/\/$/, "");
const PREFIX = process.env.PROJECT_API_PREFIX ?? "sigzen_realestate.api.project_api";
// The endpoints are guest-allowed. If the server later asks for a key, set these two on the host (never in the repo); the call then sends
// "Authorization: token <key>:<secret>", the standard Frappe form.
const KEY = process.env.PROJECT_API_KEY ?? process.env.ERP_API_KEY;
const SECRET = process.env.PROJECT_API_SECRET ?? process.env.ERP_API_SECRET;

type R = Record<string, unknown>;

const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const rec = (v: unknown): R => (v && typeof v === "object" && !Array.isArray(v) ? (v as R) : {});
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const strings = (v: unknown): string[] => arr(v).map((x) => stripHtml(str(x))).filter(Boolean);
const iso = (v: unknown): string => {
  const t = Date.parse(str(v).replace(" ", "T")); // "2026-11-28 00:32:06.029002" -> ISO form
  return Number.isNaN(t) ? new Date(0).toISOString() : new Date(t).toISOString();
};

/** GET one endpoint. Returns null on 404 (unknown or unpublished slug). Throws on other errors so Next keeps the last good page. */
async function get<T>(method: string, params: Record<string, string | number | undefined>, tags: string[]): Promise<T | null> {
  const u = new URL(`/api/method/${PREFIX}.${method}`, BASE);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") u.searchParams.set(k, String(v));
  const headers: Record<string, string> = { Accept: "application/json" };
  if (KEY && SECRET) headers.Authorization = `token ${KEY}:${SECRET}`;
  const res = await fetch(u, { headers, next: { tags, revalidate: 3600 } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Project API ${method} failed: ${res.status}`);
  const json = (await res.json()) as { message?: T };
  return json.message ?? null;
}

/** The ERP stores names in capitals ("SUN FOOTPRINTS"); the site shows them as "Sun Footprints". Names with lower case letters are left alone. */
const tidy = (s: string): string => (/[a-z]/.test(s) ? s : s.toLowerCase().replace(/(^|[\s&(/-])([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase()));

/** Photo links are public /files/... paths. A stray ?query would make next/image refuse the page, so it is dropped. */
const fileUrl = (v: unknown): string => str(v).split(/[?#]/)[0];

/** A public brochure file served by the ERP (/files/...). Private files and anything else are ignored, so the page falls back to the enquiry form. */
const brochureUrl = (v: unknown): string | undefined => {
  const u = fileUrl(v);
  return /^\/files\//.test(u) || /^https:\/\//.test(u) ? u : undefined;
};

const refOf = (name: string): { name: string; slug: string } | null => (name ? { name: tidy(name), slug: slugify(name) } : null);
/** Developer names can contain "&" ("GOYAL&CO."), which should read as "and" in the web address: goyal-and-co. */
const devRef = (name: string): { name: string; slug: string } | null => (name ? { name: tidy(name), slug: partnerSlug(slugify(name.replace(/&/g, " and "))) } : null);

/**
 * The ERP spells a developer in full ("Sun Builders", "Gala Developers") while the site's partner pages use the short slug ("sun", "gala").
 * Without matching them, the partner's page and logo showed no projects while the real projects sat under a page nobody linked to.
 * A developer whose name, minus words like builders, developers, group and limited, equals a known partner's is that partner.
 */
const NOISE = new Set(["builders", "builder", "developers", "developer", "group", "groups", "buildcon", "realty", "infra", "infrastructure", "constructions", "construction", "projects", "private", "pvt", "limited", "ltd", "llp", "ll", "and", "co", "company", "companies", "of", "the"]);
const baseOf = (slug: string): string => slug.split("-").filter((w) => w && !NOISE.has(w)).join("-");
function partnerSlug(slug: string): string {
  const known = new Set<string>([...PARTNERS, ...HAS_LOGO]);
  if (known.has(slug)) return slug;
  const base = baseOf(slug);
  if (!base) return slug;
  for (const k of known) if (baseOf(k) === base) return k;
  return slug;
}

const num = (v: unknown): number | undefined => {
  const n = typeof v === "number" ? v : Number(str(v).replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};
/** "2027-12-31" -> "December 2027"; free text such as "Dec 2027" is kept as written. */
const monthYear = (v: unknown): string | undefined => {
  const t = str(v);
  if (!t) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}/.test(t)) return t;
  return new Date(t.slice(0, 10) + "T00:00:00Z").toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
};
const sqft = (n: number) => `${n.toLocaleString("en-IN")} sq ft`;

/**
 * Configurations arrive as plain labels today ("3 BHK"). If the ERP starts sending objects, the size is picked up as well:
 * carpet_min / carpet_max (sq ft), or a ready-made text in size / carpet_area / area.
 */
function configs(v: unknown): Configuration[] {
  return arr(v)
    .map((x): Configuration | null => {
      if (typeof x === "string") return stripHtml(x) ? { unit_type: stripHtml(x) } : null;
      const o = rec(x);
      const unit_type = stripHtml(str(o.unit_type ?? o.configuration ?? o.name ?? o.type));
      if (!unit_type) return null;
      const lo = num(o.carpet_min ?? o.carpet_area_min ?? o.min_area);
      const hi = num(o.carpet_max ?? o.carpet_area_max ?? o.max_area);
      const text = str(o.size ?? o.carpet_area ?? o.area);
      const size = text || (lo && hi && lo !== hi ? `${lo.toLocaleString("en-IN")} to ${sqft(hi)}` : lo || hi ? sqft((lo ?? hi) as number) : "");
      return { unit_type, carpet_min: lo, carpet_max: hi, size: size || undefined };
    })
    .filter((x): x is Configuration => Boolean(x));
}

/** A project card, as returned by get_projects and get_featured_projects. */
function fromCard(c: R, order: number): Project {
  const name = tidy(str(c.name));
  const cover = fileUrl(c.cover_image);
  const cfg = configs(c.configurations);
  const type = toType(str(c.property_type));
  return {
    slug: slugify(str(c.slug) || name),
    name,
    summary_type: cfg.map((x) => x.unit_type).join(" & ") || type,
    developer: devRef(str(c.developer)),
    locality: refOf(str(c.location)),
    type,
    status: toStatus(str(c.status)),
    configurations: cfg,
    address: { line: "", pincode: "" },
    landmark: "",
    short_description: "",
    overview: [],
    highlights: [],
    amenities: [],
    gallery: cover ? [{ url: cover, alt: `${name}, artistic impression`, category: "Exterior", cover: true }] : [],
    nearby: [],
    faqs: [],
    featured: false,
    sort_order: order,
    modified: iso(c.modified ?? c.published_on),
    published_on: iso(c.published_on),
  };
}

/** Every published project, newest first. One cached call; the lists, filters, areas and developers are all cut from it. */
async function cards(): Promise<Project[]> {
  const r = await get<R>("get_projects", {}, ["projects"]);
  const list = arr(r?.projects).map((c, i) => fromCard(rec(c), i));
  // The API already sorts by published_on, then modified (both newest first). Sorting again keeps the order right if that ever changes; ties keep the API order.
  // "modified" is the last save, so it must never come before the first-published date.
  return list.sort((a, b) => (b.published_on ?? "").localeCompare(a.published_on ?? "") || b.modified.localeCompare(a.modified) || a.sort_order - b.sort_order);
}

/**
 * The BHK sizes a project offers, for the configuration filter. When the ERP has the project's configurations saved, those are used. Many
 * projects have none saved and only mention their sizes in the description, so the filter then reads the project's own ERP text
 * (description, highlights, details). It is only used to match the filter, never shown as a fact. Filling in the project's
 * configurations in the ERP replaces this guess.
 */
const bhkIn = (text: string): string[] => {
  const found = new Set<string>();
  // "3 BHK", "3 & 4 BHK", "3, 4 and 5 BHK", "2/3 BHK": the numbers before the word BHK.
  for (const m of text.matchAll(/((?:(?<!\d)\d(?!\d)\s*(?:,|&|\/|-|and|or|to)?\s*)+)\s*BHK\b/gi)) for (const d of m[1].match(/\d/g) ?? []) found.add(`${d} BHK`);
  return [...found];
};

async function offered(p: Project): Promise<string[]> {
  if (p.configurations.length) return p.configurations.map((c) => c.unit_type);
  try {
    const d = await getProject(p.slug);
    if (!d) return [];
    return bhkIn([...d.overview, ...d.highlights, stripHtml(d.details_html ?? "")].join(" . "));
  } catch {
    return [];
  }
}

/** get_project_detail. */
function fromDetail(d: R, all: Project[]): Project {
  const name = tidy(str(d.property_name));
  const slug = slugify(str(d.slug) || name);
  const card = all.find((p) => p.slug === slug);
  const cover = fileUrl(d.cover_image);
  const photos = arr(d.gallery)
    .map((g) => ({ url: fileUrl(rec(g).url), caption: str(rec(g).caption), alt: str(rec(g).alt) }))
    .filter((g) => g.url);
  const gallery = (photos.length ? photos : cover ? [{ url: cover, caption: "", alt: "" }] : []).map((g, n) => ({
    url: g.url,
    alt: g.alt || g.caption || `${name}, artistic impression`,
    caption: g.caption || undefined,
    category: "Exterior" as const,
    cover: n === 0,
  }));
  const cfg = configs(d.configurations);
  const type = toType(str(d.property_type));
  const overview = strings(d.description);
  const similar = arr(d.similar_projects)
    .map((s) => all.find((p) => p.slug === slugify(str(rec(s).slug))))
    .filter((p): p is Project => Boolean(p));
  return {
    slug,
    name,
    summary_type: cfg.map((x) => x.unit_type).join(" & ") || type,
    developer: devRef(str(d.builder_name)),
    locality: refOf(str(d.property_area)),
    type,
    status: toStatus(str(d.project_status)),
    rera_number: str(d.rera_number) || undefined,
    brochure: brochureUrl(d.brochure ?? d.property_brochure ?? d.brochure_url),
    possession: monthYear(d.possession ?? d.possession_date ?? d.project_end_date),
    facts: {
      land_area: str(d.land_area) || undefined,
      towers: num(d.towers ?? d.total_no_of_towersblocks),
      units: num(d.units ?? d.number_of_units),
      floors: num(d.floors),
      carpet_area: str(d.average_carpet_area) || undefined,
    },
    configurations: cfg,
    address: { line: str(d.address), pincode: str(d.pincode) },
    map_url: str(d.map_link) || undefined,
    details_html: str(d.project_details) || undefined,
    similar,
    landmark: "",
    short_description: (overview[0] ?? "").slice(0, 300),
    overview,
    highlights: strings(d.highlights),
    amenities: strings(d.amenities),
    gallery,
    nearby: [],
    faqs: [],
    featured: false,
    sort_order: card?.sort_order ?? 0,
    seo: str(d.search_title) || str(d.search_description) ? { title: str(d.search_title), description: str(d.search_description) } : undefined,
    modified: iso(d.modified ?? d.published_on),
    published_on: iso(d.published_on),
  };
}

/* ------------------------------ public functions (same signatures as the mock layer) ------------------------------ */

export async function getProjects(f: ProjectFilters = {}): Promise<{ items: Project[]; total: number }> {
  let items = await cards();
  if (f.locality) items = items.filter((p) => p.locality?.slug === f.locality);
  if (f.developer) items = items.filter((p) => p.developer?.slug === f.developer);
  if (f.status) items = items.filter((p) => slugify(p.status) === f.status);
  if (f.type) items = items.filter((p) => slugify(p.type) === f.type);
  if (f.configuration) {
    const c = f.configuration.toLowerCase();
    const sizes = await Promise.all(items.map(offered));
    items = items.filter((_, i) => sizes[i].some((x) => x.toLowerCase() === c));
  }
  if (f.q) {
    const q = f.q.toLowerCase();
    items = items.filter((p) => `${p.name} ${p.locality?.name ?? ""} ${p.developer?.name ?? ""}`.toLowerCase().includes(q));
  }
  const size = f.page_length ?? 12;
  const page = Math.max(1, f.page ?? 1);
  return { items: items.slice((page - 1) * size, page * size), total: items.length };
}

/** get_featured_projects: the newest published projects. One call serves the home hero (4) and the home row (12). */
export async function getFeatured(limit: number): Promise<Project[]> {
  const list = await get<unknown[]>("get_featured_projects", { limit }, ["projects"]);
  return arr(list).map((c, i) => fromCard(rec(c), i));
}

/**
 * get_property_types: the property types the ERP offers (for example "Commercial", "Mixed Development", "Residential"). They feed the Projects
 * menu and the type pages. The slug is the site's slug for the type, so it matches the type filter ("Mixed Development" is mixed-use).
 */
export async function getPropertyTypes(): Promise<{ slug: string; label: string }[] | null> {
  const list = await get<unknown>("get_property_types", {}, ["projects", "types"]);
  if (!list) return null;
  const seen = new Set<string>();
  const out: { slug: string; label: string }[] = [];
  for (const name of strings(list)) {
    const slug = slugify(toType(name));
    if (seen.has(slug)) continue;
    seen.add(slug);
    out.push({ slug, label: tidy(name) });
  }
  // Menu order of the site; types it has no page for yet go last.
  const rank = (s: string) => (TYPE_PAGES.findIndex((t) => t.slug === s) + 1 || 99);
  return out.sort((a, b) => rank(a.slug) - rank(b.slug));
}

/** get_filter_options: only values that at least one published project uses. Types and statuses are returned as the site's own slugs. */
export async function getFilterOptions(withText = false): Promise<{ types: string[]; statuses: string[]; configurations: string[] } | null> {
  const o = await get<R>("get_filter_options", {}, ["projects"]);
  if (!o) return null;
  let configurations = strings(o.configurations);
  if (withText) {
    // Add the sizes that projects only mention in their text, so every button matches the projects it finds.
    const sizes = (await Promise.all((await cards()).map(offered))).flat();
    const n = (x: string) => Number.parseInt(x, 10) || 99;
    configurations = [...new Set([...configurations, ...sizes])].sort((a, b) => n(a) - n(b) || a.localeCompare(b));
  }
  return {
    types: [...new Set(strings(o.types).map((t) => slugify(toType(t))))],
    statuses: [...new Set(strings(o.statuses).map((s) => slugify(toStatus(s))))],
    configurations,
  };
}

export async function getProject(slug: string): Promise<Project | null> {
  const d = await get<R>("get_project_detail", { slug }, ["projects", `project:${slug}`]);
  if (!d || !str(d.property_name)) return null;
  return fromDetail(d, await cards());
}

/** Areas with a client-written page (lib/areas.ts) that may have no project in the ERP yet. */
const EXTRA_AREAS = ["shilaj", "iskcon-ambli"];

export async function getLocalities(): Promise<(Locality & { count: number })[]> {
  const found = new Map<string, { name: string; count: number; modified: string }>();
  for (const p of await cards()) {
    if (!p.locality) continue;
    const e = found.get(p.locality.slug);
    if (e) {
      e.count += 1;
      if (p.modified > e.modified) e.modified = p.modified;
    } else found.set(p.locality.slug, { name: p.locality.name, count: 1, modified: p.modified });
  }
  // Areas the client wrote up are listed even before a project is added there.
  for (const slug of EXTRA_AREAS) {
    const m = mock.localities.find((x) => x.slug === slug);
    if (m && !found.has(slug)) found.set(slug, { name: m.name, count: 0, modified: m.modified });
  }
  return [...found.entries()]
    .map(([slug, e]) => {
      const m = mock.localities.find((x) => x.slug === slug);
      return { slug, name: e.name, city: "Ahmedabad", intro: m?.intro ?? "", faqs: m?.faqs ?? [], nearby: m?.nearby ?? [], modified: e.modified, count: e.count };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getLocality(slug: string): Promise<Locality | null> {
  const hit = (await getLocalities()).find((l) => l.slug === slug);
  if (!hit) return null;
  const { count: _count, ...locality } = hit;
  return locality;
}

/** Partner developers whose logos the client supplied. Their logos are in /public/images/developers/<slug>.png. */
const PARTNERS = ["gala", "goyal-and-co", "sun", "serenity-group", "palak-group", "siddhipriya-group", "gamara-buildcon-private-limited", "rajyash", "venus"];

/** Developers that have a logo file in /public/images/developers. Any other developer shows a text mark until its logo is added here and in that folder. */
const HAS_LOGO = new Set(["gala", "gamara-buildcon-private-limited", "goyal-and-co", "kavisha-group", "palak-group", "serenity-group", "sheladia", "siddhipriya-group", "sun", "vishwanath-builders", "rajyash", "venus"]);

/** Developers shown in lists, the logo row and the sitemap: those with a logo file and those with at least one published project. */
export async function getDevelopers(): Promise<Developer[]> {
  // A developer with a logo file, or any developer that has a published project (a new one the client just added): shown with a text mark until its logo is supplied.
  const withProjects = new Set((await cards()).map((p) => p.developer?.slug));
  return (await allDevelopers()).filter((d) => d.logo || withProjects.has(d.slug));
}

async function allDevelopers(): Promise<Developer[]> {
  const found = new Map<string, { name: string; modified: string }>();
  for (const p of await cards()) {
    if (!p.developer) continue;
    const e = found.get(p.developer.slug);
    if (!e) found.set(p.developer.slug, { name: p.developer.name, modified: p.modified });
    else if (p.modified > e.modified) e.modified = p.modified;
  }
  // Partners agreed with the client are listed even before a project of theirs is in the ERP: a logo card and a page that says so.
  for (const slug of PARTNERS) {
    const m = mock.developers.find((x) => x.slug === slug);
    if (m && !found.has(slug)) found.set(slug, { name: m.name, modified: m.modified });
  }
  return [...found.entries()]
    .map(([slug, e]) => {
      const m = mock.developers.find((x) => x.slug === slug);
      return {
        slug,
        name: m?.name ?? e.name,
        logo: HAS_LOGO.has(slug) ? (m?.logo ?? `/images/developers/${slug}.png`) : "",
        description: m?.description ?? `${e.name} is a partner developer of Space Factor.`,
        about: m?.about,
        established: m?.established,
        key_projects: m?.key_projects,
        website: m?.website,
        modified: e.modified,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getDeveloper(slug: string): Promise<Developer | null> {
  const all = await allDevelopers();
  // An old or fuller spelling of a partner ("sun-builders") finds the partner's page; the page then redirects to the short address.
  return all.find((d) => d.slug === slug) ?? all.find((d) => d.slug === partnerSlug(slug)) ?? null;
}

/** Projects, areas and developers. The caller adds the services. */
export async function getSitemapEntries(): Promise<{ type: string; slug: string; modified: string }[]> {
  const [projects, locs, devs] = await Promise.all([cards(), getLocalities(), getDevelopers()]);
  return [
    ...projects.map((p) => ({ type: "project", slug: p.slug, modified: p.modified })),
    ...locs.map((l) => ({ type: "locality", slug: l.slug, modified: l.modified })),
    ...devs.map((d) => ({ type: "developer", slug: d.slug, modified: d.modified })),
  ];
}

export async function legacyProjectRedirects(): Promise<{ from: string; to: string }[]> {
  return (await cards()).flatMap((p) => [
    { from: p.slug, to: `/projects/${p.slug}` },
    { from: p.name.toLowerCase(), to: `/projects/${p.slug}` },
  ]);
}


/* ------------------------------ enquiries ------------------------------ */

/** The Lead Source the ERP should show for website enquiries. The ERP has no "Website" source yet, so it is left empty unless LEAD_SOURCE is set. */
const LEAD_SOURCE = process.env.LEAD_SOURCE?.trim();

/**
 * Saves a website enquiry in the ERP as a Lead, with Frappe's own insert method (POST /api/method/frappe.client.insert).
 * Every field of the form is kept: the ones the Lead has a field for go there, the rest are written into its message.
 * Called only from the Next.js server, so the ERP key and secret never reach the browser.
 */
export async function createLead(p: EnquiryPayload): Promise<{ ok: boolean; lead?: string; error?: string }> {
  // The Lead links to the project by its ERP name, which is what get_projects returns as "name" (the site shows it tidied).
  let property: string | undefined;
  let projectLabel = p.project;
  if (p.project) {
    const key = p.project.trim().toLowerCase();
    const r = await get<R>("get_projects", {}, ["projects"]);
    const hit = arr(r?.projects).map(rec).find((c) => str(c.slug).toLowerCase() === key || str(c.name).toLowerCase() === key || tidy(str(c.name)).toLowerCase() === key);
    if (hit) {
      property = str(hit.name);
      projectLabel = tidy(str(hit.name));
    }
  }
  const digits = p.mobile.replace(/\D/g, "").slice(-10);
  const notes = [
    p.message,
    "--- Website enquiry ---",
    `Enquiry type: ${p.enquiry_type}`,
    projectLabel && `Project: ${projectLabel}`,
    p.service && `Service: ${p.service}`,
    p.article && `Article: ${p.article}`,
    p.preferred_time && `Preferred call time: ${p.preferred_time}`,
    `Consent to be contacted: ${p.consent ? "Yes" : "No"}`,
    p.landing_page && `Page: ${p.landing_page}`,
    p.referrer && `Came from: ${p.referrer}`,
    [p.utm_source, p.utm_medium, p.utm_campaign].filter(Boolean).length ? `UTM: ${[p.utm_source, p.utm_medium, p.utm_campaign].filter(Boolean).join(" / ")}` : "",
  ].filter(Boolean).join("\n");
  const doc: Record<string, unknown> = {
    doctype: "Lead",
    status: "Lead",
    first_name: p.name,
    custom_full_name: p.name,
    mobile_no: `+91${digits}`,
    custom_contact_number: `+91${digits}`,
    whatsapp_no: `+91${digits}`,
    request_type: p.enquiry_type === "General" || p.enquiry_type === "Blog" ? "Request for Information" : "Product Enquiry",
    message: notes,
    custom_requirement_details: [p.enquiry_type, projectLabel ?? p.service].filter(Boolean).join(": ").slice(0, 140),
  };
  if (p.email) doc.email_id = p.email;
  if (property) doc.custom_property_name = property;
  if (LEAD_SOURCE) doc.source = LEAD_SOURCE;

  const headers: Record<string, string> = { Accept: "application/json", "Content-Type": "application/json" };
  if (KEY && SECRET) headers.Authorization = `token ${KEY}:${SECRET}`;
  const res = await fetch(new URL("/api/method/frappe.client.insert", BASE), { method: "POST", headers, body: JSON.stringify({ doc }), cache: "no-store" });
  const json = (await res.json().catch(() => ({}))) as { message?: { name?: string }; exc_type?: string };
  if (!res.ok) throw new Error(`ERP insert failed: ${res.status} ${json.exc_type ?? ""}`.trim());
  return { ok: true, lead: json.message?.name };
}
