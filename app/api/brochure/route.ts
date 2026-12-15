import { brochureFile, brochureProject, fetchBrochure } from "@/lib/brochure";

export const dynamic = "force-dynamic";

/**
 * Streams a project brochure.
 *  - /api/brochure?p=<project name>   feeds the in-page viewer (view only; refused when opened directly in a tab).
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
    // View-only: the in-page viewer reads the file with fetch(). Opening this address in a tab, frame or the browser's PDF viewer (which
    // has a download button), or from another website, is refused. Browsers state this in the Sec-Fetch headers.
    const dest = req.headers.get("sec-fetch-dest");
    const site = req.headers.get("sec-fetch-site");
    if ((dest && dest !== "empty") || (site && site !== "same-origin")) {
      return new Response("Please open the brochure from the project page.", { status: 403 });
    }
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
