import { PageHead, Pages } from "@/components/mk/Parts";
import { meta } from "@/lib/seo";

export const metadata = meta({ title: "Privacy Policy – Space Factor", description: "How Space Factor handles the details you share on this website.", path: "/privacy-policy" });

/** Static page (brief 5.2). The final text must be approved by the client's legal adviser and cover India's DPDP Act (brief 12). */
export default function PrivacyPage() {
  return (
    <Pages>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Privacy Policy", href: "/privacy-policy" }]} h1="Privacy Policy" lead="How Space Factor handles the details you share on this website." />
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <p className="intro" style={{ marginBottom: 18 }}>When you send an enquiry, Space Factor records the details you enter (name, mobile number, optional email, message and preferred call time), the project or service you asked about, and the page you came from, so that the team can contact you.</p>
          <p className="intro" style={{ marginBottom: 18 }}>We contact you only about your enquiry. Your consent is recorded with the enquiry.</p>
          <p className="note" style={{ marginTop: 20 }}>The final policy text is supplied after the client&apos;s legal review.</p>
        </div>
      </section>
    </Pages>
  );
}
