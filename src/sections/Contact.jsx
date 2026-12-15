import { useState } from "react";
import { PageBand } from "../components/Page";
import { PROJECT_TYPES } from "../data/firm";
import { EMAIL, PHONE, PHONE_DISPLAY, WHATSAPP_URL, WHATSAPP_DISPLAY, LOCATION } from "../lib/site";

const ENDPOINT = "https://formspree.io/f/mljbrlzr";

const NEXT = [
  ["01", "Principal review", "A principal reads your brief and replies within one business day."],
  ["02", "Technical discovery", "A focused call to map the system, constraints and success criteria."],
  ["03", "Written scope", "Architecture, milestones and a fixed fee, agreed before any work begins."],
];

export default function Contact() {
  const [status, setStatus] = useState("idle");

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (String(data.get("_gotcha") || "").trim() !== "") return;
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: data });
      if (!res.ok) throw new Error("failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <PageBand eyebrow="Start a project" title="Define the scope.">
        Share what you are building, fixing, or automating. You will hear back from a principal within one
        business day with clear next steps.
      </PageBand>

      <section className="block border-t-0">
        <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-12">
          <form action={ENDPOINT} method="POST" onSubmit={submit} className="form lg:col-span-7">
            <div className="form-row">
              <label className="fld">
                <span className="fld-l">Name<span className="req">*</span></span>
                <input name="name" autoComplete="name" autoCapitalize="words" required className="field" />
              </label>
              <label className="fld">
                <span className="fld-l">Work email<span className="req">*</span></span>
                <input name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck="false" required className="field" />
              </label>
            </div>

            <label className="fld">
              <span className="fld-l">Company / URL</span>
              <input name="company" autoComplete="organization" placeholder="Company name or https://" className="field" />
            </label>

            <fieldset className="choice">
              <legend className="fld-l">Project type<span className="req">*</span></legend>
              {PROJECT_TYPES.map((t, i) => (
                <label key={t}>
                  <input type="radio" name="project_type" value={t} required defaultChecked={i === 0} />
                  <span>{t}</span>
                </label>
              ))}
            </fieldset>

            <label className="fld">
              <span className="fld-l">Project brief<span className="req">*</span></span>
              <textarea
                name="message"
                rows={6}
                required
                minLength={10}
                placeholder="What the system needs to do, who uses it, what exists today, and any timeline or constraints."
                className="field"
              />
            </label>

            <input type="hidden" name="_subject" value="New project inquiry — IRIE." />
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

            <div className="grid gap-4">
              <button type="submit" disabled={status === "sending"} className="btn btn-primary btn-full sm:w-auto sm:justify-self-start">
                {status === "sending" ? "Sending…" : "Submit inquiry"}
              </button>
              <p className="form-note">Read by a principal, not a funnel. Your details are never shared.</p>
              <p aria-live="polite" className="form-status">
                {status === "success" && <span className="gold">Received. A principal will reply within one business day.</span>}
                {status === "error" && (
                  <span className="text-[#f0a3a3]">
                    That did not send. Email <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a> and it will reach us directly.
                  </span>
                )}
              </p>
            </div>
          </form>

          <aside className="grid content-start gap-12 lg:col-span-4 lg:col-start-9">
            <div>
              <p className="mono">What happens next</p>
              <ol className="steps mt-5">
                {NEXT.map(([n, t, d]) => (
                  <li key={n}>
                    <span className="n">{n}</span>
                    <div>
                      <p className="t">{t}</p>
                      <p className="d">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <p className="mono">Direct channels</p>
              <div className="direct mt-5">
                <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("Project inquiry")}`}>
                  <span className="k">Email</span><span className="v">{EMAIL}</span>
                </a>
                <a href={`tel:${PHONE}`}>
                  <span className="k">Phone</span><span className="v">{PHONE_DISPLAY}</span>
                </a>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                  <span className="k">WhatsApp</span><span className="v">{WHATSAPP_DISPLAY}</span>
                </a>
                <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.08] py-3.5">
                  <span className="k">Studio</span><span className="v">{LOCATION} · UTC−5</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
