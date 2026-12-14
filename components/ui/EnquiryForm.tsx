"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import type { EnquiryPayload } from "@/lib/types";
import { WhatsAppIcon } from "@/components/ui/ContactPills";

interface Props {
  title?: string;
  intro?: string;
  enquiryType: EnquiryPayload["enquiry_type"];
  /** Pre-filled and shown as a select option. */
  project?: string;
  service?: string;
  projects: string[];
  services: string[];
  whatsapp: string;
  /** "ctc" is the home call-back form, "st" the Stay in touch form of the inner pages, "fcard" the short form inside a card. */
  variant?: "card" | "ctc" | "st" | "fcard" | "proj";
  /** Pre-selected project or service in the list (the visitor can change it). */
  initial?: string;
  /** Label of the submit button on the project form. */
  cta?: string;
  /** Project form only: also asks for the email (required) and an optional message. */
  full?: boolean;
  /** When given, the form does not go to the thank-you page: it reports the result here (used by the brochure pop-up). */
  onDone?: (r: { name: string; brochure?: string }) => void;
}

type Errors = Partial<Record<"name" | "mobile" | "email" | "interest" | "consent", string>>;

function readUtm() {
  try {
    const m = document.cookie.match(/(?:^|; )sf_utm=([^;]+)/);
    return m ? (JSON.parse(decodeURIComponent(m[1])) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

/** Brief 6.9: Name*, Mobile* (Indian number check), Email, Project or Service, Message, Preferred time, consent*. Honeypot + server checks. */
export function EnquiryForm({ title = "Talk to Space Factor", intro = "Tell us what you are looking for. We will call you back.", enquiryType, project, service, projects, services, whatsapp, variant = "card", initial, cta, full, onDone }: Props) {
  const id = useId();
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [interest, setInterest] = useState(project ?? service ?? initial ?? "");

  const waText = encodeURIComponent(`Hi, I'm interested in ${interest || "a project"}. Please share details.`);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const errs: Errors = {};
    if (get("name").length < 2) errs.name = "Please enter your name.";
    if (!/^(\+?91[\-\s]?)?[6-9]\d{9}$/.test(get("mobile").replace(/[\s\-]/g, ""))) errs.mobile = "Please enter a valid Indian mobile number.";
    if (variant === "proj" && full && !get("email")) errs.email = "Please enter your email address.";
    else if (get("email") && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(get("email"))) errs.email = "Please enter a valid email address.";
    // The contact form ("st") has no general option: one service or project must be chosen.
    if (variant === "st" && !get("interest")) errs.interest = "Please select a service or a project.";
    if (!f.get("consent")) errs.consent = "Please tick the box so we can contact you.";
    setErrors(errs);
    setServerError("");
    if (Object.keys(errs).length) {
      (e.currentTarget.querySelector("[aria-invalid='true']") as HTMLElement | null)?.focus();
      return;
    }
    const utm = readUtm();
    const chosen = get("interest");
    const body: EnquiryPayload & { hp: string } = {
      name: get("name"),
      mobile: get("mobile").replace(/[\s-]/g, ""),
      email: get("email") || undefined,
      message: get("message") || undefined,
      preferred_time: get("time") || undefined,
      enquiry_type: variant === "st" ? (projects.includes(chosen) ? "Project Enquiry" : "Service") : enquiryType,
      project: project ?? (projects.includes(chosen) ? chosen : undefined),
      service: service ?? (services.includes(chosen) ? chosen : undefined),
      consent: true,
      landing_page: utm.landing_page ?? window.location.pathname,
      referrer: utm.referrer ?? document.referrer,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium,
      utm_campaign: utm.utm_campaign,
      hp: get("hp"),
    };
    setBusy(true);
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const json = (await res.json()) as { ok: boolean; error?: string; brochure?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "Something went wrong. Please call us instead.");
      (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "enquiry_submit", enquiry_type: enquiryType, project: body.project, service: body.service });
      if (onDone) onDone({ name: body.name, brochure: json.brochure });
      else router.push("/thank-you");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Something went wrong. Please call us instead.");
    } finally {
      setBusy(false);
    }
  }

  const fid = (n: string) => `${id}-${n}`;
  const bad = (k: keyof Errors) => (errors[k] ? "bad" : "");

  const hideHp = { position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 } as const;
  const ferr = (m?: string) => (m ? <p className="ferr" role="alert" style={{ color: "#b42318", fontSize: 13, margin: "4px 0 0" }}>{m}</p> : null);
  const consentText = (
    <>I agree to be contacted by Space Factor about my enquiry. See the <Link href="/privacy-policy">Privacy Policy</Link>.</>
  );
  const firstError = errors.name || errors.mobile || errors.email || errors.interest || errors.consent || serverError;
  // On the project form the tick-box message sits next to the box, so the general message leaves it out.
  const topError = errors.name || errors.mobile || errors.email || serverError;
  const star = <span aria-hidden="true" style={{ color: "#e87722" }}> *</span>;

  if (variant === "st") {
    return (
      <form className="st-form" onSubmit={onSubmit} noValidate>
        <svg className="st-deco" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24L42 8 30 42l-7-15z" /><path d="M23 27L42 8" /></svg>
        <input style={hideHp} type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <h3>{title}</h3>
        <p className="st-fi">{intro}</p>
        <div className="st-row">
          <label className="st-f"><span>Name</span><input name="name" autoComplete="name" aria-invalid={!!errors.name} /></label>
          <label className="st-f"><span>Mobile</span><input name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" aria-invalid={!!errors.mobile} /></label>
        </div>
        <label className="st-f"><span>Email <small>(optional)</small></span><input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} /></label>
        <select name="interest" aria-label="I am interested in (required)" aria-required="true" aria-invalid={!!errors.interest} value={interest} onChange={(e) => setInterest(e.target.value)}>
          <option value="" disabled>Select a service or project *</option>
          <optgroup label="Services">{services.map((x) => <option key={x}>{x}</option>)}</optgroup>
          <optgroup label="Projects">{projects.map((x) => <option key={x}>{x}</option>)}</optgroup>
        </select>
        <label className="st-f"><span>Message <small>(optional)</small></span><textarea name="message" /></label>
        <label className="st-ok"><input type="checkbox" name="consent" aria-required="true" aria-invalid={!!errors.consent} /><span>{consentText}{star}</span></label>
        {ferr(firstError)}
        <button className="st-btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      </form>
    );
  }

  if (variant === "proj") {
    return (
      <form className="form" onSubmit={onSubmit} noValidate>
        <input style={hideHp} type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <h2>{title}</h2>
        <p>{intro}</p>
        <div className="f2">
          <div className="f"><label htmlFor={fid("name")}>Name</label><input id={fid("name")} name="name" autoComplete="name" aria-invalid={!!errors.name} /></div>
          <div className="f"><label htmlFor={fid("mob")}>Mobile</label><input id={fid("mob")} name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" aria-invalid={!!errors.mobile} /></div>
        </div>
        {full ? (
          <div className="f"><label htmlFor={fid("em")}>Email</label><input id={fid("em")} name="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} /></div>
        ) : null}
        <div className="f">
          <label htmlFor={fid("int")}>Project</label>
          <select id={fid("int")} name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
            {projects.map((x) => <option key={x}>{x}</option>)}
          </select>
        </div>
        {full ? (
          <div className="f"><label htmlFor={fid("msg")}>Message (optional)</label><textarea id={fid("msg")} name="message" rows={2} placeholder="Anything you would like us to know" /></div>
        ) : null}
        <label className="consent"><input type="checkbox" name="consent" aria-required="true" aria-invalid={!!errors.consent} /><span>{consentText}{star}</span></label>
        {errors.consent ? <p role="alert" style={{ color: "#ffb4a8", fontSize: 13, fontWeight: 600, margin: 0 }}>{errors.consent}</p> : null}
        {topError ? <p role="alert" style={{ color: "#ffb4a8", fontSize: 13, margin: 0 }}>{topError}</p> : null}
        <button className="btn btn-w" type="submit" disabled={busy}>{busy ? "Sending…" : (cta ?? "Request a call back")}</button>
        <a className="btn btn-o" href={`https://wa.me/${whatsapp}?text=${waText}`} target="_blank" rel="noopener" data-event="whatsapp_click"><WhatsAppIcon />WhatsApp the team</a>
      </form>
    );
  }

  if (variant === "fcard") {
    return (
      <div className="fcard">
        <h2>{title}</h2>
        <form className="enq" onSubmit={onSubmit} noValidate>
          <div className="row2">
            <label className="fl">Name*<input name="name" autoComplete="name" aria-invalid={!!errors.name} /></label>
            <label className="fl">Mobile*<input name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" aria-invalid={!!errors.mobile} /></label>
          </div>
          <div className="row2">
            <label className="fl">Email (optional)<input name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} /></label>
            <label className="fl">Interested in
              <select name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
                <option value="">Any project</option>
                <optgroup label="Projects">{projects.map((x) => <option key={x}>{x}</option>)}</optgroup>
                <optgroup label="Services">{services.map((x) => <option key={x}>{x}</option>)}</optgroup>
              </select>
            </label>
          </div>
          <div className="row2">
            <label className="fl" style={{ gridColumn: "1 / -1" }}>Message (optional)<textarea name="message" /></label>
          </div>
          <input style={hideHp} type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label className="cons"><input type="checkbox" name="consent" aria-invalid={!!errors.consent} /><span>{consentText}</span></label>
          {ferr(firstError)}
          <button className="btn btn-k" type="submit" disabled={busy}>{busy ? "Sending…" : "Send enquiry"}</button>
        </form>
      </div>
    );
  }

  if (variant === "ctc") {
    const hide = { position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 } as const;
    const err = { display: "block", marginTop: 6, fontSize: 13, color: "#b42318" } as const;
    return (
      <form className="ctc-form" onSubmit={onSubmit} noValidate>
        <svg className="ctc-deco" viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24L42 8 30 42l-7-15z" /><path d="M23 27L42 8" /></svg>
        <input style={hide} type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="ctc-fh"><h3>{title}</h3><p>{intro}</p></div>
        <div className="cf2">
          <div className="cf">
            <label htmlFor={fid("name")}>Name</label>
            <input id={fid("name")} name="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} />
            {errors.name ? <span style={err} role="alert">{errors.name}</span> : null}
          </div>
          <div className="cf">
            <label htmlFor={fid("mob")}>Mobile</label>
            <input id={fid("mob")} name="mobile" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" aria-invalid={!!errors.mobile} />
            {errors.mobile ? <span style={err} role="alert">{errors.mobile}</span> : null}
          </div>
        </div>
        <div className="cf2">
          <div className="cf">
            <label htmlFor={fid("int")}>Project or service</label>
            <select id={fid("int")} name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
              <option value="">Not sure yet</option>
              <optgroup label="Projects">{projects.map((p) => <option key={p}>{p}</option>)}</optgroup>
              <optgroup label="Services">{services.map((x) => <option key={x}>{x}</option>)}</optgroup>
            </select>
          </div>
          <div className="cf">
            <label htmlFor={fid("time")}>Preferred time to call</label>
            <select id={fid("time")} name="time" defaultValue="">
              <option value="">Any time</option>
              <option>Morning</option>
              <option>Afternoon</option>
              <option>Evening</option>
            </select>
          </div>
        </div>
        <label className="ctc-ok">
          <input type="checkbox" name="consent" aria-invalid={!!errors.consent} /> I agree to be contacted by Space Factor about my enquiry. See the <Link href="/privacy-policy">Privacy Policy</Link>.
        </label>
        {errors.consent ? <span style={err} role="alert">{errors.consent}</span> : null}
        <button className="ctc-btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Request a call back"}</button>
        {serverError ? <p style={{ ...err, marginTop: 12 }} role="alert">{serverError}</p> : null}
      </form>
    );
  }

  return (
    <div className="form-card dk">
      <h2>{title}</h2>
      <p className="intro">{intro}</p>
      <form onSubmit={onSubmit} noValidate>
        <input className="hp" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <div className="f-fields">
          <div className={`fld ${bad("name")}`}>
            <label htmlFor={fid("name")}>Name *</label>
            <input id={fid("name")} name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? fid("name-e") : undefined} />
            {errors.name ? <div className="err" id={fid("name-e")}>{errors.name}</div> : null}
          </div>
          <div className={`fld ${bad("mobile")}`}>
            <label htmlFor={fid("mob")}>Mobile *</label>
            <input id={fid("mob")} name="mobile" type="tel" inputMode="tel" autoComplete="tel" placeholder="10-digit mobile number" aria-invalid={!!errors.mobile} aria-describedby={errors.mobile ? fid("mob-e") : undefined} />
            {errors.mobile ? <div className="err" id={fid("mob-e")}>{errors.mobile}</div> : null}
          </div>
          <div className={`fld ${bad("email")}`}>
            <label htmlFor={fid("mail")}>Email (optional)</label>
            <input id={fid("mail")} name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} />
            {errors.email ? <div className="err">{errors.email}</div> : null}
          </div>
          <div className="fld">
            <label htmlFor={fid("int")}>I am interested in</label>
            <select id={fid("int")} name="interest" value={interest} onChange={(e) => setInterest(e.target.value)}>
              <option value="">Any project</option>
              <optgroup label="Projects">{projects.map((p) => <option key={p}>{p}</option>)}</optgroup>
              <optgroup label="Services">{services.map((s) => <option key={s}>{s}</option>)}</optgroup>
            </select>
          </div>
          <div className="fld full">
            <label htmlFor={fid("msg")}>Message (optional)</label>
            <textarea id={fid("msg")} name="message" />
          </div>
          <div className="fld">
            <label htmlFor={fid("time")}>Preferred time to call (optional)</label>
            <select id={fid("time")} name="time" defaultValue="">
              <option value="">Any time</option>
              <option>Morning</option>
              <option>Afternoon</option>
              <option>Evening</option>
            </select>
          </div>
          <div className={`consent full ${bad("consent")}`}>
            <input id={fid("con")} type="checkbox" name="consent" aria-invalid={!!errors.consent} />
            <label htmlFor={fid("con")}>
              I agree to be contacted by Space Factor. See the <Link href="/privacy-policy">Privacy Policy</Link>.
              {errors.consent ? <span className="err" style={{ display: "block", marginTop: 6 }}>{errors.consent}</span> : null}
            </label>
          </div>
        </div>
        <div className="f-actions">
          <button type="submit" className="btn" disabled={busy}>{busy ? "Sending…" : "Request a call back"}</button>
          <a className="btn line wa" href={`https://wa.me/${whatsapp}?text=${waText}`} target="_blank" rel="noopener" data-event="whatsapp_click"><WhatsAppIcon />WhatsApp us</a>
        </div>
        {serverError ? <p className="f-ok show" role="alert">{serverError}</p> : null}
      </form>
    </div>
  );
}
