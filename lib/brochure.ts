import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getProject, getProjects } from "@/lib/erp";

/**
 * Project brochures. The project API sends the brochure file (property_brochure); for a file it leaves out (a private one), the site
 * reads the property record in the ERP, server side, with the same key it already uses for the project API.
 *
 * The file link is never put in a page. A visitor gets it only after sending the brochure form: the enquiry route then hands back a
 * signed, short-lived /api/brochure link, and that route streams the file from the ERP (public and private files alike).
 */

const BASE = (process.env.PROJECT_API_BASE_URL ?? process.env.ERP_API_URL ?? "").replace(/\/$/, "");
const KEY = process.env.PROJECT_API_KEY ?? process.env.ERP_API_KEY;
const SECRET = process.env.PROJECT_API_SECRET ?? process.env.ERP_API_SECRET;
const TTL = 15 * 60 * 1000;

const auth = (): Record<string, string> => ({ Accept: "application/json", ...(KEY && SECRET ? { Authorization: `token ${KEY}:${SECRET}` } : {}) });

/** The brochure path stored on the property ("/files/x.pdf" or "/private/files/x.pdf"), or undefined when there is none. */
export async function brochureFile(projectName: string): Promise<string | undefined> {
  if (!BASE || !KEY || !SECRET || !projectName) return undefined;
  // The project API now sends the brochure (property_brochure), so use that first.
  try {
    // Only the detail call carries the brochure, so find the project's slug from the list first.
    const { items } = await getProjects({ page_length: 500 });
    const slug = items.find((x) => x.name === projectName)?.slug;
    const b = slug ? (await getProject(slug))?.brochure : undefined;
    if (b && /^\/(private\/)?files\//.test(b)) return b;
  } catch {
    /* fall through to the property record */
  }
  // Otherwise (a private file, or a record the API does not return) read it from the property record in the ERP.
  try {
    const u = new URL("/api/resource/Property Details", BASE);
    u.searchParams.set("filters", JSON.stringify([["property_name", "=", projectName]]));
    u.searchParams.set("fields", JSON.stringify(["property_brochure"]));
    u.searchParams.set("limit_page_length", "1");
    const res = await fetch(u, { headers: auth(), next: { revalidate: 600, tags: ["projects", "brochure"] } });
    if (!res.ok) return undefined;
    const json = (await res.json()) as { data?: { property_brochure?: unknown }[] };
    const v = json.data?.[0]?.property_brochure;
    const p = typeof v === "string" ? v.trim().split(/[?#]/)[0] : "";
    return /^\/(private\/)?files\//.test(p) ? p : undefined;
  } catch {
    return undefined;
  }
}

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const sign = (body: string) => createHmac("sha256", SECRET ?? "").update(body).digest("base64url");

/** A link that works for 15 minutes: the project name and the expiry, signed with the server secret. */
export function brochureLink(projectName: string): string | undefined {
  if (!SECRET) return undefined;
  const body = `${b64(projectName)}.${Date.now() + TTL}`;
  return `/api/brochure?t=${body}.${sign(body)}`;
}

/** Returns the project name from a valid, unexpired token, otherwise null. */
export function brochureProject(token: string): string | null {
  if (!SECRET) return null;
  const [name, exp, sig] = token.split(".");
  if (!name || !exp || !sig) return null;
  const want = sign(`${name}.${exp}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(want);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (!(Number(exp) > Date.now())) return null;
  return Buffer.from(name, "base64url").toString("utf8");
}

/** Fetches the file from the ERP with the server key. */
export async function fetchBrochure(path: string): Promise<Response> {
  return fetch(new URL(path, BASE), { headers: auth(), cache: "no-store" });
}
