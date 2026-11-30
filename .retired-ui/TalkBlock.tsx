import type { ReactNode } from "react";
import { EnquiryForm } from "./EnquiryForm";
import type { SiteSettings } from "@/lib/types";

const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z" /><circle cx="12" cy="10" r="2.6" /></svg>
);
const MailIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
);
const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" /></svg>
);

/**
 * "Stay in touch" block: three contact cards on the left, the enquiry form in a white card on the right.
 * Used on the Contact and About pages. The form is the same EnquiryForm as everywhere else, so it posts to /api/enquiry.
 */
export function TalkBlock({ s, projects, services, id = "enquire", service, heading, lead, kicker = "Keep connected" }: { s: SiteSettings; projects: string[]; services: string[]; id?: string; service?: string; heading?: ReactNode; lead?: string; kicker?: string }) {
  return (
    <section className="talk" id={id} aria-labelledby="talk-h">
      <div className="wrap talk-in">
        <div>
          <span className="talk-k">{kicker}</span>
          <h2 id="talk-h">{heading ?? <>Stay <em>in touch</em> with us</>}</h2>
          <p className="talk-lead">{lead ?? "Tell us what you are looking for and our team will call you back with the details."}</p>
          <ul className="talk-cards">
            <li>
              <i><PinIcon /></i>
              <div><b>Head office</b><span>{s.address_line}, {s.address_locality} {s.postal_code}, {s.address_region}</span></div>
            </li>
            <li>
              <i><MailIcon /></i>
              <div><b>Email</b><a href={`mailto:${s.email}`}>{s.email}</a></div>
            </li>
            <li>
              <i><PhoneIcon /></i>
              <div>
                <b>Telephone</b>
                <a href={`tel:${s.phone_tel}`} data-event="call_click">{s.phone}</a>
                <span className="talk-or" aria-hidden="true">&middot;</span>
                <a href={`https://wa.me/${s.whatsapp}`} target="_blank" rel="noopener" data-event="whatsapp_click">WhatsApp</a>
              </div>
            </li>
          </ul>
        </div>
        <EnquiryForm
          title={service ? `Enquire about ${service}` : "Leave a message for us"}
          intro="Your details stay with Space Factor. We will call you back."
          enquiryType={service ? "Service" : "General"}
          service={service}
          projects={projects}
          services={services}
          whatsapp={s.whatsapp}
        />
      </div>
    </section>
  );
}
