"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EnquiryForm } from "@/components/ui/EnquiryForm";

/**
 * The project brochure. The button always asks for the visitor's details first. Then, if the ERP has a brochure file for the project,
 * it opens in a new tab and stays one click away on the thank-you step (to open or save it). If there is no file yet, the team follows up.
 * The enquiry is saved as a "Brochure" lead either way. The file link is signed and short-lived: it is never in the page itself.
 */
export function BrochureAsk({ project, short, hasFile, projects, services, whatsapp }: { project: string; short: string; hasFile: boolean; projects: string[]; services: string[]; whatsapp: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  // The pop-up lives beside the brochure card (not inside it), so the card's own styles and clipping do not touch it.
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [done, setDone] = useState<{ name: string; brochure?: string } | null>(null);
  useEffect(() => setHost(document.getElementById("brochure")), []);

  const close = () => ref.current?.close();
  const onDone = (r: { name: string; brochure?: string }) => {
    setDone(r);
    (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "brochure_download", project });
    if (r.brochure) window.open(r.brochure, "_blank", "noopener");
  };

  return (
    <>
      <button type="button" className="btn btn-white" data-event="brochure_request" onClick={() => ref.current?.showModal()}>
        {hasFile ? "Download brochure" : "Get the brochure"}
      </button>
      {host
        ? createPortal(
            <dialog
              id="bro"
              ref={ref}
              aria-label={`${hasFile ? "Download" : "Get"} the ${short} brochure`}
              onClick={(e) => { if (e.target === e.currentTarget) close(); }}
              onClose={() => setDone(null)}
            >
              <div className="bro-pop">
                <button type="button" className="bro-x" onClick={close} aria-label="Close">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
                {done ? (
                  <div className="form bro-ok" role="status">
                    <h2>Thank you, {done.name.split(" ")[0]}</h2>
                    {done.brochure ? (
                      <>
                        <p>Your {short} brochure is ready. It should have opened in a new tab. If it did not, use the button below.</p>
                        <a className="btn btn-w" href={done.brochure} target="_blank" rel="noopener">Open the brochure</a>
                        <p className="bro-note">To save it, use the download button in the PDF viewer. Our team will also get in touch to help you with {project}.</p>
                      </>
                    ) : (
                      <p>We have your details. The Space Factor team will send you the {short} brochure shortly.</p>
                    )}
                    <button type="button" className="btn btn-o" onClick={close}>Close</button>
                  </div>
                ) : (
                  <EnquiryForm
                    variant="proj"
                    full
                    title={`${hasFile ? "Download" : "Get"} the ${short} brochure`}
                    intro={hasFile ? "Tell us a little about yourself and the brochure opens straight away." : "Share your details and the Space Factor team will send it to you."}
                    cta={hasFile ? "Open the brochure" : "Send me the brochure"}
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
