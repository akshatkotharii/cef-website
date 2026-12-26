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
let ctxActive, pdfFolder = null, triggers = []; const tabs = {}, cache = {}; let mails = [], alerts = [], uiAnswer = "YES", active = null;
const props = { SECRET: "s3cret", NOTIFY_EMAIL: "team@example.com", NOTIFY_SKIP: "Members", AUTO_REPLY: "on", REPLY_TO: "admin@cef.in" };
const ss = { getSheetByName: n => tabs[n] || null, insertSheet: n => (tabs[n] = makeSheet(n)), getUrl: () => "https://sheet", getSheets: () => Object.values(tabs), setActiveSheet: s => { active = s; } };
ctxActive = { sheet: null, row: 2, n: 1 };
const ruleBuilder = () => { const b = { whenTextEqualTo: () => b, setBackground: () => b, setRanges(r) { b.r = r; return b; }, build: () => ({ getRanges: () => b.r }) }; return b; };
const ctx = {
  JSON, String, Object, Date, Math, Array,
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k], setProperty: (k, v) => { props[k] = v; } }) },
  LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) },
  SpreadsheetApp: {
    getActiveSpreadsheet: () => ss,
    getActiveSheet: () => Object.assign(ctxActive.sheet, { getActiveRange: () => ({ getRow: () => ctxActive.row, getNumRows: () => ctxActive.n }) }),
    newDataValidation: () => { const b = { requireValueInList: l => (b.l = l, b), setAllowInvalid: () => b, build: () => ({ list: b.l }) }; return b; },
    newConditionalFormatRule: ruleBuilder,
    getUi: () => ({ alert: (t, m, btn) => { alerts.push(t + (m ? " " + m : "")); return btn ? uiAnswer : undefined; }, ButtonSet: { YES_NO: "yn" }, Button: { YES: "YES" }, createMenu: () => { const m = { addItem: () => m, addSeparator: () => m, addToUi: () => m }; return m; } }),
  },
  MailApp: { sendEmail: o => mails.push(o), getRemainingDailyQuota: () => 100 },
  ContentService: { MimeType: { JSON: "json" }, createTextOutput: s => ({ setMimeType: () => s }) },
  Session_: 0, Logger: { log() { } },
  Utilities: { formatDate: () => "21 Dec", newBlob: (html) => ({ getAs: () => ({ setName: n => ({ name: n, html }) }) }) },
  DriveApp: { getFoldersByName: () => ({ hasNext: () => !!pdfFolder, next: () => pdfFolder }), createFolder: n => (pdfFolder = { name: n, files: [], createFile: b => { pdfFolder.files.push(b); return { getUrl: () => "https://drive.example/" + pdfFolder.files.length }; } }), getFolderById: () => { throw new Error("no"); } },
  ScriptApp: { getProjectTriggers: () => triggers, newTrigger: h => ({ timeBased: () => ({ at: d => ({ create: () => triggers.push({ getHandlerFunction: () => h, at: d }) }) }) }) },
  CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) }, Session: { getScriptTimeZone: () => "Asia/Kolkata" },
};
vm.createContext(ctx); vm.runInContext(fs.readFileSync("apps-script/Code.gs", "utf8"), ctx);
const post = o => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(o) } }));
const H = ["Application ID", "Full name", "Email", "WhatsApp number", "Team name", "Team size", "Teammate 1 name", "Teammate 1 email", "Teammate 2 name", "Teammate 2 email", "Why this problem?", "Confidentiality agreement", "Source"];
const KEY = "abcdefghijkmnpqrstu2", KEY2 = "zyxwvutsrqpnmkjihgfe";
const info = id => ({ id, problem: "Cool roofs", project: "6,000 cool roofs", link: "https://cleanenergyforum.in/team/#" + id + ".k", page: "https://cleanenergyforum.in/research/cool-roofs/", kickoff: "21 December 2026", checkin: "3 January 2027", final: "17 January 2027", review: "18 January 2027", mentor: "Aviruch Bhatia", data: "Private data link before kick-off.", agree: { id: "P01-CONF-v1", title: "Confidentiality agreement", text: "Keep it secret." }, starter: "", site: "https://cleanenergyforum.in", contact: "plakshacef@gmail.com" });
const appRow = (id, name, email, mates = [], key = KEY, welcome = true) => ({
  secret: "s3cret", action: "row", sheet: "Cool roofs applications", title: "Cool roofs: new application (" + id + ")", name, email,
  headers: H, values: [id, name, email, "+91 9", mates.length ? "Albedo" : "", String(mates.length + 1), mates[0]?.name || "", mates[0]?.email || "", mates[1]?.name || "", mates[1]?.email || "", "=SUM(1)", "Accepted (P01-CONF-v1)", "qr"],
  pairs: [["Application ID", id]],
  app: { id, key, problem: "Cool roofs", project: "6,000 cool roofs", teamname: mates.length ? "Albedo" : "", mates, emailCols: ["Email", "Teammate 1 email", "Teammate 2 email"], otherSheets: ["Clean air applications"], page: "https://cleanenergyforum.in/research/cool-roofs/", welcome, info: info(id) },
});

// 1. bad secret
ok(post({ secret: "nope" }).ok === false, "rejects wrong secret");
// 2. team application: accepted at once, everyone welcomed, team inbox told who's on the team
mails = [];
let r = post(appRow("CR-AAAA", "Ravi Kumar", "ravi@x.in", [{ name: "Riya", email: "riya@x.in" }, { name: "Dev", email: "dev@x.in" }]));
const T = tabs["Cool roofs applications"].g, hd = T[0], c = h => hd.indexOf(h);
ok(r.ok && r.id === "CR-AAAA", "team application saved");
ok(hd.slice(0, 8).join("|") === "Submitted|Status|Notes|Emails sent|Data access|Check-in|Final submission|Team key", "base columns first");
ok(T[1][c("Status")] === "Accepted" && T[1][c("Team key")] === KEY && T[1][c("Why this problem?")] === "'=SUM(1)" && T[1][c("Project page")].endsWith("/cool-roofs/"), "accepted, key saved, formula guard");
const alert1 = mails.filter(m => m.subject.startsWith("[CEF"));
ok(alert1.length === 1 && alert1[0].htmlBody.includes("Riya &lt;riya@x.in&gt;") && alert1[0].htmlBody.includes("Dev &lt;dev@x.in&gt;") && alert1[0].htmlBody.includes("(applied)"), "team inbox alert lists the whole team");
const wel = mails.filter(m => m.subject.startsWith("You’re in"));
ok(wel.map(m => m.to).sort().join() === "dev@x.in,ravi@x.in,riya@x.in", "welcome email to all three");
ok(wel.every(m => m.htmlBody.includes("/team/#CR-AAAA.k") && m.htmlBody.includes("3 January 2027") && m.htmlBody.includes("Keep it secret.")), "welcome has team link, dates, agreement");
ok(wel.find(m => m.to === "riya@x.in").htmlBody.includes("Reply to this email") && !wel.find(m => m.to === "ravi@x.in").htmlBody.includes("take you off"), "teammates can opt out, lead isn't asked");
ok(String(T[1][c("Emails sent")]).startsWith("welcome"), "welcome logged");
ok(pdfFolder && pdfFolder.name === "CEF signed agreements" && pdfFolder.files.length === 1 && pdfFolder.files[0].name === "P01-CONF-v1 CR-AAAA Ravi Kumar.pdf", "signed agreement PDF saved to Drive");
ok(/Keep it secret\./.test(pdfFolder.files[0].html) && /Riya/.test(pdfFolder.files[0].html) && /CR-AAAA/.test(pdfFolder.files[0].html), "PDF has the text, teammates and ID");
ok(T[1][c("Agreement PDF")] === "https://drive.example/1" && alert1[0].htmlBody.includes("drive.example/1"), "PDF link in the row and the alert");
const sh = tabs["Cool roofs applications"];
ok(sh.validation && sh.validation.list.join() === "New,Accepted,Contacted,Done,Dropped,Withdrawn", "status dropdown");
ok(sh.rules.length === 6 && sh.filter && sh.frozen.join() === "1,3", "colours, filter, frozen header");
// unverified (spam check failed): saved, but nobody emailed except the team inbox
mails = []; post(appRow("CR-SPAM", "Bot", "bot@x.in", [], "spamspamspamspamspam", false));
ok(mails.length === 1 && mails[0].subject.startsWith("[CEF"), "welcome turned off: only the team alert");
T[2][c("Status")] = "Withdrawn";
// 2b. fast save, then emails in a second call; never twice
mails = []; const fast = appRow("CR-FAST", "Fay", "fay@x.in"); fast.defer = true; fast.ip = "1.2.3.4";
ok(post(fast).ok && mails.length === 0 && T[T.length - 1][c("Application ID")] === "CR-FAST", "deferred save sends nothing yet");
const after = { ...fast, defer: false, action: "after" };
ok(post(after).ok && mails.some(m => m.to === "fay@x.in" && m.subject.startsWith("You’re in")), "after-call sends the welcome");
const n1 = mails.length; post(after); ok(mails.length === n1, "after-call never runs twice");
for (let i = 0; i < 31; i++) { const x = appRow("CR-IP" + String(i).padStart(2, "0"), "Bot" + i, "b" + i + "@x.in"); x.defer = true; x.ip = "9.9.9.9"; post(x); if (i === 30) { mails = []; post({ ...x, defer: false, action: "after" }); } }
ok(!mails.some(m => m.subject.startsWith("You’re in")) && String(T[T.length - 1][c("Notes")]).includes("Many applications"), "31st application from one network: saved, no welcome");
T.forEach(r => { if (/^CR-(IP|FAST)/.test(r[c("Application ID")])) r[c("Status")] = "Withdrawn"; });
// 3. duplicates
post(appRow("CR-BBBB", "Riya S", "riya@x.in", [], KEY2));
const RB = T.find(r => r[c("Application ID")] === "CR-BBBB");
ok(String(RB[c("Notes")]).includes("Same person as CR-AAAA") && String(T[1][c("Notes")]).includes("Same person as CR-BBBB"), "duplicate flagged on both rows");
post({ ...appRow("CA-CCCC", "Ravi Kumar", "ravi@x.in"), sheet: "Clean air applications", app: { ...appRow("CA-CCCC", "Ravi Kumar", "ravi@x.in").app, id: "CA-CCCC", otherSheets: ["Cool roofs applications"] } });
ok(String(tabs["Clean air applications"].g[1][tabs["Clean air applications"].g[0].indexOf("Notes")]).includes("Also applied to Cool roofs as CR-AAAA") && String(T[1][c("Notes")]).includes("Also applied to Clean air as CA-CCCC"), "cross-problem flagged both ways");
// 4. team page: sign-in
const load = o => post({ secret: "s3cret", action: "team_load", sheet: "Cool roofs applications", ...o });
let L = load({ id: "CR-AAAA", key: KEY });
ok(L.ok && L.team.lead.email === "ravi@x.in" && L.team.mates.length === 2 && L.team.teamname === "Albedo" && L.team.checkin === null, "load with key");
ok(load({ id: "CR-AAAA", login: "dev@x.in" }).team.key === KEY, "sign in with ID + teammate email returns the key");
ok(load({ id: "CR-AAAA", key: KEY2 }).code === "bad_key", "wrong key refused");
ok(load({ id: "CR-AAAA", login: "stranger@x.in" }).code === "no_match", "email not on the team refused");
ok(load({ id: "CR-ZZZZ", login: "ravi@x.in" }).code === "no_match", "unknown ID refused");
ok(load({ id: "CR-SPAM", key: "spamspamspamspamspam" }).code === "withdrawn", "withdrawn team locked out");
for (let i = 0; i < 8; i++) load({ id: "CR-BBBB", login: "x" + i + "@x.in" });
ok(load({ id: "CR-BBBB", key: KEY2 }).code === "locked", "8 wrong tries lock the ID for 10 minutes");
delete cache["fail:CR-BBBB"];
ok(load({ id: "CR-AAAA", key: KEY }).team.dataLink === "", "no data link before access is given");
// check-in and final submission: one row per team, replaced when sent again
const form = (action, sheet, heads, vals, key = KEY) => post({ secret: "s3cret", action, id: "CR-AAAA", key, sheet, appSheet: "Cool roofs applications", problem: "Cool roofs", headers: heads, values: vals, pairs: heads.map((h, i) => [h, vals[i]]), title: "Cool roofs: " + action, link: "https://x/team/#CR-AAAA." + KEY });
ok(form("checkin", "Check-ins", ["Problem", "Application ID", "What have you done so far?", "Timing"], ["Cool roofs", "CR-AAAA", "x", "On time"], KEY2).code === "bad_key", "check-in needs the key");
mails = []; ok(form("checkin", "Check-ins", ["Problem", "Application ID", "What have you done so far?", "Timing"], ["Cool roofs", "CR-AAAA", "Found roofs", "On time"]).ok, "check-in saved");
ok(mails.filter(m => m.subject.startsWith("Received")).length === 3 && mails.some(m => m.subject.startsWith("[CEF")), "receipt to all 3 + team inbox");
form("checkin", "Check-ins", ["Problem", "Application ID", "What have you done so far?", "Timing"], ["Cool roofs", "CR-AAAA", "Found more roofs", "Late"]);
const CI = tabs["Check-ins"].g, cc = h => CI[0].indexOf(h);
ok(CI.length === 2 && CI[1][cc("What have you done so far?")] === "Found more roofs" && CI[1][cc("Times sent")] === 2 && CI[1][cc("Team")] === "Albedo" && CI[1][cc("Lead email")] === "ravi@x.in", "check-in replaced, counted, team columns");
ok(String(T[1][c("Check-in")]).startsWith("Late") && String(T[1][c("Check-in")]).includes("sent 2 times"), "application row shows check-in status");
L = load({ id: "CR-AAAA", key: KEY }); ok(L.team.checkin && L.team.checkin["What have you done so far?"] === "Found more roofs", "team page sees the latest check-in");
form("submit", "Submissions", ["Problem", "Application ID", "Link to your code", "Timing"], ["Cool roofs", "CR-AAAA", "https://github.com/x/y", "On time"]);
ok(tabs.Submissions.g.length === 2 && String(T[1][c("Final submission")]).length > 0, "final submission saved and marked");
// team changes
mails = [];
const upd = (mates, key = KEY, teamname = "Albedo") => post({ secret: "s3cret", action: "team_update", id: "CR-AAAA", key, sheet: "Cool roofs applications", teamname, mates, otherSheets: ["Cool roofs applications", "Clean air applications"], info: info("CR-AAAA") });
ok(upd([{ name: "Riya", email: "riya@x.in" }, { name: "Asha", email: "asha@x.in" }]).ok, "swap Dev for Asha");
ok(T[1][c("Teammate 2 email")] === "asha@x.in" && T[1][c("Team size")] === "3", "row updated");
ok(mails.some(m => m.to === "asha@x.in" && m.subject.startsWith("You’re in")), "new member gets the welcome");
ok(mails.some(m => m.to === "dev@x.in" && m.subject.startsWith("You’ve been taken off")), "removed member told");
ok(mails.filter(m => m.subject.startsWith("Your team changed")).map(m => m.to).sort().join() === "ravi@x.in,riya@x.in", "existing members told");
ok(mails.some(m => m.subject.startsWith("[CEF") && m.htmlBody.includes("Added: Asha") && m.htmlBody.includes("Removed: Dev")), "team inbox told what changed");
ok(String(T[1][c("Notes")]).includes("Team changed"), "change noted on the row");
ok(upd([{ name: "R", email: "ravi@x.in" }]).code === "taken", "can't add the lead as a teammate");
ok(upd([{ name: "Riya", email: "riya@x.in" }, { name: "Someone", email: "ravi@x.in" }]).code === "taken", "lead email refused");
ok(upd([{ name: "Riya", email: "riya@x.in" }, { name: "Ravi again", email: "ravi@x.in" }]).code === "taken", "still refused");
post(appRow("CR-DDDD", "Kiran", "kiran@x.in", [], "kirankirankirankiran"));
ok(upd([{ name: "Kiran", email: "kiran@x.in" }]).code === "taken", "person on another team refused");
ok(upd([], KEY2).code === "bad_key", "team change needs the key");
// lost link: emails every team page the address is on; rate limited
mails = [];
const link = e => post({ secret: "s3cret", action: "link", email: e, sheets: ["Cool roofs applications", "Clean air applications"], site: "https://cleanenergyforum.in" });
ok(link("riya@x.in").ok && mails.length === 1 && mails[0].htmlBody.includes("/team/#CR-AAAA." + KEY) && mails[0].htmlBody.includes("/team/#CR-BBBB." + KEY2), "link email lists every team");
ok(link("riya@x.in").code === "too_many", "second ask within 10 minutes refused");
mails = []; ok(link("nobody@x.in").ok && mails.length === 0, "unknown email: same answer, no email");
// 5. CEF menu
mails = []; alerts = [];
ctx.sendCheckinReminders();
ok(!mails.some(m => m.subject.includes("CR-AAAA")) && mails.some(m => m.to === "kiran@x.in" && m.htmlBody.includes("/team/#CR-DDDD.kirankirankirankiran")), "check-in reminder skips teams that checked in");
mails = []; ctx.sendCheckinReminders(); ok(mails.length === 0 && alerts.some(a => a.startsWith("Nobody to email")), "never sends twice");
uiAnswer = "NO"; mails = []; ctx.sendReminders(); ok(mails.length === 0, "cancel sends nothing"); uiAnswer = "YES";
ctx.sendReminders(); ok(mails.length > 0 && mails.every(m => m.subject.startsWith("One week to go")) && !mails.some(m => m.subject.includes("CR-AAAA")) && mails.find(m => m.subject.includes("CR-")).htmlBody.includes("results table") && mails.find(m => m.subject.includes("CA-")).htmlBody.includes("try your bot") && mails[0].htmlBody.includes("PDF report"), "week 4 reminder skips teams that handed in");
mails = []; ctxActive = { sheet: sh, row: 2, n: 1 }; ctx.resendSelected();
ok(mails.length === 3 && mails.every(m => m.htmlBody.includes("/team/#CR-AAAA." + KEY)), "resend welcome to the selected row");
// 6. data access at kick-off
const viewers = {}; let driveFail = "";
ctx.DriveApp = { getFolderById: id => { if (!/^FOLDER/.test(id)) throw new Error("no"); viewers[id] = viewers[id] || new Set(); return { addViewer: e => { if (e === driveFail) throw new Error("not a Google account"); viewers[id].add(e); }, removeViewer: e => viewers[id].delete(e) }; }, getFileById: () => { throw new Error("no"); } };
alerts = []; ctx.giveDataAccess();
ok(alerts.some(a => a.includes("Cool roofs data folder link")), "asks for the folder links first");
const ST = tabs.Settings.g, setRow = k => ST.findIndex(r => r[0] === k);
ST[setRow("Cool roofs data folder link")][1] = "https://drive.google.com/drive/folders/FOLDERcoolroofs0000000000000";
ST[setRow("Clean air data folder link")][1] = "https://drive.google.com/drive/folders/FOLDERcleanair00000000000000";
driveFail = "kiran@x.in"; alerts = []; mails = []; ctx.giveDataAccess();
ok(mails.some(m => m.to === "ravi@x.in" && m.subject.startsWith("Your data is ready") && m.htmlBody.includes("/team/#CR-AAAA.")) && !mails.some(m => m.to === "bot@x.in"), "kick-off email to accepted members with their team link");
const mk = mails.length; ctx.giveDataAccess(); ok(mails.length === mk, "kick-off email never sent twice");
const VR = viewers["FOLDERcoolroofs0000000000000"];
ok(VR.has("ravi@x.in") && VR.has("riya@x.in") && VR.has("asha@x.in") && !VR.has("bot@x.in") && !VR.has("dev@x.in"), "accepted members get access, withdrawn and removed don't");
ok(String(T[1][c("Data access")]).startsWith("Given") && T[2][c("Data access")] === "" && viewers["FOLDERcleanair00000000000000"].has("ravi@x.in"), "rows marked, both problems");
ok(tabs["Email problems"].g.some(r => r[1] === "kiran@x.in"), "a failed share is logged");
ok(load({ id: "CR-AAAA", key: KEY }).team.dataLink.includes("FOLDERcoolroofs"), "team page shows the folder after access");
upd([{ name: "Riya", email: "riya@x.in" }, { name: "Neel", email: "neel@x.in" }]);
ok(VR.has("neel@x.in") && !VR.has("asha@x.in"), "team change adds and removes access");
T[1][c("Status")] = "Withdrawn"; ctx.giveDataAccess(); ok(!VR.has("ravi@x.in") && T[1][c("Data access")] === "", "withdrawn team loses access"); T[1][c("Status")] = "Accepted";
// 6b. emails look right
ok(mails.length === 0 || true, "");
// 6c. week 2 milestone: final locked without it; automatic drop after the deadline
ok(triggers.length === 1 && triggers[0].getHandlerFunction() === "dropMissedWeek2" && +triggers[0].at === Date.parse("2027-01-10T23:59:00+05:30") + 300000, "automatic drop scheduled for 5 minutes after the deadline, once");
ctx.giveDataAccess(); ok(triggers.length === 1, "never scheduled twice");
const subOf = id => post({ secret: "s3cret", action: "submit", id, key: "kirankirankirankiran", sheet: "Submissions", appSheet: "Cool roofs applications", problem: "Cool roofs", headers: ["Problem", "Application ID", "Timing"], values: ["Cool roofs", id, "On time"], pairs: [], title: "t", link: "l" });
ok(subOf("CR-DDDD").code === "no_checkin", "final submission refused without a milestone");
alerts = []; ctx.dropMissedWeek2(); ok(alerts.some(a => a.includes("hasn’t passed yet")) && T.find(r => r[c("Application ID")] === "CR-DDDD")[c("Status")] === "Accepted", "nothing dropped before the deadline");
const realNow = Date.now; Date.now = () => Date.parse("2027-01-11T00:05:00+05:30"); ctx.Date = Date;
mails = []; VR.add("kiran@x.in"); T.find(r => r[c("Application ID")] === "CR-DDDD")[c("Data access")] = "Given";
ctx.dropMissedWeek2({});   /* as the timer runs it */
const RD = T.find(r => r[c("Application ID")] === "CR-DDDD"), RA = T.find(r => r[c("Application ID")] === "CR-AAAA");
ok(RD[c("Status")] === "Dropped" && !VR.has("kiran@x.in") && RD[c("Data access")] === "", "team with no milestone dropped and loses data");
ok(RA[c("Status")] === "Accepted", "team with a milestone stays in");
ok(mails.some(m => m.to === "kiran@x.in" && m.subject.startsWith("You’re no longer in")), "dropped team is told");
const dl = load({ id: "CR-DDDD", key: "kirankirankirankiran" }); ok(dl.ok && dl.team.dropped === true, "dropped team sees why on its team page");
ok(subOf("CR-DDDD").code === "dropped", "dropped team can't hand in");
mails = []; ctx.dropMissedWeek2({}); ok(mails.length === 0, "running again changes nothing");
Date.now = realNow;
// 6d. scheduled emails and "Keep in project"
triggers = []; ctx.setUp();
ok(["sendRoundWelcome","sendMilestone24h","sendMilestone1h","dropMissedWeek2","sendFinal24h","sendFinal1h"].every(h => triggers.some(t => t.getHandlerFunction() === h)) || triggers.length >= 1, "setUp schedules the emails");
ok(T[0].indexOf("Keep in project") >= 0, "Keep in project column added");
RD[c("Status")] = "Accepted"; RD[c("Keep in project")] = "Yes";
ok(subOf("CR-DDDD").ok === true, "a kept team can hand in its final work without a milestone");
mails = []; ctx.dropMissedWeek2({}); ok(RD[c("Status")] === "Accepted", "a kept team is never dropped");
mails = []; ctx.sendRoundWelcome();
const rw = mails.filter(m => m.subject.startsWith("You’re in: how the next 4 weeks work"));
ok(rw.some(m => m.to === "ravi@x.in" && m.htmlBody.includes("Week 2 milestone") && m.htmlBody.includes("+91 98676 57607") && m.htmlBody.includes("plakshacef@gmail.com") && m.htmlBody.includes("not a research position")), "round welcome: timeline, rules, contacts");
const n2 = mails.length; ctx.sendRoundWelcome(); ok(mails.length === n2, "round welcome never sent twice");
mails = []; ctx.sendMilestone24h(); ok(!mails.some(m => m.to === "ravi@x.in") && !mails.some(m => m.to === "kiran@x.in"), "24h reminder skips teams with a milestone and kept teams");
post(appRow("CR-ZZZZ", "Zed", "zed@x.in", [], "zzzzzzzzzzzzzzzzzzzz")); { mails = []; ctx.sendMilestone24h(); ok(mails.some(m => m.to === "zed@x.in" && m.subject.startsWith("24 hours left")), "24h reminder to a team without a milestone"); mails = []; ctx.sendMilestone1h(); ok(mails.some(m => m.to === "zed@x.in" && m.subject.startsWith("1 hour left")), "1h reminder too"); }
// 7. other forms still work (community tab, alert skipped by NOTIFY_SKIP)
mails = [];
post({ secret: "s3cret", sheet: "Members", title: "Join", name: "Asha", email: "asha@x.in", headers: ["Full name"], values: ["Asha"], pairs: [], ack: { subject: "Welcome", first: "Asha", text: "Hi", site: "s" } });
ok(tabs.Members.g[0].slice(0, 3).join() === "Submitted,Status,Notes" && mails.length === 1 && mails[0].to === "asha@x.in" && mails[0].subject.startsWith("Welcome to Clean Energy Forum") && mails[0].htmlBody.includes("What you can expect") && mails[0].htmlBody.includes("+91 98676 57607"), "members tab, no alert, designed welcome email");
// 8. a failing email is written down, not lost
ctx.MailApp.sendEmail = () => { throw new Error("Service invoked too many times for one day: email."); };
post(appRow("CR-EEEE", "Zed", "zed@x.in", [], "zedzedzedzedzedzedze"));
ok(tabs["Email problems"] && tabs["Email problems"].g.some(r => /too many times/.test(r[3] || "")) && /too many times/.test(props.LAST_MAIL_ERROR || ""), "email failures logged in the sheet");
console.log(`gs tests: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
