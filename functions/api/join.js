/* Clean Energy Forum: form backend (Cloudflare Pages Function at /api/join).
   Handles every form on the site: community, mentor, partner and supporter sign-ups, project applications
   and everything on a team's private team page (load the page, change teammates, week 2 check-in, final submission,
   and "email me my link"). A team page is opened with the application ID plus a long random key that only the team
   gets, by email. It checks each answer against the same form definitions the page uses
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
const KEY_RE = /^[a-z0-9]{20}$/;
const TEAM_KINDS = ["team", "teamedit", "checkin", "submit"];   /* need the team key */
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

/* The secret half of a team page link: 20 random characters (about 100 bits), so it cannot be guessed. */
export function newKey() {
  const A = "abcdefghijkmnpqrstuvwxyz23456789", b = new Uint8Array(20);
  crypto.getRandomValues(b);
  return [...b].map(x => A[x % A.length]).join("");
}
export const projectOf = id => Object.values(PROJECTS).find(p => p.code === String(id).slice(0, 2)) || null;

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
      v = got.map(x => stripTags((f.o && (f.o.find(o => o[0] === x) || [])[1]) || x).split("|")[0]).join(", ");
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
  const asks = n => form.fields.some(f => f.n === n);
  if (asks("name") && name.length < 2) return { error: "Please enter your name." };
  if (asks("email") && !EMAIL.test(email)) return { error: "Please enter a valid email address." };
  /* the typed signature must be the applicant's own name */
  if (kind === "apply" && proj && proj.agree && norm(d.sign) !== norm(name)) return { error: "To sign, type your full name exactly as above." };
  return { headers, values, pairs, name, email, mates };
}

const MESSAGES = {
  no_match: "That application ID and email don’t match. Use the ID from your welcome email and the email you or your team applied with.",
  locked: "Too many tries. Please wait 10 minutes, or ask for your link by email below.",
  bad_key: "This team page link doesn’t work. Use the link in your welcome email, or ask for it again below.",
  withdrawn: "This application has been withdrawn. If that looks wrong, write to " + SITE.email + ".",
  taken: "One of those emails is already on another team. Each person can be on one team only.",
  too_many: "We just sent a link. Please check your inbox and spam folder, or try again in 10 minutes.",
  dropped: "Your team was dropped because the week 2 milestone wasn’t handed in on time.",
  no_checkin: "Hand in your week 2 milestone first. The final submission opens after it.",
  closed: "This can’t be changed any more: the final deadline has passed. Write to " + SITE.email + " if you need help.",
};

const ALLOWED_ORIGINS = [SITE.url, "https://www.cleanenergyforum.in", "http://localhost:8080"];

async function handlePost({ request, env, waitUntil }) {
  /* only this website's own pages may send forms (blocks other sites posting on a visitor's behalf) */
  const origin = request.headers.get("Origin");
  if (origin && !ALLOWED_ORIGINS.includes(origin) && !/\.pages\.dev$/.test(new URL(origin).hostname)) return json({ ok: false, error: "Bad request" }, 403);
  if (!(request.headers.get("Content-Type") || "").includes("application/json")) return json({ ok: false, error: "Bad request" }, 415);
  const raw = await request.text();
  if (raw.length > 30000) return json({ ok: false, error: "Too large" }, 413);
  let d; try { d = JSON.parse(raw); } catch { return json({ ok: false, error: "Bad request" }, 400); }
  if (!d || typeof d !== "object") return json({ ok: false, error: "Bad request" }, 400);
  const kind = String(d.kind || "");
  if (!FORMS[kind] && kind !== "team") return json({ ok: false, error: "Unknown form." }, 400);

  /* team page requests: the ID says which problem, the key proves it's the team */
  let proj = null, id = "", key = "";
  if (TEAM_KINDS.includes(kind)) {
    id = clean(d.id, 12).toUpperCase().replace(/\s+/g, ""); key = clean(d.key, 40).toLowerCase();
    proj = projectOf(id);
    /* sign in with the key from the emailed link, or (opening the page only) with ID + a team member's email */
    const login = kind === "team" && !key ? clean(d.login, 160).toLowerCase() : "";
    if (!ID_RE.test(id) || !proj) return json({ ok: false, error: login ? MESSAGES.no_match : MESSAGES.bad_key }, 400);
    if (login ? !EMAIL.test(login) : !KEY_RE.test(key)) return json({ ok: false, error: login ? MESSAGES.no_match : MESSAGES.bad_key }, 400);
    d.__login = login;
  } else if (kind === "apply") {
    proj = PROJECTS[clean(d.slug, 60)];
    if (!proj) return json({ ok: false, error: "Unknown project." }, 400);
    if (!projectOpen(proj)) return json({ ok: false, error: "Applications for this problem are closed." }, 400);
  } else if (!FORMS[kind]) return json({ ok: false, error: "Unknown form." }, 400);
  if (!env.SHEET_WEBHOOK_URL || !env.SHEET_SECRET) return json({ ok: false, error: "Form is not set up yet." }, 503);
  const appSheet = proj ? `${proj.short} applications` : "";
  const send = async payload => {
    try {
      const r = await fetch(env.SHEET_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ secret: env.SHEET_SECRET, ...payload }), redirect: "follow" });
      let j = {}; try { j = JSON.parse(await r.text()); } catch {}
      if (j && j.ok === false && MESSAGES[j.code]) return [json({ ok: false, error: MESSAGES[j.code] }, 400), j];
      if (!r.ok || !j.ok) return [json({ ok: false, error: "Could not save. Please try again." }, 502), j];
      return [null, j];
    } catch { return [json({ ok: false, error: "Could not save. Please try again." }, 502), {}]; }
  };

  /* opening the team page: no form, just read the team's row */
  if (kind === "team") {
    const [err, j] = await send({ action: "team_load", id, key, login: d.__login, sheet: appSheet });
    if (err) return err;
    return json({ ok: true, team: { ...j.team, slug: proj.slug, short: proj.short, title: proj.title, privateRepo: !!proj.privateRepo, needsMilestone: true, needsResults: !!proj.needsResults, needsBot: !!proj.needsBot } });
  }

  /* The hidden field and a very fast send only mark the entry, never drop it: browser autofill can fill the hidden
     field, and remembered details let a real person send within a second or two. */
  const trap = !!(d.hp || d.website) || (Number(d.t) > 0 && Number(d.t) < 1500);

  const v = validate(kind, d, proj);
  if (v.error) return json({ ok: false, error: v.error }, 400);

  /* A failed or missing spam check never throws a real person away (it fails for some real browsers and networks):
     the entry is saved, marked "Failed" and still gets its emails; the team alert says "unverified" so it can be checked.
     Bots are stopped by the hidden field and the timing check above, and email sending is rate-limited in Apps Script. Team page actions are already
     proven by the key, so they skip it. */
  let check = "Not set up";
  if (env.TURNSTILE_SECRET && !TEAM_KINDS.includes(kind)) {
    check = (await turnstileOk(clean(d.ts, 4000), env.TURNSTILE_SECRET, request.headers.get("CF-Connecting-IP"))) ? "Passed" : "Failed";
  }
  const flagged = check === "Failed" || trap;
  if (trap) check = check + " (sent very fast or hidden field filled)";
  const teamUrl = (i, k) => `${SITE.url}/team/#${i}.${k}`;

  if (kind === "teamlink") {
    const [err] = await send({ action: "link", email: v.email, sheets: Object.values(PROJECTS).map(p => `${p.short} applications`), site: SITE.url, contact: SITE.email });
    return err && err.status === 502 ? err : json({ ok: true });   /* same answer whether or not the email exists */
  }
  if (kind === "teamedit") {
    if (Date.now() > Date.parse(ROUND.finalDue)) return json({ ok: false, error: MESSAGES.closed }, 400);
    const [err] = await send({ action: "team_update", id, key, sheet: appSheet, teamname: clean(d.teamname, 60), mates: v.mates,
      otherSheets: Object.values(PROJECTS).map(p => `${p.short} applications`), info: welcomeInfo(proj, id, key, teamUrl) });
    return err || json({ ok: true });
  }
  if (kind === "checkin" && Date.now() > Date.parse(ROUND.checkinDue)) return json({ ok: false, error: "The week 2 milestone deadline has passed. Late milestones can’t be accepted." }, 400);
  if (kind === "checkin" || kind === "submit") {
    const due = kind === "checkin" ? ROUND.checkinDue : ROUND.finalDue;
    const late = Date.now() > Date.parse(due) ? "Late" : "On time";
    const [err] = await send({ action: kind, id, key, sheet: FORMS[kind].sheet, appSheet, problem: proj.short,
      headers: ["Problem", "Application ID", ...v.headers, "Timing"], values: [proj.short, id, ...v.values, late],
      pairs: [["Problem", proj.short], ["Application ID", id], ...v.pairs, ["Timing", late]],
      title: kind === "checkin" ? `${proj.short}: week 2 check-in (${id})` : `${proj.short}: final submission (${id})`, link: teamUrl(id, key) });
    return err || json({ ok: true });
  }

  const source = clean(d.ref, 40) || (/[?&]ref=([\w-]{1,40})/.exec(String(d.page || "")) || [])[1] || "";
  const country = (request.cf && request.cf.country) || "";
  if (kind === "apply") { id = newId(proj.code); key = newKey(); }
  const tab = kind === "apply" ? appSheet : FORMS[kind].sheet;
  const pre = kind === "apply" ? [["Application ID", id]] : [];
  const payload = {
    action: "row",
    sheet: tab,
    title: kind === "apply" ? `${proj.short}: new application (${id})` : FORMS[kind].title,
    headers: [...pre.map(x => x[0]), ...v.headers, "Source", "Country (detected)", "Page", "Spam check"],
    values: [...pre.map(x => x[1]), ...v.values, source, country, clean(d.page, 200), check],
    pairs: [...pre, ...v.pairs, ...(flagged ? [["Spam check", "Failed: check this looks genuine"]] : [])],
    name: flagged ? v.name + " (unverified)" : v.name, email: v.email,
  };
  if (kind === "apply") {
    /* everyone who applies is in: Apps Script marks the row Accepted and emails every member their welcome */
    payload.app = {
      id, key, problem: proj.short, project: proj.title, teamname: clean(d.teamname, 60), mates: v.mates,
      emailCols: ["Email", "Teammate 1 email", "Teammate 2 email"], otherSheets: Object.values(PROJECTS).filter(p => p !== proj).map(p => `${p.short} applications`),
      page: SITE.url + "/research/" + proj.slug + "/", welcome: true, info: welcomeInfo(proj, id, key, teamUrl),
      sign: clean(d.sign, 100), signed: new Date().toISOString(), country, phone: clean(d.phone, 30), org: clean(d.org, 140),
    };
  } else if (!flagged) payload.ack = {
    subject: "Welcome to Clean Energy Forum",
    first: (v.name || "").split(/\s+/)[0] || "there",
    text: FORMS[kind].done || "Thank you. We have your details.",
    steps: FORMS[kind].next || [], whatsapp: SITE.whatsapp, site: SITE.url, contact: SITE.email,
  };
  /* Applications are saved first (fast), then the welcome emails, the alert and the signed agreement PDF are made
     after the person already sees their ID. If that second step fails, it is retried once and the row stays saved. */
  if (kind === "apply") {
    payload.defer = true; payload.ip = request.headers.get("CF-Connecting-IP") || "";
    const [err] = await send(payload);
    if (err) return err;
    const after = async () => { for (let i = 0; i < 2; i++) { const [e] = await send({ ...payload, defer: false, action: "after", ip: request.headers.get("CF-Connecting-IP") || "" }); if (!e) return; } };
    if (typeof waitUntil === "function") waitUntil(after()); else await after();
    return json({ ok: true, id, key });
  }
  const [err] = await send(payload);
  if (err) return err;
  return json({ ok: true, ...(id ? { id, key } : {}) });
}

/* What every welcome email needs to say, worked out here so the wording lives with the site. */
function welcomeInfo(proj, id, key, teamUrl) {
  return {
    id, problem: proj.short, project: proj.title, link: teamUrl(id, key), page: SITE.url + "/research/" + proj.slug + "/",
    kickoff: ROUND.kickoffText, checkin: ROUND.checkinText, final: ROUND.finalText, review: ROUND.reviewText,
    mentor: proj.mentor || "", data: "",
    agree: proj.agree ? { id: proj.agree.id, title: proj.agree.title, text: proj.agree.text } : null,
    starter: ROUND.starter || "", site: SITE.url, contact: SITE.email,
  };
}

export function onRequest(context) {
  if (context.request.method === "POST") return handlePost(context);
  return json({ ok: false, error: "Method not allowed" }, 405);
}
