import { brochureFile, brochureProject, fetchBrochure } from "@/lib/brochure";

export const dynamic = "force-dynamic";

/** Streams a project brochure after the visitor has sent the brochure form (the link carries a signed, 15 minute token). */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("t") ?? "";
  const project = brochureProject(token);
  if (!project) return new Response("This link has expired. Please request the brochure again.", { status: 403 });
  const path = await brochureFile(project);
  if (!path) return new Response("Brochure not found.", { status: 404 });
  const upstream = await fetchBrochure(path);
  if (!upstream.ok || !upstream.body) return new Response("Brochure not available right now.", { status: 502 });
  const file = decodeURIComponent(path.split("/").pop() ?? "brochure.pdf").replace(/[^\w.\- ()]+/g, "_");
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/pdf",
      "Content-Disposition": `inline; filename="${file}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
