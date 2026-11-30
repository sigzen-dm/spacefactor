import Link from "next/link";
import type { Developer, PostTeaser, SiteSettings } from "@/lib/types";
import { AreaExplorer, type AreaLocality, type AreaProject } from "./AreaExplorer";
import { LogoMarquee } from "./LogoMarquee";
import { WhyStack } from "./WhyStack";
import { Skyline } from "../ui/Icons";

/** Trust strip, styled like Shivalik's large light numerals. Numbers come from ERPNext Web Settings and must be real (brief 6.1). */
export function Trust({ s }: { s: SiteSettings }) {
  const items = [
    [s.trust.projects, "Projects represented"],
    [s.trust.developers, "Partner developers"],
    [s.trust.services, "Services under one roof"],
    [s.trust.localities, "Localities covered"],
  ] as const;
  return (
    <section className="trust" aria-label="Space Factor at a glance">
      <div className="wrap">
        <ul>
          {items.map(([n, l]) => (
            <li key={l}><b>{n}</b><span>{l}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** "Find your area": an interactive schematic map plus a synced list (brief 6.1: browse by locality, ready to move vs under construction). */
export function Browse({ localities, projects }: { localities: AreaLocality[]; projects: AreaProject[] }) {
  return (
    <section className="sec" id="browse" aria-labelledby="browse-h">
      <div className="wrap">
        <div className="sec-head">
          <div><span className="eyebrow">Find your area</span><h2 className="h2" id="browse-h">Browse Projects by <em>Locality</em></h2></div>
        </div>
        <AreaExplorer localities={localities} projects={projects} />
      </div>
    </section>
  );
}

/** Partner developers ("Our associates"): one calm line of logos, each linking to its developer page. */
export function Developers({ developers, counts }: { developers: Developer[]; counts: Record<string, number> }) {
  const listed = Object.keys(counts).length;
  return (
    <section className="sec devs" id="developers" aria-labelledby="dev-h">
      <div className="wrap">
        <div className="assoc-head">
          <div>
            <span className="eyebrow">Our associates</span>
            <h2 className="h2" id="dev-h" style={{ marginTop: 12 }}>Trusted by the developers we <em>work with</em></h2>
          </div>
          <p>{developers.length} partner developers, {listed} with projects listed. <Link className="lnk" href="/developers">See all</Link></p>
        </div>
      </div>
      <LogoMarquee developers={developers} counts={counts} />
    </section>
  );
}

export function Why({ developers, localities }: { developers: string[]; localities: string[] }) {
  return (
    <section className="sec" id="why" aria-labelledby="why-h">
      <div className="wrap">
        <div className="sec-head">
          <div><span className="eyebrow">Why Space Factor</span><h2 className="h2" id="why-h">Real Estate Advice You Can <em>Rely On</em></h2></div>
        </div>
        <WhyStack developers={developers} localities={localities} />
      </div>
    </section>
  );
}

/** Latest from the blog: 3 article cards (brief 6.1). Articles come from ERPNext; until they exist these are the agreed starter topics. */
export function BlogTeasers({ posts }: { posts: PostTeaser[] }) {
  return (
    <section className="sec blog" id="blog" aria-labelledby="blog-h">
      <div className="wrap">
        <div className="sec-head">
          <div><span className="eyebrow">Latest from the blog</span><h2 className="h2" id="blog-h">Real Estate Guides for <em>Ahmedabad Buyers</em></h2></div>
          <Link className="lnk" href="/blog">All articles</Link>
        </div>
        <ul className="bt">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link className="bt-card" href="/blog">
                <div className="bt-cov"><span className="chip">{p.category}</span><Skyline /></div>
                <div className="bt-bd"><h3>{p.title}</h3><span>Read the guide <i aria-hidden="true">&rarr;</i></span></div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
