import Link from "next/link";
import type { ReactNode } from "react";
import { PageHero } from "../ui/Blocks";
import type { Crumb } from "../ui/Breadcrumbs";

/** Page title bar. Kept under its old name so existing pages pick up the light title bar; the photo is no longer used. */
export function RzBanner({ crumbs, h1 }: { crumbs: Crumb[]; h1: string; img?: string }) {
  return <PageHero crumbs={crumbs} h1={h1} />;
}

export interface RzTile {
  key: string;
  label: string;
  title: string;
  text?: string;
  href?: string;
  img: { src: string; pos: string };
  icon?: ReactNode;
}

/**
 * Staggered two-column tile mosaic. The first tile is solid orange with an arrow; the rest are photos under a navy
 * wash. The second column sits a little higher, and tile heights alternate, so the grid reads as a loose stack.
 */
export function RzMosaic({ tiles }: { tiles: RzTile[] }) {
  const cols: RzTile[][] = [[], []];
  tiles.forEach((t, i) => cols[i % 2].push(t));
  return (
    <div className="rz-mosaic">
      {cols.map((col, c) => (
        <ul key={c} className={`rz-col${c === 1 ? " up" : ""}`}>
          {col.map((t, r) => {
            const hot = c === 0 && r === 0;
            const body = (
              <>
                {hot ? <span className="rz-arrow" aria-hidden="true">&#8599;</span> : null}
                <span className="rz-tile-body">
                  <small>{t.label}</small>
                  <h3>{t.title}</h3>
                  {t.text ? <p>{t.text}</p> : null}
                </span>
              </>
            );
            const cls = `rz-tile${hot ? " hot" : ""}${(r + c) % 2 ? " short" : ""}`;
            const style = hot ? undefined : { backgroundImage: `url(${t.img.src})`, backgroundPosition: t.img.pos };
            return (
              <li key={t.key}>
                {t.href ? <Link className={cls} href={t.href} style={style}>{body}</Link> : <div className={cls} style={style}>{body}</div>}
              </li>
            );
          })}
        </ul>
      ))}
    </div>
  );
}
