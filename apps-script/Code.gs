/* Clean Energy Forum: saves every website form to this Google Sheet and emails the team.
   Each form gets its own tab: Members, Mentors, Partners, Supporters, Project applications.
   New questions added on the website appear as new columns automatically. Nothing here needs editing.

   Setup (once): see SETUP-FORM.md.
   Script properties:  SECRET        the same text as SHEET_SECRET in Cloudflare
                       NOTIFY_EMAIL  where alerts go (several: separate with commas)
                       NOTIFY_SKIP   optional: tabs that should not send alerts, e.g. "Members"
                       AUTO_REPLY    optional: "on" sends each person a short confirmation email
                       REPLY_TO      optional: where their replies go, e.g. admin@cleanenergyforum.in   */

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/* stops a value like =HYPERLINK(...) running as a formula */
function safe(v) { v = String(v == null ? "" : v); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: "bad json" }); }
  if (!d || !props.getProperty("SECRET") || d.secret !== props.getProperty("SECRET")) return out({ ok: false, error: "unauthorised" });
  var tab = String(d.sheet || "Other").slice(0, 60), heads = d.headers || [], vals = d.values || [];

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  try {
    var sh = ss.getSheetByName(tab);
    if (!sh) {
      sh = ss.insertSheet(tab);
      sh.getRange(1, 1, 1, 2).setValues([["Submitted", "Status"]]);
      sh.setFrozenRows(1);
    }
    var lastCol = Math.max(sh.getLastColumn(), 2);
    var existing = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String);
    heads.forEach(function (h) { if (existing.indexOf(h) < 0) { existing.push(h); sh.getRange(1, existing.length).setValue(h); } });
    sh.getRange(1, 1, 1, existing.length).setFontWeight("bold").setBackground("#13623C").setFontColor("#FFFFFF");
    var row = existing.map(function (h) {
      if (h === "Submitted") return new Date();
      if (h === "Status") return "New";
      var i = heads.indexOf(h); return i < 0 ? "" : safe(vals[i]);
    });
    sh.appendRow(row);
  } finally { lock.releaseLock(); }

  var to = props.getProperty("NOTIFY_EMAIL");
  var skip = String(props.getProperty("NOTIFY_SKIP") || "").split(",").map(function (s) { return s.trim(); });
  if (to && skip.indexOf(tab) < 0) {
    var pairs = d.pairs || [];
    MailApp.sendEmail({
      to: to,
      replyTo: d.email,
      subject: "[CEF " + tab + "] " + d.name,
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222;max-width:640px">' +
        '<p style="font-size:16px;margin:0 0 12px"><b>' + esc(d.title) + ": " + esc(d.name) + "</b></p>" +
        '<table cellpadding="6" style="border-collapse:collapse;width:100%">' + pairs.map(function (x) {
          return '<tr><td style="color:#666;vertical-align:top;width:34%;border-top:1px solid #eee">' + esc(x[0]) + '</td><td style="white-space:pre-wrap;border-top:1px solid #eee">' + esc(x[1]) + "</td></tr>";
        }).join("") + "</table>" +
        '<p style="color:#666;margin-top:16px">Reply to this email to answer ' + esc(d.name) + ' directly. <a href="' + esc(ss.getUrl()) + '">Open the sheet</a></p></div>'
    });
  }
  /* a short "we got it" email to the person, if switched on */
  if (props.getProperty("AUTO_REPLY") === "on" && d.ack && d.email) {
    var a = d.ack, steps = a.steps || [];
    try {
      MailApp.sendEmail({
        to: d.email,
        name: "Clean Energy Forum",
        replyTo: props.getProperty("REPLY_TO") || a.contact || "",
        subject: a.subject,
        htmlBody: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.55;color:#222;max-width:560px">' +
          "<p>Hi " + esc(a.first) + ",</p><p>" + esc(a.text) + "</p>" +
          (steps.length ? "<p><b>What happens next</b></p><ol>" + steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "") +
          (a.whatsapp ? '<p><a href="' + esc(a.whatsapp) + '" style="color:#13623C;font-weight:bold">Join our WhatsApp community</a></p>' : "") +
          '<p>Clean Energy Forum<br><a href="' + esc(a.site) + '" style="color:#13623C">' + esc(String(a.site).replace(/^https?:\/\//, "")) + "</a></p></div>"
      });
    } catch (err) { /* the row is already saved; a failed confirmation email must not fail the form */ }
  }
  return out({ ok: true });
}

function doGet() { return out({ ok: true, service: "Clean Energy Forum forms" }); }
