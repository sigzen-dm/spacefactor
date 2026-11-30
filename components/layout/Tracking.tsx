"use client";

import Script from "next/script";
import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...a: unknown[]) => void;
  }
}

/**
 * Brief 12: first-party UTM cookie (30 days), GA4 + Microsoft Clarity loaded after interaction-ready,
 * and click events for call and WhatsApp buttons (marked with data-event).
 */
export function Tracking() {
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const clarity = process.env.NEXT_PUBLIC_CLARITY_ID;

  useEffect(() => {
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
      window.dataLayer?.push({ event: el.dataset.event, href: (el as HTMLAnchorElement).href });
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
