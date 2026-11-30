import Image from "next/image";
import Link from "next/link";
import { Skyline } from "../ui/Icons";

export interface FeaturedItem {
  slug: string;
  name: string;
  loc: string;
  mark: string;
  type: string;
  villa: boolean;
  status: string;
  img: string;
}

/**
 * Brief 6.1: six featured projects, no prices. Laid out like the "Ecosystem" block on the Shivalik site: large rounded cards
 * with a wide photo, the title, an italic location line, the landmark, pill tags and a "View project" link. Two columns, so six
 * projects stay compact.
 */
export function FeaturedGrid({ items }: { items: FeaturedItem[] }) {
  return (
    <ul className="fg">
      {items.map((p) => (
        <li key={p.slug}>
          <Link className="fg-card" href={`/projects/${p.slug}`}>
            <div className={`fg-img${p.img ? "" : " ph"}`}>
              {p.img ? <Image src={p.img} alt={`${p.name} – project visual`} fill sizes="(max-width:760px) 100vw, 560px" /> : <Skyline />}
            </div>
            <div className="fg-bd">
              <h3>{p.name}</h3>
              <p className="fg-loc">{p.loc}</p>
              {p.mark ? <p className="fg-mark">{p.mark}</p> : null}
              <ul className="fg-tags" aria-label="Project details">
                <li>{p.type}</li>
                <li>{p.status}</li>
                <li>Price on request</li>
              </ul>
              <span className="fg-go">View project <i aria-hidden="true">&rarr;</i></span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
