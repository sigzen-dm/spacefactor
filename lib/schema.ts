import { SITE_URL } from "./seo";
import type { Project, Service, SiteSettings } from "./types";

/** JSON-LD builders (brief 9.3). Schema is generated from the same data as the page and never contains hidden facts. */
export const ORG_ID = `${SITE_URL}/#organization`;

export function organization(s: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": ORG_ID,
    name: s.company_name,
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo.png`,
    telephone: s.phone_tel,
    email: s.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: s.address_line,
      addressLocality: s.address_locality,
      addressRegion: s.address_region,
      postalCode: s.postal_code,
      addressCountry: "IN",
    },
    areaServed: s.areas_served,
    ...(s.agent_rera ? { identifier: { "@type": "PropertyValue", name: "GujRERA Agent Registration", value: s.agent_rera } } : {}),
    sameAs: Object.values(s.social).filter(Boolean),
  };
}

export const website = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "Space Factor",
  publisher: { "@id": ORG_ID },
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
});

export const faqPage = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const collectionPage = (name: string, path: string, projects: Project[]) => ({
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name,
  url: `${SITE_URL}${path}`,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/projects/${p.slug}`, name: p.name })),
  },
});

/** ApartmentComplex for residential and mixed use, Place for commercial. No Offer or price markup. */
export function projectSchema(p: Project) {
  const cover = p.gallery.find((g) => g.cover) ?? p.gallery[0];
  return {
    "@context": "https://schema.org",
    "@type": p.type === "Commercial" ? "Place" : "ApartmentComplex",
    name: p.name,
    url: `${SITE_URL}/projects/${p.slug}`,
    description: p.short_description,
    ...(cover ? { image: `${SITE_URL}${cover.url}` } : {}),
    address: { "@type": "PostalAddress", streetAddress: p.address.line, addressLocality: p.locality?.name ?? "Ahmedabad", addressRegion: "Gujarat", postalCode: p.address.pincode, addressCountry: "IN" },
    ...(p.address.lat && p.address.lng ? { geo: { "@type": "GeoCoordinates", latitude: p.address.lat, longitude: p.address.lng } } : {}),
    ...(p.amenities.length ? { amenityFeature: p.amenities.map((a) => ({ "@type": "LocationFeatureSpecification", name: a, value: true })) } : {}),
    ...(p.locality ? { containedInPlace: { "@type": "Place", name: p.locality.name } } : {}),
    ...(p.developer ? { brand: { "@type": "Organization", name: p.developer.name } } : {}),
  };
}

export const serviceSchema = (s: Service) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: s.title,
  description: s.intro,
  url: `${SITE_URL}/services/${s.slug}`,
  areaServed: "Ahmedabad",
  provider: { "@id": ORG_ID },
});
