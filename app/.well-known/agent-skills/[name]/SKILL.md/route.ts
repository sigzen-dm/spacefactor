import { skillBody } from "@/lib/agent-discovery";

export const dynamic = "force-static";

export function generateStaticParams() {
  return [{ name: "browse-projects" }, { name: "send-enquiry" }];
}

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const body = skillBody((await params).name);
  if (!body) return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
