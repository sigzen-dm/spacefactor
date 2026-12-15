"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EnquiryForm } from "@/components/ui/EnquiryForm";

/**
 * The project brochure. When the ERP has a file, "View brochure" simply opens it in a new tab for anyone: no form.
 * With no file yet, the button opens a short enquiry form (saved as a "Brochure" lead) and the team sends the brochure.
 */
export function BrochureAsk({ project, short, hasFile, projects, services, whatsapp }: { project: string; short: string; hasFile: boolean; projects: string[]; services: string[]; whatsapp: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  // The pop-up lives beside the brochure card (not inside it), so the card's own styles and clipping do not touch it.
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [done, setDone] = useState<{ name: string } | null>(null);
  useEffect(() => setHost(document.getElementById("brochure")), []);

  if (hasFile) {
    return (
      <span className="bro-acts">
        <a className="btn btn-white" data-event="brochure_view" href={`/api/brochure?p=${encodeURIComponent(project)}`} target="_blank" rel="noopener">
          View brochure
        </a>
      </span>
    );
  }

  const close = () => ref.current?.close();
  const onDone = (r: { name: string }) => {
    setDone(r);
    (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "brochure_request", project });
  };

  return (
    <>
      <span className="bro-acts">
        <button type="button" className="btn btn-white" data-event="brochure_request" onClick={() => ref.current?.showModal()}>
          Get the brochure
        </button>
      </span>
      {host
        ? createPortal(
            <dialog id="bro" ref={ref} aria-label={`Get the ${short} brochure`} onClick={(e) => { if (e.target === e.currentTarget) close(); }} onClose={() => setDone(null)}>
              <div className="bro-pop">
                <button type="button" className="bro-x" onClick={close} aria-label="Close">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
                {done ? (
                  <div className="form bro-ok" role="status">
                    <h2>Thank you, {done.name.split(" ")[0]}</h2>
                    <p>We have your details. The Space Factor team will send you the {short} brochure shortly.</p>
                    <button type="button" className="btn btn-o" onClick={close}>Close</button>
                  </div>
                ) : (
                  <EnquiryForm
                    variant="proj"
                    full
                    title={`Get the ${short} brochure`}
                    intro="Share your details and the Space Factor team will send it to you."
                    cta="Send me the brochure"
                    enquiryType="Brochure"
                    project={project}
                    projects={projects}
                    services={services}
                    whatsapp={whatsapp}
                    onDone={onDone}
                  />
                )}
              </div>
            </dialog>,
            host,
          )
        : null}
    </>
  );
}
