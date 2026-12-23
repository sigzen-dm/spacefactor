import type { Project, SiteSettings } from "@/lib/types";

export type Faq = { q: string; a: string };

const PRICE = "Prices are shown on request. Call, WhatsApp or fill the enquiry form and the Space Factor team will share price details and the brochure.";

/**
 * Brief 9.2: every page with FAQs should carry at least 4. Keeps the page's own questions first and adds the
 * template questions below (only ones the data can answer, no invented facts) until there are `min`. A question
 * already on the page is never repeated.
 */
export function withMinimum(own: Faq[], extras: (Faq | null)[], min = 4): Faq[] {
  const out = [...own];
  const seen = new Set(out.map((f) => f.q.trim().toLowerCase()));
  for (const f of extras) {
    if (out.length >= min) break;
    if (!f || seen.has(f.q.trim().toLowerCase())) continue;
    seen.add(f.q.trim().toLowerCase());
    out.push(f);
  }
  return out;
}

const rera = (s: SiteSettings): Faq | null =>
  s.agent_rera ? { q: "Is Space Factor RERA registered?", a: `Yes. Space Factor is a registered real estate agent. Agent RERA registration: ${s.agent_rera}.` } : null;

const office = (s: SiteSettings): Faq => ({
  q: "Where is the Space Factor office?",
  a: `Space Factor is at ${s.address_line}, ${s.address_locality} ${s.postal_code}.`,
});

/** Locality page: where it is, projects listed, cover, price, registration and office. */
export function localityFaqs(own: Faq[], name: string, projects: string[], s: SiteSettings): Faq[] {
  return withMinimum(own, [
    { q: `Where is ${name} in Ahmedabad?`, a: `${name} is in West Ahmedabad. Space Factor covers Shela, South Bopal, Bopal-Ambli, Sanand and Wapa.` },
    {
      q: `Which projects are available in ${name}?`,
      a: projects.length ? `Space Factor lists ${projects.join(", ")} in ${name}. The project cards on this page show the status and type of each.` : `No project is listed in ${name} right now. New ones appear on this page as they are added.`,
    },
    { q: `Does Space Factor cover ${name}?`, a: `Yes. ${name} is one of the localities Space Factor covers across West Ahmedabad.` },
    { q: `How do I get the price of a project in ${name}?`, a: PRICE },
    rera(s),
    office(s),
  ]);
}

/** Projects index: general questions about the list. */
export function projectsIndexFaqs(own: Faq[], s: SiteSettings): Faq[] {
  return withMinimum(
    own,
    [
      { q: "Which developers' projects are listed?", a: "Projects from our partner developers are listed. The Developers page shows each developer and their projects." },
      { q: "Can I visit a project before I decide?", a: "Yes. Tell us which project you like and our team will arrange a site visit and help you compare the options." },
      { q: "Does this site list resale or rental properties?", a: "No. This site lists projects. For leasing advice, contact the team and they will guide you." },
      rera(s),
      office(s),
    ],
    5,
  );
}

/** Developers index. */
export function developersFaqs(own: Faq[], names: string[]): Faq[] {
  return withMinimum(
    own,
    [
      { q: "Which developers does Space Factor work with?", a: names.length ? `Partner developers on this page include ${names.join(", ")}.` : "The partner developers are listed on this page." },
      { q: "How do I enquire about a developer's project?", a: "Open the developer, choose a project and use the enquiry form, or call or WhatsApp the team. We will share details and arrange a visit." },
      { q: "Can a developer list a project with Space Factor?", a: "Yes. Space Factor works as a project consultant, covering project viability, financial planning and sales execution. Contact the team to start." },
      { q: "How do I get the price of a project?", a: PRICE },
    ],
    4,
  );
}

/** Project page: the project's own questions first, then the template questions the project data can answer (brief 9.2). */
export function projectFaqs(p: Project, s: SiteSettings): Faq[] {
  const configs = p.configurations.map((c) => c.unit_type).filter(Boolean);
  return withMinimum(p.faqs, [
    p.rera_number ? { q: `What is the RERA number of ${p.name}?`, a: `The RERA number of ${p.name} is ${p.rera_number}.` } : null,
    p.developer ? { q: `Who is the developer of ${p.name}?`, a: `${p.name} is listed with Space Factor under ${p.developer.name}.` } : null,
    configs.length ? { q: `What configurations are available in ${p.name}?`, a: `${p.name} lists these configurations: ${configs.join(", ")}.` } : null,
    p.possession ? { q: `When is possession of ${p.name}?`, a: `Possession of ${p.name} is ${p.possession}.` } : null,
    p.amenities.length ? { q: `What amenities does ${p.name} offer?`, a: `${p.name} lists these amenities: ${p.amenities.join(", ")}.` } : null,
    { q: `How can I get the price and brochure of ${p.name}?`, a: "Price on request. Call, WhatsApp or fill the enquiry form on this page and the Space Factor team will share price details and the brochure." },
    rera(s),
  ]);
}
