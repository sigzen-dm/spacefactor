import Link from "next/link";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/ContactPills";

/** Brief 6 (common): sticky bottom bar on mobile with Call | WhatsApp | Enquire. */
export function MobileBar({ phoneTel, whatsapp }: { phoneTel: string; whatsapp: string }) {
  return (
    <nav className="mbar" aria-label="Quick contact">
      <a href={`tel:${phoneTel}`} data-event="call_click"><PhoneIcon />Call</a>
      <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" data-event="whatsapp_click"><WhatsAppIcon />WhatsApp</a>
      <Link href="/contact#enquire" data-event="enquire_click">Enquire</Link>
    </nav>
  );
}
