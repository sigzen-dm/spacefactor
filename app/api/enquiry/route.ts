import { NextResponse } from "next/server";
import { z } from "zod";
import { createEnquiry } from "@/lib/erp";
import { brochureFile, brochureLink } from "@/lib/brochure";

/**
 * Brief 6.9 and 10.4: validates the enquiry on the server, applies a honeypot and a rate limit (5 per IP per hour),
 * optionally verifies Cloudflare Turnstile, then calls ERPNext create_enquiry. The browser never sees the ERP keys.
 */
const schema = z.object({
  name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().regex(/^(\+?91[-\s]?)?[6-9]\d{9}$/, "Invalid mobile number"),
  email: z.string().trim().email().max(160).optional(),
  message: z.string().trim().max(2000).optional(),
  preferred_time: z.string().trim().max(40).optional(),
  enquiry_type: z.enum(["Project Enquiry", "Price Request", "Brochure", "Site Visit", "Service", "Blog", "General"]),
  project: z.string().trim().max(160).optional(),
  service: z.string().trim().max(160).optional(),
  article: z.string().trim().max(160).optional(),
  consent: z.literal(true),
  landing_page: z.string().max(300).optional(),
  referrer: z.string().max(500).optional(),
  utm_source: z.string().max(120).optional(),
  utm_medium: z.string().max(120).optional(),
  utm_campaign: z.string().max(120).optional(),
  hp: z.string().optional(),
  turnstile: z.string().optional(),
});

const hits = new Map<string, number[]>();
const WINDOW = 60 * 60 * 1000;
const LIMIT = 5;

function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT;
}

async function turnstileOk(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // not configured (local development)
  if (!token) return false;
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  return ((await r.json()) as { success: boolean }).success;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  // Accept numbers typed with spaces or hyphens, e.g. "98765 43210".
  if (raw && typeof raw === "object" && typeof (raw as { mobile?: unknown }).mobile === "string") {
    (raw as { mobile: string }).mobile = (raw as { mobile: string }).mobile.replace(/[\s-]/g, "");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ ok: false, error: "Please check the form and try again." }, { status: 422 });
  const { hp, turnstile, ...data } = parsed.data;
  if (hp) return NextResponse.json({ ok: true }); // honeypot: pretend success
  if (limited(ip)) return NextResponse.json({ ok: false, error: "Too many enquiries. Please call us instead." }, { status: 429 });
  if (!(await turnstileOk(turnstile, ip))) return NextResponse.json({ ok: false, error: "Verification failed. Please try again." }, { status: 400 });
  try {
    const res = await createEnquiry(data);
    // A validation message from the ERP (HTTP 417) is safe to show; anything else stays generic.
    if (!res.ok) return NextResponse.json({ ok: false, error: res.error ?? "Please check the form and try again." }, { status: 422 });
    // A brochure enquiry gets the file straight away: a signed link that works for 15 minutes.
    if (data.enquiry_type === "Brochure" && data.project && (await brochureFile(data.project))) {
      return NextResponse.json({ ok: true, brochure: brochureLink(data.project) });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[enquiry]", e);
    return NextResponse.json({ ok: false, error: "We could not save your enquiry. Please call us instead." }, { status: 502 });
  }
}
