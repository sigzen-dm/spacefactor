// Prints the real response shape of each read endpoint of the Sigzen website API, so lib/erp-live.ts can be checked.
//
//   ERP_BASE_URL=http://127.0.0.1:8001 ERP_HOST_HEADER=real npm run probe
//
// Nothing is written anywhere. Long lists are trimmed to their first item.

const BASE = process.env.ERP_BASE_URL;
const HOST = process.env.ERP_HOST_HEADER;
const PREFIX = process.env.ERP_API_PREFIX ?? "sigzen_realestate_thespacefactor.api.website";
if (!BASE) {
  console.error("Set ERP_BASE_URL first, for example ERP_BASE_URL=http://127.0.0.1:8001 ERP_HOST_HEADER=real");
  process.exit(1);
}

import http from "node:http";
import https from "node:https";

// fetch() ignores a custom Host header, so use the http client (a local bench needs "Host: real").
function getText(u) {
  return new Promise((resolve, reject) => {
    const lib = u.protocol === "https:" ? https : http;
    const req = lib.request(u, { headers: { Accept: "application/json", ...(HOST ? { Host: HOST } : {}) }, timeout: 15000 }, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("timeout", () => req.destroy(new Error("timed out")));
    req.on("error", reject);
    req.end();
  });
}

async function call(method, params = {}) {
  const u = new URL(`/api/method/${PREFIX}.${method}`, BASE);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, String(v));
  const res = await getText(u);
  const text = res.text;
  let json;
  try { json = JSON.parse(text); } catch { json = text.slice(0, 300); }
  return { status: res.status, message: json && typeof json === "object" && "message" in json ? json.message : json };
}

function trim(v, depth = 0) {
  if (Array.isArray(v)) return v.length ? [trim(v[0], depth + 1), v.length > 1 ? `... ${v.length - 1} more` : undefined].filter((x) => x !== undefined) : [];
  if (v && typeof v === "object") {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = typeof x === "string" && x.length > 140 ? x.slice(0, 140) + "..." : trim(x, depth + 1);
    return o;
  }
  return v;
}

async function show(title, method, params) {
  try {
    const r = await call(method, params);
    console.log(`\n=== ${title}: ${method}${params ? " " + JSON.stringify(params) : ""}  [HTTP ${r.status}]`);
    console.log(JSON.stringify(trim(r.message), null, 2));
    return r.message;
  } catch (e) {
    console.log(`\n=== ${title}: ${method} FAILED: ${e.message}`);
    return null;
  }
}

const site = await show("Site data", "get_site_data");
const locs = await show("Localities", "get_localities");
const devs = await show("Developers", "get_developers");
await show("Services", "get_services");
const projects = await show("Projects", "get_projects", { page_length: 2 });
await show("Blog posts", "get_blog_posts", { page_length: 1 });
await show("Blog categories", "get_blog_categories");

const p = projects?.projects?.[0];
const pid = p?.id ?? p?.name;
if (pid) await show("Project detail", "get_project", { name: pid });
const l = (locs?.localities ?? [])[0];
const lid = typeof l === "string" ? l : l?.id ?? l?.name ?? l?.locality;
if (lid) await show("Locality detail", "get_locality", { name: lid, page_length: 1 });
const d = (devs?.developers ?? [])[0];
const did = typeof d === "string" ? d : d?.id ?? d?.name;
if (did) await show("Developer detail", "get_developer", { name: did, page_length: 1 });
void site;
