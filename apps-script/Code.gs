/* Clean Energy Forum: saves every website form to this Google Sheet, emails the team, and sends the
   emails for project rounds. Nothing in this file needs editing; wording lives in the sheet itself.

   Tabs it creates by itself:
     Members, Mentors, Partners, Supporters           sign-ups from the Join page
     Cool roofs applications, Clean air applications   one per research problem (one row per application)
     Submissions                                       week-5 submissions, checked against accepted applications
     Email templates, Settings                         the wording and dates used by the CEF menu

   Script properties (Project Settings > Script properties):
     SECRET        the same text as SHEET_SECRET in Cloudflare            (required)
     NOTIFY_EMAIL  where alerts go; several: separate with commas        (optional)
     NOTIFY_SKIP   tabs that should not send alerts, e.g. "Members"      (optional)
     AUTO_REPLY    "on" sends each person a confirmation email           (optional)
     REPLY_TO      where people's replies go, e.g. admin@cleanenergyforum.in

   After pasting a new version: Deploy > Manage deployments > pencil > Version: New version > Deploy.
   That keeps the same web-app address, so Cloudflare needs no change. */

var STATUS = ["New", "Shortlisted", "Accepted", "Not this time", "Withdrawn"];
var STATUS_COLOURS = { "New": "#E8F0FE", "Shortlisted": "#FEF7E0", "Accepted": "#E6F4EA", "Not this time": "#F1F3F4", "Withdrawn": "#FCE8E6" };
var GREEN = "#13623C";
var LONG = /why|something|note|agreement|teammate|link|about|details|problem or idea|anything|write-up|repository|video/i;

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/* stops a value like =HYPERLINK(...) running as a formula */
function safe(v) { v = String(v == null ? "" : v); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function prop(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function isAppTab(name) { return / applications$/.test(name); }

/* ───────────── receiving forms ───────────── */
function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: "bad json" }); }
  if (!d || !prop("SECRET") || d.secret !== prop("SECRET")) return out({ ok: false, error: "unauthorised" });
  if (d.action === "submit") return out(handleSubmit(d));
  return out(handleRow(d));
}
function doGet() { return out({ ok: true, service: "Clean Energy Forum forms", version: 3 }); }

function getTab(ss, name) {
  var sh = ss.getSheetByName(name), isNew = !sh;
  if (!sh) {
    sh = ss.insertSheet(String(name).slice(0, 90));
    var base = isAppTab(name) ? ["Submitted", "Status", "Notes", "Emails sent", "Private data link"] : ["Submitted", "Status", "Notes"];
    sh.getRange(1, 1, 1, base.length).setValues([base]);
  }
  return { sh: sh, isNew: isNew };
}
function headersOf(sh) {
  var n = Math.max(sh.getLastColumn(), 1);
  var h = sh.getRange(1, 1, 1, n).getValues()[0].map(String);
  while (h.length && !h[h.length - 1]) h.pop();
  return h;
}
function ensureHeaders(sh, heads) {
  var have = headersOf(sh), added = false;
  heads.forEach(function (h) { if (h && have.indexOf(h) < 0) { have.push(h); sh.getRange(1, have.length).setValue(h); added = true; } });
  return { have: have, added: added };
}
function col(have, name) { return have.indexOf(name) + 1; }

/* find rows in a tab whose email columns contain any of the emails; returns [{row, id, email}] */
function findEmails(sh, cols, emails) {
  if (!sh || sh.getLastRow() < 2) return [];
  var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues(), hits = [];
  var idc = have.indexOf("Application ID");
  data.forEach(function (r, i) {
    cols.forEach(function (c) {
      var k = have.indexOf(c); if (k < 0) return;
      var v = String(r[k]).toLowerCase().trim();
      if (v && emails.indexOf(v) >= 0) hits.push({ row: i + 2, id: idc >= 0 ? r[idc] : "", email: v });
    });
  });
  return hits;
}
function addNote(sh, row, note) {
  var c = col(headersOf(sh), "Notes"); if (!c) return;
  var cell = sh.getRange(row, c), cur = String(cell.getValue());
  if (cur.indexOf(note) < 0) cell.setValue(cur ? cur + "; " + note : note);
}

function handleRow(d) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), heads = d.headers || [], vals = d.values || [], app = d.app || null, notes = [];
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var t = getTab(ss, String(d.sheet || "Other")), sh = t.sh;
    var extra = app ? ["Project page"] : [];
    var eh = ensureHeaders(sh, heads.concat(extra));
    if (app) {
      /* the same person applying twice, or already in someone else's team, or applying to both problems */
      var emails = [d.email].concat((app.mates || []).map(function (m) { return m.email; }));
      findEmails(sh, app.emailCols, emails).forEach(function (h) {
        notes.push("Same person as " + h.id + " (" + h.email + ")"); addNote(sh, h.row, "Same person as " + app.id + " (" + h.email + ")");
      });
      (app.otherSheets || []).forEach(function (o) {
        var osh = ss.getSheetByName(o);
        findEmails(osh, app.emailCols, emails).forEach(function (h) {
          notes.push("Also applied to " + o.replace(/ applications$/, "") + " as " + h.id); addNote(osh, h.row, "Also applied to " + String(d.sheet).replace(/ applications$/, "") + " as " + app.id);
        });
      });
    }
    var have = eh.have, row = have.map(function (h) {
      if (h === "Submitted") return new Date();
      if (h === "Status") return "New";
      if (h === "Notes") return notes.join("; ");
      if (h === "Project page" && app) return app.page;
      var i = heads.indexOf(h); return i < 0 ? "" : safe(vals[i]);
    });
    sh.appendRow(row);
    if (t.isNew || eh.added) formatTab(sh);
  } finally { lock.releaseLock(); }

  alertTeam(ss, d, notes);
  if (prop("AUTO_REPLY") === "on" && d.ack) {
    sendAck(d.email, d.ack);
    if (app && app.mates && app.mates.length) app.mates.forEach(function (m) { sendTeammateNotice(m, d, app); });
  }
  return { ok: true, id: app ? app.id : "" };
}

/* week-5 submissions: only from an accepted application, and only from an email on that application */
function handleSubmit(d) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = d.sub || {};
  var app = ss.getSheetByName(s.appSheet);
  if (!app || app.getLastRow() < 2) return { ok: false, code: "not_found" };
  var have = headersOf(app), data = app.getRange(2, 1, app.getLastRow() - 1, have.length).getValues();
  var idc = have.indexOf("Application ID"), found = null;
  data.forEach(function (r) { if (String(r[idc]).toUpperCase() === s.appid) found = r; });
  if (!found) return { ok: false, code: "not_found" };
  var emails = ["Email", "Teammate 1 email", "Teammate 2 email"].map(function (c) { var k = have.indexOf(c); return k < 0 ? "" : String(found[k]).toLowerCase().trim(); });
  if (emails.indexOf(String(s.email).toLowerCase()) < 0) return { ok: false, code: "email_mismatch" };
  if (String(found[have.indexOf("Status")]) !== "Accepted") return { ok: false, code: "not_accepted" };
  var team = String(found[have.indexOf("Team name")] || ""), lead = String(found[have.indexOf("Full name")] || "");
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var t = getTab(ss, "Submissions"), sh = t.sh;
    var heads = (d.headers || []).concat(["Team", "Lead applicant"]), vals = (d.values || []).concat([team, lead]);
    var prior = findSubmission(sh, s.appid);
    var eh = ensureHeaders(sh, heads);
    var row = eh.have.map(function (h) {
      if (h === "Submitted") return new Date();
      if (h === "Status") return "New";
      if (h === "Notes") return prior ? "Resubmission: replaces the earlier one" : "";
      var i = heads.indexOf(h); return i < 0 ? "" : safe(vals[i]);
    });
    sh.appendRow(row);
    if (prior) addNote(sh, prior, "Replaced by a later submission");
    if (t.isNew || eh.added) formatTab(sh);
  } finally { lock.releaseLock(); }
  alertTeam(ss, d, []);
  if (prop("AUTO_REPLY") === "on" && d.ack) sendAck(d.email, d.ack);
  return { ok: true };
}
function findSubmission(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  var have = headersOf(sh), k = have.indexOf("Application ID"); if (k < 0) return 0;
  var v = sh.getRange(2, k + 1, sh.getLastRow() - 1, 1).getValues(), last = 0;
  v.forEach(function (r, i) { if (String(r[0]).toUpperCase() === id) last = i + 2; });
  return last;
}

/* ───────────── emails sent automatically ───────────── */
function alertTeam(ss, d, notes) {
  var to = prop("NOTIFY_EMAIL"), tab = String(d.sheet || "");
  var skip = String(prop("NOTIFY_SKIP") || "").split(",").map(function (s) { return s.trim(); });
  if (!to || skip.indexOf(tab) >= 0) return;
  var pairs = (d.pairs || []).concat(notes.length ? [["Notes", notes.join("; ")]] : []);
  try {
    MailApp.sendEmail({
      to: to, replyTo: d.email, subject: "[CEF " + tab + "] " + d.name,
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222;max-width:640px">' +
        '<p style="font-size:16px;margin:0 0 12px"><b>' + esc(d.title) + ": " + esc(d.name) + "</b></p>" +
        '<table cellpadding="6" style="border-collapse:collapse;width:100%">' + pairs.map(function (x) {
          return '<tr><td style="color:#666;vertical-align:top;width:34%;border-top:1px solid #eee">' + esc(x[0]) + '</td><td style="white-space:pre-wrap;border-top:1px solid #eee">' + esc(x[1]) + "</td></tr>";
        }).join("") + "</table>" +
        '<p style="color:#666;margin-top:16px">Reply to this email to answer ' + esc(d.name) + ' directly. <a href="' + esc(ss.getUrl()) + '">Open the sheet</a></p></div>'
    });
  } catch (err) { }
}
function wrap(inner, site) {
  return '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#222;max-width:560px">' + inner +
    '<p style="margin-top:22px">Clean Energy Forum<br><a href="' + esc(site) + '" style="color:' + GREEN + '">' + esc(String(site || "").replace(/^https?:\/\//, "")) + "</a></p></div>";
}
function agreementBlock(a) {
  return a ? '<div style="margin:18px 0;padding:14px 16px;border-left:4px solid ' + GREEN + ';background:#F1F0EC"><b>' + esc(a.title) + " (" + esc(a.id) + ")</b><br>" + esc(a.text) + "</div>" : "";
}
function sendAck(to, a) {
  var steps = a.steps || [];
  try {
    MailApp.sendEmail({
      to: to, name: "Clean Energy Forum", replyTo: prop("REPLY_TO") || a.contact || "", subject: a.subject,
      htmlBody: wrap("<p>Hi " + esc(a.first) + ",</p><p>" + esc(a.text) + "</p>" +
        (a.agree ? "<p>For your records, this is what you agreed to:</p>" + agreementBlock(a.agree) : "") +
        (a.starter ? '<p>While you wait: <a href="' + esc(a.starter) + '" style="color:' + GREEN + '">a short starter</a>.</p>' : "") +
        (steps.length ? "<p><b>What happens next</b></p><ol>" + steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "") +
        (a.whatsapp ? '<p><a href="' + esc(a.whatsapp) + '" style="color:' + GREEN + ';font-weight:bold">Join our WhatsApp community</a></p>' : ""), a.site)
    });
  } catch (err) { /* the row is saved; a failed confirmation must not fail the form */ }
}
/* each teammate hears about it directly, with the rules, so nobody is in a team or an agreement without knowing */
function sendTeammateNotice(m, d, app) {
  try {
    MailApp.sendEmail({
      to: m.email, name: "Clean Energy Forum", replyTo: prop("REPLY_TO") || "", subject: "You’re on a team for " + app.problem + " (" + app.id + ")",
      htmlBody: wrap("<p>Hi " + esc(String(m.name).split(/\s+/)[0]) + ",</p><p>" + esc(d.name) + " has applied for <b>" + esc(app.problem) + "</b>" +
        (app.teamname ? " as team <b>" + esc(app.teamname) + "</b>" : "") + " and added you as a teammate. Your team’s application ID is <b>" + esc(app.id) + "</b>.</p>" +
        "<p>" + esc(d.name) + " confirmed that you have read the rules and agree to them on your behalf. Please read them now:</p>" + agreementBlock(app.agree) +
        '<p>Full rules: <a href="' + esc(app.page) + '#rules" style="color:' + GREEN + '">' + esc(app.page) + "</a></p>" +
        "<p><b>If you did not agree to join, or you don’t agree with these rules, reply to this email</b> and we’ll take you off the team.</p>", (d.ack && d.ack.site) || "")
    });
  } catch (err) { }
}

/* ───────────── formatting ───────────── */
function formatTab(sh) {
  var have = headersOf(sh), n = have.length, rows = Math.max(sh.getMaxRows(), 2);
  sh.getRange(1, 1, 1, n).setFontWeight("bold").setBackground(GREEN).setFontColor("#FFFFFF").setVerticalAlignment("middle").setWrap(true);
  sh.setRowHeight(1, 40);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(Math.min(isAppTab(sh.getName()) ? 3 : 2, n));
  sh.getRange(2, 1, rows - 1, 1).setNumberFormat("dd mmm yyyy, hh:mm");
  have.forEach(function (h, i) {
    var w = LONG.test(h) ? 300 : /email/i.test(h) ? 220 : h === "Submitted" ? 140 : h === "Status" ? 120 : h === "Notes" ? 260 : 150;
    sh.setColumnWidth(i + 1, w);
    sh.getRange(2, i + 1, rows - 1, 1).setWrap(LONG.test(h) || h === "Notes").setVerticalAlignment("top");
  });
  var sc = have.indexOf("Status") + 1;
  if (sc) {
    var rng = sh.getRange(2, sc, rows - 1, 1);
    rng.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).setAllowInvalid(false).build());
    var rules = sh.getConditionalFormatRules().filter(function (r) { return r.getRanges()[0].getColumn() !== sc; });
    STATUS.forEach(function (s) { rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(s).setBackground(STATUS_COLOURS[s]).setRanges([rng]).build()); });
    sh.setConditionalFormatRules(rules);
  }
  var f = sh.getFilter(); if (f) f.remove();
  sh.getRange(1, 1, rows, n).createFilter();
}
function tidyAll() { SpreadsheetApp.getActiveSpreadsheet().getSheets().forEach(function (sh) { if (sh.getLastColumn() > 1 && ["Email templates", "Settings"].indexOf(sh.getName()) < 0) formatTab(sh); }); }

/* ───────────── the CEF menu: emails for project rounds ───────────── */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("CEF")
    .addItem("Send acceptance emails (Status: Accepted)", "sendAccepted")
    .addItem("Send ‘not this time’ emails (Status: Not this time)", "sendDeclined")
    .addItem("Send week-4 reminders (Status: Accepted)", "sendReminders")
    .addSeparator()
    .addItem("Edit email wording and dates", "openTemplates")
    .addItem("Tidy formatting", "tidyAll")
    .addToUi();
}
var DEFAULT_SETTINGS = [
  ["Kick-off date", "21 December 2026"],
  ["Review (week 5)", "Week of 18 January 2027"],
  ["Mentor", "Aviruch Bhatia, IVCCE"],
  ["WhatsApp group link (accepted teams only)", ""],
  ["Website", "https://cleanenergyforum.in"]];
var DEFAULT_TEMPLATES = [
  ["accepted", "You’re in: {problem} ({id})",
    "Hi {first},\n\nGreat news: you’re accepted for {problem}: {project}\n\nKick-off: {kickoff}\nMentor: {mentor}\nJoin the participants’ WhatsApp group: {whatsapp}\n\nYour data: {data_link}\n\nThe plan: build for 4 weeks, with a check-in in week 2, then present in week 5.\nWhen you’re ready, submit your work here with your application ID {id}:\n{submit_link}\n\nSee you at kick-off,\nClean Energy Forum"],
  ["declined", "About your application for {problem}",
    "Hi {first},\n\nThank you for applying for {problem}. We couldn’t take everyone this round, and we’re not able to offer you a place this time.\n\nPlease stay with us: we’ll share the next round first with our community.\nGet notified: {site}/join/?wants=projects\n\nThank you for your interest,\nClean Energy Forum"],
  ["reminder", "One week to go: {problem} ({id})",
    "Hi {first},\n\nOne week to go on {problem}. Here’s what to submit for your review ({review}):\n• your code, in a private repository shared only with the mentor\n• a 2-page write-up\n• a 3-minute demo video\n\nSubmit here with your application ID {id}:\n{submit_link}\n\nYou’ve got this,\nClean Energy Forum"]];

function setupTabs() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var st = ss.getSheetByName("Settings");
  if (!st) { st = ss.insertSheet("Settings"); st.getRange(1, 1, 1, 2).setValues([["Setting", "Value"]]); st.getRange(2, 1, DEFAULT_SETTINGS.length, 2).setValues(DEFAULT_SETTINGS); st.setColumnWidth(1, 300); st.setColumnWidth(2, 420); st.getRange(1, 1, 1, 2).setFontWeight("bold").setBackground(GREEN).setFontColor("#fff"); st.setFrozenRows(1); }
  var tp = ss.getSheetByName("Email templates");
  if (!tp) {
    tp = ss.insertSheet("Email templates");
    tp.getRange(1, 1, 1, 3).setValues([["Email", "Subject", "Message"]]);
    tp.getRange(2, 1, DEFAULT_TEMPLATES.length, 3).setValues(DEFAULT_TEMPLATES).setWrap(true).setVerticalAlignment("top");
    tp.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground(GREEN).setFontColor("#fff"); tp.setFrozenRows(1);
    tp.setColumnWidth(1, 110); tp.setColumnWidth(2, 300); tp.setColumnWidth(3, 620);
    tp.getRange(DEFAULT_TEMPLATES.length + 3, 1).setValue("Words in {curly brackets} are filled in for each person: {first} {name} {problem} {project} {id} {team} {kickoff} {review} {mentor} {whatsapp} {data_link} {submit_link} {site}. {data_link} comes from the ‘Private data link’ column of each application.");
  }
  return { st: st, tp: tp };
}
function openTemplates() { var t = setupTabs(); SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(t.tp); }
function settings() { var st = setupTabs().st, m = {}; st.getDataRange().getValues().slice(1).forEach(function (r) { m[r[0]] = r[1]; }); return m; }
function template(key) { var tp = setupTabs().tp, t = null; tp.getDataRange().getValues().slice(1).forEach(function (r) { if (r[0] === key) t = { subject: r[1], body: r[2] }; }); return t; }

function sendAccepted() { sendByStatus("Accepted", "accepted", "acceptance"); }
function sendDeclined() { sendByStatus("Not this time", "declined", "not this time"); }
function sendReminders() { sendByStatus("Accepted", "reminder", "week-4 reminder"); }

function sendByStatus(status, key, label) {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActiveSpreadsheet(), set = settings(), t = template(key), list = [];
  if (!t) { ui.alert("The ‘" + key + "’ template is missing from the Email templates tab."); return; }
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()) && sh.getLastRow() > 1; }).forEach(function (sh) {
    var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues();
    data.forEach(function (r, i) {
      var g = function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(r[k]); };
      if (g("Status") !== status || g("Emails sent").indexOf(label) >= 0) return;
      list.push({ sh: sh, row: i + 2, have: have, g: g });
    });
  });
  if (!list.length) { ui.alert("Nobody to email: no rows with Status ‘" + status + "’ that haven’t had the " + label + " email yet."); return; }
  var people = list.reduce(function (n, x) { return n + 1 + (x.g("Teammate 1 email") ? 1 : 0) + (x.g("Teammate 2 email") ? 1 : 0); }, 0);
  if (people > MailApp.getRemainingDailyQuota()) { ui.alert("That’s " + people + " emails, more than today’s remaining Google limit (" + MailApp.getRemainingDailyQuota() + "). Try again tomorrow, or split by setting some statuses later."); return; }
  if (ui.alert("Send the " + label + " email?", list.length + " application(s), " + people + " people in total (teammates are copied in). Each row is marked so nobody gets it twice.", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var sent = 0;
  list.forEach(function (x) {
    var g = x.g, page = g("Project page"), dl = g("Private data link");
    var vars = {
      first: g("Full name").split(/\s+/)[0], name: g("Full name"), problem: x.sh.getName().replace(/ applications$/, ""), project: "", id: g("Application ID"),
      team: g("Team name") || g("Full name"), kickoff: set["Kick-off date"] || "", review: set["Review (week 5)"] || "", mentor: set["Mentor"] || "",
      whatsapp: set["WhatsApp group link (accepted teams only)"] || "we’ll send it shortly", site: set["Website"] || "",
      data_link: dl || "we’ll share it with your team privately before kick-off", submit_link: page ? page.replace(/\/?$/, "/") + "submit/" : (set["Website"] || "") + "/research/"
    };
    var fill = function (s) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; }); };
    var cc = [g("Teammate 1 email"), g("Teammate 2 email")].filter(String).join(",");
    try {
      MailApp.sendEmail({ to: g("Email"), cc: cc, name: "Clean Energy Forum", replyTo: prop("REPLY_TO") || "", subject: fill(t.subject),
        htmlBody: wrap(esc(fill(t.body)).replace(/\n/g, "<br>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:' + GREEN + '">$1</a>'), vars.site) });
      var c = col(x.have, "Emails sent"), cell = x.sh.getRange(x.row, c), cur = String(cell.getValue());
      cell.setValue((cur ? cur + "; " : "") + label + " " + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMM"));
      sent++;
    } catch (err) { }
  });
  ui.alert("Sent the " + label + " email for " + sent + " of " + list.length + " application(s).");
}
