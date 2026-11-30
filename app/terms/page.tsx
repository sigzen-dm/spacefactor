import { PageHead, Pages } from "@/components/mk/Parts";
import { meta } from "@/lib/seo";

export const metadata = meta({ title: "Terms – Space Factor", description: "Terms of use for the Space Factor website.", path: "/terms" });

export default function TermsPage() {
  return (
    <Pages>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Terms", href: "/terms" }]} h1="Terms of Use" lead="Terms for using the Space Factor website." />
      <section className="sec">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <p className="intro" style={{ marginBottom: 18 }}>Project images on this website are artistic impressions. Project details can change, and prices are not published here; they are shared on request.</p>
          <p className="note" style={{ marginTop: 20 }}>The final terms text is supplied after the client&apos;s legal review.</p>
        </div>
      </section>
    </Pages>
  );
}
