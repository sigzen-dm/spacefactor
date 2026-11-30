import Link from "next/link";
import { Pages } from "@/components/mk/Parts";
import { getSiteSettings } from "@/lib/erp";
import { meta } from "@/lib/seo";

// Not indexed (brief 5.2).
export const metadata = meta({ title: "Thank you \u2013 Space Factor", description: "Your enquiry has been received.", path: "/thank-you", noindex: true });

export default async function ThankYouPage() {
  const s = await getSiteSettings();
  return (
    <Pages>
      <section className="hero" style={{ minHeight: 0, paddingBlock: 60 }}><div className="wrap" /></section>
      <section className="sec ty">
        <div className="wrap">
          <span className="eyebrow">Enquiry received</span>
          <h1>Thank you. We will call you soon.</h1>
          <p>Our team will get back to you. You can also continue on WhatsApp or call {s.phone}.</p>
          <div className="acts">
            <a className="btn btn-k" href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" data-event="whatsapp_click">Continue on WhatsApp</a>
            <Link className="btn btn-l" href="/projects">Browse projects</Link>
          </div>
        </div>
      </section>
    </Pages>
  );
}
