/* Tests the Cloudflare form function (functions/api/join.js) with a fake Google Sheet and fake Turnstile.
   Run: node tests/fn.test.mjs (after python3 build.py, which writes lib/forms.gen.js) */
import { onRequest, newId, newKey, projectOpen } from "../functions/api/join.js";
import { PROJECTS } from "../lib/forms.gen.js";
let calls = [], sheetReply = { ok: true }, tsReply = { success: true };
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return new Response(JSON.stringify(String(url).includes("turnstile") ? tsReply : sheetReply)); };
const env = { SHEET_WEBHOOK_URL: "https://script.example/exec", SHEET_SECRET: "s3cret" };
const req = (body, e = {}, method = "POST", ct = "application/json") => ({ request: new Request("https://x/api/join", { method, headers: { "Content-Type": ct }, body: method === "POST" ? (typeof body === "string" ? body : JSON.stringify(body)) : undefined }), env: { ...env, ...e } });
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("FAIL", m)); };
const sent = () => JSON.parse(calls.at(-1).opt.body);
const col = (b, h) => b.values[b.headers.indexOf(h)];
async function run(name, ctx, exp, check) { calls = []; const r = await onRequest(ctx); const j = await r.json(); ok(r.status === exp, `${name}: ${r.status} ${JSON.stringify(j)}`); if (check && r.status === exp) check(j); return j; }
const T = 9000;

/* projects are open now in the test only if their deadline is in the future; force it for the tests */
for (const p of Object.values(PROJECTS)) p.deadline = "2099-01-01T00:00:00+05:30";

const community = { kind: "community", roles: ["student", "bogus"], name: "Asha Rao", email: "Asha@Example.com", wants: ["events"], about: "=cmd()", link: "javascript:alert(1)", updates: true, t: T };
const base = { kind: "apply", slug: "cool-roofs", name: "Ravi Kumar", email: "Ravi@X.in", phone: "+91 98", org: "PEC", year: "2nd year", team: "solo", why: "Heat matters", python: "bit", heard: "whatsapp", commit: true, terms: true, agree: true, sign: "ravi  kumar", t: T, ref: "qr" };
const team = { ...base, team: "team", teamname: "Albedo", mates: [{ name: "Riya", email: "Riya@x.in" }, { name: "Dev", email: "dev@x.in" }], leader: true };

// community still works
await run("community ok", req(community), 200, () => { const b = sent(); ok(b.sheet === "Members" && col(b, "I am") === "A student" && col(b, "Email") === "asha@example.com" && col(b, "LinkedIn or website") === "", "community row"); ok(b.ack.subject.includes("Welcome"), "community ack"); });

// applications
const j1 = await run("solo apply", req(base), 200, () => {
  const b = sent();
  ok(b.sheet === "Cool roofs applications" && b.action === "after" && JSON.parse(calls[0].opt.body).action === "row" && JSON.parse(calls[0].opt.body).defer === true, "saved first, then emails in a second call");
  ok(b.app.sign === "ravi  kumar" && b.app.signed && b.app.info.agree.text.length > 50, "signature and agreement for the PDF");
  ok(/^CR-[A-Z2-9]{4}$/.test(col(b, "Application ID")) && b.headers[0] === "Application ID", "application ID first");
  ok(col(b, "How are you applying?") === undefined && col(b, "Are you applying alone or as a team?") === "Just me" && col(b, "Team size") === "1" && col(b, "Teammate 1 email") === "", "solo team size 1");
  ok(col(b, "Confidentiality agreement") === "Accepted (P01-CONF-v3)", "agreement version recorded");
  ok(col(b, "Type your full name to sign") === "ravi  kumar", "signature recorded");
  ok(col(b, "Source") === "qr", "source");
  ok(b.app.info.agree.id === "P01-CONF-v3" && b.app.otherSheets[0] === "Clean air applications", "app info for sheet");
  ok(/^[a-z2-9]{20}$/.test(b.app.key) && b.app.welcome === true && !b.ack, "team key made, welcome on, no separate ack");
  ok(b.app.info.link === `https://cleanenergyforum.in/team/#${b.app.id}.${b.app.key}` && b.app.info.kickoff === "28 December 2026" && b.app.info.checkin === "10 January 2027" && b.app.info.final === "24 January 2027", "welcome info: link, dates");
});
ok(/^CR-/.test(j1.id || "") && /^[a-z2-9]{20}$/.test(j1.key || ""), "ID and key returned to the page");
await run("apply without why/built (optional)", req({ ...base, why: "", built: "" }), 200);
await run("team apply", req(team), 200, () => { const b = sent(); ok(col(b, "Team size") === "3" && col(b, "Teammate 2 email") === "dev@x.in" && col(b, "Teammate 1 email") === "riya@x.in", "teammate columns"); ok(b.app.mates.length === 2 && b.app.teamname === "Albedo", "mates for notices"); ok(col(b, "I’m applying for my whole team. Each teammate has read the rules and the agreement on this page and agrees to them, and they’re happy for me to share their names and emails.") === "Yes", "leader confirmation recorded"); });
await run("team of 4 refused (3rd mate dropped)", req({ ...team, mates: [...team.mates, { name: "X", email: "x@x.in" }] }), 200, () => ok(col(sent(), "Team size") === "3", "max 3 people"));
await run("team without leader tick", req({ ...team, leader: false }), 400);
await run("team without mates", req({ ...team, mates: [] }), 400);
await run("mate with bad email", req({ ...team, mates: [{ name: "Riya", email: "nope" }] }), 400);
await run("mate is yourself", req({ ...team, mates: [{ name: "Me", email: "ravi@x.in" }] }), 400);
await run("same mate twice", req({ ...team, mates: [{ name: "A", email: "a@x.in" }, { name: "B", email: "A@x.in" }] }), 400);
await run("no agreement", req({ ...base, agree: false }), 400);
await run("signature is not your name", req({ ...base, sign: "Someone Else" }), 400);
await run("no commitment", req({ ...base, commit: false }), 400);
await run("no python answer", req({ ...base, python: "" }), 400);
await run("unknown project", req({ ...base, slug: "made-up" }), 400);
await run("clean air: consent, no signature needed beyond name", req({ ...base, slug: "clean-air", sign: "Ravi Kumar" }), 200, () => { const b = sent(); ok(b.sheet === "Clean air applications" && /^CA-/.test(col(b, "Application ID")) && col(b, "Confidentiality and tester consent") === "Accepted (P02-CONF-v2)", "clean air row"); });
PROJECTS["cool-roofs"].deadline = "2020-01-01T00:00:00+05:30";
await run("after the deadline (server-side)", req(base), 400, () => { });
ok(projectOpen(PROJECTS["cool-roofs"]) === false && projectOpen(PROJECTS["clean-air"]) === true, "deadline helper");
PROJECTS["cool-roofs"].deadline = "2099-01-01T00:00:00+05:30";

// team page
const K = "abcdefghijkmnpqrstu23", KEY = K.slice(0, 20);
await run("team load with key", req({ kind: "team", id: "cr-ab2c", key: KEY }), 200, () => { const b = sent(); ok(b.action === "team_load" && b.id === "CR-AB2C" && b.key === KEY && b.sheet === "Cool roofs applications" && !b.login, "load payload"); });
sheetReply = { ok: true, team: { id: "CR-AB2C", key: KEY, mates: [] } };
await run("team load returns problem info", req({ kind: "team", id: "CR-AB2C", key: KEY }), 200, j => ok(j.team.slug === "cool-roofs" && j.team.privateRepo === true && j.team.short === "Cool roofs", "team + project"));
sheetReply = { ok: true };
await run("team sign-in with ID + email", req({ kind: "team", id: " cr-ab2c ", login: "Riya@X.in" }), 200, () => ok(sent().login === "riya@x.in" && !sent().key, "login payload"));
await run("team: short key refused before the sheet", req({ kind: "team", id: "CR-AB2C", key: "abc" }), 400, () => ok(calls.length === 0, "no call"));
await run("team: bad ID refused", req({ kind: "team", id: "XX-AB2C", key: KEY }), 400);
await run("team: email sign-in only opens the page", req({ kind: "checkin", id: "CR-AB2C", login: "riya@x.in", done: "a", next: "b" }), 400, () => ok(calls.length === 0, "no call"));
sheetReply = { ok: false, code: "no_match" }; const nm = await run("team: wrong email", req({ kind: "team", id: "CR-AB2C", login: "z@x.in" }), 400); ok(/don’t match/.test(nm.error), "friendly no-match");
sheetReply = { ok: false, code: "locked" }; const lk = await run("team: locked after many tries", req({ kind: "team", id: "CR-AB2C", login: "z@x.in" }), 400); ok(/Too many tries/.test(lk.error), "locked message");
sheetReply = { ok: false, code: "withdrawn" }; await run("team: withdrawn", req({ kind: "team", id: "CR-AB2C", key: KEY }), 400);
sheetReply = { ok: true };
const ci = { kind: "checkin", id: "CR-AB2C", key: KEY, did: "Found roofs", proof: "https://drive.example/p.pdf", table: "https://sheets.example/t", code: "https://github.com/x/y", stuck: "", t: T };
await run("check-in", req(ci), 200, () => { const b = sent(); ok(b.action === "checkin" && b.sheet === "Check-ins" && col(b, "What did your team do in the first two weeks?") === "Found roofs" && col(b, "Link to your progress PDF") === "https://drive.example/p.pdf" && col(b, "Application ID") === "CR-AB2C" && ["On time", "Late"].includes(col(b, "Timing")), "check-in row"); ok(b.link.endsWith("/team/#CR-AB2C." + KEY), "link for receipt"); });
await run("milestone: progress PDF required", req({ ...ci, proof: "" }), 400);
await run("milestone: cool roofs needs the 5-site table", req({ ...ci, table: "" }), 400);
await run("milestone: clean air needs the bot", req({ ...ci, id: "CA-AB2C", table: undefined }), 400);
await run("milestone: clean air ok", req({ ...ci, id: "CA-AB2C", table: undefined, bot: "t.me/x" }), 200);
{ const real = Date.now; Date.now = () => Date.parse("2027-01-11T00:00:00+05:30"); const lj = await run("milestone after the deadline refused", req(ci), 400); ok(/deadline has passed/.test(lj.error), "late milestone message"); Date.now = real; }
await run("check-in: wrong key never reaches a form", req({ ...ci, key: "x" }), 400);
const sub = { kind: "submit", id: "CR-AB2C", key: KEY, repo: "https://github.com/x/y", private: true, report: "https://drive.example/r.pdf", results: "https://sheets.example/r", video: "https://youtu.be/z", t: T };
await run("final submission", req(sub), 200, () => { const b = sent(); ok(b.action === "submit" && b.sheet === "Submissions" && b.appSheet === "Cool roofs applications" && col(b, "Problem") === "Cool roofs", "submit payload"); });
await run("final: private repo tick needed for P01", req({ ...sub, private: false }), 400);
await run("final: PDF report required", req({ ...sub, report: "" }), 400);
await run("final: cool roofs needs the results table", req({ ...sub, results: "" }), 400);
await run("final: clean air needs the bot, private tick too", req({ ...sub, id: "CA-AB2C", results: undefined, private: false }), 400);
await run("final: clean air ok", req({ ...sub, id: "CA-AB2C", results: undefined, bot: "t.me/cleanairbot" }), 200, () => ok(sent().appSheet === "Clean air applications" && col(sent(), "How to try your bot") === "t.me/cleanairbot" && col(sent(), "Link to your results table") === undefined, "clean air fields"));
await run("final: bad link", req({ ...sub, repo: "github" }), 400);
await run("final: video is optional", req({ ...sub, video: "" }), 200);
const te = { kind: "teamedit", id: "CR-AB2C", key: KEY, teamname: "Albedo", mates: [{ name: "Meera", email: "Meera@x.in" }], leader: true, t: T };
await run("team change", req(te), 200, () => { const b = sent(); ok(b.action === "team_update" && b.mates[0].email === "meera@x.in" && b.info.link.includes("CR-AB2C." + KEY) && b.otherSheets.length === 2, "team update payload"); });
await run("team change: no confirmation", req({ ...te, leader: false }), 400);
await run("team change: 3 mates cut to 2", req({ ...te, mates: [{ name: "A", email: "a@x.in" }, { name: "B", email: "b@x.in" }, { name: "C", email: "c@x.in" }] }), 200, () => ok(sent().mates.length === 2, "max 2"));
await run("team change: going solo is allowed", req({ ...te, mates: [] }), 200);
sheetReply = { ok: false, code: "taken" }; await run("team change: person already on another team", req(te), 400); sheetReply = { ok: true };
await run("lost link", req({ kind: "teamlink", email: "Riya@X.in", t: T }), 200, () => { const b = sent(); ok(b.action === "link" && b.email === "riya@x.in" && b.sheets.length === 2, "link payload"); });
sheetReply = { ok: false, code: "too_many" }; await run("lost link: rate limit still looks the same", req({ kind: "teamlink", email: "riya@x.in", t: T }), 200); sheetReply = { ok: true };
tsReply = { success: false }; await run("lost link: unverified still sent", req({ kind: "teamlink", email: "riya@x.in", ts: "t", t: T }, { TURNSTILE_SECRET: "k" }), 200, () => ok(sent().action === "link", "link sent")); tsReply = { success: true };
await run("team actions skip the spam check", req(ci, { TURNSTILE_SECRET: "k" }), 200, () => ok(!calls.some(c => String(c.url).includes("turnstile")), "no turnstile call"));
ok(new Set(Array.from({ length: 300 }, () => newKey())).size === 300 && /^[a-z2-9]{20}$/.test(newKey()), "keys are random");

// shared protections
{ calls = []; const r = await onRequest({ request: new Request("https://x/api/join", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://evil.example" }, body: JSON.stringify(base) }), env }); ok(r.status === 403 && calls.length === 0, "other websites can't post"); }
{ calls = []; const r = await onRequest({ request: new Request("https://x/api/join", { method: "POST", headers: { "Content-Type": "application/json", Origin: "https://cleanenergyforum.in" }, body: JSON.stringify(base) }), env }); ok(r.status === 200, "our own site can"); }
{ calls = []; let bg = null; const r = await onRequest({ request: new Request("https://x/api/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(base) }), env, waitUntil: p => { bg = p; } }); ok(r.status === 200 && bg, "answers after the save; emails carry on in the background"); await bg; ok(calls.length === 2, "background step ran"); }
await run("unknown form", req({ ...community, kind: "hack" }), 400);
await run("GET", req(null, {}, "GET"), 405);
await run("content type", req("x", {}, "POST", "text/plain"), 415);
await run("bad json", req("{nope"), 400);
await run("hidden field filled (autofill): still saved and welcomed, flagged", req({ ...base, hp: "https://x" }), 200, () => { const b = sent(); ok(b.app.welcome === true && /hidden field/.test(col(b, "Spam check")), "flagged only"); });
await run("very fast (remembered details): still saved and welcomed", req({ ...base, t: 900 }), 200, () => ok(sent().app.welcome === true, "saved"));
await run("too big", req("x".repeat(31000)), 413);
tsReply = { success: false }; await run("turnstile fails: saved, flagged", req({ ...base, ts: "t" }, { TURNSTILE_SECRET: "k" }), 200, () => { const b = sent(); ok(col(b, "Spam check") === "Failed" && b.name.endsWith("(unverified)") && b.app.welcome === true, "flagged, still welcomed"); });
tsReply = { success: true }; await run("turnstile ok", req({ ...base, ts: "t" }, { TURNSTILE_SECRET: "k" }), 200, () => ok(col(sent(), "Spam check") === "Passed", "passed"));
sheetReply = { ok: false }; await run("sheet down", req(base), 502); sheetReply = { ok: true };
await run("not configured", req(base, { SHEET_WEBHOOK_URL: "" }), 503);
ok(new Set(Array.from({ length: 300 }, () => newId("CR"))).size > 295, "IDs are random");
console.log(`fn tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
