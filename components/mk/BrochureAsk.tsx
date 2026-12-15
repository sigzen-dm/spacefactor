"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { EnquiryForm } from "@/components/ui/EnquiryForm";
import { BrochureViewer } from "@/components/mk/BrochureViewer";

/**
 * The project brochure.
 *  - With a file in the ERP: "View brochure" reads it inside the page (no browser PDF viewer, so no download button). "Download brochure"
 *    asks for the visitor's details first (saved as a "Brochure" lead), then downloads it with a signed, 15 minute link.
 *  - With no file yet: the one button asks for details and the team sends the brochure.
 */
export function BrochureAsk({ project, short, hasFile, projects, services, whatsapp }: { project: string; short: string; hasFile: boolean; projects: string[]; services: string[]; whatsapp: string }) {
  const form = useRef<HTMLDialogElement>(null);
  const view = useRef<HTMLDialogElement>(null);
  // The pop-ups live beside the brochure card (not inside it), so the card's own styles and clipping do not touch them.
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [done, setDone] = useState<{ name: string; brochure?: string } | null>(null);
  const [viewing, setViewing] = useState(false);
  useEffect(() => setHost(document.getElementById("brochure")), []);

  const close = () => form.current?.close();
  const onDone = (r: { name: string; brochure?: string }) => {
    setDone(r);
    (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "brochure_download", project });
    // The link answers with "attachment", so the browser saves the file and stays on this page.
    if (r.brochure) window.location.assign(r.brochure);
  };

  return (
    <>
      <span className="bro-acts">
        {hasFile ? (
          <button
            type="button"
            className="btn btn-white"
            data-event="brochure_view"
            onClick={() => {
              setViewing(true);
              view.current?.showModal();
            }}
          >
            View brochure
          </button>
        ) : null}
        <button type="button" className={hasFile ? "btn bro-dl" : "btn btn-white"} data-event="brochure_request" onClick={() => form.current?.showModal()}>
          {hasFile ? "Download brochure" : "Get the brochure"}
        </button>
      </span>
      {host
        ? createPortal(
            <>
              {hasFile ? (
                <dialog id="brov" ref={view} aria-label={`${short} brochure`} onClose={() => setViewing(false)}>
                  <button type="button" className="bro-x bv-x" onClick={() => view.current?.close()} aria-label="Close the brochure">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                  {viewing ? <BrochureViewer url={`/api/brochure?p=${encodeURIComponent(project)}`} onDownload={() => form.current?.showModal()} /> : null}
                </dialog>
              ) : null}
              <dialog id="bro" ref={form} aria-label={`${hasFile ? "Download" : "Get"} the ${short} brochure`} onClick={(e) => { if (e.target === e.currentTarget) close(); }} onClose={() => setDone(null)}>
                <div className="bro-pop">
                  <button type="button" className="bro-x" onClick={close} aria-label="Close">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                  </button>
                  {done ? (
                    <div className="form bro-ok" role="status">
                      <h2>Thank you, {done.name.split(" ")[0]}</h2>
                      {done.brochure ? (
                        <>
                          <p>Your {short} brochure is downloading. If it did not start, use the button below.</p>
                          <a className="btn btn-w" href={done.brochure} download>Download the brochure</a>
                          <p className="bro-note">Our team will also get in touch to help you with {project}.</p>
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
                      intro={hasFile ? "Tell us a little about yourself and the brochure downloads straight away." : "Share your details and the Space Factor team will send it to you."}
                      cta={hasFile ? "Download the brochure" : "Send me the brochure"}
                      enquiryType="Brochure"
                      project={project}
                      projects={projects}
                      services={services}
                      whatsapp={whatsapp}
                      onDone={onDone}
                    />
                  )}
                </div>
              </dialog>
            </>,
            host,
          )
        : null}
    </>
  );
}
