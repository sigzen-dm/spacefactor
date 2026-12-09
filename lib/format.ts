import type { Project } from "./types";

export const slugify = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** "Shela, Ahmedabad" or just "Ahmedabad" when the locality is not set yet. */
export const locLabel = (p: Project) => (p.locality ? `${p.locality.name}, Ahmedabad` : "Ahmedabad");

/** Sentence case for display: "Ready to move", "Under construction". */
export const statusLabel = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export const cover = (p: Project) => (p.gallery.find((g) => g.cover) ?? p.gallery[0])?.url ?? "";

export const STATUS_PAGES = [
  { slug: "ready-to-move", label: "Ready to Move" },
  { slug: "under-construction", label: "Under Construction" },
  { slug: "upcoming", label: "Upcoming" },
] as const;

/** The property types the site knows pages for, in menu order. The Projects menu itself comes from the ERP (get_property_types); this is the fallback. The slugs are the slugs of the ERP's property types ("Plotted" shows as Plots). */
export const TYPE_PAGES = [
  { slug: "residential", label: "Residential" },
  { slug: "mixed-use", label: "Mixed Development" },
  { slug: "commercial", label: "Commercial" },
  { slug: "plotted", label: "Plots" },
  { slug: "weekend-villas", label: "Weekend Villas" },
] as const;

/** The full type line of a project, as in the design: "2 BHK flats + retail". With the Project API it joins the configurations and the type ("2 BHK · Mixed Use"), so the hero chip agrees with the facts below it. */
export function typeLine(p: Project): string {
  // The API's summary is just the configurations; a written summary (sample data) is used as it is.
  const cfg = p.configurations.map((c) => c.unit_type);
  return cfg.length && p.summary_type === cfg.join(" & ") ? `${cfg.join(", ")} · ${p.type}` : p.summary_type;
}

/** The short type shown on project cards: "Villas", "Flats", "Flats & retail", "Flats & shops" or "Mixed use". */
export function cardType(p: Project): string {
  const k = `${p.summary_type} ${p.type}`.toLowerCase();
  if (/villa/.test(k)) return "Villas";
  if (/flat|bhk|apartment/.test(k) && /retail/.test(k)) return "Flats & retail";
  if (/flat|bhk|apartment/.test(k) && /shop/.test(k)) return "Flats & shops";
  if (/flat|bhk|apartment/.test(k)) return "Flats";
  if (/commercial|office/.test(k)) return "Commercial";
  if (/plot/.test(k)) return "Plots";
  return p.type === "Residential" ? "Residential" : "Mixed use";
}

/** "Ahmedabad" or "Shela, Ahmedabad". */
export const locFull = (p: Project) => (p.locality ? `${p.locality.name}, Ahmedabad` : "Ahmedabad");
