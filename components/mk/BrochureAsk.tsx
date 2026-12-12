"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EnquiryForm } from "@/components/ui/EnquiryForm";

/**
 * "Get the brochure" when the ERP has no brochure file for the project: a pop-up with the short enquiry form.
 * The enquiry is saved as a "Brochure" lead, so the Space Factor team can send the brochure to the visitor.
 */
export function BrochureAsk({ project, short, projects, services, whatsapp }: { project: string; short: string; projects: string[]; services: string[]; whatsapp: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  // The pop-up lives beside the brochure card (not inside it), so the card's own styles and clipping do not touch it.
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.getElementById("brochure")), []);
  return (
    <>
      <button type="button" className="btn btn-white" data-event="brochure_request" onClick={() => ref.current?.showModal()}>
        Get the brochure
      </button>
      {host ? createPortal(
      <dialog
        id="bro"
        ref={ref}
        aria-label={`Get the ${short} brochure`}
        onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}
      >
        <div className="bro-pop">
          <button type="button" className="bro-x" onClick={() => ref.current?.close()} aria-label="Close">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <EnquiryForm
            variant="proj"
            title={`Get the ${short} brochure`}
            intro="Share your number and the Space Factor team will send it to you."
            cta="Send me the brochure"
            enquiryType="Brochure"
            project={project}
            projects={projects}
            services={services}
            whatsapp={whatsapp}
          />
        </div>
      </dialog>,
        host,
      ) : null}
    </>
  );
}
