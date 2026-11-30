import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** Brief 8.3 and 9.4: allow all, block /api/ and /thank-you, allow named AI crawlers, point to the sitemap. */
export default function robots(): MetadataRoute.Robots {
  // Preview and staging deployments (mock data) must never be indexed.
  if (process.env.SITE_NOINDEX === "1" || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production")) return { rules: { userAgent: "*", disallow: "/" } };
  const ai = ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Applebot-Extended"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/thank-you"] },
      ...ai.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/api/", "/thank-you"] })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
