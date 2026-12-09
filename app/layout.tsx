import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBar } from "@/components/layout/MobileBar";
import { Tracking } from "@/components/layout/Tracking";
import { JsonLd } from "@/components/ui/JsonLd";
import { getLocalities, getProjects, getPropertyTypes, getServices, getSiteSettings } from "@/lib/erp";
import { cover, slugify } from "@/lib/format";
import { organization, website } from "@/lib/schema";
import { SITE_URL } from "@/lib/seo";
import "./mk/base.css";
import "./mk/sfh.css";

// Brief 7.1: at most 2 font families and 4 weights. The design uses one family (Inter, 400 / 500 / 600), self-hosted through next/font with display: swap.
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Space Factor – Projects in Shela, Bopal & Ahmedabad", template: "%s" },
  description: "Explore residential and commercial projects in Shela, South Bopal and West Ahmedabad. Get expert advice from Space Factor.",
  applicationName: "Space Factor",
  icons: { icon: "/images/logo.png" },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, localities, services, allProjects, propertyTypes] = await Promise.all([getSiteSettings(), getLocalities(), getServices(), getProjects({ page_length: 100 }), getPropertyTypes()]);
  const menuTypes = propertyTypes.map((t) => {
    const of = allProjects.items.filter((p) => slugify(p.type) === t.slug);
    return { slug: t.slug, label: t.label, count: of.length, img: of.map(cover).find(Boolean) ?? "" };
  });
  const locs = localities.map((l) => ({ slug: l.slug, name: l.name }));
  return (
    <html lang="en-IN" className={inter.variable}>
      <body>
        <Header
          whatsapp={settings.whatsapp}
          types={menuTypes}
          services={services.map((x) => ({ slug: x.slug, title: x.title, who: x.who, icon: x.icon }))}
        />
        <main id="main">{children}</main>
        <Footer s={settings} localities={locs} services={services.map((x) => ({ slug: x.slug, title: x.title }))} />
        <MobileBar phoneTel={settings.phone_tel} whatsapp={settings.whatsapp} />
        <JsonLd data={[organization(settings), website()]} />
        <Tracking />
      </body>
    </html>
  );
}
