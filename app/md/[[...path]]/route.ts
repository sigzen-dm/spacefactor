import { NodeHtmlMarkdown } from "node-html-markdown";
import { SITE_URL } from "@/lib/seo";

/**
 * Markdown for AI agents. A request for any page with "Accept: text/markdown" (or the page address ending in .md) is rewritten here
 * by next.config.mjs. We fetch the normal HTML page, keep only its main content and convert that to Markdown, so every page is covered
 * and the text always matches what visitors read. Visitors who ask for HTML are not affected.
 */
const BLOCKED = /^\/(?:_next|api|files|images|md)(?:\/|$)|\.[a-z0-9]{2,5}$/i;

const nhm = new NodeHtmlMarkdown({ bulletMarker: "-", useInlineLinks: true, maxConsecutiveNewlines: 2 });

/** The page's <main> without scripts, styles, icons, forms and buttons, which mean nothing as text. */
function mainOf(html: string): string {
  const m = html.match(/<main[\s\S]*?<\/main>/i);
  return (m ? m[0] : html)
    .replace(/<(script|style|noscript|svg|form|button|select|dialog|iframe)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/<img\b[^>]*\balt=""[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
}

/** next/image links (/_next/image?url=%2Ffiles%2Fa.jpg&w=...) become the plain file address. */
const plainImages = (md: string) => md.replace(/\/_next\/image\?url=([^&)\s]+)[^)\s]*/g, (_m, u: string) => decodeURIComponent(u));

const absolute = (md: string) => plainImages(md).replace(/\]\((\/[^)\s]*)\)/g, (_m, p: string) => `](${SITE_URL}${p})`);

export async function GET(req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await params;
  const segs = path[path.length - 1] === "index" ? path.slice(0, -1) : path;
  const target = "/" + segs.map(encodeURIComponent).join("/");
  const headers = { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" } as Record<string, string>;
  if (BLOCKED.test(target)) return new Response("# Not found\n", { status: 404, headers });

  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? new URL(req.url).host;
  const proto = req.headers.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https");
  const res = await fetch(`${proto}://${host}${target}`, { headers: { Accept: "text/html" }, next: { revalidate: 3600 } });
  if (res.status === 404) return new Response("# Not found\n", { status: 404, headers });
  if (!res.ok) return new Response("# Temporarily unavailable\n", { status: 502, headers });

  const html = await res.text();
  const title = (html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").trim();
  const body = absolute(nhm.translate(mainOf(html)).trim());
  const md = `${title ? `<!-- ${title} -->\n` : ""}Source: ${SITE_URL}${target === "/" ? "" : target}\n\n${body}\n`;

  headers["Cache-Control"] = "public, s-maxage=3600, stale-while-revalidate=86400";
  headers["X-Markdown-Tokens"] = String(Math.ceil(md.length / 4));
  const robots = res.headers.get("x-robots-tag");
  if (robots) headers["X-Robots-Tag"] = robots;
  return new Response(md, { headers });
}
