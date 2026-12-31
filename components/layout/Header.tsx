"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ServiceGraphic } from "../services/ServiceGraphic";
import { SHOW_BLOG } from "@/lib/flags";
import type { Service } from "@/lib/types";

export interface MenuType {
  slug: string;
  label: string;
  count: number;
  img: string;
}

interface Props {
  whatsapp: string;
  types: MenuType[];
  services: Pick<Service, "slug" | "title" | "who" | "icon">[];
}

type DD = "projects" | "services";

const Chev = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/**
 * The shared site header of the design (demo: spacefactor-demo). Transparent over a dark hero, dark and blurred after scrolling or on
 * light pages. Projects and Services open a dropdown whose preview follows the item under the pointer or keyboard focus.
 * Brief 6 (common): logo, Projects menu, Services, Developers, Blog, About, Contact, a phone number and an Enquire button.
 */
export function Header({ whatsapp, types, services }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState<DD | null>(null);
  const [mob, setMob] = useState(false);
  const [mobSub, setMobSub] = useState<DD | null>(null);
  // Pages that open with a dark photo or panel keep the header see-through until the first scroll; every other page has a light title bar.
  const darkHero = pathname === "/" || pathname === "/services" || /^\/projects\/(?!status\/|type\/)[^/]+$/.test(pathname);
  const [scrolled, setScrolled] = useState(false);
  const solid = scrolled || !darkHero;
  const [pick, setPick] = useState<Record<DD, number>>({ projects: 0, services: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverable = useRef(false);

  const seg = pathname === "/" ? "" : pathname.split("/")[1] === "projects-in" ? "projects" : pathname.split("/")[1];
  const enquireHref = pathname === "/" ? "#contact" : "/contact#enquire";

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const openDD = (d: DD) => {
    clear();
    setOpen(d);
  };
  const closeLater = (ms: number) => {
    clear();
    timer.current = setTimeout(() => setOpen(null), ms);
  };

  useEffect(() => {
    hoverable.current = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }, []);

  // Close menus after a page change.
  useEffect(() => {
    setOpen(null);
    setMob(false);
    setMobSub(null);
  }, [pathname]);

  // Solid after a short scroll, and always solid over a light page title.
  const measure = useCallback(() => setScrolled(window.scrollY > 40), []);
  useEffect(() => {
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    return () => window.removeEventListener("scroll", measure);
  }, [pathname, measure]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMob(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest?.(".sfh-dd")) setOpen(null);
    };
    const onResize = () => {
      if (window.innerWidth > 1060) setMob(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const menu = (
    id: string,
    kind: DD,
    title: string,
    allHref: string,
    allLabel: string,
    items: { href: string; t: string; s: string; img?: string; gfx?: React.ReactNode }[],
  ) => {
    const on = pick[kind];
    const cur = items[on] ?? items[0];
    return (
      <div className="sfh-mg" id={id}>
        <div className="sfh-box">
          <div className="sfh-ml">
            <div className="sfh-mh">
              <span>{title}</span>
              <Link href={allHref}>{allLabel} &rarr;</Link>
            </div>
            {items.map((it, i) => (
              <Link
                key={it.href}
                className={`sfh-mi${i === on ? " on" : ""}`}
                href={it.href}
                onMouseEnter={() => setPick((p) => ({ ...p, [kind]: i }))}
                onFocus={() => setPick((p) => ({ ...p, [kind]: i }))}
              >
                <span className="n">{String(i + 1).padStart(2, "0")}</span>
                <span className="t">
                  {it.t}
                  <small>{it.s}</small>
                </span>
                <span className="a" aria-hidden="true">&rarr;</span>
              </Link>
            ))}
          </div>
          <div className="sfh-mr" aria-hidden="true">
            {items.map((it, i) =>
              it.gfx ? (
                <div key={it.href} className={`sfh-gx${i === on ? " on" : ""}`}>{it.gfx}</div>
              ) : it.img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={it.href} className={i === on ? "on" : ""} src={it.img} alt="" loading="lazy" />
              ) : null,
            )}
            <div className="sfh-cap">
              <b>{cur?.t}</b>
              <span>{cur?.s}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const prItems = types.map((t) => ({ href: `/projects/type/${t.slug}`, t: t.label, s: t.count ? `${t.count} project${t.count === 1 ? "" : "s"}` : "Coming soon", img: t.img }));
  const waHref = `https://wa.me/${whatsapp}`;
  const svItems = services.map((s) => ({ href: `/services/${s.slug}`, t: s.title, s: s.who ? `For ${s.who.toLowerCase()}` : "", gfx: <ServiceGraphic icon={s.icon} /> }));

  const dd = (kind: DD, href: string, label: string, content: React.ReactNode) => (
    <div
      className={`sfh-dd${open === kind ? " open" : ""}`}
      onMouseEnter={() => hoverable.current && openDD(kind)}
      onMouseLeave={() => hoverable.current && closeLater(220)}
      onFocus={() => openDD(kind)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) closeLater(120);
      }}
    >
      <Link
        href={href}
        className={seg === kind ? "on" : undefined}
        aria-haspopup="true"
        aria-expanded={open === kind}
        onClick={(e) => {
          // On touch screens the first tap opens the menu; the second tap goes to the page.
          if (!hoverable.current && open !== kind) {
            e.preventDefault();
            openDD(kind);
          }
        }}
      >
        {label} <Chev />
      </Link>
      {content}
    </div>
  );

  const simple = (href: string, label: string, key: string) => (
    <Link href={href} className={seg === key ? "on" : undefined}>{label}</Link>
  );

  return (
    <header className={`sfh${solid ? " solid" : ""}${mob ? " open" : ""}${open ? " dd-open" : ""}`} id="sfh">
      <div className="sfh-in">
        <Link className="sfh-brand" href="/" aria-label="Space Factor, Rewarded Realty Experience, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="" width={54} height={54} />
          <span className="bt"><b>Space Factor</b><small>Rewarded Realty Experience</small></span>
        </Link>
        <nav className="sfh-nav" aria-label="Main">
          {dd("projects", "/projects", "Projects", menu("sfhPr", "projects", "Projects by type", "/projects", "All projects", prItems))}
          {dd("services", "/services", "Services", menu("sfhSv", "services", "Our services", "/services", "All services", svItems))}
          {simple("/developers", "Developers", "developers")}
          {SHOW_BLOG ? simple("/blog", "Blog", "blog") : null}
          {simple("/about", "About", "about")}
          {simple("/contact", "Contact", "contact")}
        </nav>
        <a className="sfh-wa" href={waHref} target="_blank" rel="noopener" aria-label="Chat with Space Factor on WhatsApp" data-event="whatsapp_click">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.39c0-4.54 3.7-8.23 8.24-8.23 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.22-8.24 8.22Zm4.52-6.16c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.57.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.29Z" />
          </svg>
        </a>
        <Link className="sfh-btn" href={enquireHref} data-event="enquire_click">Enquire</Link>
        <button type="button" className="sfh-menu" id="sfhMenu" aria-expanded={mob} aria-controls="sfhMob" onClick={() => setMob((o) => !o)}>
          Menu
        </button>
        <div className="sfh-mob" id="sfhMob">
          <div className={`sfh-mrow${mobSub === "projects" ? " open" : ""}`}>
            <Link href="/projects">Projects</Link>
            <button type="button" aria-label="Show projects" aria-expanded={mobSub === "projects"} onClick={() => setMobSub((s) => (s === "projects" ? null : "projects"))}>
              <Chev />
            </button>
          </div>
          <div className="sfh-sub">
            {prItems.map((it) => (
              <Link key={it.href} href={it.href}>{it.t}<small>{it.s}</small></Link>
            ))}
          </div>
          <div className={`sfh-mrow${mobSub === "services" ? " open" : ""}`}>
            <Link href="/services">Services</Link>
            <button type="button" aria-label="Show services" aria-expanded={mobSub === "services"} onClick={() => setMobSub((s) => (s === "services" ? null : "services"))}>
              <Chev />
            </button>
          </div>
          <div className="sfh-sub">
            {svItems.map((it) => (
              <Link key={it.href} href={it.href}>{it.t}<small>{it.s}</small></Link>
            ))}
          </div>
          <Link href="/developers">Developers</Link>
          {SHOW_BLOG ? <Link href="/blog">Blog</Link> : null}
          <Link href="/about">About</Link>
          <Link href="/contact">Contact</Link>
          <div className="sfh-cta">
            <a className="sfh-btn" href={waHref} target="_blank" rel="noopener">WhatsApp us</a>
            <Link className="sfh-btn" href={enquireHref}>Enquire</Link>
          </div>
        </div>
      </div>
    </header>
  );
}
