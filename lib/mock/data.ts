import { articles } from "./posts";
import type { Developer, Locality, PostTeaser, Project, Service, SiteSettings } from "../types";

/**
 * Mock data used when ERP_BASE_URL is not set. It follows the API contract in brief section 10.6.
 * Facts come from the current thespacefactor.com project pages and from the brief. Anything the client
 * still has to supply (RERA numbers, possession dates, carpet areas, more photos, founder, testimonials)
 * is left out here rather than invented; ERPNext will provide it.
 */

const MODIFIED = "2026-10-20T10:00:00";

export const settings: SiteSettings = {
  company_name: "Space Factor",
  tagline: "Real estate consultant in South Bopal, Ahmedabad",
  phone: "+91 99250 70020",
  phone_tel: "+919925070020",
  whatsapp: "919925070020",
  email: "spacefactorahmedabad@gmail.com",
  address_line: "331–332, Gala Magnus, Safal Parisar Road, South Bopal",
  address_locality: "Ahmedabad",
  address_region: "Gujarat",
  postal_code: "380058",
  agent_rera: "AG/GJ/AHMEDABAD/DASKROI/AUDA/AA00004/281127R2",
  areas_served: ["Shela", "South Bopal", "Bopal-Ambli", "Sanand", "Wapa", "Ahmedabad"],
  trust: { projects: 38, developers: 9, services: 6, localities: 5 },
  // Supplied by the client (2026-12-01).
  social: {
    instagram: "https://www.instagram.com/the.space_factor/",
    linkedin: "https://www.linkedin.com/company/the-space-factor/",
    facebook: "https://www.facebook.com/thespacefactorahmedabad/",
    youtube: "https://www.youtube.com/@thespacefactor",
  },
};

export const localities: Locality[] = [
  {
    slug: "shela",
    name: "Shela",
    city: "Ahmedabad",
    intro:
      "Shela is in West Ahmedabad, off VIP Road, close to South Bopal. Projects listed with Space Factor here include Sun Footprints, Sun Parkwest and Vishwanath Sarathya West.",
    faqs: [
      { q: "Which projects are available in Shela?", a: "Space Factor lists Sun Footprints, Sun Parkwest and Vishwanath Sarathya West in Shela. See the project cards on this page for status and type." },
      { q: "Where is Shela in Ahmedabad?", a: "Shela is in West Ahmedabad, near VIP Road and South Bopal." },
    ],
    nearby: ["south-bopal", "bopal-ambli"],
    modified: MODIFIED,
  },
  {
    slug: "south-bopal",
    name: "South Bopal",
    city: "Ahmedabad",
    intro:
      "South Bopal is in West Ahmedabad and is where Space Factor has its office. Projects listed here include Elenza Greenwood and Green Abalone, on and near VIP Road.",
    faqs: [
      { q: "Which projects are available in South Bopal?", a: "Space Factor lists Elenza Greenwood and Green Abalone in South Bopal." },
      { q: "Where is the Space Factor office?", a: "331–332, Gala Magnus, Safal Parisar Road, South Bopal, Ahmedabad 380058." },
    ],
    nearby: ["shela", "bopal-ambli"],
    modified: MODIFIED,
  },
  {
    slug: "bopal-ambli",
    name: "Bopal-Ambli",
    city: "Ahmedabad",
    intro: "Bopal-Ambli is in West Ahmedabad. Space Factor covers this area; projects will appear here as they are added.",
    faqs: [{ q: "Does Space Factor cover Bopal-Ambli?", a: "Yes. Bopal-Ambli is one of the localities Space Factor covers across West Ahmedabad." }],
    nearby: ["south-bopal", "shela"],
    modified: MODIFIED,
  },
  {
    slug: "sanand",
    name: "Sanand",
    city: "Ahmedabad",
    intro:
      "Sanand is on the Sanand–Bavla Road, about 30 minutes from central Ahmedabad. Le Parque by Gala, a 300-acre estate of villas, is listed here.",
    faqs: [
      { q: "Which projects are available in Sanand?", a: "Space Factor lists Le Parque by Gala, a 300-acre estate of resort-style villas on the Sanand–Bavla Road." },
      { q: "How far is Le Parque from central Ahmedabad?", a: "Le Parque by Gala is about 30 minutes from central Ahmedabad." },
    ],
    nearby: [],
    modified: MODIFIED,
  },
  {
    slug: "wapa",
    name: "Wapa",
    city: "Ahmedabad",
    intro: "Wapa is on VIP Road in West Ahmedabad. Kavisha The Canvas, near the AUDA Sports Arena, is listed here.",
    faqs: [{ q: "Which projects are available in Wapa?", a: "Space Factor lists Kavisha The Canvas, near the AUDA Sports Arena on VIP Road." }],
    nearby: ["shela", "south-bopal"],
    modified: MODIFIED,
  },
  {
    slug: "shilaj",
    name: "Shilaj",
    city: "Ahmedabad",
    intro: "Shilaj is an emerging residential and real estate destination in West Ahmedabad. Space Factor covers this area; projects will appear here as they are added.",
    faqs: [],
    nearby: ["south-bopal", "shela"],
    modified: MODIFIED,
  },
  {
    slug: "iskcon-ambli",
    name: "ISKCON–Ambli",
    city: "Ahmedabad",
    intro: "ISKCON–Ambli is a prominent, rapidly developing real estate destination in West Ahmedabad. Space Factor covers this area; projects will appear here as they are added.",
    faqs: [],
    nearby: ["bopal-ambli", "south-bopal"],
    modified: MODIFIED,
  },
];

/** Developer profiles are the text the client supplied. Where nothing was supplied, a plain one-line description is used. */
const DEV_INFO: Record<string, Partial<Pick<Developer, "description" | "about" | "established" | "key_projects">>> = {
  gala: {
    description: "Gala Group is a leading real estate developer in Ahmedabad, creating thoughtfully designed residential and commercial spaces since 1994. With a legacy of transparency, honesty and perfection, Gala delivers quality developments that enhance lifestyles and create lasting value.",
    established: 1994,
  },
  "goyal-and-co": {
    description: "Goyal & Co. is one of Ahmedabad’s leading real estate developers, creating landmarks since 1971. With a legacy of excellence, innovation and transparency, the group has delivered 250+ projects across residential, commercial and township developments, shaping modern lifestyles and workspaces.",
    established: 1971,
  },
  sun: {
    description: "Sun Builders Group is one of Ahmedabad’s established real estate developers, with over 40 years of experience in creating quality residential and commercial spaces. Built on the values of Quality, Trust and Commitment, the group focuses on innovative architecture and lasting customer relationships.",
  },
  "vishwanath-builders": {
    description: "Vishwanath Group is a renowned real estate developer committed to quality construction, innovative design and modern architecture. With a focus on excellence and customer satisfaction, Vishwanath creates thoughtfully designed residential and commercial spaces for better living and lasting value.",
  },
  "siddhipriya-group": {
    description: "Siddhipriya Group is an Ahmedabad-based real estate developer, established in 2008, known for thoughtfully planned residential, retail and commercial developments, modern architecture and lifestyle-focused spaces. The group is associated with projects in South Bopal, Ghuma and Shela.",
    established: 2008,
    key_projects: ["Siddhipriya Imperial", "Siddhipriya Gracia", "Shree Lakshminarayan Residency"],
  },
  "gamara-buildcon-private-limited": {
    description: "Gamara Buildcon is an Ahmedabad-based real estate developer focused on premium residential and commercial developments, modern architecture and thoughtfully designed spaces that offer quality living and lasting value. It is associated with projects in South Bopal and Shela.",
    key_projects: ["Gamara Hills – Shela", "Gamara Iconic – South Bopal", "Gamara Capital – South Bopal", "Gamara Exotica – Shela"],
  },
  "palak-group": {
    description: "Palak Group is a reputed real estate developer in Ahmedabad, with a legacy dating back to 1976. Founded by Shri Chhaganbhai P. Patel and led today by Jayesh C. Patel and Hitesh C. Patel, the group is known for quality construction, innovative architecture and thoughtfully designed residential and commercial spaces, built on trust and transparency.",
    established: 1976,
    key_projects: ["The Bellagio", "Palak Estrella", "Palak Prime"],
  },
  "rajyash": {
    description: "Established in 1985, Rajyash Group is a prominent real estate development group headquartered in Ahmedabad, Gujarat. With a legacy built on trust, professionalism and innovation, the group has consistently contributed to the city’s evolving skyline through thoughtfully planned residential, commercial and mixed-use developments. Its philosophy revolves around combining architectural excellence, functional design, quality construction and sustainable development to create spaces that enhance modern lifestyles.",
    about: [
      "Rajyash Group believes in transforming aspirations into exceptional spaces through a thoughtful blend of innovation, aesthetics and functionality. Over the years, the developer has established a strong presence across Ahmedabad, delivering diverse developments ranging from premium residences and integrated communities to commercial destinations and business spaces. With a customer-centric approach, the group focuses on strategic locations, contemporary architecture, efficient planning and evolving lifestyle requirements.",
      "Driven by its vision of building a sustainable future, Rajyash Group emphasizes responsible development, transparency, timely execution and lasting value. Its landmark developments reflect a commitment to creating more than just buildings – they aim to establish vibrant communities and destinations that contribute to urban growth. With decades of industry experience and a forward-looking mindset, Rajyash Group continues to shape Ahmedabad’s real estate landscape.",
    ],
    established: 1985,
  },
  "venus": {
    description: "Venus Group of Companies is one of Ahmedabad’s established real estate development groups, operating under the Venus Infra brand. The company has a legacy of over 35 years in the real estate industry and has developed residential, commercial, retail and corporate projects across Gujarat. Its focus is on premium architecture, strategic locations, quality construction and sustainable development.",
  },
};

export const developers: Developer[] = [
  ["kavisha-group", "Kavisha Group"],
  ["sheladia", "Sheladia"],
  ["gala", "Gala"],
  ["goyal-and-co", "Goyal & Co."],
  ["vishwanath-builders", "Vishwanath Builders"],
  ["sun", "Sun"],
  ["serenity-group", "Serenity Group"],
  ["palak-group", "Palak Group"],
  ["siddhipriya-group", "Siddhipriya Group"],
  ["gamara-buildcon-private-limited", "Gamara Buildcon"],
  ["rajyash", "Rajyash Group"],
  ["venus", "Venus Group"],
].map(([slug, name]) => ({
  slug,
  name,
  logo: `/images/developers/${slug}.png`,
  description: `${name} is a partner developer of Space Factor.`,
  ...DEV_INFO[slug],
  modified: MODIFIED,
}));

const pin = (name: string, slug: string) => ({ name, slug });
const L = {
  shela: pin("Shela", "shela"),
  bopal: pin("South Bopal", "south-bopal"),
  sanand: pin("Sanand", "sanand"),
  wapa: pin("Wapa", "wapa"),
};
const D = {
  gala: pin("Gala", "gala"),
  kavisha: pin("Kavisha Group", "kavisha-group"),
  vishwanath: pin("Vishwanath Builders", "vishwanath-builders"),
};

type Seed = Omit<Project, "faqs" | "gallery" | "nearby" | "highlights" | "modified" | "short_description"> & {
  cover?: string;
  /** More pictures after the cover (same project, shown in the gallery). */
  extra?: { url: string; caption?: string; category?: "Exterior" | "Amenities" }[];
  highlights?: string[];
};

function build(s: Seed): Project {
  const { cover, extra, highlights, ...rest } = s;
  const faqs: { q: string; a: string }[] = [
    ...(s.address.line ? [{ q: `Where is ${s.name} located?`, a: `${s.name} is at ${s.address.line}, Ahmedabad ${s.address.pincode}.` }] : []),
    { q: `What type of project is ${s.name}?`, a: `${s.name} is ${s.summary_type.toLowerCase()}, and its status is ${s.status.toLowerCase()}.` },
  ];
  if (s.developer) faqs.push({ q: `Who is the developer of ${s.name}?`, a: `${s.name} is listed with Space Factor under ${s.developer.name}.` });
  if (s.amenities.length) faqs.push({ q: `What amenities does ${s.name} offer?`, a: `${s.name} lists these amenities: ${s.amenities.join(", ")}.` });
  faqs.push({
    q: `How can I get the price and brochure of ${s.name}?`,
    a: "Price on request. Call, WhatsApp or fill the enquiry form on this page and the Space Factor team will share price details and the brochure.",
  });
  return {
    ...rest,
    short_description: `${s.summary_type.charAt(0).toUpperCase() + s.summary_type.slice(1)} in ${s.locality ? `${s.locality.name}, ` : ""}Ahmedabad${s.developer ? ` by ${s.developer.name}` : ""}. ${s.status}.`.slice(0, 160),
    highlights: highlights ?? [],
    gallery: [
      ...(cover ? [{ url: cover, alt: `${s.name} – project visual`, caption: "Artistic impression", category: "Exterior" as const, cover: true }] : []),
      ...(extra ?? []).map((g, i) => ({ url: g.url, alt: `${s.name} – view ${i + 2}`, caption: g.caption ?? "Artistic impression", category: g.category ?? ("Exterior" as const) })),
    ],
    nearby: [],
    faqs,
    modified: MODIFIED,
  };
}

export const projects: Project[] = [
  build({
    slug: "le-parque",
    name: "Le Parque",
    summary_type: "Villas",
    developer: D.gala,
    locality: L.sanand,
    type: "Weekend Villas",
    status: "Under Construction",
    configurations: [],
    address: { line: "Le Parque by Gala, Sanand–Bavla Road (near Reliance Gas Bottling / Puniska HealthCare), Pipan", pincode: "382110" },
    landmark: "Le Parque by Gala, Sanand–Bavla Road",
    overview: [
      "Le Parque by Gala is a 300-acre estate and a self-contained haven, about 30 minutes from central Ahmedabad.",
      "It offers a curated collection of resort-style villas set in a sprawling landscape. Each villa is designed to combine contemporary architecture with timeless charm.",
    ],
    highlights: ["300-acre estate", "Resort-style villas", "About 30 minutes from central Ahmedabad"],
    amenities: ["Pool"],
    featured: true,
    sort_order: 1,
    cover: "/images/projects/le-parque.jpg",
  }),
  build({
    slug: "elenza-greenwood",
    name: "Elenza Greenwood",
    summary_type: "3 BHK flats + retail",
    developer: null,
    locality: L.bopal,
    type: "Mixed Use",
    status: "Ready to Move",
    configurations: [{ unit_type: "3 BHK" }],
    address: { line: "F.P. No. 14, T.P.S. No. 3, South Bopal", pincode: "380058" },
    landmark: "Near VIP Road, Shela",
    overview: [
      "Elenza Greenwood is a 3 BHK project near VIP Road, Shela, with 2 balconies in certain units.",
      "The project also includes retail space for daily needs. Contact Space Factor to visit the show house or to get details.",
    ],
    highlights: ["3 BHK homes", "2 balconies in certain units", "Retail space for daily needs"],
    amenities: ["Pool"],
    featured: true,
    sort_order: 2,
    cover: "/images/projects/elenza-greenwood.jpg",
  }),
  build({
    slug: "sun-footprints",
    name: "Sun Footprints",
    summary_type: "2 BHK flats + retail",
    developer: null,
    locality: L.shela,
    type: "Mixed Use",
    status: "Under Construction",
    configurations: [{ unit_type: "2 BHK" }],
    address: { line: "Near Orchid Blues, Shela", pincode: "380058" },
    landmark: "Near Orchid Blues",
    overview: [
      "Sun Footprints is a well-planned gated community of 2 BHK residential homes and retail, in Shela, Ahmedabad.",
      "Sizes start from 1,067 sq ft. A sample house is available at the project.",
    ],
    highlights: ["Gated community", "2 BHK homes with retail", "Sizes from 1,067 sq ft", "Sample house available"],
    amenities: ["Lift", "Garden", "Children Park", "Gym", "Community Hall", "Water Supply", "Fire Safety", "Pool"],
    featured: true,
    sort_order: 3,
    cover: "/images/projects/sun-footprints.jpg",
  }),
  build({
    slug: "gamara-hills",
    name: "Gamara Hills",
    summary_type: "Mixed development",
    developer: pin("Gamara Construction Co.", "gamara-construction-co"),
    locality: null,
    type: "Mixed Use",
    status: "Under Construction",
    configurations: [],
    address: { line: "T.P. No. 1, F.P. No. 96", pincode: "380058" },
    landmark: "T.P. No. 1, F.P. 96",
    overview: [
      "Gamara Hills is a project by Gamara Construction Co. that offers a remarkable lifestyle.",
      "It offers power backup, 24x7 security and provision for closed car parking.",
    ],
    highlights: ["Power backup", "24x7 security", "Closed car parking"],
    amenities: ["Pool", "Garden", "Children Park", "Security", "Lift", "Gym", "Community Hall", "Power Backup", "Closed Car Parking"],
    featured: true,
    sort_order: 4,
    cover: "/images/projects/gamara-hills.jpg",
  }),
  build({
    slug: "sanidhya-villa",
    name: "Sanidhya Villa",
    summary_type: "Villas",
    developer: null,
    locality: null,
    type: "Weekend Villas",
    status: "Upcoming",
    configurations: [],
    address: { line: "", pincode: "" },
    landmark: "",
    overview: [
      "Sanidhya Villa is a collection of contemporary villas, designed in exposed concrete, timber and glass, with landscaped front gardens and covered parking.",
      "Contact Space Factor for the project details, the location and a visit.",
    ],
    highlights: ["Contemporary concrete and timber architecture", "Landscaped front gardens", "Covered parking"],
    amenities: [],
    featured: true,
    sort_order: 0,
    cover: "/images/projects/sanidhya-villa/01.jpg",
    extra: [
      ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ url: `/images/projects/sanidhya-villa/${String(n).padStart(2, "0")}.jpg` })),
      { url: "/images/projects/sanidhya-villa/10.jpg", caption: "Landscape impression" },
    ],
  }),
  build({
    slug: "sun-parkwest",
    name: "Sun Parkwest",
    summary_type: "Mixed development",
    developer: null,
    locality: L.shela,
    type: "Mixed Use",
    status: "Under Construction",
    configurations: [],
    address: { line: "Opp. Orchid Valley, Shela", pincode: "380058" },
    landmark: "Opp. Orchid Valley",
    overview: [
      "Sun Parkwest is a community project in Shela, opposite Orchid Valley.",
      "Its amenities are planned around community living and the well-being of residents.",
    ],
    amenities: ["Pool", "Lift", "Security", "Water Supply", "Community Hall", "Fire Safety", "BBQ Area", "Gym", "Children Park"],
    featured: true,
    sort_order: 5,
  }),
  build({
    slug: "green-abalone",
    name: "Green Abalone",
    summary_type: "Mixed development",
    developer: null,
    locality: L.bopal,
    type: "Mixed Use",
    status: "Under Construction",
    configurations: [],
    address: { line: "Opp. Sheladia Luxuria, Stanza Road, VIP Road, South Bopal", pincode: "380058" },
    landmark: "Opp. Sheladia Luxuria, Stanza Road, VIP Road",
    overview: [
      "Green Abalone is an iconic landmark on VIP Road, South Bopal, designed with a balance of timeless excellence and elegance.",
    ],
    amenities: ["Pool", "Lift", "Garden", "Security", "Water Conservation", "Water Supply", "Community Hall", "Fire Safety", "BBQ Area", "Gym", "Children Park"],
    featured: true,
    sort_order: 6,
  }),
  build({
    slug: "vishwanath-sarathya-west",
    name: "Vishwanath Sarathya West",
    summary_type: "Flats + shops",
    developer: D.vishwanath,
    locality: L.shela,
    type: "Mixed Use",
    status: "Ready to Move",
    configurations: [],
    address: { line: "Plot No. 15, N. D. Avenue, Opp. Vishwanath Sarathya, VIP Road, Shela", pincode: "380058" },
    landmark: "Opp. Vishwanath Sarathya, VIP Road",
    overview: [
      "Vishwanath Sarathya West brings spacious apartments and shops to the Shela area, with contemporary architecture and features for comfortable living.",
    ],
    amenities: ["Pool"],
    featured: false,
    sort_order: 7,
  }),
  build({
    slug: "kavisha-the-canvas",
    name: "Kavisha The Canvas",
    summary_type: "Mixed development",
    developer: D.kavisha,
    locality: L.wapa,
    type: "Mixed Use",
    status: "Ready to Move",
    configurations: [],
    address: { line: "The Canvas, near AUDA Sports Arena, VIP Road, Wapa", pincode: "380058" },
    landmark: "Near AUDA Sports Arena, VIP Road",
    overview: [
      "Kavisha The Canvas is a project near the AUDA Sports Arena on VIP Road, Wapa, designed for an all-round lifestyle.",
    ],
    amenities: ["Pool", "Lift", "Garden", "Water Supply", "Community Hall", "Fire Safety", "Children Park", "Gym"],
    featured: false,
    sort_order: 8,
  }),
];

export const services: Service[] = [
  {
    slug: "buy-sell-advisory",
    title: "Buy / Sell Advisory",
    who: "buyers & sellers",
    short: "Buy or sell with utmost transparency and professionalism, backed by our ties with prominent developers.",
    intro:
      "Space Factor helps you buy or sell property with transparency and professionalism. Our good association with prominent developers gives you an edge.",
    steps: [
      { title: "Tell us what you need", text: "Share your requirement, budget range and preferred localities." },
      { title: "We shortlist options", text: "We suggest projects and options that fit, including projects from our partner developers." },
      { title: "Visit and compare", text: "Our team arranges site visits and helps you compare the options." },
      { title: "Close and document", text: "We guide you through the paperwork until the deal is complete." },
    ],
    includes: ["Requirement discussion", "Shortlisting of projects", "Site visits", "Paperwork guidance"],
    tags: ["Transparent", "Developer ties"],
    icon: "buy",
    situations: [
      { title: 'Buying your first home', text: 'You want a clear shortlist instead of browsing dozens of listings, and someone to compare the options with you.' },
      { title: 'Moving up or relocating', text: 'You are changing localities or upgrading and want to know what each part of West Ahmedabad offers.' },
      { title: 'Selling a property', text: 'You want the right buyers, honest advice on how to position the property and help with the paperwork.' },
      { title: 'Ready or under construction?', text: 'You are weighing a finished home against one still being built and want the trade-offs explained.' },
    ],
    checklist: [
      'Your budget range and how you plan to fund the purchase',
      'Preferred localities and the features you cannot do without',
      'When you want to move in or close the deal',
      'For sellers: ownership documents and a recent property tax receipt',
      'ID and address proof for the paperwork stage',
    ],
    faqs: [
      { q: "What does the Buy / Sell Advisory service cover?", a: "It covers advice on buying or selling a property, from shortlisting and site visits to paperwork guidance." },
      { q: "Which areas do you cover?", a: "Space Factor covers Shela, South Bopal, Bopal-Ambli, Sanand and Wapa, across West Ahmedabad." },
      { q: 'Can you help if I want to sell?', a: 'Yes. The service covers both buying and selling. Tell us about the property and the team will advise on the next steps.' },
      { q: 'Will I see prices on the website?', a: 'No. Project prices are shared on request. Ask the team and they will share current details with you.' },
      { q: "Do I have to choose a partner developer's project?", a: 'We shortlist projects that fit your requirement, including projects from our partner developers. The decision is yours.' },
    ],
    sort_order: 1,
    modified: MODIFIED,
  },
  {
    slug: "leasing",
    title: "Leasing",
    who: "owners & tenants",
    short: "Find a lessee or a property, then close and document the deal. We handle it end to end.",
    intro:
      "With a wide array of retail space seekers and property owners, Space Factor helps you lease out your property or find one, from identifying the right location or lessee to closing and documenting the deal.",
    steps: [
      { title: "Share your requirement", text: "Tell us whether you are an owner looking for a lessee or a tenant looking for a space." },
      { title: "We find the match", text: "We identify a suitable location or lessee from the owners and seekers we work with." },
      { title: "Close the deal", text: "Our team helps you agree the terms and close the deal." },
      { title: "Document it", text: "We help prepare and complete the documentation." },
    ],
    includes: ["Finding a lessee or location", "Deal closing", "Documentation"],
    tags: ["Lessee search", "Documentation"],
    icon: "lease",
    situations: [
      { title: 'Owner with a vacant property', text: 'You want a suitable lessee and help agreeing the terms and completing the documentation.' },
      { title: 'Business looking for space', text: 'You need retail space in a particular location and want options that match your requirement.' },
      { title: 'Tenant looking for a place', text: 'You want a property that fits your needs and budget and someone to help you close it.' },
    ],
    checklist: [
      'For owners: property type, size, location and the rent you expect',
      'For tenants: the area you want, your budget and your move-in date',
      'Ownership proof and ID (owners)',
      'ID and address proof (tenants)',
      'Any earlier agreement or special terms you want to discuss',
    ],
    faqs: [
      { q: "Do you list rental properties on the website?", a: "Not on the website. This page describes the service; contact us and the team will advise on leasing." },
      { q: 'Who prepares the lease agreement?', a: 'We help prepare and complete the documentation as part of the service. The final terms are agreed between the owner and the lessee.' },
      { q: 'Is leasing only for commercial space?', a: 'No. The service is for owners and tenants. Tell us your requirement and the team will say how they can help.' },
    ],
    sort_order: 2,
    modified: MODIFIED,
  },
  {
    slug: "investment-advisory",
    title: "Investment Advisory & Portfolio Management",
    who: "investors",
    short: "Get the best out of your investments, with a well-planned exit strategy.",
    intro:
      "Space Factor helps investors get the best out of their real estate investments, with a well-planned exit strategy.",
    steps: [
      { title: "Understand your goals", text: "We discuss what you want from your investment and your time horizon." },
      { title: "Plan the portfolio", text: "We help you consider projects that suit your goals." },
      { title: "Plan the exit", text: "We help you think through an exit strategy for each investment." },
    ],
    includes: ["Portfolio planning", "Exit strategy"],
    tags: ["Portfolio", "Exit plan"],
    icon: "invest",
    situations: [
      { title: 'Just starting out', text: 'You have capital to put to work and want to understand your options before you commit.' },
      { title: 'Growing a portfolio', text: 'You hold more than one property and want help planning what to add, hold or release.' },
      { title: 'Planning the exit', text: 'You want an exit plan from day one, not after the purchase.' },
    ],
    checklist: [
      'What you want from the investment: income, long-term growth or a mix',
      'Your time horizon',
      'The budget you can keep invested',
      'Details of any properties you already hold',
      'How comfortable you are with projects still under construction',
    ],
    faqs: [
      { q: "Is any return guaranteed?", a: "No. Real estate returns are not guaranteed, and nothing on this site promises returns, price growth or approvals." },
      { q: 'How do you plan an exit?', a: 'We discuss your goals and time horizon, then think through exit options for each investment together.' },
      { q: 'Who is this service for?', a: 'Investors who want to plan a real estate portfolio, and its exit, with an advisor.' },
    ],
    sort_order: 3,
    modified: MODIFIED,
  },
  {
    slug: "project-consultancy",
    title: "Project Consultant for Developers",
    who: "developers",
    short: "Project consultant for viability, financial planning and sales execution.",
    intro:
      "Space Factor acts as project consultant to developers on project viability, financial planning and sales execution, to take their projects to greater heights.",
    steps: [
      { title: "Review the project", text: "We look at the project and its viability." },
      { title: "Plan the finances", text: "We help with financial planning." },
      { title: "Execute sales", text: "We support sales execution through our network." },
    ],
    includes: ["Project viability", "Financial planning", "Sales execution"],
    tags: ["Viability", "Finance", "Sales"],
    icon: "proj",
    situations: [
      { title: 'Planning a new project', text: 'You want a view on viability before committing land and capital.' },
      { title: 'Tightening the numbers', text: 'You need help with the financial plan for the project.' },
      { title: 'Selling the inventory', text: 'You want sales execution supported through a broker network.' },
    ],
    checklist: [
      'The project concept and location',
      'Land and approval status',
      'Your financial plan or budget',
      'Your sales plan and the buyers you are aiming at',
      'Any brochure, drawings or project plan you already have',
    ],
    faqs: [
      { q: "Who is this service for?", a: "Developers who want to associate with Space Factor as their project consultant." },
      { q: "Are partner developers' projects listed on the site?", a: 'Yes. Partner developers and their projects with Space Factor appear on the Developers and Projects pages.' },
      { q: 'What stage can we start at?', a: 'Tell us where the project stands and the team will say how they can help.' },
    ],
    sort_order: 4,
    modified: MODIFIED,
  },
  {
    slug: "property-management",
    title: "Property Management",
    who: "property owners",
    short: "A skilled team maintains your property, so you never have to worry about it.",
    intro: "A skilled team from Space Factor can maintain your property, so that you do not have to worry about it.",
    steps: [
      { title: "Tell us about your property", text: "Share the property details and what support you need." },
      { title: "We take care of upkeep", text: "Our team looks after maintenance on your behalf." },
    ],
    includes: ["Upkeep", "Owner support"],
    tags: ["Upkeep", "Owner support"],
    icon: "manage",
    situations: [
      { title: 'Owner living elsewhere', text: 'You cannot visit the property regularly and want someone to look after it.' },
      { title: 'Vacant property', text: 'You want it kept in order while it waits for a buyer or a lessee.' },
      { title: 'Busy owner', text: 'You want upkeep handled without chasing vendors yourself.' },
    ],
    checklist: [
      'The property address and type',
      'Ownership details',
      'Who holds the keys and how access works',
      'The support you need: upkeep, supervision or both',
      'A contact at the society or building',
    ],
    faqs: [
      { q: "Who is Property Management for?", a: "Property owners who want support in maintaining their property." },
      { q: 'What does upkeep include?', a: 'The scope is agreed with you once the team knows the property and the support you need. Ask them for details.' },
      { q: 'Can you also lease my property?', a: 'Yes. Leasing is a separate Space Factor service; see the Leasing page.' },
    ],
    sort_order: 5,
    modified: MODIFIED,
  },
  {
    slug: "interior-design",
    title: "Interior Design",
    who: "homeowners",
    short: "Vetted interior designers for turnkey, budget-based and on-time projects.",
    intro:
      "Space Factor has tied up with industry-expert interior designers and filtered the best of them for your needs, whether that is innovation, timely delivery, budget-based design or turnkey projects.",
    steps: [
      { title: "Share your needs", text: "Tell us your style, budget and timeline." },
      { title: "Meet the right designer", text: "We connect you with a designer from our filtered list." },
      { title: "Get it delivered", text: "Choose a budget-based or turnkey project and track delivery." },
    ],
    includes: ["Designer matching", "Budget-based design", "Turnkey projects"],
    tags: ["Turnkey", "Budget-based"],
    icon: "interior",
    situations: [
      { title: 'A new home', text: 'You have received possession and want it designed and furnished.' },
      { title: 'A renovation', text: 'You want to refresh a home you already live in.' },
      { title: 'A tight budget or timeline', text: 'You need a budget-based design delivered on time.' },
    ],
    checklist: [
      'The floor plan or property details',
      'Your budget range',
      'The timeline you are working to',
      'Photos or ideas of styles you like',
      'The rooms you want done and your must-haves',
    ],
    faqs: [
      { q: "Can you handle a complete turnkey project?", a: "Yes. Our tied-up designers cover turnkey as well as budget-based projects." },
      { q: 'How are the designers chosen?', a: 'Space Factor has tied up with industry-expert interior designers and filtered the best of them for your needs.' },
      { q: 'Budget-based or turnkey: how do I choose?', a: 'Budget-based projects work to the budget you set; turnkey projects are handled end to end. The team helps you choose based on your needs.' },
    ],
    sort_order: 6,
    modified: MODIFIED,
  },
];

export const posts: PostTeaser[] = articles.map(({ slug, title, category, published, excerpt, cover }) => ({ slug, title, category, published, excerpt, cover }));

export const faqs: { q: string; a: string }[] = [
  { q: "Which areas does Space Factor cover?", a: "Space Factor covers Shela, South Bopal, Bopal-Ambli, Sanand and Wapa, across West Ahmedabad. Our office is in South Bopal." },
  { q: "What services does Space Factor offer?", a: "Buy and sell advisory, leasing, investment advisory and portfolio management, project consultant services for developers, property management and interior design." },
  { q: "How do I get the price of a project?", a: "Prices are shown on request. Call, WhatsApp or fill the enquiry form on any project page, and our team will share price details and the brochure." },
  { q: "Where is the Space Factor office?", a: "Space Factor is at 331–332, Gala Magnus, Safal Parisar Road, South Bopal, Ahmedabad 380058, Gujarat." },
  { q: "Which developers does Space Factor work with?", a: "Partner developers include Gala, Goyal & Co., Sun, Serenity Group, Palak Group, Siddhipriya Group, Gamara Buildcon, Kavisha Group, Vishwanath Builders, Rajyash Group and Venus Group. The full list is on the Developers page." },
  { q: "Can Space Factor help developers?", a: "Yes. Space Factor works as a project consultant, covering project viability, financial planning and sales execution." },
];
