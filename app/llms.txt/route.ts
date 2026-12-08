import { getBlogTeasers, getLocalities, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { SHOW_BLOG } from "@/lib/flags";
import { SITE_URL } from "@/lib/seo";

/** Brief 9.4: /llms.txt, a short Markdown summary generated from ERPNext data. */
export async function GET() {
  const [s, services, localities, projects, posts] = await Promise.all([getSiteSettings(), getServices(), getLocalities(), getProjects({ page_length: 100 }), SHOW_BLOG ? getBlogTeasers() : Promise.resolve([])]);
  const lines = [
    `# ${s.company_name}`,
    "",
    `> ${s.tagline}. Residential and commercial projects, buying and leasing advice, investment advisory, property management and interior design across ${s.areas_served.join(", ")}.`,
    "",
    "## Contact",
    `- Address: ${s.address_line}, ${s.address_locality} ${s.postal_code}, ${s.address_region}`,
    `- Phone: ${s.phone}`,
    `- Email: ${s.email}`,
    "",
    "## Services",
    ...services.map((x) => `- [${x.title}](${SITE_URL}/services/${x.slug}): ${x.short}`),
    "",
    "## Localities",
    ...localities.map((l) => `- [Projects in ${l.name}](${SITE_URL}/projects-in/${l.slug})`),
    "",
    "## Projects",
    ...projects.items.map((p) => `- [${p.name}](${SITE_URL}/projects/${p.slug}): ${p.short_description}`),
    "",
    "## Key pages",
    `- [All projects](${SITE_URL}/projects)`,
    `- [About Space Factor](${SITE_URL}/about)`,
    `- [Contact](${SITE_URL}/contact)`,
    ...(SHOW_BLOG ? [`- [Blog](${SITE_URL}/blog)`, ...posts.filter((p) => p.published).map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug})`)] : []),
    "",
    "Prices are shown on request only.",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
