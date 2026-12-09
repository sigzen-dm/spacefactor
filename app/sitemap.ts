import type { MetadataRoute } from "next";
import { getPropertyTypes, getSitemapEntries } from "@/lib/erp";
import { SHOW_BLOG } from "@/lib/flags";
import { STATUS_PAGES } from "@/lib/format";
import { articles } from "@/lib/mock/posts";
import { SITE_URL } from "@/lib/seo";

/** Brief 8.3: generated from get_sitemap_entries (lastmod = the record's modified date), indexable 200 URLs only. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [entries, propertyTypes] = await Promise.all([getSitemapEntries(), getPropertyTypes()]);
  const pathFor: Record<string, (s: string) => string> = {
    project: (s) => `/projects/${s}`,
    locality: (s) => `/projects-in/${s}`,
    developer: (s) => `/developers/${s}`,
    service: (s) => `/services/${s}`,
    post: (s) => `/blog/${s}`,
    category: (s) => `/blog/category/${s}`,
    author: (s) => `/blog/author/${s}`,
  };
  const blogTypes = ["post", "category", "author"];
  const dynamic = entries.filter((e) => pathFor[e.type] && (SHOW_BLOG || !blogTypes.includes(e.type))).map((e) => ({ url: `${SITE_URL}${pathFor[e.type](e.slug)}`, lastModified: e.modified }));
  const statics = ["", "/projects", "/developers", "/services", ...(SHOW_BLOG ? ["/blog"] : []), "/about", "/contact", "/privacy-policy", "/terms"].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date() }));
  const collections = [
    ...STATUS_PAGES.map((s) => `/projects/status/${s.slug}`),
    ...propertyTypes.map((t) => `/projects/type/${t.slug}`),
    ...(SHOW_BLOG ? articles.map((a) => `/blog/${a.slug}`) : []),
  ].map((p) => ({ url: `${SITE_URL}${p}`, lastModified: new Date() }));
  const seen = new Set<string>();
  return [...statics, ...collections, ...dynamic].filter((e) => !seen.has(e.url) && !!seen.add(e.url));
}
