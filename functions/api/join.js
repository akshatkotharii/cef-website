/* Clean Energy Forum: form backend (Cloudflare Pages Function at /api/join).
   Handles every form on the site: community, mentor, partner, supporter and project applications.
   It checks each answer against the same form definitions the page uses (lib/forms.gen.js, made by build.py),
   stops spam, and saves the answers as a row in the right tab of the team's Google Sheet via Apps Script.

   Settings (Cloudflare > your Pages project > Settings > Variables and secrets):
     SHEET_WEBHOOK_URL   the Apps Script web-app URL                       (required)
     SHEET_SECRET        long random text, the same as SECRET in Apps Script (required)
     TURNSTILE_SECRET    Turnstile secret key                              (optional; turns the spam check on) */
import FORMS, { SITE } from "../../lib/forms.gen.js";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/\S+\.\S+$/i;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const stripTags = s => s.replace(/<[^>]*>/g, "");

async function turnstileOk(token, secret, ip) {
  if (!token) return false;
  const body = new FormData();
  body.append("secret", secret); body.append("response", token);
  if (ip) body.append("remoteip", ip);
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
    return (await r.json()).success === true;
  } catch { return false; }
}

/* checks one submission; returns {error} or {headers, values, pairs, name, email} */
export function validate(kind, d) {
  const form = FORMS[kind];
  if (!form) return { error: "Unknown form." };
  const picked = n => (Array.isArray(d[n]) ? d[n] : d[n] ? [d[n]] : []).map(String);
  const visible = f => !f.when || (f.when[1] === "*" ? picked(f.when[0]).length > 0 : picked(f.when[0]).includes(f.when[1]));
  const headers = [], values = [], pairs = [];
  for (const f of form.fields) {
    if (!visible(f)) { headers.push(f.l); values.push(""); continue; }
    let v = "", label = "";
    if (f.t === "chips" || f.t === "choice") {
      let got = picked(f.n);
      if (f.o) got = got.filter((x, i, a) => f.o.some(o => o[0] === x) && a.indexOf(x) === i);
      else got = got.map(x => clean(x, 60));                      /* options set per project, e.g. project parts */
      if (f.t === "choice") got = got.slice(0, 1);
      if (f.req && !got.length) return { error: `Please answer: ${f.l}` };
      label = got.map(x => stripTags((f.o && (f.o.find(o => o[0] === x) || [])[1]) || x)).join(", ");
      v = label;
    } else if (f.t === "people") {
      const rows = (Array.isArray(d[f.n]) ? d[f.n] : []).slice(0, f.max || 3)
        .map(r => ({ name: clean(r && r.name, 100), email: clean(r && r.email, 160).toLowerCase(), org: clean(r && r.org, 120) }))
        .filter(r => r.name || r.email);
      if (f.req && !rows.length) return { error: `Please add: ${f.l}` };
      if (rows.some(r => !r.name || !EMAIL.test(r.email))) return { error: "Please give each teammate a name and a valid email." };
      v = rows.map(r => `${r.name} <${r.email}>${r.org ? " (" + r.org + ")" : ""}`).join("\n");
      if (kind === "apply") { headers.push("Team size"); values.push(String(rows.length + 1)); }
    } else if (f.t === "check") {
      if (f.from && d[f.n] === undefined) { headers.push(f.l); values.push(""); continue; }   /* this project has no such question */
      if (f.req && d[f.n] !== true) return { error: `Please confirm: ${f.l}` };
      v = d[f.n] === true ? "Yes" : "No";
    } else {
      v = clean(d[f.n], f.max || 500);
      if (f.req && !v) return { error: `Please fill in: ${f.l}` };
      if (v && f.t === "email") { v = v.toLowerCase(); if (!EMAIL.test(v)) return { error: "Please enter a valid email address." }; }
      if (v && f.t === "url" && !URL_RE.test(v)) v = "";
    }
    headers.push(f.l); values.push(v);
    if (v && v !== "No") pairs.push([f.l, v]);
  }
  if (kind === "apply" && !headers.includes("Team size")) { headers.push("Team size"); values.push("1"); }
  const name = clean(d.name, 100), email = clean(d.email, 160).toLowerCase();
  if (name.length < 2) return { error: "Please enter your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  return { headers, values, pairs, name, email };
}

async function handlePost({ request, env }) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ ok: false, error: "Bad request" }, 415);
  const raw = await request.text();
  if (raw.length > 30000) return json({ ok: false, error: "Too large" }, 413);
  let d; try { d = JSON.parse(raw); } catch { return json({ ok: false, error: "Bad request" }, 400); }
  if (!d || typeof d !== "object") return json({ ok: false, error: "Bad request" }, 400);
  const kind = String(d.kind || "");
  if (!FORMS[kind]) return json({ ok: false, error: "Unknown form." }, 400);

  /* bots fill the hidden field, or send faster than a person can type: pretend success, save nothing */
  if (d.website) return json({ ok: true });
  if (Number(d.t) > 0 && Number(d.t) < 2500) return json({ ok: true });

  const v = validate(kind, d);
  if (v.error) return json({ ok: false, error: v.error }, 400);

  /* A failed or missing spam check never throws a real person away: the entry is saved and marked "Failed",
     and its alert email says "unverified", so the team can glance at it before replying. */
  let check = "Not set up";
  if (env.TURNSTILE_SECRET) {
    check = (await turnstileOk(clean(d.ts, 4000), env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"))) ? "Passed" : "Failed";
  }
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_SECRET) return json({ ok: false, error: "Form is not set up yet." }, 503);

  const extra = [];
  if (kind === "apply") extra.push(["Project", clean(d.project, 200)]);
  extra.push(["Country (detected)", (request.cf && request.cf.country) || ""], ["Page", clean(d.page, 200)]);
  const source = clean(d.ref, 40) || (/[?&]ref=([\w-]{1,40})/.exec(String(d.page || "")) || [])[1] || "";
  const flagged = check === "Failed";
  const payload = {
    secret: env.SHEET_SECRET,
    sheet: FORMS[kind].sheet,
    title: FORMS[kind].title,
    headers: [...(kind === "apply" ? ["Project"] : []), ...v.headers, "Source", "Country (detected)", "Page", "Spam check"],
    values: [...(kind === "apply" ? [extra[0][1]] : []), ...v.values, source, extra.at(-2)[1], extra.at(-1)[1], check],
    pairs: [...(kind === "apply" ? [extra[0]] : []), ...v.pairs, ...(flagged ? [["Spam check", "Failed: check this looks genuine before replying"]] : [])],
    name: flagged ? v.name + " (unverified)" : v.name, email: v.email,
    ack: flagged ? null : {
      subject: kind === "apply" ? `We got your application: ${clean(d.project, 120)}` : `Welcome to Clean Energy Forum`,
      first: v.name.split(/\s+/)[0],
      text: FORMS[kind].done || "Thank you. We have your details.",
      steps: FORMS[kind].next || [],
      whatsapp: SITE.whatsapp, site: SITE.url, contact: SITE.email,
    },
  };
  try {
    const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), redirect: "follow" });
    let j = {}; try { j = JSON.parse(await r.text()); } catch {}
    if (!r.ok || !j.ok) return json({ ok: false, error: "Could not save. Please try again." }, 502);
  } catch { return json({ ok: false, error: "Could not save. Please try again." }, 502); }
  return json({ ok: true });
}

export function onRequest(context) {
  if (context.request.method === "POST") return handlePost(context);
  return json({ ok: false, error: "Method not allowed" }, 405);
}
