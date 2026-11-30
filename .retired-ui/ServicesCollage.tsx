import Link from "next/link";
import type { Service } from "@/lib/types";
import { ServiceGraphic } from "./ServiceGraphic";

/** The six service graphics as a small collage; each one links to its service page. Sits beside the title on /services. */
export function ServicesCollage({ services }: { services: Pick<Service, "slug" | "title" | "icon">[] }) {
  return (
    <ul className="svc-collage" aria-label="Our services">
      {services.map((s) => (
        <li key={s.slug}>
          <Link className="svc-g" href={`/services/${s.slug}`} aria-label={s.title}>
            <ServiceGraphic icon={s.icon} />
            <span>{s.title.replace(/ &.*$| for .*$/i, "")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
