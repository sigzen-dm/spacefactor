import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead, Pages, StayInTouch } from "@/components/mk/Parts";
import { JsonLd } from "@/components/ui/JsonLd";
import { getBlogTeasers, getPost, getProjects, getServices, getSiteSettings } from "@/lib/erp";
import { SHOW_BLOG } from "@/lib/flags";
import { articles } from "@/lib/mock/posts";
import { breadcrumbs, ORG_ID } from "@/lib/schema";
import { meta, SITE_URL } from "@/lib/seo";

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = SHOW_BLOG ? await getPost(slug) : null;
  return p ? meta({ title: `${p.title} – Space Factor`, description: p.excerpt ?? p.title, path: `/blog/${p.slug}`, image: p.cover, type: "article" }) : {};
}

/** [label](/path) becomes a link; everything else is plain text. */
function inline(text: string) {
  return text.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : part;
  });
}

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  if (!SHOW_BLOG) notFound();
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const [teasers, settings, services, all] = await Promise.all([getBlogTeasers(), getSiteSettings(), getServices(), getProjects({ page_length: 100 })]);
  const more = teasers.filter((t) => t.published && t.slug !== post.slug).slice(0, 2);
  const path = `/blog/${post.slug}`;
  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    image: post.cover ? `${SITE_URL}${post.cover}` : undefined,
    mainEntityOfPage: `${SITE_URL}${path}`,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
  return (
    <Pages>
      <JsonLd data={[article, breadcrumbs([{ name: "Home", path: "/" }, { name: "Blog", path: "/blog" }, { name: post.title, path }])]} />
      <PageHead
        crumbs={[{ name: "Home", href: "/" }, { name: "Blog", href: "/blog" }, { name: post.category, href: "/blog" }]}
        eyebrow={post.category}
        h1={post.title}
        lead={post.excerpt}
      />
      <section className="sec">
        <div className="wrap">
          {post.cover ? (
            <div className="post-cover">
              <Image src={post.cover} alt="" fill sizes="(max-width: 1240px) 100vw, 1240px" priority />
            </div>
          ) : null}
          <div className="legal">
            <p className="post-meta">By Space Factor &middot; {fmt(post.date)} &middot; {post.minutes} min read</p>
            {post.blocks.map((b, i) =>
              b.t === "h" ? (
                <h2 key={i}>{b.text}</h2>
              ) : b.t === "p" ? (
                <p key={i}>{inline(b.text)}</p>
              ) : (
                <ul key={i}>{b.items.map((it) => <li key={it}>{inline(it)}</li>)}</ul>
              ),
            )}
          </div>
          {more.length ? (
            <div className="post-more">
              <h2>More guides</h2>
              <ul className="tags">
                {more.map((m) => (
                  <li key={m.slug}><Link href={`/blog/${m.slug}`}>{m.title}</Link></li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
      <StayInTouch s={settings} projects={all.items.map((p) => p.name)} services={services.map((s) => s.title)} />
    </Pages>
  );
}
