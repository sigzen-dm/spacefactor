import { SITE_URL } from "@/lib/seo";

/**
 * Brief 8.3 and 9.4: allow all, block /api/ and /thank-you, allow named AI crawlers, point to the sitemap.
 * This is a route instead of app/robots.ts because the Content-Signal line (how AI may use the content) is not supported by the metadata helper.
 * Content-Signal: search and AI answers allowed, AI model training not allowed. Change here if the client decides otherwise.
 */
export const dynamic = "force-dynamic";

const AI = ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Applebot-Extended"];
const SIGNAL = "Content-Signal: search=yes, ai-input=yes, ai-train=no";

export function GET() {
  // Preview and staging deployments (mock data) must never be indexed.
  const hidden = process.env.SITE_NOINDEX === "1" || (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production");
  const lines: string[] = [];
  if (hidden) {
    lines.push("User-Agent: *", SIGNAL, "Disallow: /");
  } else {
    lines.push("User-Agent: *", SIGNAL, "Allow: /", "Disallow: /api/", "Disallow: /thank-you", "");
    for (const ua of AI) lines.push(`User-Agent: ${ua}`, "Allow: /", "Disallow: /api/", "Disallow: /thank-you", "");
    lines.push(`Sitemap: ${SITE_URL}/sitemap.xml`);
  }
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
