/**
 * The site's own copy for the locality map: where each locality sits on the map picture (percent from the left and top), a one-line
 * description and nearby landmarks. The API sends area names and project counts only, so anything new that the client adds in the ERP
 * is listed without a pin until a position is added here.
 */
export interface AreaCopy {
  x: number | null;
  y: number | null;
  text: string;
  near: string[];
}

export const AREA_COPY: Record<string, AreaCopy> = {
  shela: { x: 57.9, y: 47.2, text: "Shela is in West Ahmedabad, off VIP Road, close to South Bopal.", near: ["VIP Road", "Orchid Blues", "Orchid Valley"] },
  "south-bopal": { x: 67.8, y: 35.6, text: "South Bopal is in West Ahmedabad and is where Space Factor has its office.", near: ["VIP Road", "Stanza Road", "Sheladia Luxuria"] },
  "bopal-ambli": { x: 76.8, y: 29.7, text: "Bopal-Ambli is in West Ahmedabad. Space Factor covers this area; projects will appear here as they are added.", near: [] },
  sanand: { x: 16.6, y: 70.3, text: "Sanand is on the Sanand\u2013Bavla Road, about 30 minutes from central Ahmedabad.", near: ["Sanand\u2013Bavla Road"] },
  wapa: { x: null, y: null, text: "Wapa is on VIP Road in West Ahmedabad.", near: ["VIP Road", "AUDA Sports Arena"] },
};

export const areaCopy = (slug: string, name: string): AreaCopy =>
  AREA_COPY[slug] ?? { x: null, y: null, text: `${name} is one of the localities Space Factor covers across West Ahmedabad.`, near: [] };
