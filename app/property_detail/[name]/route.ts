import { NextResponse } from "next/server";
import { legacyProjectRedirects } from "@/lib/erp";

/** Brief 5.3: /property_detail/<Project Name> (spaces or %20) -> /projects/<slug>. Unknown names go to /projects, never to Home. */
export async function GET(req: Request, ctx: { params: Promise<{ name: string }> }) {
  const { name } = await ctx.params;
  const key = decodeURIComponent(name).trim().toLowerCase();
  const hit = (await legacyProjectRedirects()).find((r) => r.from === key);
  return NextResponse.redirect(new URL(hit?.to ?? "/projects", req.url), 301);
}
