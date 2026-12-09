/**
 * The site's own copy for the locality map: where each locality sits on the map picture (percent from the left and top), a one-line
 * description and nearby landmarks. The API sends area names and project counts only, so anything new that the client adds in the ERP
 * is listed without a pin until a position is added here.
 */
/** The long write-up shown at the top of an area page (text supplied by the client). */
export interface AreaAbout {
  title: string;
  subtitle?: string;
  paragraphs: string[];
  tagline: string;
}

export interface AreaCopy {
  x: number | null;
  y: number | null;
  text: string;
  near: string[];
  about?: AreaAbout;
}

export const AREA_COPY: Record<string, AreaCopy> = {
  shela: {
    x: 57.9, y: 47.2, text: "Shela is in West Ahmedabad, off VIP Road, close to South Bopal.", near: ["VIP Road", "Orchid Blues", "Orchid Valley"],
    about: {
      title: "Shela \u2013 The Future of Premium Living in West Ahmedabad",
      paragraphs: [
        "Shela is one of the fastest-growing residential and real estate destinations in West Ahmedabad. Known for its peaceful surroundings, modern residential developments and expanding infrastructure, Shela is becoming a preferred destination for homebuyers, investors and families seeking a contemporary lifestyle.",
        "With convenient connectivity to South Bopal, SP Ring Road, Sanand Road and other key areas of Ahmedabad, Shela offers a perfect balance of residential comfort and urban convenience.",
        "The presence of reputed educational institutions, healthcare facilities, shopping destinations and upcoming developments further enhances its appeal.",
        "With growing real estate activity and increasing demand for quality housing, Shela presents promising opportunities for both residential living and long-term property investment.",
      ],
      tagline: "Shela \u2013 A Growing Destination for Modern Living and Future Investments.",
    },
  },
  "south-bopal": {
    x: 67.8, y: 35.6, text: "South Bopal is in West Ahmedabad and is where Space Factor has its office.", near: ["VIP Road", "Stanza Road", "Sheladia Luxuria"],
    about: {
      title: "South Bopal \u2013 The Emerging Real Estate Destination of West Ahmedabad",
      paragraphs: [
        "South Bopal is one of the most sought-after residential and commercial destinations in West Ahmedabad. Known for its modern infrastructure, premium residential developments and growing commercial landscape, the area has emerged as a preferred choice for homebuyers, investors and businesses.",
        "With excellent connectivity to SG Highway, SP Ring Road, Bopal, Shela and other key destinations, South Bopal offers a convenient lifestyle supported by reputed schools, healthcare facilities, shopping centres, restaurants and everyday conveniences.",
        "The area\u2019s continuous development, expanding infrastructure and growing demand make South Bopal an attractive destination for real estate investment and urban living.",
      ],
      tagline: "South Bopal \u2013 Where Modern Living Meets Promising Investment Opportunities.",
    },
  },
  "bopal-ambli": { x: 76.8, y: 29.7, text: "Bopal-Ambli is in West Ahmedabad. Space Factor covers this area; projects will appear here as they are added.", near: [] },
  sanand: {
    x: 16.6, y: 70.3, text: "Sanand is on the Sanand\u2013Bavla Road, about 30 minutes from central Ahmedabad.", near: ["Sanand\u2013Bavla Road"],
    about: {
      title: "Sanand \u2013 A Growing Hub for Industrial, Residential & Investment Opportunities",
      paragraphs: [
        "Sanand is one of Gujarat\u2019s rapidly developing industrial and real estate destinations, emerging as an important hub for industrial growth, manufacturing and residential development. Strategically located near Ahmedabad, Sanand has attracted significant attention from businesses, investors and homebuyers due to its expanding infrastructure and economic opportunities.",
        "With excellent connectivity to Ahmedabad, SG Highway, SP Ring Road and major industrial corridors, Sanand offers convenient access to key business and commercial destinations.",
        "The presence of established industrial zones, manufacturing facilities, logistics infrastructure, educational institutions and growing residential communities has strengthened its position as an important growth centre.",
        "With increasing industrial activity, infrastructure development and investment potential, Sanand offers promising opportunities for industrial, commercial and residential real estate.",
      ],
      tagline: "Sanand \u2013 Driving Industrial Growth. Creating Real Estate Opportunities.",
    },
  },
  wapa: {
    x: null, y: null, text: "Wapa is on VIP Road in West Ahmedabad.", near: ["VIP Road", "AUDA Sports Arena"],
    about: {
      title: "WAPA \u2013 West Ahmedabad Premium Arena",
      subtitle: "A Trusted Real Estate Network in West Ahmedabad",
      paragraphs: [
        "WAPA (West Ahmedabad Premium Arena) is a professional real estate network dedicated to bringing together leading real estate developers, industry professionals and property consultants across West Ahmedabad.",
        "With a strong focus on trust, transparency and professional collaboration, WAPA aims to create a platform that promotes quality real estate projects, meaningful business connections and growth opportunities within the property sector.",
        "Through industry knowledge, market insights and collective expertise, WAPA strives to strengthen the real estate ecosystem and deliver greater value to homebuyers, investors, developers and business associates.",
        "WAPA represents a commitment to professionalism, collaboration and excellence in the evolving real estate landscape of West Ahmedabad.",
      ],
      tagline: "WAPA \u2013 Connecting Real Estate. Building Relationships. Creating Opportunities.",
    },
  },
  shilaj: {
    x: null, y: null, text: "Shilaj is an emerging residential and real estate destination in West Ahmedabad.", near: ["Science City Road", "Thaltej", "Sindhu Bhavan Road", "SP Ring Road"],
    about: {
      title: "Shilaj \u2013 The Emerging Destination for Premium Living in West Ahmedabad",
      paragraphs: [
        "Shilaj is an emerging residential and real estate destination in West Ahmedabad, known for its peaceful surroundings, spacious residential developments and growing urban infrastructure. The area is gaining popularity among homebuyers and investors looking for a comfortable lifestyle with promising future growth.",
        "Strategically located with connectivity to Science City Road, Thaltej, Sindhu Bhavan Road, SP Ring Road and other important parts of Ahmedabad, Shilaj offers convenient access to major residential and commercial hubs.",
        "The availability of reputed educational institutions, healthcare facilities, shopping destinations and everyday conveniences further enhances its residential appeal.",
        "With increasing development, expanding infrastructure and growing interest in quality residential projects, Shilaj is steadily establishing itself as an attractive destination for modern living and long-term real estate investment.",
      ],
      tagline: "Shilaj \u2013 A Perfect Blend of Peaceful Living and Promising Growth.",
    },
  },
  "iskcon-ambli": {
    x: null, y: null, text: "ISKCON\u2013Ambli is a prominent, rapidly developing real estate destination in West Ahmedabad.", near: ["SG Highway", "Bopal", "Sindhu Bhavan Road", "SP Ring Road"],
    about: {
      title: "ISKCON\u2013Ambli \u2013 The Address of Premium Living in West Ahmedabad",
      paragraphs: [
        "ISKCON\u2013Ambli is one of the prominent and rapidly developing real estate destinations in West Ahmedabad. Known for its premium residential developments, upscale lifestyle and strategic location, this micro-market has become a preferred choice for luxury homebuyers, investors and business professionals.",
        "The area enjoys excellent connectivity to SG Highway, Bopal, Sindhu Bhavan Road, SP Ring Road and other important commercial and residential hubs of Ahmedabad.",
        "The presence of premium residential communities, luxury hotels, reputed healthcare facilities, fine-dining destinations and established clubs adds to the area\u2019s lifestyle appeal.",
        "Its strong real estate presence and growing demand for premium residential and commercial spaces make ISKCON\u2013Ambli an important destination in Ahmedabad\u2019s luxury property market.",
      ],
      tagline: "ISKCON\u2013Ambli \u2013 Where Luxury, Connectivity and Exclusive Living Come Together.",
    },
  },
};

export const areaCopy = (slug: string, name: string): AreaCopy =>
  AREA_COPY[slug] ?? { x: null, y: null, text: `${name} is one of the localities Space Factor covers across West Ahmedabad.`, near: [] };
