"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
  }
}

/** The client's Google Analytics 4 property (a public ID, not a secret). NEXT_PUBLIC_GA_ID replaces it when set. */
const GA_LIVE_ID = "G-K958H3WYF9";
/** Without that setting, visits are counted on the real domain only, so test copies don't distort the numbers. */
const LIVE_HOST = /(^|\.)thespacefactor\.com$/;

/**
 * Brief 12: first-party UTM cookie (30 days), GA4 + Microsoft Clarity loaded after interaction-ready,
 * and click events for call and WhatsApp buttons (marked with data-event).
 */
export function Tracking() {
  const [ga, setGa] = useState(process.env.NEXT_PUBLIC_GA_ID);
  const clarity = process.env.NEXT_PUBLIC_CLARITY_ID;

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GA_ID && LIVE_HOST.test(window.location.hostname)) setGa(GA_LIVE_ID);
    try {
      if (!document.cookie.includes("sf_utm=")) {
        const q = new URLSearchParams(window.location.search);
        const data = {
          utm_source: q.get("utm_source") ?? "",
          utm_medium: q.get("utm_medium") ?? "",
          utm_campaign: q.get("utm_campaign") ?? "",
          landing_page: window.location.pathname,
          referrer: document.referrer,
        };
        document.cookie = `sf_utm=${encodeURIComponent(JSON.stringify(data))}; max-age=${60 * 60 * 24 * 30}; path=/; SameSite=Lax`;
      }
    } catch {
      /* cookies blocked: tracking is optional */
    }
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-event]");
      if (!el) return;
      const name = el.dataset.event as string;
      const href = (el as HTMLAnchorElement).href;
      // With Google Analytics on, gtag() is what records an event; a plain dataLayer entry is only read by Tag Manager.
      if (window.gtag) window.gtag("event", name, { link_url: href });
      else window.dataLayer?.push({ event: name, href });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <>
      {ga ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga}');`}</Script>
        </>
      ) : null}
      {clarity ? (
        <Script id="clarity" strategy="afterInteractive">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarity}");`}</Script>
      ) : null}
    </>
  );
}
