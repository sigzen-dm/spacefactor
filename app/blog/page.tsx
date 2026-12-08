import { notFound } from "next/navigation";
import { BlogList } from "@/components/mk/BlogList";
import { PageHead, Pages, StayInTouch } from "@/components/mk/Parts";
import { getBlogTeasers, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { SHOW_BLOG } from "@/lib/flags";
import { meta } from "@/lib/seo";

export const metadata = meta({
  title: "Real Estate Guides & Insights for Ahmedabad Buyers",
  description: "Locality guides, buyer guides and RERA basics for Ahmedabad home buyers, from Space Factor.",
  path: "/blog",
});

const CATEGORIES = ["Locality Guides", "Buyer Guides", "Investment Insights", "Legal & RERA", "Project Updates", "Interior & Living"];

/** Brief 6.10: blog home. Articles are written in the ERP; until the first ones are published this page lists the agreed starter topics. */
export default async function BlogPage() {
  if (!SHOW_BLOG) notFound(); // the blog is hidden for now, see lib/flags.ts
  const [posts, settings, services, all] = await Promise.all([getBlogTeasers(), getSiteSettings(), getServices(), getProjects({ page_length: 100 })]);
  return (
    <Pages>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }]} eyebrow="Journal" h1="Real Estate Guides & Insights" em="for Ahmedabad Buyers" />
      <BlogList posts={posts} categories={CATEGORIES} />
      <StayInTouch s={settings} projects={all.items.map((p) => p.name)} services={services.map((s) => s.title)} />
    </Pages>
  );
}
