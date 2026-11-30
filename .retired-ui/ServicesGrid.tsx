import Image from "next/image";
import Link from "next/link";
import type { Service } from "@/lib/types";
import { serviceImg } from "@/lib/service-images";

/**
 * Brief 6.1: six service cards linking to the service pages. Shivalik "Ecosystem" style: large rounded cards with a photo
 * on top, the title, an italic "For ..." line, the summary, pill tags and a link. Photos are stand-ins until each service
 * has its own.
 */
export function ServicesGrid({ services, phone, phoneTel }: { services: Service[]; phone: string; phoneTel: string }) {
  return (
    <div>
      <div className="sh-head">
        <div>
          <span className="sh-k">What we do</span>
          <h2 className="sh-t" id="svc-h">Our <em>Services</em></h2>
          <p className="sg-lead">From buying and leasing to investments and interiors, one team guides you with transparency and professionalism.</p>
        </div>
        <div className="sg-act">
          <Link className="lnk" href="/services">All services <span aria-hidden="true">&rarr;</span></Link>
          <span className="sg-call">Prefer to talk? <a href={`tel:${phoneTel}`} data-event="call_click">{phone}</a></span>
        </div>
      </div>
      <ul className="sg">
        {services.map((s, i) => {
          const img = serviceImg(i);
          return (
            <li key={s.slug}>
              <Link className="sg-card" href={`/services/${s.slug}`}>
                <div className="sg-img">
                  <Image src={img.src} alt="" fill sizes="(max-width:760px) 100vw, 380px" style={{ objectPosition: img.pos }} />
                </div>
                <div className="sg-bd">
                  <h3>{s.title}</h3>
                  <p className="sg-who">For {s.who}</p>
                  <p className="sg-short">{s.short}</p>
                  <ul className="sg-tags" aria-label="Highlights">{s.tags.map((t) => <li key={t}>{t}</li>)}</ul>
                  <span className="sg-go">Learn more <i aria-hidden="true">&rarr;</i></span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
