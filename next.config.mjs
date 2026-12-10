import path from "node:path";

const ERP = process.env.ERP_BASE_URL?.replace(/\/$/, "");
// Where the project photos live: the Project API's server when set, otherwise the website API's server. Photos come back as /files/...
// Only the address of the server (https://host) is used: the API address may be pasted with "/api/method/" on the end, and photos live at /files/ on the host itself.
const originOf = (v) => {
  if (!v) return undefined;
  try {
    return new URL(v).origin;
  } catch {
    return v.replace(/\/$/, "");
  }
};
const FILES = originOf(process.env.PROJECT_API_BASE_URL || process.env.ERP_API_URL || process.env.ERP_BASE_URL);
const isProd = process.env.NODE_ENV === "production";
// Test aid only: PREVIEW_FRAMEABLE=1 lets the site load inside an iframe (used for responsive screenshots). Off by default.
const frameable = process.env.PREVIEW_FRAMEABLE === "1";

/** Content-Security-Policy: only the domains the site needs (brief 11.4). Applied in production builds. */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.clarity.ms https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://*.clarity.ms https://maps.gstatic.com https://maps.googleapis.com" + (FILES ? ` ${FILES}` : ""),
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.analytics.google.com https://*.clarity.ms",
  "frame-src https://challenges.cloudflare.com https://www.google.com https://www.youtube.com",
  ...(frameable ? [] : ["frame-ancestors 'none'"]),
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const config = {
  // This folder is the whole project. Without this, a lockfile in a parent folder makes Next treat it as a monorepo, and the Netlify
  // server function then looks for the app under a nested path (which breaks when built on Windows).
  outputFileTracingRoot: path.resolve(process.cwd()),
  turbopack: { root: path.resolve(process.cwd()) },
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    // Cloudflare build (CF_BUILD=1): the site photos are small files in /public, so they are served as they are.
    unoptimized: process.env.CF_BUILD === "1",
    // Brief 11.4: allow only erp.<domain>/files/** as a remote image source.
    remotePatterns: FILES ? [{ protocol: new URL(FILES).protocol.replace(":", ""), hostname: new URL(FILES).hostname, pathname: "/files/**" }] : [],
  },
  async rewrites() {
    // Markdown for AI agents: "Accept: text/markdown" on any page, or a page address ending in .md, is answered by app/md.
    const wantsMarkdown = [{ type: "header", key: "accept", value: ".*text/markdown.*" }];
    const markdown = [
      { source: "/", has: wantsMarkdown, destination: "/md" },
      // Pages only: not files (anything with a dot), nor /_next, /api, /files, /images or /md itself.
      { source: "/:path((?!md(?:/|$)|_next/|api/|files/|images/)[^.]+)", has: wantsMarkdown, destination: "/md/:path" },
      { source: "/:slug((?!\\.well-known/).+)\\.md", destination: "/md/:slug" },
    ];
    // Old indexed image URLs (/files/...) keep working by being served from ERPNext.
    const files = FILES ? [{ source: "/files/:path*", destination: `${FILES}/files/:path*` }] : [];
    return { beforeFiles: markdown, afterFiles: files, fallback: [] };
  },
  async redirects() {
    return [
      // brief 5.3: old URLs 301 to the right new page
      { source: "/index.html", destination: "/", statusCode: 301 },
      { source: "/propertie", destination: "/projects", statusCode: 301 },
      { source: "/our-services", destination: "/services", statusCode: 301 },
      { source: "/contact-us", destination: "/contact", statusCode: 301 },
      { source: "/about-us", destination: "/about", statusCode: 301 },
      { source: "/login", destination: ERP ? `${ERP}/login` : "/", statusCode: 301 },
      // /property_detail/<Project Name> is handled by app/property_detail/[name]/route.ts (looks up the new slug)
      { source: "/:path*", has: [{ type: "host", value: "www.thespacefactor.com" }], destination: "https://thespacefactor.com/:path*", statusCode: 301 },
    ];
  },
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ...(frameable ? [] : [{ key: "X-Frame-Options", value: "DENY" }]),
      // The Cloudflare build is a demo on sample data, and so is any build with SITE_NOINDEX=1 (e.g. Netlify before the domain
      // is switched): keep it out of search engines. Remove SITE_NOINDEX when the real domain goes live.
      ...(process.env.CF_BUILD === "1" || process.env.SITE_NOINDEX === "1" ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
    ];
    return [
      // The same address gives HTML or Markdown depending on the Accept header, so caches must keep them apart.
      { source: "/:path*", headers: [{ key: "Vary", value: "Accept" }] },
      // Tells agents where the machine-readable pieces are (RFC 8288 Link headers).
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: [
              '</.well-known/api-catalog>; rel="api-catalog"',
              '</.well-known/openapi.json>; rel="service-desc"; type="application/vnd.oai.openapi+json"',
              '</llms.txt>; rel="describedby"; type="text/markdown"',
              '</.well-known/agent-skills/index.json>; rel="https://agentskills.io/rel/index"',
              '</sitemap.xml>; rel="sitemap"',
            ].join(", "),
          },
        ],
      },
      {
        source: "/:path*",
        headers: isProd
          ? [...common, { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }, { key: "Content-Security-Policy", value: csp }]
          : common,
      },
    ];
  },
};

export default config;
