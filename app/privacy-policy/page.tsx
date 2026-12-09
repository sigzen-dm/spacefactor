import Link from "next/link";
import { PageHead, Pages } from "@/components/mk/Parts";
import { getSiteSettings } from "@/lib/erp";
import { meta } from "@/lib/seo";

export const metadata = meta({
  title: "Privacy Policy – Space Factor",
  description: "What personal details Space Factor collects on this website, why, who sees them, how long they are kept and how you can ask us to correct or delete them.",
  path: "/privacy-policy",
});

const UPDATED = "9 December 2026";

/**
 * Brief 5.2 and 12: written for India's Digital Personal Data Protection Act, 2023. It describes only what the site does today
 * (enquiry form, a 30-day first-party campaign cookie, optional analytics, bot check, click-to-load map). Update it when that changes.
 * The client's legal adviser should review it before launch.
 */
export default async function PrivacyPage() {
  const s = await getSiteSettings();
  const address = `${s.address_line}, ${s.address_locality} ${s.postal_code}, ${s.address_region}`;
  return (
    <Pages>
      <PageHead crumbs={[{ name: "Home", href: "/" }, { name: "Privacy Policy", href: "/privacy-policy" }]} h1="Privacy Policy" lead="What we collect on this website, why, and the choices you have." />
      <section className="sec">
        <div className="wrap">
          <div className="legal">
            <p className="upd">Last updated: {UPDATED}</p>
            <p>
              This policy explains how {s.company_name} (&ldquo;we&rdquo;, &ldquo;us&rdquo;), a real estate consultancy at {address}, handles your personal data when you use this website. We follow India&rsquo;s Digital Personal Data Protection Act, 2023. For the personal data you give us through this website, we decide why and how it is used.
            </p>

            <h2>1. What we collect</h2>
            <p>Only what you choose to send us, plus a few technical details:</p>
            <ul>
              <li><b>Enquiry and call-back forms:</b> your name, mobile number, email (optional), your message (optional), the project or service you asked about, and the preferred call time if you enter one.</li>
              <li><b>Where you came from:</b> the page you were on, the site or campaign that sent you (for example a link from an advertisement), and the date and time of the enquiry.</li>
              <li><b>Calls and messages:</b> if you call or message us on WhatsApp, we see your number and what you tell us.</li>
              <li><b>Technical data:</b> your IP address and browser details, which our hosting and security tools process to keep the site working and to block spam.</li>
            </ul>
            <p>We do not ask for your Aadhaar, PAN, bank or card details on this website, and we do not take payments here.</p>

            <h2>2. Why we use it</h2>
            <ul>
              <li>To call or message you about the project, service or visit you asked about.</li>
              <li>To share project details and brochures you request. Prices are not published and are shared on request.</li>
              <li>To keep a record of your enquiry and your consent.</li>
              <li>To understand which pages and campaigns bring enquiries, so we can improve the site.</li>
              <li>To protect the site from spam and misuse.</li>
            </ul>
            <p>We contact you only about your enquiry. We do not sell your data.</p>

            <h2>3. Your consent</h2>
            <p>
              The enquiry forms have a box you tick to agree that we may contact you about your enquiry. We record that consent with the enquiry. You can withdraw it at any time by writing to us (see section 8); we will then stop contacting you about it. Withdrawing does not affect what we did before you withdrew.
            </p>

            <h2>4. Who sees your data</h2>
            <p>Your details go to our team, and to the service providers that run this website for us:</p>
            <ul>
              <li>our website hosting and our business software (ERP), where enquiries are stored;</li>
              <li>a bot check on forms (Cloudflare Turnstile), where it is switched on;</li>
              <li>analytics tools (Google Analytics and Microsoft Clarity), where they are switched on, which receive anonymous usage data such as pages viewed and clicks;</li>
              <li>Google Maps, which loads only when you click a map. Google then receives your usual browser data under its own policy.</li>
              <li>YouTube, which loads a video only when you press play. YouTube then receives your usual browser data under its own policy.</li>
            </ul>
            <p>These providers may process data on servers outside India. They may use it only to provide their service to us. We also share data when the law or a court requires it.</p>

            <h2>5. Cookies</h2>
            <ul>
              <li><b>Campaign cookie (sf_utm):</b> a small first-party cookie kept for 30 days. It remembers which page or campaign first brought you here, so we can tell which advertising works. It holds no name or contact details.</li>
              <li><b>Analytics cookies:</b> if analytics is switched on, Google Analytics and Microsoft Clarity may set their own cookies to count visits and show how pages are used.</li>
            </ul>
            <p>You can block or delete cookies in your browser settings. The site still works without them.</p>

            <h2>6. How long we keep it</h2>
            <p>We keep enquiry details for as long as we need them to deal with your enquiry and for any follow-up you ask for. After that we delete them, or keep them only as long as the law or our legitimate records require. Analytics data is kept for the period set by each provider.</p>

            <h2>7. How we protect it</h2>
            <p>The site uses an encrypted (HTTPS) connection. Form data goes to our systems through a protected server connection, with limits on repeated submissions and spam checks. Only authorised team members can open enquiries. No method is completely secure, so please do not send sensitive information (for example identity numbers) in the message box.</p>

            <h2>8. Your rights and how to reach us</h2>
            <p>Under the Act you can:</p>
            <ul>
              <li>ask for a summary of the personal data we hold about you and how we use it;</li>
              <li>ask us to correct or complete it;</li>
              <li>ask us to erase it;</li>
              <li>withdraw your consent;</li>
              <li>nominate someone to exercise these rights for you if you die or become unable to;</li>
              <li>complain to us about how we handle your data, and, if we do not resolve it, to the Data Protection Board of India.</li>
            </ul>
            <p>
              Write to us at <a href={`mailto:${s.email}`}>{s.email}</a>, call <a href={`tel:${s.phone_tel}`}>{s.phone}</a>, or write to {address}. Please mention the mobile number you used so we can find your enquiry. We may need to confirm it is you before we act, and we will reply within a reasonable time.
            </p>

            <h2>9. Children</h2>
            <p>This website is for adults looking at property. It is not meant for anyone under 18, and we do not knowingly collect data from children. If you think a child has sent us their details, tell us and we will delete them.</p>

            <h2>10. Links to other sites</h2>
            <p>This website links to other sites, such as our social media pages and developers&rsquo; websites. We are not responsible for their privacy practices. Please read their policies.</p>

            <h2>11. Changes to this policy</h2>
            <p>
              If we change what we do with your data, we will update this page and the date at the top. For how you may use the site, see our <Link href="/terms">Terms of Use</Link>.
            </p>
          </div>
        </div>
      </section>
    </Pages>
  );
}
