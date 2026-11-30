# Space Factor website

Next.js (App Router, TypeScript) site built to **Space Factor Website Redesign: Team Brief and Build Spec v1.2**.
The backend is **ERPNext + SigzenESTATE on Frappe Cloud**: projects, localities, developers, services, blog posts and
site settings are read on the server through a read-only API user, and enquiry forms create ERPNext Leads.
Until ERP credentials exist, the same functions return mock data, so the site runs on `localhost` with no backend.

## Run it

```powershell
.\start.ps1          # build + start on http://localhost:3000
.\start.ps1 dev      # dev server with hot reload
```

Or manually (Node 20.9+): `npm install`, `npm run build`, `npm run start`.
If `npm` prints "Could not determine Node.js install directory", use `start.ps1`; it uses the working Node install.

## How the ERP connection works (brief sections 4 and 10)

| Piece | Where | Notes |
|---|---|---|
| Data layer | `lib/erp.ts` | Server-only. With `ERP_BASE_URL`, `ERP_API_KEY`, `ERP_API_SECRET` set it calls `/api/method/spacefactor_web.api.<method>` (brief 10.6). Without them it returns `lib/mock/data.ts`. |
| Caching | `lib/erp.ts` | Every call is tagged and cached for 1 hour. If ERPNext is down, Next.js keeps serving the last good page. |
| Webhook | `app/api/revalidate/route.ts` | ERPNext posts `{doctype, slug}` with header `x-revalidate-secret`; only the affected tags refresh (brief 10.7). |
| Enquiries | `app/api/enquiry/route.ts` | Validates with zod, honeypot, 5/IP/hour rate limit, optional Turnstile, then `create_enquiry`. Locally it writes `.data/enquiries.jsonl`. |
| Images | `next.config.ts` | `/files/*` is rewritten to the ERP domain and only `erp.<domain>/files/**` is allowed for `next/image`. |

Copy `.env.example` to `.env.local` and fill it in to go live. The browser never calls ERPNext and no key reaches client code.

## Pages (brief section 5)

`/`, `/projects` (filters + pagination), `/projects/[slug]`, `/projects-in/[locality]`, `/projects/status/[status]`,
`/projects/type/[type]`, `/developers`, `/developers/[slug]`, `/services`, `/services/[slug]`, `/blog`, `/about`, `/contact`,
`/privacy-policy`, `/terms`, `/thank-you` (noindex), real 404, `/sitemap.xml`, `/robots.txt` (AI crawlers allowed), `/llms.txt`.
Old URLs 301 to the new ones (`/index.html`, `/propertie`, `/property_detail/<Name>`, `/our-services`, `/contact-us`, `/about-us`, `/login`, `www`).

## Built to the brief

- One H1 per page, title and description patterns (8.1), canonical + Open Graph + Twitter tags, `lang="en-IN"`.
- JSON-LD from the same data as the page (RealEstateAgent, WebSite, BreadcrumbList, FAQPage, ApartmentComplex, Service, CollectionPage, AboutPage, ContactPage). No price or Offer markup.
- "Price on request" only. No Login link. No "guaranteed returns" wording.
- Two font families, four weights, through `next/font`. Brand navy and orange; darker orange for text on light backgrounds (4.5:1).
- Sticky Call | WhatsApp | Enquire bar on mobile; mega menu on Projects; reduced-motion respected; 44 px tap targets.
- Security headers, and a Content-Security-Policy in production builds.

## Still needed from the client (shown as "To be added" or left out, never invented)

Agent RERA number and project RERA numbers, possession dates, carpet areas and floor plans, photos for Sun Parkwest and
Green Abalone (and more gallery images for every project, public in ERPNext), developer profiles, the single official phone,
WhatsApp, email and social pages, founder / team / office photos, real testimonials with consent, the Privacy Policy and Terms text,
approval of the investment-service wording, and the real trust-strip numbers (years in business, families served).
Developer links on projects were inferred from the project names on the current site; confirm them in ERPNext.
Service "how it works" steps are draft copy for client approval.

## Differences from the brief to resolve with the team

- Styling is plain CSS (ported from the approved design), not Tailwind + shadcn/ui yet.
- The hero uses a small amount of scripted motion the client approved; it has a Pause button, stops on interaction and is off for reduced motion.
- Maps, video and the gallery lightbox are not built yet (a "Get directions" link is used instead of an embedded map).
- Blog articles, categories and authors are not built; `/blog` lists the agreed starter topics until posts exist in ERPNext.
- Locality counts and the home trust strip use mock numbers (38 projects, 10 developers, 6 services, 5 localities).

## Connecting to the Space Factor Project API

A second API (`Space Factor Project API Documentation.pdf`, Nov 28 2026) serves the projects:
`/api/method/sigzen_realestate.api.project_api.<endpoint>` with `get_featured_projects`, `get_projects`,
`get_filter_options` and `get_project_detail`. The code is `lib/erp-projects.ts`. Set `PROJECT_API_BASE_URL` (a public
https address) and projects, areas and developers come from it; areas and developers are built from the projects, and
their intro, FAQs, descriptions and logos come from the site's own copy by slug. Services, blog, site settings and
enquiries still follow `ERP_BASE_URL`, or the sample data when that is empty (this API has no enquiry endpoint).

1. Set `PROJECT_API_BASE_URL` in `.env.local` (and in Netlify, then redeploy: the photo settings are read at build time).
2. Check the server first: `npm run probe:projects`.
3. Photos come back as `/files/...`; `next.config.ts` serves them from the same server through the `/files` rewrite.

## Connecting to the Sigzen website API

The site reads from the ERPNext website API described in `website_api.pdf`
(`/api/method/sigzen_realestate_thespacefactor.api.website.<method>`). The code is in `lib/erp-live.ts`;
`lib/erp.ts` switches to it when `ERP_BASE_URL` is set and otherwise uses the built-in mock data.

1. Copy the variables from `.env.example` into `.env.local`:
   - Local bench: `ERP_BASE_URL=http://127.0.0.1:8001` and `ERP_HOST_HEADER=real`
   - Hosted: `ERP_BASE_URL=https://<your ERPNext site>` (no `ERP_HOST_HEADER`). The key and secret are optional, because the read endpoints are guest-allowed.
2. Print the real response shapes: `npm run probe` (with the same variables set).
3. Restart the site.

What the API does not provide, and the site fills from its own copy: service steps, "who it is for", FAQs and the
site-wide FAQ, project configurations, nearby places and project FAQs. Prices are never returned ("Price on request").
Enquiries are sent to `submit_enquiry`; service, article and UTM details are added to the message because that endpoint
has no fields for them.
