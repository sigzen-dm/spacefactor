"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ServiceGraphic } from "../services/ServiceGraphic";
import { SHOW_BLOG } from "@/lib/flags";
import type { Service } from "@/lib/types";

export interface MenuProject {
  slug: string;
  name: string;
  loc: string;
  img: string;
}

interface Props {
  phone: string;
  phoneTel: string;
  projects: MenuProject[];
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
export function Header({ phone, phoneTel, projects, services }: Props) {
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

  const prItems = projects.slice(0, 6).map((p) => ({ href: `/projects/${p.slug}`, t: p.name, s: p.loc, img: p.img }));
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
        <Link className="sfh-brand" href="/" aria-label="Space Factor, home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="" width={54} height={54} />
          <span>Space Factor</span>
        </Link>
        <nav className="sfh-nav" aria-label="Main">
          {dd("projects", "/projects", "Projects", menu("sfhPr", "projects", "Featured projects", "/projects", "All projects", prItems))}
          {dd("services", "/services", "Services", menu("sfhSv", "services", "Our services", "/services", "All services", svItems))}
          {simple("/developers", "Developers", "developers")}
          {SHOW_BLOG ? simple("/blog", "Blog", "blog") : null}
          {simple("/about", "About", "about")}
          {simple("/contact", "Contact", "contact")}
        </nav>
        <a className="sfh-tel" href={`tel:${phoneTel}`} data-event="call_click">{phone}</a>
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
            <a className="sfh-btn" href={`tel:${phoneTel}`}>Call us</a>
            <Link className="sfh-btn" href={enquireHref}>Enquire</Link>
          </div>
        </div>
      </div>
    </header>
  );
}
