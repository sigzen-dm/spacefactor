import type { Metadata } from "next";
import type { Project } from "./types";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…");

interface MetaIn {
  title: string;
  description: string;
  path: string;
  image?: string;
  noindex?: boolean;
  /** Query-string or paginated variants canonicalise to the base page. */
  type?: "website" | "article";
}

/** Brief 8.2: canonical on every page, Open Graph and Twitter tags, title <= 60 and description <= 155 characters. */
export function meta({ title, description, path, image, noindex, type = "website" }: MetaIn): Metadata {
  const url = `${SITE_URL}${path}`;
  const img = image ? (image.startsWith("http") ? image : `${SITE_URL}${image}`) : `${SITE_URL}/images/projects/le-parque.jpg`;
  return {
    title: clip(title, 60),
    description: clip(description, 155),
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: { title: clip(title, 60), description: clip(description, 155), url, siteName: "Space Factor", locale: "en_IN", type, images: [{ url: img, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: clip(title, 60), description: clip(description, 155), images: [img] },
  };
}

/** Title and description patterns from brief section 8.1. */
export const pattern = {
  home: {
    title: "Space Factor – Projects in Shela, Bopal & Ahmedabad",
    description:
      "Explore residential and commercial projects in Shela, South Bopal and West Ahmedabad. Get expert advice from Space Factor.",
  },
  project: (p: Project) => ({
    title: p.seo?.title || `${p.name} ${p.locality?.name ?? "Ahmedabad"} – ${p.summary_type}${p.developer ? ` by ${p.developer.name}` : ""}`,
    description:
      p.seo?.description ||
      `${p.name}${p.developer ? ` by ${p.developer.name}` : ""} in ${p.locality?.name ?? "Ahmedabad"}. ${p.summary_type}, ${p.status.toLowerCase()}. Get price details.`,
  }),
  locality: (name: string, count: number) => ({
    title: `Projects in ${name}, Ahmedabad – Space Factor`,
    description: `${count} project${count === 1 ? "" : "s"} in ${name}. Compare and enquire with Space Factor.`,
  }),
  developer: (name: string) => ({
    title: `${name} Projects in Ahmedabad – Space Factor`,
    description: `All ${name} projects in Ahmedabad listed with Space Factor. Status, type and details.`,
  }),
  collection: (label: string) => ({
    title: `${label} Projects in Ahmedabad – Space Factor`,
    description: `${label} projects in Ahmedabad listed with Space Factor. Compare and enquire.`,
  }),
  service: (title: string, intro: string) => ({
    title: `${title} in Ahmedabad – Space Factor`,
    description: intro,
  }),
};
