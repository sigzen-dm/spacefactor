import { openApi } from "@/lib/agent-discovery";

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(openApi()), { headers: { "Content-Type": "application/vnd.oai.openapi+json", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=3600" } });
}
