/** Types that match the API contract in brief section 10.6 (spacefactor_web.api). */

export type ProjectStatus = "Upcoming" | "Under Construction" | "Ready to Move";
export type ProjectType = "Residential" | "Commercial" | "Mixed Use" | "Weekend Villas" | "Plotted";

export interface Configuration {
  unit_type: string; // e.g. "3 BHK", "Shop"
  carpet_min?: number; // sq ft
  carpet_max?: number;
  floor_plan?: string;
  /** Size text exactly as the ERP gives it, e.g. "1,250 sq ft". */
  size?: string;
}

export interface GalleryImage {
  url: string;
  alt: string;
  caption?: string;
  category: "Exterior" | "Interior" | "Amenities" | "Site Progress";
  cover?: boolean;
}

export interface Project {
  slug: string;
  name: string;
  tagline?: string;
  /** Short line shown on cards, e.g. "Villas" or "3 BHK flats + retail". */
  summary_type: string;
  developer: { name: string; slug: string } | null;
  locality: { name: string; slug: string } | null;
  type: ProjectType;
  status: ProjectStatus;
  possession?: string;
  rera_number?: string;
  rera_url?: string;
  configurations: Configuration[];
  facts?: { land_area?: string; towers?: number; units?: number; floors?: number; carpet_area?: string };
  address: { line: string; pincode: string; lat?: number; lng?: number };
  /** From the API: the map link set in the ERP. */
  map_url?: string;
  /** From the API: rich "details" text written in the ERP (cleaned before it is shown). */
  details_html?: string;
  /** From the API: similar projects chosen by the ERP. */
  similar?: Project[];
  landmark: string;
  short_description: string;
  overview: string[]; // paragraphs of plain text
  highlights: string[];
  amenities: string[];
  gallery: GalleryImage[];
  brochure?: string;
  video_url?: string;
  nearby: { name: string; category: string; km: number }[];
  faqs: { q: string; a: string }[];
  featured: boolean;
  sort_order: number;
  seo?: { title?: string; description?: string; og_image?: string };
  modified: string; // ISO date
  /** Date first published (Project API). When set, the page says "Published" instead of "Last updated". */
  published_on?: string;
}

export interface Locality {
  slug: string;
  name: string;
  city: string;
  intro: string;
  faqs: { q: string; a: string }[];
  nearby: string[]; // slugs
  modified: string;
}

export interface Developer {
  /** Further paragraphs of the profile, shown on the developer’s own page below the projects heading area. */
  about?: string[];
  slug: string;
  name: string;
  logo: string;
  description: string;
  established?: number;
  website?: string;
  /** Well-known projects of the developer, as supplied by the client (not the same as the projects Space Factor lists). */
  key_projects?: string[];
  modified: string;
}

export interface Service {
  slug: string;
  title: string;
  who: string; // "buyers & sellers"
  short: string;
  intro: string; // answer-first
  steps: { title: string; text: string }[];
  includes: string[];
  tags: string[];
  icon: "buy" | "lease" | "invest" | "proj" | "manage" | "interior";
  /** Real situations the service suits. Optional: the live API does not send them yet. */
  situations?: { title: string; text: string }[];
  /** What to keep ready before the first call. Optional. */
  checklist?: string[];
  faqs: { q: string; a: string }[];
  sort_order: number;
  modified: string;
}

export interface SiteSettings {
  company_name: string;
  tagline: string;
  phone: string; // display
  phone_tel: string; // +91...
  whatsapp: string; // digits only
  email: string;
  address_line: string;
  address_locality: string;
  address_region: string;
  postal_code: string;
  agent_rera: string | null;
  areas_served: string[];
  trust: { projects: number; developers: number; services: number; localities: number };
  social: { facebook?: string; instagram?: string; linkedin?: string; youtube?: string; gbp?: string };
}

export interface PostTeaser {
  slug: string;
  title: string;
  category: string;
  published: boolean;
  /** One-line summary shown on cards. */
  excerpt?: string;
  /** Cover image path or URL. */
  cover?: string;
}

/** One block of an article: a heading, a paragraph (with [label](/path) links) or a bullet list. */
export type PostBlock = { t: "h"; text: string } | { t: "p"; text: string } | { t: "ul"; items: string[] };

/** A full article. */
export interface Post extends PostTeaser {
  /** ISO date. */
  date: string;
  /** Minutes to read. */
  minutes: number;
  blocks: PostBlock[];
}

export interface ProjectFilters {
  locality?: string;
  developer?: string;
  status?: string;
  type?: string;
  featured?: boolean;
  /** One unit type, e.g. "2 BHK". */
  configuration?: string;
  q?: string;
  page?: number;
  page_length?: number;
}

export interface EnquiryPayload {
  name: string;
  mobile: string;
  email?: string;
  message?: string;
  preferred_time?: string;
  enquiry_type: "Project Enquiry" | "Price Request" | "Brochure" | "Site Visit" | "Service" | "Blog" | "General";
  project?: string;
  service?: string;
  article?: string;
  consent: boolean;
  landing_page?: string;
  referrer?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
}
