/* Clean Energy Forum: form backend (Cloudflare Pages Function at /api/join).
   Handles every form on the site: community, mentor, partner and supporter sign-ups, project applications
   and week-5 project submissions. It checks each answer against the same form definitions the page uses
   (lib/forms.gen.js, made by build.py from src/js/content.js), enforces project deadlines on the server,
   stops spam, and saves the answers as a row in the right tab of the team's Google Sheet via Apps Script.

   Settings (Cloudflare > your Pages project > Settings > Variables and secrets):
     SHEET_WEBHOOK_URL   the Apps Script web-app URL                         (required)
     SHEET_SECRET        long random text, the same as SECRET in Apps Script   (required)
     TURNSTILE_SECRET    Turnstile secret key                                (optional; turns the spam check on) */
import FORMS, { SITE, PROJECTS, ROUND } from "../../lib/forms.gen.js";

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const URL_RE = /^https?:\/\/\S+\.\S+$/i;
const ID_RE = /^[A-Z]{2}-[A-Z0-9]{4}$/;
const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const stripTags = s => s.replace(/<[^>]*>/g, "");
const norm = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, " ").trim();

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

/* An application ID people can read out and type: 2 letters for the problem, 4 characters, no 0/O/1/I/L. */
export function newId(code) {
  const A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", b = new Uint8Array(4);
  crypto.getRandomValues(b);
  return `${code}-${[...b].map(x => A[x % A.length]).join("")}`;
}

/* Is a project taking applications right now? Checked on the server, so an old open tab cannot sneak past the deadline. */
export function projectOpen(p, now = Date.now()) {
  return !!p && p.status === "Open" && (!p.deadline || now <= Date.parse(p.deadline));
}

/* Checks one submission; returns {error} or {headers, values, pairs, name, email, mates}.
   proj is the project for apply and submit forms; fields marked from:"x" exist only if the project has x. */
export function validate(kind, d, proj = null) {
  const form = FORMS[kind];
  if (!form) return { error: "Unknown form." };
  const has = f => !f.from || !!(proj && proj[f.from] && (!Array.isArray(proj[f.from]) || proj[f.from].length));
  const picked = n => (Array.isArray(d[n]) ? d[n] : d[n] ? [d[n]] : []).map(String);
  const visible = f => !f.when || (f.when[1] === "*" ? picked(f.when[0]).length > 0 : picked(f.when[0]).includes(f.when[1]));
  const headers = [], values = [], pairs = [];
  let mates = [];
  for (const f of form.fields) {
    if (!has(f)) continue;                                       /* this project does not ask this question */
    const show = visible(f);
    if (f.t === "people") {
      const max = f.max || 3;
      const rows = show ? (Array.isArray(d[f.n]) ? d[f.n] : []).slice(0, max)
        .map(r => ({ name: clean(r && r.name, 100), email: clean(r && r.email, 160).toLowerCase() }))
        .filter(r => r.name || r.email) : [];
      if (show && f.req && !rows.length) return { error: `Please add: ${f.l}` };
      if (rows.some(r => !r.name || !EMAIL.test(r.email))) return { error: "Please give each teammate a name and a valid email." };
      const own = clean(d.email, 160).toLowerCase();
      if (rows.some(r => r.email === own)) return { error: "Your teammates’ emails must be different from yours." };
      if (new Set(rows.map(r => r.email)).size !== rows.length) return { error: "Each teammate needs a different email." };
      mates = rows;
      headers.push("Team size"); values.push(String(rows.length + 1));
      for (let i = 0; i < max; i++) {
        headers.push(`Teammate ${i + 1} name`, `Teammate ${i + 1} email`);
        values.push(rows[i] ? rows[i].name : "", rows[i] ? rows[i].email : "");
        if (rows[i]) pairs.push([`Teammate ${i + 1}`, `${rows[i].name} <${rows[i].email}>`]);
      }
      continue;
    }
    if (!show) { headers.push(f.l); values.push(""); continue; }
    let v = "";
    if (f.t === "chips" || f.t === "choice") {
      let got = picked(f.n);
      if (f.o) got = got.filter((x, i, a) => f.o.some(o => o[0] === x) && a.indexOf(x) === i);
      else got = got.map(x => clean(x, 60));
      if (f.t === "choice") got = got.slice(0, 1);
      if (f.req && !got.length) return { error: `Please answer: ${f.l}` };
      v = got.map(x => stripTags((f.o && (f.o.find(o => o[0] === x) || [])[1]) || x)).join(", ");
    } else if (f.t === "check") {
      if (f.req && d[f.n] !== true) return { error: `Please confirm: ${f.l}` };
      v = d[f.n] === true ? "Yes" : "No";
    } else if (f.t === "agree") {
      if (d[f.n] !== true) return { error: `Please accept the ${proj.agree.title.toLowerCase()}.` };
      headers.push(proj.agree.title); values.push(`Accepted (${proj.agree.id})`);
      pairs.push([proj.agree.title, `Accepted (${proj.agree.id})`]);
      continue;
    } else {
      v = clean(d[f.n], f.max || 500);
      if (f.req && !v) return { error: `Please fill in: ${f.l}` };
      if (v && f.t === "email") { v = v.toLowerCase(); if (!EMAIL.test(v)) return { error: "Please enter a valid email address." }; }
      if (v && f.t === "url" && !URL_RE.test(v)) { if (f.req) return { error: `Please give a full link for: ${f.l}` }; v = ""; }
    }
    headers.push(f.l); values.push(v);
    if (v && v !== "No") pairs.push([f.l, v]);
  }
  const name = clean(d.name, 100), email = clean(d.email, 160).toLowerCase();
  if (kind !== "submit" && name.length < 2) return { error: "Please enter your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  /* the typed signature must be the applicant's own name */
  if (kind === "apply" && proj && proj.agree && norm(d.sign) !== norm(name)) return { error: "To sign, type your full name exactly as above." };
  return { headers, values, pairs, name, email, mates };
}

const MESSAGES = {
  not_found: "We couldn’t find that application ID for this problem. Check the ID in your acceptance email.",
  email_mismatch: "That email isn’t on this application. Use the email you or your team leader applied with.",
  not_accepted: "This application hasn’t been accepted yet, so it can’t take a submission. If that looks wrong, write to " + SITE.email + ".",
};

async function handlePost({ request, env }) {
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ ok: false, error: "Bad request" }, 415);
  const raw = await request.text();
  if (raw.length > 30000) return json({ ok: false, error: "Too large" }, 413);
  let d; try { d = JSON.parse(raw); } catch { return json({ ok: false, error: "Bad request" }, 400); }
  if (!d || typeof d !== "object") return json({ ok: false, error: "Bad request" }, 400);
  const kind = String(d.kind || "");
  if (!FORMS[kind]) return json({ ok: false, error: "Unknown form." }, 400);

  /* project forms must name a real project, and applications only while it is open */
  let proj = null;
  if (kind === "apply" || kind === "submit") {
    proj = PROJECTS[clean(d.slug, 60)];
    if (!proj) return json({ ok: false, error: "Unknown project." }, 400);
    if (kind === "apply" && !projectOpen(proj)) return json({ ok: false, error: "Applications for this problem are closed." }, 400);
  }

  /* bots fill the hidden field, or send faster than a person can type: pretend success, save nothing */
  if (d.website) return json({ ok: true });
  if (Number(d.t) > 0 && Number(d.t) < 2500) return json({ ok: true });

  const v = validate(kind, d, proj);
  if (v.error) return json({ ok: false, error: v.error }, 400);
  let appid = "";
  if (kind === "submit") { appid = clean(d.appid, 12).toUpperCase(); if (!ID_RE.test(appid) || !appid.startsWith(proj.code + "-")) return json({ ok: false, error: MESSAGES.not_found }, 400); }

  /* A failed or missing spam check never throws a real person away: the entry is saved and marked "Failed",
     and its alert email says "unverified", so the team can glance at it before replying. */
  let check = "Not set up";
  if (env.TURNSTILE_SECRET) {
    check = (await turnstileOk(clean(d.ts, 4000), env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"))) ? "Passed" : "Failed";
  }
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_SECRET) return json({ ok: false, error: "Form is not set up yet." }, 503);

  const source = clean(d.ref, 40) || (/[?&]ref=([\w-]{1,40})/.exec(String(d.page || "")) || [])[1] || "";
  const country = (request.cf && request.cf.country) || "";
  const flagged = check === "Failed";
  const id = kind === "apply" ? newId(proj.code) : "";
  const tab = kind === "apply" ? `${proj.short} applications` : FORMS[kind].sheet;
  const pre = kind === "apply" ? [["Application ID", id]] : kind === "submit" ? [["Problem", proj.short], ["Application ID", appid]] : [];
  const payload = {
    secret: env.SHEET_SECRET,
    action: kind === "submit" ? "submit" : "row",
    sheet: tab,
    title: kind === "apply" ? `${proj.short}: new application` : kind === "submit" ? `${proj.short}: new submission` : FORMS[kind].title,
    headers: [...pre.map(x => x[0]), ...v.headers, "Source", "Country (detected)", "Page", "Spam check"],
    values: [...pre.map(x => x[1]), ...v.values, source, country, clean(d.page, 200), check],
    pairs: [...pre, ...v.pairs, ...(flagged ? [["Spam check", "Failed: check this looks genuine before replying"]] : [])],
    name: flagged ? v.name + " (unverified)" : v.name, email: v.email,
  };
  if (kind === "apply") {
    payload.app = {
      id, problem: proj.short, project: proj.title, teamname: clean(d.teamname, 60), mates: v.mates,
      emailCols: ["Email", "Teammate 1 email", "Teammate 2 email"], otherSheets: Object.values(PROJECTS).filter(p => p !== proj).map(p => `${p.short} applications`),
      agree: proj.agree ? { id: proj.agree.id, title: proj.agree.title, text: proj.agree.text } : null,
      page: SITE.url + "/research/" + proj.slug + "/",
    };
  }
  if (kind === "submit") payload.sub = { appid, appSheet: `${proj.short} applications`, email: v.email };
  if (!flagged) payload.ack = {
    subject: kind === "apply" ? `Got it! You’ve applied for ${proj.short} (${id})` : kind === "submit" ? `Submission received: ${proj.short} (${appid})` : "Welcome to Clean Energy Forum",
    first: (v.name || "").split(/\s+/)[0] || "there",
    text: kind === "apply" ? `You’ve applied for ${proj.short}: “${proj.title}”. Your application ID is ${id}. We’ll reply by ${ROUND.replyByText}.` : FORMS[kind].done || "Thank you. We have your details.",
    steps: kind === "apply" ? [] : FORMS[kind].next || [],
    whatsapp: kind === "apply" || kind === "submit" ? "" : SITE.whatsapp, site: SITE.url, contact: SITE.email,
    agree: kind === "apply" && proj.agree ? proj.agree : null,
    starter: kind === "apply" ? ROUND.starter || "" : "",
  };
  try {
    const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), redirect: "follow" });
    let j = {}; try { j = JSON.parse(await r.text()); } catch {}
    if (j && j.ok === false && MESSAGES[j.code]) return json({ ok: false, error: MESSAGES[j.code] }, 400);
    if (!r.ok || !j.ok) return json({ ok: false, error: "Could not save. Please try again." }, 502);
  } catch { return json({ ok: false, error: "Could not save. Please try again." }, 502); }
  return json({ ok: true, ...(id ? { id } : {}) });
}

export function onRequest(context) {
  if (context.request.method === "POST") return handlePost(context);
  return json({ ok: false, error: "Method not allowed" }, 405);
}
