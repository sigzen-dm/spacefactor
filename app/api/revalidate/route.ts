import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Brief 10.7: ERPNext webhook (After Save and On Trash) calls this with the x-revalidate-secret header and
 * { doctype, slug }. Only the affected pages are refreshed. A 1-hour time-based refresh is the fallback.
 */
function tagsFor(doctype: string, slug?: string): string[] {
  const s = slug ? slug : "";
  switch (doctype) {
    case "Project":
    case "Property Details":
      return ["projects", "sitemap", ...(s ? [`project:${s}`] : [])];
    case "Website Locality":
      return ["projects", "localities", ...(s ? [`locality:${s}`] : [])];
    case "Website Developer":
      return ["projects", "developers", ...(s ? [`developer:${s}`] : [])];
    case "Website Service":
      return ["services", ...(s ? [`service:${s}`] : [])];
    case "Website Amenity":
      return ["projects"];
    case "Blog Post":
      return ["posts", "sitemap", ...(s ? [`post:${s}`] : [])];
    case "Blog Category":
      return ["posts", ...(s ? [`category:${s}`] : [])];
    case "Blogger":
      return ["posts", ...(s ? [`author:${s}`] : [])];
    case "Space Factor Web Settings":
      return ["settings"];
    default:
      return [];
  }
}

export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body = (await req.json().catch(() => ({}))) as { doctype?: string; slug?: string };
  const tags = tagsFor(body.doctype ?? "", body.slug);
  tags.forEach((t) => revalidateTag(t, "max"));
  return NextResponse.json({ ok: true, tags });
}
