import { brochureFile, brochureProject, fetchBrochure } from "@/lib/brochure";

export const dynamic = "force-dynamic";

/**
 * Streams a project brochure.
 *  - /api/brochure?p=<project name>   opens it in the browser for anyone (view only).
 *  - /api/brochure?t=<signed token>   downloads it. The token is handed out after the brochure form is sent and works for 15 minutes.
 */
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const token = q.get("t");
  let project: string | null;
  let download = false;
  if (token) {
    project = brochureProject(token);
    if (!project) return new Response("This link has expired. Please request the brochure again.", { status: 403 });
    download = true;
  } else {
    project = (q.get("p") ?? "").trim().slice(0, 200) || null;
    if (!project) return new Response("Brochure not found.", { status: 404 });
  }
  const path = await brochureFile(project);
  if (!path) return new Response("Brochure not found.", { status: 404 });
  const upstream = await fetchBrochure(path);
  if (!upstream.ok || !upstream.body) return new Response("Brochure not available right now.", { status: 502 });
  const file = decodeURIComponent(path.split("/").pop() ?? "brochure.pdf").replace(/[^\w.\- ()]+/g, "_");
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${file}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
