import "server-only";
import http from "node:http";
import https from "node:https";
import * as mock from "./mock/data";
import type {
  Developer,
  EnquiryPayload,
  Locality,
  PostTeaser,
  Project,
  ProjectFilters,
  ProjectStatus,
  ProjectType,
  Service,
  SiteSettings,
} from "./types";

/**
 * Live data layer for the Sigzen website API (docs: website_api.pdf).
 *
 *   {ERP_BASE_URL}/api/method/sigzen_realestate_thespacefactor.api.website.<method>
 *
 * Every read endpoint is guest-allowed, so no API key is needed. Records are identified by their ERPNext doc name
 * ("id" in responses). The website uses slugs, so ids are turned into slugs here and resolved back with small cached
 * indexes. The browser never calls the API; only this server-side module does.
 *
 * Fields the API document names are mapped directly. The "project card" and a few list shapes are not spelled out in
 * the document, so those are read with the tolerant helpers below. Run `npm run probe` against the bench to print the
 * real shapes, then tighten the mappers marked "CONFIRM".
 */

const BASE = process.env.ERP_BASE_URL ?? "";
const HOST = process.env.ERP_HOST_HEADER; // local bench: the site name, e.g. "real", sent as the Host header
const PREFIX = process.env.ERP_API_PREFIX ?? "sigzen_realestate_thespacefactor.api.website";
const KEY = process.env.ERP_API_KEY;
const SECRET = process.env.ERP_API_SECRET;

type R = Record<string, unknown>;
type Params = Record<string, string | number | boolean | undefined>;

/* ------------------------------ transport ------------------------------ */

function headers(extra?: Record<string, string>): Record<string, string> {
  const h: Record<string, string> = { Accept: "application/json", ...extra };
  if (HOST) h.Host = HOST;
  if (KEY && SECRET) h.Authorization = `token ${KEY}:${SECRET}`;
  return h;
}

function url(method: string, params: Params = {}): URL {
  const u = new URL(`/api/method/${PREFIX}.${method}`, BASE);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") u.searchParams.set(k, String(v));
  return u;
}

type Res = { status: number; ok: boolean; json(): Promise<unknown> };

/**
 * fetch() ignores a custom Host header, which a local bench needs to pick the site ("Host: real").
 * When ERP_HOST_HEADER is set, use Node's http client instead. In production (a normal hostname) it stays plain fetch,
 * so Next.js can cache the response with tags.
 */
async function rawFetch(u: URL, init: { method?: string; headers: Record<string, string>; body?: string; tags?: string[] }): Promise<Res> {
  if (!HOST) {
    return fetch(u, { method: init.method, headers: init.headers, body: init.body, ...(init.tags ? { next: { tags: init.tags, revalidate: 3600 } } : { cache: "no-store" as const }) });
  }
  const request = u.protocol === "https:" ? https.request : http.request;
  return new Promise<Res>((resolve, reject) => {
    const req = request(u, { method: init.method ?? "GET", headers: init.headers, timeout: 15000 }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const status = res.statusCode ?? 0;
        const text = Buffer.concat(chunks).toString("utf8");
        resolve({ status, ok: status >= 200 && status < 300, json: async () => JSON.parse(text) });
      });
    });
    req.on("timeout", () => req.destroy(new Error("ERP request timed out")));
    req.on("error", reject);
    if (init.body) req.write(init.body);
    req.end();
  });
}

/** GET a method. Returns null on 404 (unknown or unpublished record). Throws on other errors so Next keeps the last good page. */
async function get<T>(method: string, params: Params, tags: string[]): Promise<T | null> {
  const res = await rawFetch(url(method, params), { headers: headers(), tags });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`ERP ${method} failed: ${res.status}`);
  const json = (await res.json()) as { message: T };
  return json.message ?? null;
}

/* ------------------------------ helpers ------------------------------ */

export function slugify(s: string): string {
  return s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const rec = (v: unknown): R => (v && typeof v === "object" && !Array.isArray(v) ? (v as R) : {});
const str = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
function first(r: R, ...keys: string[]): unknown {
  for (const k of keys) {
    const v = r[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return undefined;
}
/** A readable label from a string or an object like {id,name,title}. */
function label(v: unknown): string {
  if (typeof v === "string") return v.trim();
  return str(first(rec(v), "title", "name", "label", "id"));
}
/** The doc name (id) from a string or an object. */
function idOf(v: unknown): string {
  if (typeof v === "string") return v.trim();
  return str(first(rec(v), "id", "name"));
}
function ref(v: unknown): { name: string; slug: string } | null {
  const name = label(v);
  if (!name) return null;
  return { name, slug: slugify(idOf(v) || name) };
}
export function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
const paragraphs = (text: string): string[] => stripHtml(text).split(/\n{2,}/).map((p) => p.replace(/\n/g, " ").trim()).filter(Boolean);
const names = (v: unknown): string[] => arr(v).map(label).filter(Boolean);
const iso = (v: unknown): string => {
  const t = Date.parse(str(v));
  return Number.isNaN(t) ? new Date().toISOString() : new Date(t).toISOString();
};

/** The API's status values are "Yet To Launch", "Under Construction" and "Ready Possession". */
export function toStatus(v: string): ProjectStatus {
  const x = v.toLowerCase();
  if (/ready|possession|complet/.test(x)) return "Ready to Move";
  if (/yet|upcoming|launch/.test(x)) return "Upcoming";
  return "Under Construction";
}
const STATUS_API: Record<string, string> = { upcoming: "Yet To Launch", "under-construction": "Under Construction", "ready-to-move": "Ready Possession" };
export function toType(v: string): ProjectType {
  const x = v.toLowerCase();
  if (/villa|bungalow|weekend/.test(x)) return "Weekend Villas";
  if (/plot|land/.test(x)) return "Plotted";
  if (/mixed/.test(x)) return "Mixed Use";
  if (/commercial|office|shop|retail/.test(x)) return "Commercial";
  return "Residential";
}

/* ------------------------------ indexes (cached) ------------------------------ */

type SiteData = { contact?: R; stats?: R; localities?: unknown[]; types?: unknown[]; statuses?: unknown[]; developers?: unknown[] };
const siteData = () => get<SiteData>("get_site_data", {}, ["settings"]).then((d) => d ?? {});

async function localityRefs(): Promise<{ id: string; name: string; slug: string; count: number }[]> {
  const d = await get<R>("get_localities", {}, ["projects", "localities"]);
  return arr(first(rec(d), "localities") ?? d).map((x) => {
    const o = rec(x);
    const id = idOf(typeof x === "string" ? x : first(o, "id", "name", "locality"));
    return { id, name: label(first(o, "title", "name", "locality") ?? x), slug: slugify(id), count: Number(first(o, "count", "project_count", "projects")) || 0 };
  }).filter((l) => l.id);
}
async function developerRefs(): Promise<{ id: string; name: string; slug: string; count: number }[]> {
  const d = await get<R>("get_developers", {}, ["projects", "developers"]);
  return arr(first(rec(d), "developers") ?? d).map((x) => {
    const o = rec(x);
    const id = idOf(typeof x === "string" ? x : first(o, "id", "name"));
    return { id, name: label(first(o, "title", "name") ?? x), slug: slugify(id), count: Number(first(o, "count")) || 0 };
  }).filter((d2) => d2.id);
}

type Card = { id: string; slug: string; name: string; modified: string };
/** slug -> doc name, for every published project. Cached with the "projects" tag. */
async function projectIndex(): Promise<Card[]> {
  const out: Card[] = [];
  for (let page = 1; page <= 20; page++) {
    const r = await get<R>("get_projects", { page, page_length: 50 }, ["projects"]);
    const list = arr(r?.projects);
    for (const c of list) {
      const p = toProject(rec(c), page * 1000 + out.length);
      out.push({ id: idOf(c) || p.name, slug: p.slug, name: p.name, modified: p.modified });
    }
    if (list.length < 50) break;
  }
  return out;
}

/* ------------------------------ mappers ------------------------------ */

/** CONFIRM: the project card shape is not documented. Common field names are tried in order. */
function toProject(r: R, order = 0, detail?: R): Project {
  const d = detail ?? {};
  const id = idOf(r) || idOf(d);
  const name = label(first(r, "title", "project_name", "name") ?? id) || id;
  const slugSrc = str(first(r, "slug", "route")).split("/").filter(Boolean).pop() || id || name;
  const cover = str(first(r, "cover_image", "image", "thumbnail", "cover", "photo"));
  const images = arr(d.images).map((i) => ({ url: str(rec(i).url ?? i), caption: str(rec(i).caption) })).filter((i) => i.url);
  const gallery = (images.length ? images : cover ? [{ url: cover, caption: "" }] : []).map((i, n) => ({
    url: i.url,
    alt: i.caption || `${name}, artistic impression`,
    caption: i.caption || undefined,
    category: "Exterior" as const,
    cover: n === 0,
  }));
  const addr = first(d, "address") ?? first(r, "address");
  const addrObj = rec(addr);
  const desc = str(first(d, "description", "short_description") ?? first(r, "short_description", "description", "tagline"));
  const cfg = arr(first(r, "configurations", "unit_types", "configuration")).map((c) => {
    const o = rec(c);
    return { unit_type: label(typeof c === "string" ? c : first(o, "unit_type", "type", "name", "title")), carpet_min: Number(first(o, "carpet_min", "min_area", "area_min")) || undefined, carpet_max: Number(first(o, "carpet_max", "max_area", "area_max")) || undefined };
  }).filter((c) => c.unit_type);
  const type = toType(label(first(r, "type", "property_type")));
  const summary = str(first(r, "summary_type", "configuration_label", "config_label", "unit_summary")) || cfg.map((c) => c.unit_type).join(" & ") || type;
  return {
    slug: slugify(slugSrc),
    name,
    tagline: str(first(r, "tagline")) || undefined,
    summary_type: summary,
    developer: ref(first(r, "developer", "builder", "developer_name", "builder_name")),
    locality: ref(first(r, "locality", "area", "area_name", "location")),
    type,
    status: toStatus(label(first(r, "status", "possession_status", "project_status"))),
    possession: str(first(d, "possession", "possession_date") ?? first(r, "possession", "possession_date")) || undefined,
    rera_number: str(first(d, "rera_number") ?? first(r, "rera_number", "rera")) || undefined,
    configurations: cfg,
    address: { line: typeof addr === "string" ? addr.trim() : str(first(addrObj, "line", "address", "address_line")), pincode: str(first(addrObj, "pincode", "postal_code")) },
    landmark: str(first(r, "landmark")),
    map_url: str(first(d, "map_url")) || undefined,
    details_html: str(first(d, "details_html")) || undefined,
    similar: arr(first(d, "similar")).map((c, n) => toProject(rec(c), n)).filter((c) => c.slug),
    short_description: stripHtml(desc).slice(0, 300),
    overview: paragraphs(str(first(d, "description"))),
    highlights: names(first(d, "highlights")),
    amenities: names(first(d, "amenities")),
    gallery,
    brochure: str(first(d, "brochure")) || undefined,
    video_url: str(first(d, "video_url", "video")) || undefined,
    nearby: [],
    faqs: [],
    featured: false,
    sort_order: order,
    seo: first(d, "seo") ? { title: str(rec(d.seo).title), description: str(rec(d.seo).description), og_image: str(rec(d.seo).og_image) } : undefined,
    modified: iso(first(d, "last_updated") ?? first(r, "modified", "last_updated")),
  };
}

function toDeveloper(r: R, fallbackName = ""): Developer {
  const id = idOf(r);
  const name = label(first(r, "title", "name") ?? id) || fallbackName;
  const slug = slugify(id || name);
  return {
    slug,
    name,
    logo: str(first(r, "logo", "image")) || `/images/developers/${slug}.png`,
    description: str(first(r, "description", "about")) || `${name} is a partner developer of Space Factor.`,
    established: Number(first(r, "established", "established_year")) || undefined,
    website: str(first(r, "website")) || undefined,
    modified: iso(first(r, "modified")),
  };
}

/** Service copy beyond title and description (steps, who it is for, FAQs) is not in the API, so it is merged from the site's own copy when the slug matches. */
function toService(r: R, order: number): Service {
  const id = idOf(r);
  const slug = slugify(id);
  const m = mock.services.find((s) => s.slug === slug || slugify(s.title) === slugify(label(first(r, "title", "name"))));
  const title = label(first(r, "title", "name") ?? id) || id;
  const short = stripHtml(str(first(r, "short_description"))) || m?.short || "";
  const long = paragraphs(str(first(r, "description")));
  return {
    slug: m?.slug ?? slug,
    title,
    who: m?.who ?? "",
    short,
    intro: long[0] ?? m?.intro ?? short,
    steps: m?.steps ?? [],
    includes: m?.includes ?? [],
    tags: m?.tags ?? [],
    icon: m?.icon ?? "buy",
    faqs: m?.faqs ?? [],
    sort_order: m?.sort_order ?? order + 1,
    modified: iso(first(r, "modified")),
  };
}

/* ------------------------------ public functions (same signatures as the mock layer) ------------------------------ */

export async function getSiteSettings(): Promise<SiteSettings> {
  const d = await siteData();
  const c = rec(d.contact);
  const stats = rec(d.stats);
  const phone = str(first(c, "phone")) || mock.settings.phone;
  const digits = (v: string) => v.replace(/[^\d]/g, "");
  const wa = digits(str(first(c, "whatsapp")) || phone);
  const tel = digits(phone);
  const fromNames = names(d.localities);
  return {
    ...mock.settings,
    phone,
    phone_tel: tel ? `+${tel.length === 10 ? "91" + tel : tel}` : mock.settings.phone_tel,
    whatsapp: wa.length === 10 ? "91" + wa : wa || mock.settings.whatsapp,
    email: str(first(c, "email")) || mock.settings.email,
    address_line: str(first(c, "address")) || mock.settings.address_line,
    agent_rera: str(first(c, "agent_rera_no")) || mock.settings.agent_rera,
    areas_served: fromNames.length ? [...fromNames, "Ahmedabad"] : mock.settings.areas_served,
    trust: {
      projects: Number(first(stats, "projects")) || 0,
      developers: Number(first(stats, "developers")) || 0,
      services: Number(first(stats, "services")) || 0,
      localities: Number(first(stats, "localities")) || 0,
    },
  };
}

export async function getProjects(f: ProjectFilters = {}): Promise<{ items: Project[]; total: number }> {
  const params: Params = {};
  if (f.locality) {
    const hit = (await localityRefs()).find((l) => l.slug === f.locality);
    if (!hit) return { items: [], total: 0 };
    params.locality = hit.id;
  }
  if (f.developer) {
    const hit = (await developerRefs()).find((x) => x.slug === f.developer);
    if (!hit) return { items: [], total: 0 };
    params.developer = hit.id;
  }
  if (f.status) {
    const api = STATUS_API[f.status];
    if (!api) return { items: [], total: 0 };
    params.status = api;
  }
  if (f.type) {
    const types = arr((await siteData()).types).map((t) => ({ id: idOf(t), name: label(t) }));
    const hit = types.find((t) => slugify(t.name) === f.type || slugify(toType(t.name)) === f.type);
    if (!hit) return { items: [], total: 0 };
    params.type = hit.id;
  }
  // The API has no featured flag (featured=1 always returns empty) and no text search, so both are handled here.
  const size = f.page_length ?? 12;
  const page = Math.max(1, f.page ?? 1);
  const all: Project[] = [];
  let total = 0;
  const needAll = Boolean(f.q) || size > 50;
  for (let p = needAll ? 1 : page, guard = 0; guard < 20; p++, guard++) {
    const r = await get<R>("get_projects", { ...params, page: p, page_length: needAll ? 50 : size }, ["projects"]);
    const list = arr(r?.projects);
    total = Number(r?.total) || list.length;
    list.forEach((c, i) => all.push(toProject(rec(c), (p - 1) * 50 + i)));
    if (!needAll || list.length < 50 || all.length >= total) break;
  }
  if (!needAll) return { items: all, total };
  let items = all;
  if (f.q) {
    const q = f.q.toLowerCase();
    items = items.filter((p) => `${p.name} ${p.locality?.name ?? ""} ${p.developer?.name ?? ""}`.toLowerCase().includes(q));
  }
  return { items: items.slice((page - 1) * size, page * size), total: items.length };
}

export async function getProject(slug: string): Promise<Project | null> {
  const hit = (await projectIndex()).find((c) => c.slug === slug);
  if (!hit) return null;
  const d = await get<R>("get_project", { name: hit.id }, ["projects", `project:${slug}`]);
  if (!d) return null;
  return toProject(d, 0, d);
}

export async function getLocalities(): Promise<(Locality & { count: number })[]> {
  const list = await localityRefs();
  return list.map((l) => ({ slug: l.slug, name: l.name, city: "Ahmedabad", intro: "", faqs: [], nearby: [], modified: new Date().toISOString(), count: l.count }));
}

export async function getLocality(slug: string): Promise<Locality | null> {
  const hit = (await localityRefs()).find((l) => l.slug === slug);
  if (!hit) return null;
  const d = await get<R>("get_locality", { name: hit.id, page_length: 1 }, ["projects", `locality:${slug}`]);
  if (!d) return null;
  const m = mock.localities.find((x) => x.slug === slug);
  const faqs = arr(first(d, "faqs")).map((f) => ({ q: str(rec(f).q ?? rec(f).question), a: str(rec(f).a ?? rec(f).answer) })).filter((f) => f.q && f.a);
  return {
    slug,
    name: label(first(d, "title", "name") ?? hit.name) || hit.name,
    city: str(first(d, "city")) || "Ahmedabad",
    intro: stripHtml(str(first(d, "intro", "description", "about"))) || m?.intro || "",
    faqs: faqs.length ? faqs : m?.faqs ?? [],
    nearby: arr(d.nearby).map((n) => slugify(idOf(n))).filter(Boolean),
    modified: iso(first(d, "modified")),
  };
}

export async function getDevelopers(): Promise<Developer[]> {
  return (await developerRefs()).map((d) => toDeveloper({ id: d.id, name: d.name }));
}

export async function getDeveloper(slug: string): Promise<Developer | null> {
  const hit = (await developerRefs()).find((d) => d.slug === slug);
  if (!hit) return null;
  const d = await get<R>("get_developer", { name: hit.id, page_length: 1 }, ["projects", `developer:${slug}`]);
  if (!d) return null;
  return toDeveloper({ ...rec(d.developer), ...d, id: hit.id });
}

export async function getServices(): Promise<Service[]> {
  const d = await get<R>("get_services", {}, ["services"]);
  return arr(first(rec(d), "services") ?? d).map((s, i) => toService(rec(s), i)).sort((a, b) => a.sort_order - b.sort_order);
}

export async function getService(slug: string): Promise<Service | null> {
  const list = await get<R>("get_services", {}, ["services"]);
  const row = arr(first(rec(list), "services") ?? list).find((s) => slugify(idOf(s)) === slug || toService(rec(s), 0).slug === slug);
  if (!row) return null;
  const d = await get<R>("get_service", { name: idOf(row) }, ["services", `service:${slug}`]);
  if (!d) return null;
  return toService({ ...rec(row), ...d }, 0);
}

export async function getBlogTeasers(): Promise<PostTeaser[]> {
  const d = await get<R>("get_blog_posts", { page_length: 3 }, ["posts"]);
  return arr(d?.posts).map((p) => {
    const o = rec(p);
    return { slug: str(o.route), title: str(o.title), category: label(o.category), published: true, excerpt: stripHtml(str(o.intro)), cover: str(o.image) || undefined };
  });
}

export async function getFaqs(): Promise<{ q: string; a: string }[]> {
  return mock.faqs; // the API has no site-wide FAQ endpoint
}

export async function getSitemapEntries(): Promise<{ type: string; slug: string; modified: string }[]> {
  const [projects, locs, devs, services] = await Promise.all([projectIndex(), localityRefs(), developerRefs(), getServices()]);
  const now = new Date().toISOString();
  return [
    ...projects.map((p) => ({ type: "project", slug: p.slug, modified: p.modified })),
    ...locs.map((l) => ({ type: "locality", slug: l.slug, modified: now })),
    ...devs.map((d) => ({ type: "developer", slug: d.slug, modified: now })),
    ...services.map((s) => ({ type: "service", slug: s.slug, modified: s.modified })),
  ];
}

export async function legacyProjectRedirects(): Promise<{ from: string; to: string }[]> {
  return (await projectIndex()).flatMap((p) => [
    { from: p.id.toLowerCase(), to: `/projects/${p.slug}` },
    { from: p.name.toLowerCase(), to: `/projects/${p.slug}` },
  ]);
}

/* ------------------------------ enquiry ------------------------------ */

const ENQUIRY_TYPE: Record<EnquiryPayload["enquiry_type"], "price" | "service" | "general"> = {
  "Price Request": "price",
  Brochure: "price",
  "Project Enquiry": "price",
  "Site Visit": "general",
  Service: "service",
  Blog: "general",
  General: "general",
};

function timeSlot(v?: string): "morning" | "afternoon" | "evening" | "anytime" {
  const x = (v ?? "").toLowerCase();
  if (x.includes("morn")) return "morning";
  if (x.includes("after")) return "afternoon";
  if (x.includes("even")) return "evening";
  return "anytime";
}

/** POST submit_enquiry (form-urlencoded). The API has no fields for service, article, landing page or UTM, so those are appended to the message. */
export async function createEnquiry(payload: EnquiryPayload): Promise<{ ok: boolean; lead?: string; error?: string }> {
  let project: string | undefined;
  if (payload.project) {
    const key = payload.project.trim().toLowerCase();
    const hit = (await projectIndex()).find((p) => p.slug === key || p.id.toLowerCase() === key || p.name.toLowerCase() === key);
    project = hit?.id;
  }
  const notes = [
    payload.message,
    payload.service && `Service: ${payload.service}`,
    payload.article && `Article: ${payload.article}`,
    !project && payload.project && `Project: ${payload.project}`,
    payload.enquiry_type !== "General" && `Enquiry type: ${payload.enquiry_type}`,
    payload.landing_page && `Page: ${payload.landing_page}`,
    [payload.utm_source, payload.utm_medium, payload.utm_campaign].filter(Boolean).length && `UTM: ${[payload.utm_source, payload.utm_medium, payload.utm_campaign].filter(Boolean).join(" / ")}`,
  ].filter(Boolean).join("\n").slice(0, 1000);
  const body = new URLSearchParams({
    name: payload.name,
    mobile: payload.mobile,
    consent: payload.consent ? "1" : "0",
    enquiry_type: ENQUIRY_TYPE[payload.enquiry_type],
    preferred_time: timeSlot(payload.preferred_time),
    hp: "",
  });
  if (payload.email) body.set("email", payload.email);
  if (project) body.set("project", project);
  if (notes) body.set("message", notes);
  const res = await rawFetch(url("submit_enquiry"), {
    method: "POST",
    headers: headers({ "Content-Type": "application/x-www-form-urlencoded" }),
    body: body.toString(),
  });
  const json = (await res.json().catch(() => ({}))) as { message?: { ok?: boolean; error?: string } };
  if (res.status === 417) return { ok: false, error: json.message?.error ?? "Please check the form and try again." };
  if (!res.ok) throw new Error(`ERP submit_enquiry failed: ${res.status}`);
  return { ok: json.message?.ok !== false };
}
