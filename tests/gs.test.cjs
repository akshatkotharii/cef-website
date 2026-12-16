/* Runs apps-script/Code.gs against an in-memory Google Sheet, to check saving, duplicates, submissions,
   teammate notices and the CEF email menu without touching a real sheet. Run: node tests/gs.test.cjs */
const vm = require("vm"), fs = require("fs");
let pass = 0, fail = 0; const ok = (c, m) => { c ? pass++ : (fail++, console.log("FAIL", m)); };

function makeSheet(name) {
  const g = [[]]; const sh = {
    name, g, rules: [], filter: null, frozen: [0, 0],
    getName: () => name,
    getLastRow: () => g.length > 1 || (g[0] && g[0].length) ? g.length : 0,
    getLastColumn: () => Math.max(0, ...Array.from(g, r => (r ? r.length : 0))),
    getMaxRows: () => 1000,
    getRange(r, c, nr = 1, nc = 1) {
      const R = {
        setValues(v) { v.forEach((row, i) => row.forEach((x, j) => { (g[r - 1 + i] = g[r - 1 + i] || [])[c - 1 + j] = x; })); return R; },
        setValue(x) { (g[r - 1] = g[r - 1] || [])[c - 1] = x; return R; },
        getValue() { return (g[r - 1] || [])[c - 1] ?? ""; },
        getValues() { const out = []; for (let i = 0; i < nr; i++) { const row = []; for (let j = 0; j < nc; j++) row.push((g[r - 1 + i] || [])[c - 1 + j] ?? ""); out.push(row); } return out; },
        getColumn: () => c,
        setFontWeight: () => R, setBackground: () => R, setFontColor: () => R, setVerticalAlignment: () => R, setWrap: () => R, setNumberFormat: () => R,
        setDataValidation(v) { sh.validation = v; return R; },
        createFilter() { sh.filter = { remove() { sh.filter = null; } }; return sh.filter; },
      };
      return R;
    },
    getDataRange() { return sh.getRange(1, 1, g.length, sh.getLastColumn()); },
    appendRow(r) { g.push(r.slice()); },
    setRowHeight() { }, setFrozenRows(n) { sh.frozen[0] = n; }, setFrozenColumns(n) { sh.frozen[1] = n; }, setColumnWidth() { },
    getConditionalFormatRules: () => sh.rules, setConditionalFormatRules(r) { sh.rules = r; },
    getFilter: () => sh.filter,
  };
  return sh;
}
const tabs = {}; let mails = [], alerts = [], uiAnswer = "YES", active = null;
const props = { SECRET: "s3cret", NOTIFY_EMAIL: "team@example.com", NOTIFY_SKIP: "Members", AUTO_REPLY: "on", REPLY_TO: "admin@cef.in" };
const ss = { getSheetByName: n => tabs[n] || null, insertSheet: n => (tabs[n] = makeSheet(n)), getUrl: () => "https://sheet", getSheets: () => Object.values(tabs), setActiveSheet: s => { active = s; } };
const ruleBuilder = () => { const b = { whenTextEqualTo: () => b, setBackground: () => b, setRanges(r) { b.r = r; return b; }, build: () => ({ getRanges: () => b.r }) }; return b; };
const ctx = {
  JSON, String, Object, Date, Math, Array,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k] }) },
  LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) },
  SpreadsheetApp: {
    getActiveSpreadsheet: () => ss,
    newDataValidation: () => { const b = { requireValueInList: l => (b.l = l, b), setAllowInvalid: () => b, build: () => ({ list: b.l }) }; return b; },
    newConditionalFormatRule: ruleBuilder,
    getUi: () => ({ alert: (t, m, btn) => { alerts.push(t + (m ? " " + m : "")); return btn ? uiAnswer : undefined; }, ButtonSet: { YES_NO: "yn" }, Button: { YES: "YES" }, createMenu: () => { const m = { addItem: () => m, addSeparator: () => m, addToUi: () => m }; return m; } }),
  },
  MailApp: { sendEmail: o => mails.push(o), getRemainingDailyQuota: () => 100 },
  ContentService: { MimeType: { JSON: "json" }, createTextOutput: s => ({ setMimeType: () => s }) },
  Utilities: { formatDate: () => "21 Dec" }, Session: { getScriptTimeZone: () => "Asia/Kolkata" },
};
vm.createContext(ctx); vm.runInContext(fs.readFileSync("apps-script/Code.gs", "utf8"), ctx);
const post = o => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(o) } }));
const H = ["Application ID", "Full name", "Email", "WhatsApp number", "Team name", "Team size", "Teammate 1 name", "Teammate 1 email", "Teammate 2 name", "Teammate 2 email", "Why this problem?", "Confidentiality agreement", "Source"];
const appRow = (id, name, email, mates = [], extra = {}) => ({
  secret: "s3cret", action: "row", sheet: "Cool roofs applications", title: "Cool roofs: new application", name, email,
  headers: H, values: [id, name, email, "+91 9", mates.length ? "Albedo" : "", String(mates.length + 1), mates[0]?.name || "", mates[0]?.email || "", mates[1]?.name || "", mates[1]?.email || "", "=SUM(1)", "Accepted (P01-CONF-v1)", "qr"],
  pairs: [["Application ID", id]],
  app: { id, problem: "Cool roofs", project: "6,000 cool roofs", teamname: mates.length ? "Albedo" : "", mates, emailCols: ["Email", "Teammate 1 email", "Teammate 2 email"], otherSheets: ["Clean air applications"], agree: { id: "P01-CONF-v1", title: "Confidentiality agreement", text: "Keep it secret." }, page: "https://cleanenergyforum.in/research/cool-roofs/" },
  ack: { subject: "Got it! " + id, first: name.split(" ")[0], text: "Applied", steps: [], whatsapp: "", site: "https://cleanenergyforum.in", contact: "admin@cleanenergyforum.in", agree: { id: "P01-CONF-v1", title: "Confidentiality agreement", text: "Keep it secret." } },
  ...extra,
});

// 1. bad secret
ok(post({ secret: "nope" }).ok === false, "rejects wrong secret");
// 2. team application
mails = [];
let r = post(appRow("CR-AAAA", "Ravi Kumar", "ravi@x.in", [{ name: "Riya", email: "riya@x.in" }, { name: "Dev", email: "dev@x.in" }]));
const T = tabs["Cool roofs applications"].g, hd = T[0], c = h => hd.indexOf(h);
ok(r.ok && r.id === "CR-AAAA", "team application saved");
ok(hd.slice(0, 5).join("|") === "Submitted|Status|Notes|Emails sent|Private data link", "base columns first");
ok(T[1][c("Status")] === "New" && T[1][c("Why this problem?")] === "'=SUM(1)" && T[1][c("Project page")].endsWith("/cool-roofs/"), "row values, formula guard, project page");
ok(mails.filter(m => m.subject.startsWith("[CEF")).length === 1, "team alert sent");
ok(mails.some(m => m.to === "ravi@x.in" && m.htmlBody.includes("Keep it secret.")), "applicant gets ack with agreement copy");
ok(mails.filter(m => m.subject.startsWith("You’re on a team")).map(m => m.to).sort().join() === "dev@x.in,riya@x.in", "both teammates notified");
ok(mails.some(m => m.to === "riya@x.in" && m.htmlBody.includes("reply to this email")), "teammate notice lets them opt out");
const sh = tabs["Cool roofs applications"];
ok(sh.validation && sh.validation.list.join() === "New,Shortlisted,Accepted,Not this time,Withdrawn", "status dropdown");
ok(sh.rules.length === 5 && sh.filter && sh.frozen.join() === "1,3", "colours, filter, frozen header");
// 3. duplicates: teammate applies on their own, and someone applies to both problems
post(appRow("CR-BBBB", "Riya S", "riya@x.in"));
ok(String(T[2][c("Notes")]).includes("Same person as CR-AAAA") && String(T[1][c("Notes")]).includes("Same person as CR-BBBB"), "duplicate flagged on both rows");
post({ ...appRow("CA-CCCC", "Ravi Kumar", "ravi@x.in"), sheet: "Clean air applications", app: { ...appRow("CA-CCCC", "Ravi Kumar", "ravi@x.in").app, id: "CA-CCCC", otherSheets: ["Cool roofs applications"] } });
ok(String(tabs["Clean air applications"].g[1][tabs["Clean air applications"].g[0].indexOf("Notes")]).includes("Also applied to Cool roofs as CR-AAAA") && String(T[1][c("Notes")]).includes("Also applied to Clean air as CA-CCCC"), "cross-problem flagged both ways");
// 4. submissions: only accepted, only listed emails
const sub = (id, email) => post({ secret: "s3cret", action: "submit", sheet: "Submissions", title: "Cool roofs: new submission", name: "", email, headers: ["Problem", "Application ID", "Code repository link"], values: ["Cool roofs", id, "https://github.com/x/y"], pairs: [], sub: { appid: id, appSheet: "Cool roofs applications", email }, ack: { subject: "Submission received", first: "there", text: "ok", site: "s" } });
ok(sub("CR-ZZZZ", "ravi@x.in").code === "not_found", "unknown ID refused");
ok(sub("CR-AAAA", "stranger@x.in").code === "email_mismatch", "email not on the application refused");
ok(sub("CR-AAAA", "riya@x.in").code === "not_accepted", "not accepted yet refused");
T[1][c("Status")] = "Accepted";
ok(sub("CR-AAAA", "riya@x.in").ok === true, "teammate of accepted team can submit");
sub("CR-AAAA", "ravi@x.in");
const S = tabs["Submissions"].g, sc = h => S[0].indexOf(h);
ok(S.length === 3 && S[2][sc("Team")] === "Albedo" && S[2][sc("Lead applicant")] === "Ravi Kumar", "submission row has team and lead");
ok(String(S[2][sc("Notes")]).includes("Resubmission") && String(S[1][sc("Notes")]).includes("Replaced"), "resubmission marked");
// 5. CEF menu: acceptance emails
mails = []; alerts = [];
T[1][c("Private data link")] = "https://drive.example/team-albedo";
ctx.sendAccepted();
const acc = mails.find(m => m.subject.startsWith("You’re in"));
ok(acc && acc.to === "ravi@x.in" && acc.cc === "riya@x.in,dev@x.in", "acceptance to lead, teammates copied");
ok(acc && acc.htmlBody.includes("drive.example/team-albedo") && acc.htmlBody.includes("/research/cool-roofs/submit/") && acc.htmlBody.includes("21 December 2026"), "acceptance fills data link, submit link and kick-off");
ok(String(T[1][c("Emails sent")]).startsWith("acceptance"), "row marked as emailed");
mails = []; ctx.sendAccepted();
ok(mails.length === 0 && alerts.some(a => a.startsWith("Nobody to email")), "never sends twice");
T[2][c("Status")] = "Not this time"; mails = []; ctx.sendDeclined();
ok(mails.length === 1 && mails[0].to === "riya@x.in" && mails[0].subject.includes("About your application"), "not-this-time email");
uiAnswer = "NO"; mails = []; ctx.sendReminders();
ok(mails.length === 0, "cancel sends nothing"); uiAnswer = "YES"; ctx.sendReminders();
ok(mails.length === 1 && mails[0].subject.startsWith("One week to go"), "week-4 reminder");
// 6. other forms still work (community tab, alert skipped by NOTIFY_SKIP)
mails = [];
post({ secret: "s3cret", sheet: "Members", title: "Join", name: "Asha", email: "asha@x.in", headers: ["Full name"], values: ["Asha"], pairs: [], ack: { subject: "Welcome", first: "Asha", text: "Hi", site: "s" } });
ok(tabs.Members.g[0].slice(0, 3).join() === "Submitted,Status,Notes" && mails.length === 1 && mails[0].to === "asha@x.in", "members tab, no alert, welcome email");
console.log(`gs tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
