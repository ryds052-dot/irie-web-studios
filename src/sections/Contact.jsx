import { useEffect, useRef, useState } from "react";
import { track } from "@vercel/analytics";
import { PageBand } from "../components/Page";
import { PROJECT_TYPES } from "../data/firm";
import { EMAIL, PHONE, PHONE_DISPLAY, WHATSAPP_URL, WHATSAPP_DISPLAY, LOCATION } from "../lib/site";

const ENDPOINT = "https://formspree.io/f/mljbrlzr";
const DRAFT_KEY = "irie:inquiry-draft";
const MIN_FILL_MS = 2500; // faster than a person can write a brief: treated as a bot
const TIMEOUT_MS = 15000;

const NEXT = [
  ["01", "Principal review", "A principal reads your brief and replies within one business day."],
  ["02", "Technical discovery", "A focused call to map the system, constraints and success criteria."],
  ["03", "Written scope", "Architecture, milestones and a fixed fee, agreed before any work begins."],
];

const EMPTY = { name: "", email: "", company: "", project_type: PROJECT_TYPES[0], message: "" };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v) {
  const e = {};
  if (v.name.trim().length < 2) e.name = "Enter your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Enter a valid email address.";
  if (!PROJECT_TYPES.includes(v.project_type)) e.project_type = "Choose a project type.";
  if (v.message.trim().length < 20) e.message = "Add a little more detail, at least 20 characters.";
  if (v.message.length > 5000) e.message = "Keep the brief under 5,000 characters.";
  return e;
}

function readDraft() {
  try { return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "{}") }; } catch { return EMPTY; }
}

function readAttribution() {
  try { return JSON.parse(sessionStorage.getItem("irie:attr") || "{}"); } catch { return {}; }
}

// POST to Formspree with a timeout and one retry on network or 5xx failure.
async function post(body, attempt = 0) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (res.ok) return { ok: true };
    const data = await res.json().catch(() => ({}));
    if (res.status < 500) return { ok: false, message: data?.errors?.[0]?.message };
    throw new Error(`HTTP ${res.status}`);
  } catch (err) {
    if (attempt < 1) {
      await new Promise((r) => setTimeout(r, 1200));
      return post(body, attempt + 1);
    }
    return { ok: false, message: err?.name === "AbortError" ? "the request timed out" : undefined };
  } finally {
    clearTimeout(t);
  }
}

// Backup copy to our own endpoint (Postgres + Slack). Never throws.
async function backup(body) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    return { ok: Boolean(res.ok && data.ok) };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(t);
  }
}

function Field({ id, label, required, error, children }) {
  return (
    <div className="fld" data-invalid={error ? "" : undefined}>
      <label htmlFor={id} className="fld-l">
        {label}{required && <span className="req" aria-hidden="true">*</span>}
      </label>
      {children}
      {error && <p id={`${id}-err`} className="fld-err">{error}</p>}
    </div>
  );
}

export default function Contact() {
  const [values, setValues] = useState(readDraft);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [failMsg, setFailMsg] = useState("");
  const [sent, setSent] = useState(null);
  const startedAt = useRef(0);
  const doneRef = useRef(null);

  useEffect(() => { startedAt.current = Date.now(); }, []);

  // keep a draft for the session, so a failed send or a back-tap loses nothing
  useEffect(() => {
    if (status === "success") return;
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(values)); } catch { /* optional */ }
  }, [values, status]);

  useEffect(() => { if (status === "success") doneRef.current?.focus(); }, [status]);

  const set = (k) => (e) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k) => () => { setTouched((t) => ({ ...t, [k]: true })); setErrors(validate(values)); };
  const err = (k) => (touched[k] ? errors[k] : undefined);
  const aria = (k) => ({ "aria-invalid": err(k) ? true : undefined, "aria-describedby": err(k) ? `${k}-err` : undefined });

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const v = validate(values);
    setErrors(v);
    setTouched({ name: true, email: true, project_type: true, message: true });
    if (Object.keys(v).length) {
      form.querySelector(`[name="${Object.keys(v)[0]}"]`)?.focus();
      return;
    }

    // spam traps: the hidden field is filled, or the form was completed inhumanly fast
    const bot =
      String(new FormData(form).get("_gotcha") || "").trim() !== "" ||
      Date.now() - startedAt.current < MIN_FILL_MS;

    setStatus("sending");
    setFailMsg("");
    const clean = Object.fromEntries(Object.entries(values).map(([k, x]) => [k, x.trim()]));
    const attr = readAttribution();
    const payload = {
      ...clean,
      page: window.location.href,
      ...Object.fromEntries(Object.entries(attr).map(([k, x]) => [`attr_${k}`, x])),
    };
    // email (Formspree) is primary; the backup saves to the database and Slack in parallel.
    // The lead counts as received if either path lands.
    let result = { ok: true };
    if (!bot) {
      const [mail, copy] = await Promise.all([
        post({ ...payload, _subject: `New inquiry — ${clean.project_type} — ${clean.name}`, _replyto: clean.email }),
        backup(payload),
      ]);
      result = mail.ok || copy.ok ? { ok: true } : mail;
    }

    if (result.ok) {
      if (!bot) track("inquiry_submitted", { type: clean.project_type });
      setSent(clean);
      setStatus("success");
      setValues(EMPTY);
      setTouched({});
      try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* optional */ }
    } else {
      setStatus("error");
      setFailMsg(result.message || "");
      track("inquiry_failed");
    }
  }

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(`Project inquiry — ${values.project_type}`)}&body=${encodeURIComponent(
    `Name: ${values.name}\nCompany: ${values.company}\nProject type: ${values.project_type}\n\n${values.message}`
  )}`;

  return (
    <>
      <PageBand n="05" eyebrow="Start a project" title="Define the scope.">
        Share what you are building, fixing, or automating. You will hear back from a principal within one
        business day with clear next steps.
      </PageBand>

      <section className="block border-t-0">
        <div className="wrap grid gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            {status === "success" && sent ? (
              <div ref={doneRef} tabIndex={-1} className="done" role="status">
                <p className="cell-n">Inquiry received</p>
                <h2 className="h2 mt-5">Thank you, {sent.name.split(" ")[0]}.</h2>
                <p className="lede mt-4">
                  A principal will reply to <span className="text-bone">{sent.email}</span> within one business day.
                  If it is urgent, message us on WhatsApp and mention your project type.
                </p>
                <dl className="done-sum">
                  <div><dt>Project type</dt><dd>{sent.project_type}</dd></div>
                  {sent.company && <div><dt>Company</dt><dd>{sent.company}</dd></div>}
                  <div><dt>Brief</dt><dd>{sent.message.length > 180 ? sent.message.slice(0, 180) + "…" : sent.message}</dd></div>
                </dl>
                <button
                  type="button"
                  className="btn btn-ghost mt-8"
                  onClick={() => { setStatus("idle"); setSent(null); startedAt.current = Date.now(); }}
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form action={ENDPOINT} method="POST" onSubmit={submit} className="form" noValidate aria-busy={status === "sending"}>
                <div className="form-row">
                  <Field id="name" label="Name" required error={err("name")}>
                    <input id="name" name="name" value={values.name} onChange={set("name")} onBlur={blur("name")}
                      autoComplete="name" autoCapitalize="words" maxLength={120} required className="field" {...aria("name")} />
                  </Field>
                  <Field id="email" label="Work email" required error={err("email")}>
                    <input id="email" name="email" type="email" value={values.email} onChange={set("email")} onBlur={blur("email")}
                      autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck="false" maxLength={200} required className="field" {...aria("email")} />
                  </Field>
                </div>

                <Field id="company" label="Company / URL">
                  <input id="company" name="company" value={values.company} onChange={set("company")}
                    autoComplete="organization" maxLength={200} placeholder="Company name or https://" className="field" />
                </Field>

                <fieldset className="choice">
                  <legend className="fld-l">Project type<span className="req" aria-hidden="true">*</span></legend>
                  {PROJECT_TYPES.map((t) => (
                    <label key={t}>
                      <input type="radio" name="project_type" value={t} checked={values.project_type === t} onChange={set("project_type")} required />
                      <span>{t}</span>
                    </label>
                  ))}
                </fieldset>

                <Field id="message" label="Project brief" required error={err("message")}>
                  <textarea id="message" name="message" rows={6} value={values.message} onChange={set("message")} onBlur={blur("message")}
                    required minLength={20} maxLength={5000} className="field" {...aria("message")}
                    placeholder="What the system needs to do, who uses it, what exists today, and any timeline or constraints." />
                  <p className="fld-hint" aria-hidden="true">{values.message.length.toLocaleString()} / 5,000</p>
                </Field>

                <div className="hp" aria-hidden="true">
                  <label htmlFor="_gotcha">Leave this field empty</label>
                  <input id="_gotcha" type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
                </div>

                <div className="grid gap-4">
                  <button type="submit" disabled={status === "sending"} className="btn btn-primary btn-full sm:w-auto sm:justify-self-start">
                    {status === "sending" ? <><span className="spin" aria-hidden="true" />Sending…</> : "Submit inquiry"}
                  </button>
                  <p className="form-note">Read by a principal, not a funnel. Your details are used only to reply to you.</p>
                  <div aria-live="assertive" className="form-status">
                    {status === "error" && (
                      <p className="form-err">
                        That did not send{failMsg ? `: ${failMsg}` : ""}. Your brief is still here.{" "}
                        <a className="underline" href={mailto}>Send it by email instead</a> or{" "}
                        <a className="underline" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.
                      </p>
                    )}
                  </div>
                </div>
              </form>
            )}
          </div>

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
