// Inquiry backup: every submission is saved to Postgres and posted to Slack.
// Formspree email stays the primary path; this runs alongside it so a lead
// survives an email failure. Each sink is optional: with no DATABASE_URL or
// SLACK_WEBHOOK_URL set, that sink is skipped and the request still succeeds.
//
// Env (set in Vercel → Project → Settings → Environment Variables):
//   DATABASE_URL       Neon pooled connection string (neon env pull / Neon dashboard → Connect)
//   SLACK_WEBHOOK_URL  Slack incoming webhook for the channel that should get leads
//
// GET /api/inquiry returns which sinks are configured (no secrets).

import { neon } from "@neondatabase/serverless";

const TYPES = ["Custom software", "Automation", "Security", "Flagship web"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ALLOWED_ORIGINS = [/^https:\/\/(www\.)?iriewebstudios\.com$/, /^https:\/\/irie-web-studios[a-z0-9-]*\.vercel\.app$/, /^http:\/\/localhost(:\d+)?$/];

const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function clean(body) {
  const b = body && typeof body === "object" ? body : {};
  const attr = {};
  for (const [k, v] of Object.entries(b)) {
    if (k.startsWith("attr_") && typeof v === "string") attr[k.slice(5, 40)] = v.slice(0, 200);
  }
  return {
    name: str(b.name, 120),
    email: str(b.email, 200),
    company: str(b.company, 200),
    project_type: str(b.project_type, 40),
    message: str(b.message, 5000),
    page: str(b.page, 300),
    gotcha: str(b._gotcha, 200),
    attr,
  };
}

export function validate(v) {
  const errors = [];
  if (v.name.length < 2) errors.push("name");
  if (!EMAIL_RE.test(v.email)) errors.push("email");
  if (!TYPES.includes(v.project_type)) errors.push("project_type");
  if (v.message.length < 20) errors.push("message");
  return errors;
}

// Neon's HTTP driver: one HTTPS round trip per query, no TCP pool to manage in a serverless function.
let sql;
function db() {
  if (!process.env.DATABASE_URL) return null;
  if (!sql) sql = neon(process.env.DATABASE_URL);
  return sql;
}

let schemaReady = false;
const SCHEMA = [
  `create table if not exists inquiries (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    name text not null,
    email text not null,
    company text,
    project_type text not null,
    message text not null,
    page text,
    attribution jsonb not null default '{}'::jsonb,
    ip_hash text,
    user_agent text
  )`,
  "create index if not exists inquiries_created_at_idx on inquiries (created_at desc)",
  "create index if not exists inquiries_ip_hash_idx on inquiries (ip_hash, created_at desc)",
];

async function save(v, meta) {
  const q = db();
  if (!q) return { skipped: true };
  if (!schemaReady) {
    for (const stmt of SCHEMA) await q.query(stmt);
    schemaReady = true;
  }
  // basic abuse guard: at most 5 inquiries per IP per hour
  if (meta.ipHash) {
    const rows = await q.query(
      "select count(*)::int as n from inquiries where ip_hash = $1 and created_at > now() - interval '1 hour'",
      [meta.ipHash]
    );
    if (rows[0].n >= 5) return { limited: true };
  }
  const rows = await q.query(
    `insert into inquiries (name, email, company, project_type, message, page, attribution, ip_hash, user_agent)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning id`,
    [v.name, v.email, v.company || null, v.project_type, v.message, v.page || null, JSON.stringify(v.attr), meta.ipHash, meta.ua]
  );
  return { id: rows[0].id };
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function notify(v, id) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return { skipped: true };
  const source = Object.entries(v.attr).map(([k, x]) => `${k}: ${x}`).join(" · ");
  const payload = {
    text: `New inquiry: ${v.project_type} from ${v.name}`,
    blocks: [
      { type: "header", text: { type: "plain_text", text: `New inquiry — ${v.project_type}` } },
      {
        type: "section",
        fields: [
          { type: "mrkdwn", text: `*Name*\n${esc(v.name)}` },
          { type: "mrkdwn", text: `*Email*\n<mailto:${encodeURIComponent(v.email).replace(/%40/g, "@")}|${esc(v.email)}>` },
          { type: "mrkdwn", text: `*Company*\n${esc(v.company || "—")}` },
          { type: "mrkdwn", text: `*Ref*\n${id ? `#${id}` : "not stored"}` },
        ],
      },
      { type: "section", text: { type: "mrkdwn", text: `*Brief*\n${esc(v.message.slice(0, 2800))}` } },
      ...(source ? [{ type: "context", elements: [{ type: "mrkdwn", text: esc(source.slice(0, 300)) }] }] : []),
    ],
  };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal });
    return { ok: res.ok, status: res.status };
  } finally {
    clearTimeout(t);
  }
}

async function hashIp(ip) {
  if (!ip) return null;
  const salt = process.env.IP_SALT || "irie-inquiry";
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + ip));
  return Buffer.from(buf).toString("hex").slice(0, 32);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    return res.status(200).json({ ok: true, database: Boolean(process.env.DATABASE_URL), slack: Boolean(process.env.SLACK_WEBHOOK_URL) });
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ ok: false, error: "method_not_allowed" });
  }

  const origin = req.headers.origin;
  if (origin && !ALLOWED_ORIGINS.some((re) => re.test(origin))) {
    return res.status(403).json({ ok: false, error: "origin" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { return res.status(400).json({ ok: false, error: "json" }); }
  }
  const v = clean(body);
  if (v.gotcha) return res.status(200).json({ ok: true }); // honeypot: pretend success
  const errors = validate(v);
  if (errors.length) return res.status(400).json({ ok: false, error: "invalid", fields: errors });

  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket?.remoteAddress || "";
  const meta = { ipHash: await hashIp(ip), ua: str(req.headers["user-agent"], 300) };

  let stored = { skipped: true };
  try {
    stored = await save(v, meta);
  } catch (err) {
    console.error("inquiry db error", err.message);
    stored = { error: true };
  }
  if (stored.limited) return res.status(429).json({ ok: false, error: "rate_limited" });

  let slack = { skipped: true };
  try {
    slack = await notify(v, stored.id);
  } catch (err) {
    console.error("inquiry slack error", err.message);
    slack = { error: true };
  }

  const persisted = Boolean(stored.id) || Boolean(slack.ok);
  return res.status(persisted || (stored.skipped && slack.skipped) ? 200 : 502).json({
    ok: persisted,
    id: stored.id ?? null,
    database: stored.id ? "saved" : stored.skipped ? "off" : "failed",
    slack: slack.ok ? "sent" : slack.skipped ? "off" : "failed",
  });
}
