// Checks the Space Factor Project API against what the website needs. Run:
//   PROJECT_API_BASE_URL=https://<server> npm run probe:projects
// (For a server with a self-signed certificate, add NODE_TLS_REJECT_UNAUTHORIZED=0 for this check only.)
const BASE = (process.env.PROJECT_API_BASE_URL ?? process.env.ERP_API_URL ?? "").replace(/\/$/, "");
const KEY = process.env.PROJECT_API_KEY ?? process.env.ERP_API_KEY;
const SECRET = process.env.PROJECT_API_SECRET ?? process.env.ERP_API_SECRET;
const PREFIX = process.env.PROJECT_API_PREFIX ?? "sigzen_realestate.api.project_api";
if (!BASE) {
  console.error("Set PROJECT_API_BASE_URL first, for example PROJECT_API_BASE_URL=https://estste.local");
  process.exit(1);
}

let failed = 0;
const ok = (cond, msg) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) failed++;
};
async function call(method, params = {}) {
  const u = new URL(`/api/method/${PREFIX}.${method}`, BASE);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
  const headers = { Accept: "application/json" };
  if (KEY && SECRET) headers.Authorization = `token ${KEY}:${SECRET}`;
  const res = await fetch(u, { headers });
  const body = await res.json().catch(() => null);
  return { status: res.status, message: body?.message };
}

const list = await call("get_projects");
ok(list.status !== 403, "the API accepts our key (a 403 means a missing or wrong key)");
ok(list.status === 200 && Array.isArray(list.message?.projects), `get_projects answers 200 with a projects list (${list.message?.projects?.length ?? 0} projects, total ${list.message?.total})`);
const cards = list.message?.projects ?? [];

for (const f of ["name", "slug", "location", "property_type", "status", "developer", "configurations", "cover_image", "published_on", "modified"]) {
  const missing = cards.filter((c) => c[f] === undefined || c[f] === null || c[f] === "").map((c) => c.slug ?? c.name);
  ok(missing.length === 0, `every card has "${f}"${missing.length ? ` (missing on: ${missing.slice(0, 5).join(", ")})` : ""}`);
}
const dates = cards.map((c) => c.published_on);
ok(dates.every((d, i) => i === 0 || dates[i - 1] >= d), "cards are sorted newest first by published_on");
ok(cards.every((c) => !String(c.cover_image).includes("/private/")), "no cover photo is a private file");

const feat = await call("get_featured_projects", { limit: 4 });
ok(feat.status === 200 && Array.isArray(feat.message) && feat.message.length <= 4, "get_featured_projects?limit=4 returns at most 4 projects");

const opts = await call("get_filter_options");
ok(opts.status === 200 && Array.isArray(opts.message?.localities), "get_filter_options returns the filter lists");

if (cards[0]) {
  const d = await call("get_project_detail", { slug: cards[0].slug });
  ok(d.status === 200, `get_project_detail?slug=${cards[0].slug} answers 200`);
  const m = d.message ?? {};
  for (const f of ["property_name", "builder_name", "property_type", "project_status", "property_area", "description", "cover_image", "gallery", "published_on"]) {
    ok(m[f] !== undefined && m[f] !== null && m[f] !== "", `detail has "${f}"`);
  }
  ok(Array.isArray(m.description), "description is a list of paragraphs");
  ok(Array.isArray(m.gallery) && m.gallery.length > 0 && m.gallery[0].url === m.cover_image, "gallery is not empty and its first photo is the cover");
  ok(Array.isArray(m.gallery) && m.gallery.every((g) => g.alt !== undefined), "every photo has an alt text");
  ok(typeof m.address === "string" && /^\d{6}$/.test(String(m.pincode ?? "")), "address and a 6 digit pincode come as separate values");
  ok(/^https:\/\//.test(String(m.map_link ?? "")), "map_link starts with https://");
}
const nf = await call("get_project_detail", { slug: "does-not-exist-xyz" });
ok(nf.status === 404, "an unknown slug answers 404");

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exitCode = failed ? 1 : 0;
