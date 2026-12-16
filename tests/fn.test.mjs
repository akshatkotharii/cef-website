/* Tests the Cloudflare form function (functions/api/join.js) with a fake Google Sheet and fake Turnstile.
   Run: node tests/fn.test.mjs (after python3 build.py, which writes lib/forms.gen.js) */
import { onRequest, newId, projectOpen } from "../functions/api/join.js";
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
  ok(b.sheet === "Cool roofs applications" && b.action === "row", "tab per problem");
  ok(/^CR-[A-Z2-9]{4}$/.test(col(b, "Application ID")) && b.headers[0] === "Application ID", "application ID first");
  ok(col(b, "Team size") === "1" && col(b, "Teammate 1 email") === "", "solo team size 1");
  ok(col(b, "Confidentiality agreement") === "Accepted (P01-CONF-v1)", "agreement version recorded");
  ok(col(b, "Type your full name to sign") === "ravi  kumar", "signature recorded");
  ok(col(b, "Source") === "qr", "source");
  ok(b.app.agree.id === "P01-CONF-v1" && b.app.otherSheets[0] === "Clean air applications", "app info for sheet");
  ok(b.ack.subject.includes("CR-") && b.ack.agree && b.ack.text.includes("20 December 2026"), "ack has ID, agreement and reply-by");
});
ok(/^CR-/.test(j1.id || ""), "ID returned to the page");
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
await run("clean air: consent, no signature needed beyond name", req({ ...base, slug: "clean-air", sign: "Ravi Kumar" }), 200, () => { const b = sent(); ok(b.sheet === "Clean air applications" && /^CA-/.test(col(b, "Application ID")) && col(b, "Data use and tester consent") === "Accepted (P02-DATA-v1)", "clean air row"); });
PROJECTS["cool-roofs"].deadline = "2020-01-01T00:00:00+05:30";
await run("after the deadline (server-side)", req(base), 400, () => { });
ok(projectOpen(PROJECTS["cool-roofs"]) === false && projectOpen(PROJECTS["clean-air"]) === true, "deadline helper");
PROJECTS["cool-roofs"].deadline = "2099-01-01T00:00:00+05:30";

// submissions
const sub = { kind: "submit", slug: "cool-roofs", appid: "cr-ab2c", email: "Riya@x.in", repo: "https://github.com/x/y", private: true, writeup: "https://docs.example/w", video: "https://youtu.be/z", t: T };
await run("submission ok", req(sub), 200, () => { const b = sent(); ok(b.action === "submit" && b.sub.appid === "CR-AB2C" && b.sub.appSheet === "Cool roofs applications" && b.sheet === "Submissions", "submit payload"); ok(col(b, "Problem") === "Cool roofs", "problem column"); });
await run("submission: private repo tick needed for P01", req({ ...sub, private: false }), 400);
await run("submission: clean air has no private tick", req({ ...sub, slug: "clean-air", appid: "CA-AB2C", private: undefined }), 200);
await run("submission: ID for the other problem", req({ ...sub, appid: "CA-AB2C" }), 400);
await run("submission: bad link", req({ ...sub, repo: "github" }), 400);
sheetReply = { ok: false, code: "not_accepted" };
const nj = await run("submission: sheet says not accepted", req(sub), 400); ok(/hasn’t been accepted/.test(nj.error), "friendly message");
sheetReply = { ok: false, code: "email_mismatch" }; await run("submission: wrong email", req(sub), 400);
sheetReply = { ok: true };

// shared protections
await run("unknown form", req({ ...community, kind: "hack" }), 400);
await run("GET", req(null, {}, "GET"), 405);
await run("content type", req("x", {}, "POST", "text/plain"), 415);
await run("bad json", req("{nope"), 400);
await run("honeypot", req({ ...base, website: "x" }), 200, () => ok(calls.length === 0, "no save"));
await run("too fast", req({ ...base, t: 900 }), 200, () => ok(calls.length === 0, "no save"));
await run("too big", req("x".repeat(31000)), 413);
tsReply = { success: false }; await run("turnstile fails: saved, flagged", req({ ...base, ts: "t" }, { TURNSTILE_SECRET: "k" }), 200, () => { const b = sent(); ok(col(b, "Spam check") === "Failed" && b.name.endsWith("(unverified)") && !b.ack, "flagged, no auto email"); });
tsReply = { success: true }; await run("turnstile ok", req({ ...base, ts: "t" }, { TURNSTILE_SECRET: "k" }), 200, () => ok(col(sent(), "Spam check") === "Passed", "passed"));
sheetReply = { ok: false }; await run("sheet down", req(base), 502); sheetReply = { ok: true };
await run("not configured", req(base, { SHEET_WEBHOOK_URL: "" }), 503);
ok(new Set(Array.from({ length: 300 }, () => newId("CR"))).size > 295, "IDs are random");
console.log(`fn tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
