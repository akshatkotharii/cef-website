/* Clean Energy Forum: saves every website form to this Google Sheet, emails the team, and sends the
   emails for project rounds. Nothing in this file needs editing; wording lives in the sheet itself.

   Tabs it creates by itself:
     Members, Mentors, Partners, Supporters           sign-ups from the Join page
     Cool roofs applications, Clean air applications   one per research problem (one row per application)
     Check-ins, Submissions                            sent from each team's private team page (one row per team)
     Email templates, Settings                         the wording and dates used by the CEF menu

   Everyone who applies is accepted. Each member gets a welcome email straight away with the private
   link to the team's page (application ID + a secret "Team key", saved in the application row).
   To take a team out, set its Status to Withdrawn: its team page then stops working.
   Data (both problems are confidential): put each dataset in its own Google Drive folder, paste the folder links
   into the Settings tab, then use CEF > Give data access to all teams at kick-off. Every member of every Accepted
   team gets view access with the email they applied with, and the link shows on their team page. Teammates added
   later get access straight away; removed or withdrawn members lose it.

   Script properties (Project Settings > Script properties):
     SECRET        the same text as SHEET_SECRET in Cloudflare            (required)
     NOTIFY_EMAIL  where alerts go; several: separate with commas        (optional)
     NOTIFY_SKIP   tabs that should not send alerts, e.g. "Members"      (optional)
     AUTO_REPLY    "on" sends Join-page sign-ups a confirmation email    (optional; research welcome emails always go)
     REPLY_TO      where people's replies go, e.g. plakshacef@gmail.com

   After pasting a new version: Deploy > Manage deployments > pencil > Version: New version > Deploy.
   That keeps the same web-app address, so Cloudflare needs no change. */

var STATUS = ["New", "Accepted", "Contacted", "Done", "Dropped", "Withdrawn"];
var STATUS_COLOURS = { "New": "#E8F0FE", "Accepted": "#E6F4EA", "Contacted": "#FEF7E0", "Done": "#F1F3F4", "Dropped": "#F4E0D9", "Withdrawn": "#FCE8E6" };
var WEEK2_DUE = "2027-01-10T23:59:00+05:30";   /* the week 2 milestone deadline; teams without one are dropped after it */
var APP_BASE = ["Submitted", "Status", "Notes", "Emails sent", "Data access", "Check-in", "Final submission", "Team key"];
var EMAIL_COLS = ["Email", "Teammate 1 email", "Teammate 2 email"];
var GREEN = "#13623C";
var LONG = /why|something|note|agreement|link|about|details|problem or idea|anything|done so far|next|stuck/i;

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
  try {
    if (d.action === "team_load") return out(teamLoad(d));
    if (d.action === "team_update") return out(teamUpdate(d));
    if (d.action === "checkin" || d.action === "submit") return out(teamForm(d));
    if (d.action === "link") return out(sendLinks(d));
    if (d.action === "after") return out(afterApply(d));
    return out(handleRow(d));
  } catch (err) { return out({ ok: false, error: String(err) }); }
}
function doGet() {
  var q = -1; try { q = MailApp.getRemainingDailyQuota(); } catch (err) { q = "no permission: " + String(err).slice(0, 80); }
  return out({ ok: true, service: "Clean Energy Forum forms", version: 5, emailsLeftToday: q, lastEmailError: prop("LAST_MAIL_ERROR") || "" });
}
/* Run this once from the editor (select it, press Run). Google asks for permission if email isn't allowed yet,
   then you get a test email. It's also in the CEF menu. */
/* ───────────── one-time setup: run "setUp" once from the editor ───────────── */
var PHONE = "+91 98676 57607", CONTACT = "plakshacef@gmail.com";
var SCHEDULE = [   /* [function, when (IST)] */
  ["sendRoundWelcome", "2026-12-24T00:05:00+05:30"],
  ["sendMilestone24h", "2027-01-09T23:59:00+05:30"],
  ["sendMilestone1h", "2027-01-10T22:59:00+05:30"],
  ["dropMissedWeek2", "2027-01-11T00:04:00+05:30"],
  ["sendFinal24h", "2027-01-23T23:59:00+05:30"],
  ["sendFinal1h", "2027-01-24T22:59:00+05:30"]];
function setUp() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), made = [];
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()); }).forEach(function (sh) { ensureHeaders(sh, ["Keep in project"]); });
  var have = ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); });
  SCHEDULE.forEach(function (s) {
    if (have.indexOf(s[0]) >= 0) return;
    var at = new Date(Date.parse(s[1])); if (at.getTime() < Date.now()) { if (s[0] === "sendRoundWelcome") at = new Date(Date.now() + 60000); else return; }
    ScriptApp.newTrigger(s[0]).timeBased().at(at).create(); made.push(s[0] + " at " + Utilities.formatDate(at, "Asia/Kolkata", "d MMM, h:mm a"));
  });
  var msg = "Set up. Scheduled emails:\n" + (made.length ? made.join("\n") : "(already scheduled)") + "\n\nTo keep a team in the project whatever happens, type Yes in its “Keep in project” column.";
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { Logger.log(msg); }
}
function kept(a) { return /^(yes|y|true|keep)$/i.test(String(a.g("Keep in project") || "").trim()); }

/* goes through every Accepted team (and kept teams), calling fn(team row) for those that match; never emails a team twice for the same label;
   if Google's daily limit runs out, the rest are picked up by itself an hour later */
function forTeams(label, handler, match, fn) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sent = 0, left = false, ci = ss.getSheetByName("Check-ins"), sb = ss.getSheetByName("Submissions");
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()) && sh.getLastRow() > 1; }).forEach(function (sh) {
    var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues();
    data.forEach(function (r, i) {
      if (left) return;
      var a = { g: function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(r[k]).trim(); } }, id = a.g("Application ID");
      if (a.g("Status") !== "Accepted" || String(a.g("Emails sent")).indexOf(label) >= 0) return;
      var info = { a: a, sh: sh, id: id, problem: sh.getName().replace(/ applications$/, ""), team: teamOf(a), milestone: !!(ci && findRowById(ci, id)), final: !!(sb && findRowById(sb, id)), kept: kept(a) };
      if (!match(info)) return;
      var people = [info.team.lead].concat(info.team.mates);
      if (MailApp.getRemainingDailyQuota() < people.length) { left = true; return; }
      people.forEach(function (m) { fn(info, m); sent++; });
      logEmail(sh, i + 2, label);
    });
  });
  if (left) { try { ScriptApp.newTrigger(handler).timeBased().after(60 * 60000).create(); } catch (e) { } }
  return sent;
}
function linkOf(info) { var site = settings()["Website"] || "https://cleanenergyforum.in"; return site + "/team/#" + info.id + "." + info.a.g("Team key"); }
function contactBlock() {
  return section("Questions? Talk to us anytime", "Email <a class=\"e-link\" href=\"mailto:" + CONTACT + "\" style=\"color:" + GREEN + "\">" + CONTACT + "</a> or call or WhatsApp <a class=\"e-link\" href=\"tel:" + PHONE.replace(/\s/g, "") + "\" style=\"color:" + GREEN + "\">" + PHONE + "</a>.");
}
var MILESTONE = {
  "Cool roofs": ["Pick 5 sites from the data and find the buildings on each plot.", "Measure the total roof area of each and compare it with the plot area.", "Hand in a 1 to 2 page progress PDF (with a map image of the 5 sites and their building outlines), a Google Sheet of the 5 sites, and your code link."],
  "Clean air": ["Find 3 patterns in the indoor air data.", "Get a basic bot replying with one of your messages.", "Hand in a 1 to 2 page progress PDF (your 3 findings with a chart each), a link to try your bot, and your code link."]};
var FINAL_EXTRA = { "Cool roofs": "a results table for your 20 sites (Google Sheet or CSV)", "Clean air": "a link to try your bot" };
function list(items) { return "<ul style=\"margin:0;padding-left:20px\">" + items.map(function (x) { return "<li style=\"margin:0 0 6px\">" + x + "</li>"; }).join("") + "</ul>"; }

var STEPS = function (problem) { return [
  ["28 Dec", "Kick-off", "You get view access to the confidential data, with this email address. The starter kit on your problem page shows where to begin."],
  ["Weeks 1 and 2", "Explore and build", "Explore the data and build your first working piece."],
  ["10 Jan, 11:59 pm IST", "Week 2 milestone: required", "Hand it in on your team page. Teams without it are dropped. We’ll remind you 24 hours and 1 hour before.", true],
  ["Weeks 3 and 4", "Finish", "Finish, test and write up."],
  ["24 Jan, 11:59 pm IST", "Final hand-in", "A PDF report, your code and " + (FINAL_EXTRA[problem] || "your results") + ". A short video is optional."],
  ["Week of 25 Jan", "Review", "Show the mentor what you built and get feedback."]]; };
function p(text) { return '<p style="margin:0 0 10px">' + text + "</p>"; }

/* 1. 12:05 am, 24 Dec: applications closed, you're in, how the next four weeks work */
function sendRoundWelcome() {
  return forTeams("round welcome", "sendRoundWelcome", function () { return true; }, function (info, m) {
    var t = info.team, ms = MILESTONE[info.problem] || [];
    var inner = banner(info.problem) +
      '<h1 class="e-h" style="margin:0 0 6px;font-size:24px;line-height:1.25;color:#111">Applications are closed. You’re in, ' + esc(first(m.name)) + ".</h1>" +
      '<p class="e-muted" style="margin:0;color:#444">Everyone who applied is taking part, including ' + (t.mates.length ? "your team" + (t.teamname ? ", <b>" + esc(t.teamname) + "</b>" : "") : "you") + ". Here’s exactly how the next four weeks work.</p>" +
      idBox(info.id) + button(linkOf(info), "Open your team page") +
      (t.mates.length ? section("Your team", esc(teamLines(t)).replace(/\n/g, "<br>")) : "") +
      section("What this is", p("<b>This is a hands-on project, not a research position, an interview or a selection round.</b> Nobody is ranked. You’ll learn to work with real data, build something that works and write it up clearly: skills you can use in other projects, internships and your own ideas. If your work stands out, the lab may invite you to keep working with them.")) +
      callout("warn", "Two rules that matter from day one", list([
        "<b>The week 2 milestone is required.</b> If your team hasn’t handed it in by 10 January, 11:59 pm IST, the team is dropped automatically and loses access to the data. Late milestones can’t be accepted.",
        "<b>The data is confidential.</b> Don’t share it, publish it or paste it into AI tools. Breaking this ends your participation."])) +
      section("How the four weeks work", timeline(STEPS(info.problem), 0)) +
      section("Your week 2 milestone", list(ms.map(esc))) +
      section("Other rules", list(["AI tools are welcome for code and ideas.", "Keep your code private and share it only with the mentor.", "Teams are up to 3 people. You can change teammates on your team page."])) +
      section("Before kick-off", list(["Read your problem page and its starter kit.", "Make sure you can sign in to Google with this email address: the data opens only for it.", "Try one of the free tools in the starter kit."])) +
      section("Want more?", p('Join the Clean Energy Forum community to hear about future projects and events, or to propose a problem of your own: <a class="e-link" href="https://cleanenergyforum.in/join/" style="color:' + GREEN + '">cleanenergyforum.in/join</a>')) +
      contactBlock();
    sendMail(m.email, "You’re in: how the next 4 weeks work (" + info.problem + ", " + info.id + ")", inner, "");
  });
}
/* 2. 24 hours before the milestone deadline: only teams that haven't handed it in */
function sendMilestone24h() {
  return forTeams("milestone 24h", "sendMilestone24h", function (i) { return !i.milestone && !i.kept; }, function (info, m) {
    var inner = banner(info.problem) + '<h1 class="e-h" style="margin:0 0 6px;font-size:22px;color:#111">24 hours left for your week 2 milestone</h1>' +
      p("Hi " + esc(first(m.name)) + ", we don’t have your team’s week 2 milestone yet. It’s due <b>tomorrow, 10 January, at 11:59 pm IST</b>.") +
      bar("Time used: 13 of 14 days", 13 / 14, "#E0A500") +
      section("What to hand in", list((MILESTONE[info.problem] || []).map(esc))) + button(linkOf(info), "Hand in on your team page") +
      callout("warn", "Stuck on part of it?", p("Hand in what you have, with a clear note on what’s left. A partial milestone keeps your team in; no milestone means the team is dropped at midnight and loses access to the data.")) +
      contactBlock();
    sendMail(m.email, "24 hours left: your week 2 milestone (" + info.problem + ", " + info.id + ")", inner, "");
  });
}
/* 3. 1 hour before: last call, only teams that still haven't handed it in */
function sendMilestone1h() {
  return forTeams("milestone 1h", "sendMilestone1h", function (i) { return !i.milestone && !i.kept; }, function (info, m) {
    var inner = '<h1 class="e-h" style="margin:0 0 6px;font-size:24px;color:#B3261E">1 hour left</h1>' +
      p("Hi " + esc(first(m.name)) + ", your team’s week 2 milestone for <b>" + esc(info.problem) + "</b> is due at <b>11:59 pm tonight</b>, and we still don’t have it.") +
      bar("Time left: about 1 hour", 0.99, "#B3261E") +
      callout("alert", "What happens at midnight", p("Teams without a milestone are dropped from the project and lose access to the data. This happens automatically. Hand in now, even if it isn’t perfect.")) +
      button(linkOf(info), "Hand in now") + contactBlock();
    sendMail(m.email, "1 hour left: hand in your week 2 milestone (" + info.id + ")", inner, "");
  });
}
/* 4. 24 hours and 1 hour before the final hand-in: only teams still in that haven't handed in */
function sendFinal24h() {
  return forTeams("final 24h", "sendFinal24h", function (i) { return !i.final && (i.milestone || i.kept); }, function (info, m) {
    var inner = banner(info.problem) + '<h1 class="e-h" style="margin:0 0 6px;font-size:22px;color:#111">24 hours left for your final hand-in</h1>' +
      p("Hi " + esc(first(m.name)) + ", your final hand-in is due <b>tomorrow, 24 January, at 11:59 pm IST</b>.") + bar("Time used: 27 of 28 days", 27 / 28, "#E0A500") +
      section("What to hand in", list(["Your PDF report, 3 to 5 pages (required)", "A link to your code, kept private and shared with the mentor", esc(FINAL_EXTRA[info.problem] || "Your results"), "Optional: a short demo video"])) +
      button(linkOf(info), "Hand in on your team page") + contactBlock();
    sendMail(m.email, "24 hours left: your final hand-in (" + info.problem + ", " + info.id + ")", inner, "");
  });
}
function sendFinal1h() {
  return forTeams("final 1h", "sendFinal1h", function (i) { return !i.final && (i.milestone || i.kept); }, function (info, m) {
    var inner = '<h1 class="e-h" style="margin:0 0 6px;font-size:24px;color:#B3261E">1 hour left</h1>' + p("Hi " + esc(first(m.name)) + ", your final hand-in for <b>" + esc(info.problem) + "</b> is due at <b>11:59 pm tonight</b>. Hand in what you have: the PDF report and your code link matter most.") +
      bar("Time left: about 1 hour", 0.99, "#B3261E") + button(linkOf(info), "Hand in now") + contactBlock();
    sendMail(m.email, "1 hour left: your final hand-in (" + info.id + ")", inner, "");
  });
}
/* the email a dropped team gets: what happened, why, what it means, and what they can do */
function droppedEmail(m, problem, id, site) {
  return '<h1 class="e-h" style="margin:0 0 6px;font-size:22px;color:#111">You’re no longer in the project</h1>' +
    p("Hi " + esc(first(m.name)) + ", we’re sorry to write this. Your team (" + esc(id) + ") has been dropped from <b>" + esc(problem) + "</b>.") +
    section("Why", p("The week 2 milestone was required to continue, and we didn’t receive one from your team by the deadline: <b>10 January, 11:59 pm IST</b>. This rule was in the “You’re in” email, on the problem page and on your team page, and you were reminded 24 hours and 1 hour before. It applies the same way to every team.")) +
    section("What this means", list(["Your access to the data has been removed.", "Your team page no longer accepts hand-ins, including the final one.", "The confidentiality agreement still applies: please delete any copies of the data you have."])) +
    callout("box", "Think this is a mistake?", p("If you handed in your milestone and it didn’t go through, or something serious stopped you, write to us within 48 hours with your application ID. We’ll look at it.")) +
    section("What’s next", p('Thank you for taking part. We’ll share future projects with the community first: <a class="e-link" href="' + esc(site) + '/join/" style="color:' + GREEN + '">' + esc(String(site).replace(/^https?:\/\//, "")) + "/join</a>")) +
    contactBlock();
}

/* ───────────── the community welcome email ───────────── */
function memberWelcome(d) {
  var site = (d.ack && d.ack.site) || "https://cleanenergyforum.in", img = site + "/img/email/", set = {};
  try { set = settings(); } catch (e) { }
  var val = function (h) { var i = (d.headers || []).indexOf(h); return i < 0 ? "" : String(d.values[i] || ""); };
  var roles = val("I am"), wants = val("What are you interested in?"), name = d.name || "", wa = set["Community WhatsApp link"] || (d.ack && d.ack.whatsapp) || "";
  var since = Utilities.formatDate(new Date(), "Asia/Kolkata", "d MMMM yyyy");
  var tile = function (n, title, text) {
    return '<td style="width:50%;vertical-align:top;padding:6px"><div class="e-box" style="height:100%;padding:14px;border-radius:14px;background:#F2F8F4;border:1px solid #D5E7DC">' +
      '<div class="e-dot" style="width:30px;height:30px;border-radius:9px;background:' + GREEN + ';color:#fff;font:bold 14px/30px Arial,sans-serif;text-align:center;margin-bottom:8px">' + n + "</div>" +
      '<div class="e-h" style="font-weight:bold;color:#111;font-size:15px;margin-bottom:4px">' + title + '</div><div class="e-muted" style="font-size:14px;line-height:1.5;color:#444">' + text + "</div></div></td>";
  };
  var tiles = [
    ["Events", "Invitations to workshops, roundtables and talks, by email before anyone else."],
    ["Projects", "Open problems with real data, like our Winter Projects. Members hear first when a new one opens."],
    ["Startups and mentors", "Building a clean energy idea or startup? Tell us and we’ll connect you with mentors."],
    ["Competitions", "Entering a clean energy competition or hackathon? We can help with guidance and spread the word."],
    ["Bring a problem", "Have a real clean energy problem worth solving? Propose it and it could become a project."],
    ["People", "Meet students, researchers, professionals and founders working on the same questions."]];
  var grid = '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:separate">' +
    [0, 2, 4].map(function (k) { return "<tr>" + tile(k + 1, tiles[k][0], tiles[k][1]) + tile(k + 2, tiles[k + 1][0], tiles[k + 1][1]) + "</tr>"; }).join("") + "</table>";
  var ev = function (slug, title, when) {
    return '<td style="width:50%;vertical-align:top;padding:6px"><a href="' + site + "/events/#" + slug + '" style="text-decoration:none;color:inherit;display:block">' +
      '<img src="' + img + slug + '.jpg" width="260" alt="" style="display:block;width:100%;height:auto;border-radius:12px;border:0">' +
      '<div class="e-label" style="font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:' + GREEN + ';margin-top:8px">' + when + '</div><div class="e-h" style="font-size:14px;font-weight:bold;color:#111;line-height:1.35">' + title + "</div></a></td>";
  };
  var person = function (file, nm, role) {
    return '<td style="text-align:center;vertical-align:top;padding:6px;width:33%"><img src="' + img + file + '.jpg" width="72" height="72" alt="" style="display:block;margin:0 auto 8px;width:72px;height:72px;border-radius:50%;border:0">' +
      '<div class="e-h" style="font-size:14px;font-weight:bold;color:#111">' + nm + '</div><div class="e-muted" style="font-size:12px;color:#555;line-height:1.4">' + role + "</div></td>";
  };
  /* a simple branded cover: no photos */
  var inner = '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 22px;border-collapse:collapse"><tr><td style="padding:26px 22px;border-radius:14px;background:#F2F8F4;border:1px solid #D5E7DC;text-align:center;font-family:Arial,sans-serif" class="e-box">' +
      '<div class="e-label" style="font-size:12px;font-weight:bold;letter-spacing:.1em;text-transform:uppercase;color:' + GREEN + '">Welcome to the community</div>' +
      '<div class="e-h" style="font-size:30px;font-weight:800;line-height:1.15;color:#111;margin:8px 0 6px">Clean energy,<br>built together.</div>' +
      '<div style="display:inline-block;margin-top:8px;padding:6px 14px;border-radius:999px;background:' + GREEN + ';color:#fff;font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase">Member since ' + esc(since) + "</div></td></tr></table>" +
    '<h1 class="e-h" style="margin:0 0 8px;font-size:25px;line-height:1.25;color:#111">Welcome to Clean Energy Forum, ' + esc(first(name)) + ".</h1>" +
    p('<b>You’re now part of a community of students, researchers, professionals and founders working on clean energy, powered by the Indorama Ventures Center for Clean Energy.</b> Here’s what that means for you.') +
    (roles || wants ? '<div class="e-box" style="margin:14px 0 4px;padding:12px 16px;border-radius:12px;background:#F7F6F2;font-size:14px">' + (roles ? '<b>You told us:</b> ' + esc(roles) : "") + (roles && wants ? "<br>" : "") + (wants ? "<b>Interested in:</b> " + esc(wants) : "") + "<br><span class=\"e-muted\" style=\"color:#666\">We’ll use this to send you what’s relevant, and nothing else.</span></div>" : "") +
    section("What you can expect", grid) +
    section("How you’ll hear from us", list(["<b>Email</b>, to this address, only when there’s something worth your time: an event invite, a new project or an opportunity that fits you.",
      wa ? '<b>WhatsApp:</b> <a class="e-link" href="' + esc(wa) + '" style="color:' + GREEN + '">join the community group</a> for quick updates.' : "<b>WhatsApp:</b> a community group is coming; we’ll send you the link.",
      '<b>Online:</b> everything is on <a class="e-link" href="' + site + '" style="color:' + GREEN + '">cleanenergyforum.in</a>.'])) +
    section("Who’s behind it", '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%"><tr>' +
      person("akanksha-parija", "Akanksha Parija", "Chair") + person("akshat-kothari", "Akshat Kothari", "Lead, Research &amp; Entrepreneurship") + person("sahana-naik", "Sahana Naik", "Lead, Events") +
      '</tr></table><p style="margin:8px 0 0;text-align:center;font-size:14px"><a class="e-link" href="' + site + '/leadership/" style="color:' + GREEN + '">Meet the whole team</a></p>') +
    callout("box", "Talk to us anytime", p("Have a startup idea, a competition, a clean energy problem you want to work on, or just a question? We’d love to hear from you.") +
      p('Email <a class="e-link" href="mailto:' + CONTACT + '" style="color:' + GREEN + '">' + CONTACT + '</a> or call or WhatsApp <a class="e-link" href="tel:' + PHONE.replace(/\s/g, "") + '" style="color:' + GREEN + '">' + PHONE + "</a>.")) +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:18px 0 0"><tr>' +
      '<td style="padding:0 8px 8px 0">' + button(site + "/events/", "See events").replace('<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0">', '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0">') + "</td>" +
      '<td style="padding:0 0 8px 0"><a class="e-link" href="' + site + '/join/?path=mentor&amp;help=problem" style="display:inline-block;padding:11px 20px;border:2px solid ' + GREEN + ';border-radius:999px;color:' + GREEN + ';font-weight:bold;font-size:15px;text-decoration:none">Propose a problem</a></td></tr></table>' +
    '<p class="e-muted" style="margin:22px 0 0;font-size:12px;color:#888">You’re getting this because you joined Clean Energy Forum at cleanenergyforum.in. Don’t want our emails? Reply with “unsubscribe”.</p>';
  sendMail(d.email, "Welcome to Clean Energy Forum, " + first(name) + "!", inner, site);
}

/* ───────────── the kick-off email (28 Dec): exactly what to do, step by step ───────────── */
var KIT = {
  "Cool roofs": {
    week1: ["Open the data and read the columns: each row is one site, with its location (latitude and longitude), plot area and built-up area.", "Put 5 sites on a map (Google Earth Engine or any map tool) and look at them from above.", "Download the building outlines around those 5 points from Google Open Buildings."],
    week2: ["Add up the roof area of the buildings on each plot and compare it with the plot and built-up area in the data.", "Make a map image of the 5 sites with their outlines, and a Google Sheet of the numbers.", "Write your 1 to 2 page progress PDF and hand in the milestone."],
    tools: [["Google Open Buildings", "building outlines for India", "https://sites.research.google/open-buildings/"], ["Google Earth Engine", "satellite analysis in your browser", "https://earthengine.google.com/"], ["Copernicus Browser", "free Sentinel-2 images (for albedo later)", "https://browser.dataspace.copernicus.eu/"], ["Esri Wayback", "sharp imagery to check results by eye", "https://livingatlas.arcgis.com/wayback/"]],
    starter: "Ask an AI tool: “Explain building footprints and albedo simply, then help me write Python to load a CSV of latitude and longitude points and plot them on a map.” Then go step by step."},
  "Clean air": {
    week1: ["Open the data: indoor sensor readings every 15 minutes from homes in Delhi and Mohali (AQI, PM2.5, CO₂ and more).", "Load one home’s file in Google Colab and plot PM2.5 and CO₂ over a day. When do they jump?", "Make a Telegram bot with BotFather and get it to reply “hello”."],
    week2: ["Compare Delhi and Mohali homes and write 3 findings, one line each, with a chart for each.", "Turn each finding into a short message with one clear action, and make the bot send one of them.", "Write your 1 to 2 page progress PDF and hand in the milestone."],
    tools: [["Google Colab", "free Python in your browser", "https://colab.research.google.com/"], ["Telegram BotFather", "create a bot in minutes", "https://core.telegram.org/bots/tutorial"], ["World Air Quality Index API", "live outdoor AQI, free token", "https://aqicn.org/data-platform/token/"]],
    starter: "Ask an AI tool: “Help me load a CSV of indoor air readings in Google Colab with pandas and plot PM2.5 and CO2 over time.” Then: “Help me build a simple Telegram bot in Python that replies to messages.”"}};
function kickoffEmail(m, a, problem, site, set, team) {
  var k = KIT[problem] || KIT["Clean air"], id = a.g("Application ID"), link = site + "/team/#" + id + "." + a.g("Team key");
  var data = set[dataKey(problem + " applications")] || "", page = a.g("Project page") || site + "/research/", call = set["Kick-off call link (optional)"] || "";
  var stepRow = function (n, title, body) {
    return '<tr><td style="width:40px;vertical-align:top;padding:0 0 16px"><div class="e-dot" style="width:30px;height:30px;border-radius:50%;background:' + GREEN + ';color:#fff;font:bold 14px/30px Arial,sans-serif;text-align:center">' + n + "</div></td>" +
      '<td style="vertical-align:top;padding:3px 0 16px 6px"><div class="e-h" style="font-size:16px;font-weight:bold;color:#111;margin-bottom:4px">' + title + '</div><div style="font-size:15px;line-height:1.55">' + body + "</div></td></tr>";
  };
  var weekBox = function (label, items, colour) {
    return '<td style="width:50%;vertical-align:top;padding:6px"><div class="e-box" style="height:100%;padding:14px;border-radius:14px;background:#F2F8F4;border:1px solid #D5E7DC">' +
      '<div class="e-label" style="font-size:12px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:' + colour + ';margin-bottom:6px">' + label + "</div>" + list(items.map(esc)) + "</div></td>";
  };
  var tools = k.tools.map(function (t) { return '<a class="e-link" href="' + t[2] + '" style="color:' + GREEN + ';font-weight:bold">' + esc(t[0]) + "</a>: " + esc(t[1]); });
  var inner = banner(problem, site) +
    '<h1 class="e-h" style="margin:0 0 6px;font-size:24px;line-height:1.25;color:#111">It’s kick-off, ' + esc(first(m.name)) + ". Here’s exactly what to do.</h1>" +
    p("Your data is ready and the four weeks start today. If you’re not sure where to begin, follow the steps below in order. You don’t need to know everything before you start: you’ll learn as you go.") +
    section("Start here: your first 30 minutes", '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%">' +
      stepRow(1, "Open your team page", 'Everything for your project is there: your team, the data button and the hand-in forms. Bookmark it.' + button(link, "Open your team page")) +
      stepRow(2, "Open the data", 'Press <b>Open the data</b> on your team page' + (data ? ' or use <a class="e-link" href="' + esc(data) + '" style="color:' + GREEN + '">this link</a>' : "") + '. It’s confidential: use it only for this project and don’t share it.') +
      stepRow(3, "Read the starter kit", 'On your <a class="e-link" href="' + esc(page) + '#kit" style="color:' + GREEN + '">problem page</a>, open <b>Starter kit</b>: key ideas, free tools, first steps and what’s in the data.') +
      stepRow(4, "Plan with your team", (team.mates.length ? "Have a 15-minute call with your teammates, split the steps below between you, and agree when you’ll check in with each other." : "Block a few hours this week in your calendar and pick the first two steps below.")) +
      "</table>") +
    section("Your first two weeks", '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:separate"><tr>' + weekBox("Week 1 · explore", k.week1, GREEN) + weekBox("Week 2 · build and hand in", k.week2, "#B3261E") + "</tr></table>") +
    callout("warn", "Week 2 milestone: due 10 January, 11:59 pm IST", list((MILESTONE[problem] || []).map(esc)) + '<p style="margin:8px 0 0">It’s required. Teams that don’t hand it in are dropped automatically. Hand it in on your team page.</p>') +
    section("Free tools you’ll use", list(tools)) +
    section("Stuck? Use AI the right way", p(esc(k.starter)) + p("<b>Never paste or upload the data itself into an AI tool.</b> Describe it instead: the column names and what you want to do.")) +
    (call ? section("Kick-off call", '<a class="e-link" href="' + esc(call) + '" style="color:' + GREEN + ';font-weight:bold">Join the kick-off call</a>') : "") +
    contactBlock();
  return sendMail(m.email, "Your data is ready: here’s exactly what to do (" + problem + ", " + id + ")", inner, site);
}

function testEmail() {
  var me = Session.getEffectiveUser().getEmail(), left = MailApp.getRemainingDailyQuota();
  MailApp.sendEmail(me, "Clean Energy Forum: test email", "Email works. Emails left today: " + left);
  try { SpreadsheetApp.getUi().alert("Sent a test email to " + me + ". Emails left today: " + left); } catch (err) { Logger.log("Sent to " + me + ", left " + left); }
}

function getTab(ss, name) {
  var sh = ss.getSheetByName(name), isNew = !sh;
  if (!sh) {
    sh = ss.insertSheet(String(name).slice(0, 90));
    var base = isAppTab(name) ? APP_BASE : /^(Check-ins|Submissions)$/.test(name) ? ["Submitted", "Times sent", "Notes"] : ["Submitted", "Status", "Notes"];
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
function first(n) { return String(n || "").split(/\s+/)[0] || "there"; }

/* find rows in a tab whose email columns contain any of the emails; returns [{row, id, email}] */
function findEmails(sh, cols, emails, skipRow) {
  if (!sh || sh.getLastRow() < 2) return [];
  var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues(), hits = [];
  var idc = have.indexOf("Application ID"), stc = have.indexOf("Status");
  data.forEach(function (r, i) {
    if (i + 2 === skipRow || (stc >= 0 && r[stc] === "Withdrawn")) return;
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
function stamp() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "d MMM, HH:mm"); }
function logEmail(sh, row, label) {
  var c = col(headersOf(sh), "Emails sent"); if (!c) return;
  var cell = sh.getRange(row, c), cur = String(cell.getValue());
  cell.setValue((cur ? cur + "; " : "") + label + " " + stamp());
}

function handleRow(d) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), heads = d.headers || [], vals = d.values || [], app = d.app || null, notes = [], rowNo = 0, sh;
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var t = getTab(ss, String(d.sheet || "Other")); sh = t.sh;
    var extra = app ? ["Team key", "Project page", "Agreement PDF"] : [];
    var eh = ensureHeaders(sh, heads.concat(extra));
    if (app) {
      /* the same person applying twice, or already in someone else's team, or applying to both problems */
      var emails = [d.email].concat((app.mates || []).map(function (m) { return m.email; }));
      findEmails(sh, EMAIL_COLS, emails).forEach(function (h) {
        notes.push("Same person as " + h.id + " (" + h.email + ")"); addNote(sh, h.row, "Same person as " + app.id + " (" + h.email + ")");
      });
      (app.otherSheets || []).forEach(function (o) {
        var osh = ss.getSheetByName(o);
        findEmails(osh, EMAIL_COLS, emails).forEach(function (h) {
          notes.push("Also applied to " + o.replace(/ applications$/, "") + " as " + h.id); addNote(osh, h.row, "Also applied to " + String(d.sheet).replace(/ applications$/, "") + " as " + app.id);
        });
      });
      /* many applications from one network in an hour: still saved, but no automatic emails until you check */
      if (d.ip) {
        var cache = CacheService.getScriptCache(), ck = "ip:" + d.ip, n = Number(cache.get(ck) || 0) + 1;
        cache.put(ck, String(n), 3600);
        if (n > 30) { notes.push("Many applications from one network this hour: no emails sent. Check it, then use CEF > Resend"); cache.put("hold:" + app.id, "1", 3600); }
      }
    }
    var have = eh.have, row = have.map(function (h) {
      if (h === "Submitted") return new Date();
      if (h === "Status") return app ? "Accepted" : "New";
      if (h === "Notes") return notes.join("; ");
      if (h === "Project page" && app) return app.page;
      if (h === "Team key" && app) return app.key;
      var i = heads.indexOf(h); return i < 0 ? "" : safe(vals[i]);
    });
    sh.appendRow(row); rowNo = sh.getLastRow();
    if (t.isNew || eh.added) formatTab(sh);
  } finally { lock.releaseLock(); }

  if (app && d.defer) return { ok: true, id: app.id };   /* emails and the PDF follow in a second call ("after") */
  if (app) return afterApply(d, rowNo, sh, notes);
  alertTeam(ss, d, notes);
  if (String(d.sheet) === "Members" && d.ack) memberWelcome(d);   /* community members always get the full welcome */
  else if (prop("AUTO_REPLY") === "on" && d.ack) sendAck(d.email, d.ack);
  return { ok: true, id: "" };
}

/* after an application is saved: signed agreement PDF, team alert, welcome emails. Never runs twice for one ID. */
function afterApply(d, rowNo, sh, notes) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), app = d.app, cache = CacheService.getScriptCache();
  if (!app || cache.get("after:" + app.id)) return { ok: true };
  cache.put("after:" + app.id, "1", 21600);
  if (!sh) { var a = findApp(ss, d.sheet, app.id); if (!a) return { ok: false, error: "row not found" }; sh = a.sh; rowNo = a.row; notes = String(a.g("Notes") || "").split("; ").filter(String); }
  var pdf = agreementPdf(d);
  if (pdf) { var pc = col(headersOf(sh), "Agreement PDF"); if (pc) sh.getRange(rowNo, pc).setValue(pdf); }
  var held = !!cache.get("hold:" + app.id);
  {
    var team = { lead: { name: d.name, email: d.email }, mates: app.mates || [], teamname: app.teamname };
    var pairs = (d.pairs || []).concat([["Team", teamLines(team)]]);
    if (pdf) pairs.push(["Signed agreement (PDF)", pdf]);
    alertTeam(ss, { sheet: d.sheet, title: d.title, name: d.name, email: d.email, pairs: pairs }, notes);
    if (app.welcome && !held) { welcomeAll(team, app.info, null); logEmail(sh, rowNo, "welcome"); }
  }
  return { ok: true, id: app.id };
}

/* ───────────── signed agreement PDF ───────────── */
/* One PDF per application, saved to Drive: the agreement text, who signed, the typed signature and the time (IST).
   Folder: "Signed agreements folder link" in Settings, or a folder called "CEF signed agreements" made in your Drive. */
function agreementFolder() {
  var url = String(settings()["Signed agreements folder link"] || ""), m = /[-\w]{25,}/.exec(url);
  if (m) { try { return DriveApp.getFolderById(m[0]); } catch (e) { } }
  var it = DriveApp.getFoldersByName("CEF signed agreements");
  return it.hasNext() ? it.next() : DriveApp.createFolder("CEF signed agreements");
}
function agreementPdf(d) {
  var app = d.app, ag = app && app.info && app.info.agree; if (!ag) return "";
  try {
    var when = Utilities.formatDate(app.signed ? new Date(app.signed) : new Date(), "Asia/Kolkata", "d MMMM yyyy, h:mm:ss a") + " IST";
    var mates = (app.mates || []).map(function (m) { return "<tr><td>" + esc(m.name) + "</td><td>" + esc(m.email) + "</td><td>Teammate. Agreement confirmed by the applicant on their behalf; sent a copy by email.</td></tr>"; }).join("");
    var site = (app.info && app.info.site) || "https://cleanenergyforum.in";
    var html = '<html><head><meta charset="utf-8"><style>body{font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;font-size:12pt;line-height:1.5;margin:36px}' +
      'h1{font-size:20pt;margin:0 0 4px}.sub{color:#555;margin:0 0 22px}.bar{border-top:4px solid ' + GREEN + ';margin:0 0 20px}' +
      'table{border-collapse:collapse;width:100%;margin:8px 0 18px}td,th{border:1px solid #ccc;padding:7px 9px;text-align:left;vertical-align:top;font-size:11pt}th{background:#F1F0EC;width:32%}' +
      '.text{border-left:4px solid ' + GREEN + ';background:#F7F6F2;padding:14px 16px;margin:10px 0 22px}.sig{font-family:"Brush Script MT",cursive;font-size:22pt;margin:6px 0 0}.small{color:#666;font-size:9.5pt}</style></head><body>' +
      '<div class="bar"></div><img src="' + esc(site) + '/img/clean-energy-forum-logo-512.png" width="60" height="60" alt=""><h1>' + esc(ag.title) + "</h1>" +
      '<p class="sub">Clean Energy Forum, powered by Indorama Ventures Center for Clean Energy &middot; ' + esc(app.problem) + ": " + esc(app.project) + "</p>" +
      "<table><tr><th>Application ID</th><td>" + esc(app.id) + "</td></tr><tr><th>Agreement version</th><td>" + esc(ag.id) + "</td></tr>" +
      "<tr><th>Signed by</th><td>" + esc(d.name) + " (" + esc(d.email) + ")</td></tr>" + (app.org ? "<tr><th>College or organisation</th><td>" + esc(app.org) + "</td></tr>" : "") +
      "<tr><th>Date and time</th><td>" + esc(when) + "</td></tr>" + (app.teamname ? "<tr><th>Team</th><td>" + esc(app.teamname) + "</td></tr>" : "") + "</table>" +
      "<h3>Agreement</h3><div class=\"text\">" + esc(ag.text) + "</div>" +
      "<h3>Signature</h3><p>The applicant ticked “I have read and agree” and typed their full name as a signature:</p><p class=\"sig\">" + esc(app.sign || d.name) + "</p><p>" + esc(d.name) + " &middot; " + esc(when) + "</p>" +
      (mates ? "<h3>Teammates</h3><table><tr><th>Name</th><th>Email</th><th>Status</th></tr>" + mates + "</table>" : "") +
      '<p class="small">Submitted through ' + esc(String(site).replace(/^https?:\/\//, "")) + (app.country ? " from " + esc(app.country) : "") + ". This record was created automatically when the application was sent.</p></body></html>";
    var blob = Utilities.newBlob(html, "text/html", "agreement.html").getAs("application/pdf").setName(ag.id + " " + app.id + " " + String(d.name).replace(/[^\w\s.-]/g, "") + ".pdf");
    return agreementFolder().createFile(blob).getUrl();
  } catch (e) { mailFailed("(Drive)", "Agreement PDF for " + app.id, e); return ""; }
}

/* ───────────── team pages ───────────── */
/* finds the application row for an ID; returns null or {sh, row, have, r, g} */
function findApp(ss, sheet, id) {
  var sh = ss.getSheetByName(sheet); if (!sh || sh.getLastRow() < 2) return null;
  var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues(), k = have.indexOf("Application ID");
  for (var i = 0; i < data.length; i++) if (String(data[i][k]).toUpperCase() === id) {
    var r = data[i];
    return { sh: sh, row: i + 2, have: have, r: r, g: function (h) { var x = have.indexOf(h); return x < 0 ? "" : String(r[x] == null ? "" : r[x]).trim(); } };
  }
  return null;
}
function teamOf(a) {
  var mates = [];
  for (var i = 1; i <= 2; i++) if (a.g("Teammate " + i + " email")) mates.push({ name: a.g("Teammate " + i + " name"), email: a.g("Teammate " + i + " email").toLowerCase() });
  return { lead: { name: a.g("Full name"), email: a.g("Email").toLowerCase() }, mates: mates, teamname: a.g("Team name") };
}
function teamLines(t) {
  return [t.lead.name + " <" + t.lead.email + "> (applied)"].concat(t.mates.map(function (m) { return m.name + " <" + m.email + ">"; })).join("\n");
}
function same(a, b) { /* compares secrets without stopping at the first wrong character */
  a = String(a); b = String(b); if (!a || a.length !== b.length) return false;
  var x = 0; for (var i = 0; i < a.length; i++) x |= a.charCodeAt(i) ^ b.charCodeAt(i); return x === 0;
}
/* checks the key (or, to open the page, a member's email); too many wrong tries on one ID locks it for 10 minutes */
function auth(d, allowLogin) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), cache = CacheService.getScriptCache(), ck = "fail:" + d.id;
  var fails = Number(cache.get(ck) || 0);
  if (fails >= 8) return { err: { ok: false, code: "locked" } };
  var a = findApp(ss, d.appSheet || d.sheet, d.id), ok = false;
  if (a) {
    if (d.key) ok = same(d.key, a.g("Team key"));
    else if (allowLogin && d.login) { var t = teamOf(a); ok = [t.lead.email].concat(t.mates.map(function (m) { return m.email; })).indexOf(d.login) >= 0; }
  }
  if (!ok) { cache.put(ck, String(fails + 1), 600); return { err: { ok: false, code: d.login ? "no_match" : "bad_key" } }; }
  if (a.g("Status") === "Withdrawn") return { err: { ok: false, code: "withdrawn" } };
  if (a.g("Status") === "Dropped" && !allowLogin) return { err: { ok: false, code: "dropped" } };
  return { ss: ss, a: a };
}
function latest(ss, tab, id) {
  var sh = ss.getSheetByName(tab); if (!sh) return null;
  var row = findRowById(sh, id); if (!row) return null;
  var have = headersOf(sh), r = sh.getRange(row, 1, 1, have.length).getValues()[0], o = {};
  have.forEach(function (h, i) { o[h] = r[i] instanceof Date ? Utilities.formatDate(r[i], "Asia/Kolkata", "d MMM yyyy, h:mm a") : String(r[i]); });
  return o;
}
function findRowById(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  var have = headersOf(sh), k = have.indexOf("Application ID"); if (k < 0) return 0;
  var v = sh.getRange(2, k + 1, sh.getLastRow() - 1, 1).getValues(), last = 0;
  v.forEach(function (r, i) { if (String(r[0]).toUpperCase() === id) last = i + 2; });
  return last;
}
function teamLoad(d) {
  var x = auth(d, true); if (x.err) return x.err;
  var a = x.a, t = teamOf(a), set = settings();
  return { ok: true, team: {
    id: d.id, key: a.g("Team key"), teamname: t.teamname, lead: t.lead, mates: t.mates,
    dataLink: a.g("Data access") ? (a.g("Private data link") || set[dataKey(d.sheet)] || "") : "", whatsapp: set["WhatsApp group link"] || "",
    dropped: a.g("Status") === "Dropped",
    checkin: latest(x.ss, "Check-ins", d.id), submission: latest(x.ss, "Submissions", d.id) } };
}

function teamUpdate(d) {
  var x = auth(d, false); if (x.err) return x.err;
  var ss = x.ss, a = x.a, before = teamOf(a), mates = d.mates || [];
  var emails = mates.map(function (m) { return m.email; });
  if (emails.indexOf(before.lead.email) >= 0) return { ok: false, code: "taken" };
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    /* a new member can't already be on another team, in this problem or the other */
    var fresh = emails.filter(function (e) { return before.mates.map(function (m) { return m.email; }).indexOf(e) < 0; });
    var clash = findEmails(a.sh, EMAIL_COLS, fresh, a.row).length;
    (d.otherSheets || []).forEach(function (o) { var osh = ss.getSheetByName(o); if (osh && o !== d.sheet) clash += findEmails(osh, EMAIL_COLS, fresh).length; });
    if (clash) return { ok: false, code: "taken" };
    var eh = ensureHeaders(a.sh, ["Team name", "Team size", "Teammate 1 name", "Teammate 1 email", "Teammate 2 name", "Teammate 2 email"]);
    var put = function (h, v) { a.sh.getRange(a.row, col(eh.have, h)).setValue(safe(v)); };
    put("Team name", d.teamname || ""); put("Team size", String(mates.length + 1));
    for (var i = 0; i < 2; i++) { put("Teammate " + (i + 1) + " name", mates[i] ? mates[i].name : ""); put("Teammate " + (i + 1) + " email", mates[i] ? mates[i].email : ""); }
  } finally { lock.releaseLock(); }
  var after = { lead: before.lead, mates: mates, teamname: d.teamname || "" };
  var was = before.mates.map(function (m) { return m.email; });
  var added = mates.filter(function (m) { return was.indexOf(m.email) < 0; });
  var removed = before.mates.filter(function (m) { return emails.indexOf(m.email) < 0; });
  var kept = [before.lead].concat(mates.filter(function (m) { return was.indexOf(m.email) >= 0; }));
  var summary = (added.length ? "Added: " + added.map(function (m) { return m.name; }).join(", ") + ". " : "") + (removed.length ? "Removed: " + removed.map(function (m) { return m.name; }).join(", ") + ". " : "") + (before.teamname !== after.teamname ? "Team name: " + (after.teamname || "none") + "." : "");
  addNote(a.sh, a.row, "Team changed " + stamp() + ": " + (summary.trim() || "no change"));
  if (added.length) welcomeAll(after, d.info, added);
  /* keep data access in step with the team, once it has been given */
  if (a.g("Data access")) {
    var folder = dataFolder(d.sheet);
    if (folder) { added.forEach(function (m) { grant(folder, m.email); }); removed.forEach(function (m) { revoke(folder, m.email); }); }
  }
  removed.forEach(function (m) { sendMail(m.email, "You’ve been taken off a team for " + d.info.problem + " (" + d.id + ")", "<p>Hi " + esc(first(m.name)) + ",</p><p>Your team for <b>" + esc(d.info.problem) + "</b> has changed, and you’re no longer on it. The team page link you had won’t show you the team any more.</p><p>If that’s a mistake, talk to " + esc(before.lead.name) + " or reply to this email. You’re welcome to apply again on your own while applications are open.</p>", d.info.site); });
  if (summary) kept.forEach(function (m) { sendMail(m.email, "Your team changed: " + d.info.problem + " (" + d.id + ")", "<p>Hi " + esc(first(m.name)) + ",</p><p>Your team for <b>" + esc(d.info.problem) + "</b> was just changed on the team page. " + esc(summary) + "</p><p><b>Your team now</b><br>" + esc(teamLines(after)).replace(/\n/g, "<br>") + "</p>" + button(d.info.link, "Open your team page") + "<p>If you didn’t expect this, reply to this email.</p>", d.info.site); });
  logEmail(a.sh, a.row, "team change");
  alertTeam(ss, { sheet: d.sheet, title: d.info.problem + ": team changed (" + d.id + ")", name: before.lead.name, email: before.lead.email, pairs: [["Application ID", d.id], ["Change", summary || "no change"], ["Team now", teamLines(after)]] }, []);
  return { ok: true };
}

/* week 2 check-in and final submission: one row per team, replaced if they send again */
function teamForm(d) {
  var x = auth(d, false); if (x.err) return x.err;
  /* the final submission only opens after the week 2 milestone */
  if (d.action === "submit" && !kept(x.a) && !findRowById(x.ss.getSheetByName("Check-ins") || { getLastRow: function () { return 0; } }, d.id)) return { ok: false, code: "no_checkin" };
  var ss = x.ss, a = x.a, t = teamOf(a), heads = (d.headers || []).concat(["Team", "Lead applicant", "Lead email"]), vals = (d.values || []).concat([t.teamname, t.lead.name, t.lead.email]);
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var tt = getTab(ss, d.sheet), sh = tt.sh, eh = ensureHeaders(sh, heads), have = eh.have, prior = findRowById(sh, d.id);
    var times = prior ? Number(sh.getRange(prior, col(have, "Times sent")).getValue() || 1) + 1 : 1;
    var row = have.map(function (h) {
      if (h === "Submitted") return new Date();
      if (h === "Times sent") return times;
      if (h === "Notes") return prior ? String(sh.getRange(prior, col(have, "Notes")).getValue()) : "";
      var i = heads.indexOf(h); return i < 0 ? "" : safe(vals[i]);
    });
    if (prior) sh.getRange(prior, 1, 1, have.length).setValues([row]); else sh.appendRow(row);
    if (tt.isNew || eh.added) formatTab(sh);
    var c = col(a.have, d.action === "checkin" ? "Check-in" : "Final submission");
    if (c) a.sh.getRange(a.row, c).setValue((d.values[d.values.length - 1] === "Late" ? "Late, " : "") + stamp() + (times > 1 ? " (sent " + times + " times)" : ""));
  } finally { lock.releaseLock(); }
  var label = d.action === "checkin" ? "week 2 milestone" : "final submission";
  alertTeam(ss, { sheet: d.sheet, title: d.title, name: t.lead.name, email: t.lead.email, pairs: (d.pairs || []).concat([["Team", teamLines(t)]]) }, times > 1 ? ["Sent again: replaces the earlier one"] : []);
  [t.lead].concat(t.mates).forEach(function (m) {
    sendMail(m.email, "Received: your " + label + " for " + d.problem + " (" + d.id + ")", "<p>Hi " + esc(first(m.name)) + ",</p><p>We’ve got your team’s " + label + (times > 1 ? ". It replaces the one sent earlier" : "") + ". Here’s a copy:</p>" + table(d.pairs) + button(d.link, "Open your team page"), "");
  });
  return { ok: true };
}

/* "email me my link": answers the same way whether or not the email is on an application */
function sendLinks(d) {
  var cache = CacheService.getScriptCache(), ck = "link:" + d.email;
  if (cache.get(ck)) return { ok: false, code: "too_many" };
  cache.put(ck, "1", 600);
  var ss = SpreadsheetApp.getActiveSpreadsheet(), found = [];
  (d.sheets || []).forEach(function (s) {
    var sh = ss.getSheetByName(s); if (!sh) return;
    findEmails(sh, EMAIL_COLS, [d.email]).forEach(function (h) {
      var a = findApp(ss, s, String(h.id).toUpperCase()); if (!a || !a.g("Team key")) return;
      found.push({ problem: s.replace(/ applications$/, ""), id: a.g("Application ID"), link: d.site + "/team/#" + a.g("Application ID") + "." + a.g("Team key"), name: email2name(a, d.email) });
    });
  });
  if (found.length) sendMail(d.email, "Your team page link", "<p>Hi " + esc(first(found[0].name)) + ",</p><p>Here’s the link to your team page. Keep it to your team.</p>" +
    found.map(function (f) { return "<p><b>" + esc(f.problem) + "</b> (" + esc(f.id) + ")</p>" + button(f.link, "Open your team page"); }).join("") +
    "<p>You can also sign in on the team page with your application ID and this email.</p>", d.site);
  return { ok: true };
}
function email2name(a, email) {
  var t = teamOf(a); if (t.lead.email === email) return t.lead.name;
  var m = t.mates.filter(function (x) { return x.email === email; })[0]; return m ? m.name : "";
}

/* ───────────── emails sent automatically ───────────── */
function alertTeam(ss, d, notes) {
  var to = prop("NOTIFY_EMAIL"), tab = String(d.sheet || "");
  var skip = String(prop("NOTIFY_SKIP") || "").split(",").map(function (s) { return s.trim(); });
  if (!to || skip.indexOf(tab) >= 0) return;
  var pairs = (d.pairs || []).concat(notes.length ? [["Notes", notes.join("; ")]] : []);
  try {
    MailApp.sendEmail({
      to: to, replyTo: d.email || undefined, subject: "[CEF " + tab + "] " + d.title.replace(/^[^:]*: /, "") + ": " + d.name,
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:14px;color:#222;max-width:640px">' +
        '<p style="font-size:16px;margin:0 0 12px"><b>' + esc(d.title) + ": " + esc(d.name) + "</b></p>" + table(pairs) +
        '<p style="color:#666;margin-top:16px">Reply to this email to answer ' + esc(d.name) + ' directly. <a href="' + esc(ss.getUrl()) + '">Open the sheet</a></p></div>'
    });
  } catch (err) { mailFailed(to, "[CEF " + tab + "]", err); }
}
function table(pairs) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:14px">' + (pairs || []).map(function (x) {
    return '<tr><td style="color:#6B6B6B;vertical-align:top;width:36%;padding:9px 12px 9px 0;border-top:1px solid #ECEAE4">' + esc(x[0]) + '</td><td style="white-space:pre-wrap;padding:9px 0;border-top:1px solid #ECEAE4;color:#1A1A1A">' + esc(x[1]) + "</td></tr>";
  }).join("") + "</table>";
}
function button(href, label) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0"><tr><td style="background:' + GREEN + ';border-radius:999px"><a href="' + esc(href) + '" style="display:inline-block;padding:13px 26px;color:#ffffff;font-weight:bold;font-size:15px;text-decoration:none;border-radius:999px">' + esc(label) + " &rarr;</a></td></tr></table>";
}
/* a labelled block inside an email, e.g. "Your team" or "Dates" */
function section(title, inner) {
  return '<div style="margin:22px 0 0"><p class="e-label" style="margin:0 0 8px;font-size:12px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:' + GREEN + '">' + esc(title) + "</p>" + inner + "</div>";
}
function idBox(id) {
  return '<div class="e-box" style="margin:18px 0;padding:16px 18px;border:2px dashed ' + GREEN + ';border-radius:14px;background:#F2F8F4"><p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:' + GREEN + '">Your application ID</p><p class="e-h" style="margin:6px 0 0;font-size:28px;font-weight:800;letter-spacing:.08em;color:#111">' + esc(id) + "</p></div>";
}
/* every email: logo header, white card, footer */
/* every email: logo header, white card, footer. Works in light and dark mode: clients that support it switch to the dark
   colours below; others (like Gmail) adjust the light design themselves, which this layout is built to survive. */
var DARK_CSS = ":root{color-scheme:light dark;supported-color-schemes:light dark}" +
  "@media (prefers-color-scheme:dark){.e-bg{background:#121212!important}.e-card{background:#1E1E1E!important;color:#E8E8E8!important}" +
  ".e-card p,.e-card li,.e-card td{color:#E8E8E8!important}.e-muted{color:#B5B5B5!important}.e-h{color:#FFFFFF!important}" +
  ".e-box{background:#16301F!important;border-color:#3DAA6D!important}.e-warn{background:#3A2A12!important}.e-alert{background:#3A1614!important}" +
  ".e-line td{border-color:#333!important}.e-label{color:#6FD39B!important}.e-link{color:#6FD39B!important}.e-dot{background:#2E7D4F!important;color:#FFFFFF!important}.e-dot-r{background:#B3261E!important;color:#FFFFFF!important}}";
function wrap(inner, site) {
  site = site || "https://cleanenergyforum.in";
  var host = String(site).replace(/^https?:\/\//, "");
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><style>' + DARK_CSS + "</style></head>" +
    '<body style="margin:0;padding:0"><div class="e-bg" style="margin:0;padding:24px 12px;background:#F1F0EC">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse">' +
    '<tr><td style="background:' + GREEN + ';padding:20px 28px;border-radius:16px 16px 0 0">' +
    '<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="background:#ffffff;border-radius:10px;padding:6px"><img src="' + esc(site) + '/img/clean-energy-forum-logo-512.png" width="44" height="44" alt="Clean Energy Forum" style="display:block;border:0"></td>' +
    '<td style="padding-left:14px;font-family:Arial,Helvetica,sans-serif;color:#ffffff"><div style="font-size:17px;font-weight:bold;color:#ffffff">Clean Energy Forum</div><div style="font-size:12px;color:#D7EBDF">Powered by Indorama Ventures Center for Clean Energy</div></td></tr></table></td></tr>' +
    '<tr><td class="e-card" style="background:#ffffff;padding:28px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#222;border-radius:0 0 16px 16px">' + inner +
    '<p class="e-muted" style="margin:26px 0 0;color:#444">Clean Energy Forum</p></td></tr>' +
    '<tr><td class="e-muted" style="padding:16px 8px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:#777">' +
    '<a class="e-link" href="' + esc(site) + '" style="color:' + GREEN + ';text-decoration:none">' + esc(host) + "</a> &middot; Questions? Reply to this email.</td></tr></table></div></body></html>";
}
/* a picture of the person's problem at the top of the round emails */
function banner(problem, site) {
  var slug = /roof/i.test(problem) ? "cool-roofs" : "clean-air";
  site = site || "https://cleanenergyforum.in";
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:0 0 20px;border-collapse:collapse"><tr><td style="border-radius:14px;overflow:hidden;background:#1d3a2a">' +
    '<img src="' + site + "/img/email/" + slug + '.jpg" width="544" alt="" style="display:block;width:100%;max-width:544px;height:auto;border:0;border-radius:14px 14px 0 0">' +
    '<div style="padding:12px 16px;background:' + GREEN + ';color:#ffffff;font-family:Arial,Helvetica,sans-serif;border-radius:0 0 14px 14px"><span style="font-size:12px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#D7EBDF">Problem ' + (slug === "cool-roofs" ? "01" : "02") + "</span><br><span style=\"font-size:17px;font-weight:bold;color:#ffffff\">" + esc(problem) + "</span></div></td></tr></table>";
}
/* the five weeks as a visual timeline; "now" highlights a step */
function timeline(steps, now) {
  return '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">' + steps.map(function (s, k) {
    var on = k === now, last = k === steps.length - 1, colour = s[3] ? "#B3261E" : GREEN;
    return "<tr><td style=\"width:34px;vertical-align:top;padding:0\"><div class=\"" + (s[3] ? "e-dot-r" : "e-dot") + "\" style=\"width:26px;height:26px;border-radius:50%;background:" + (on ? colour : (s[3] ? "#B3261E" : "#DDEBE2")) + ";color:" + (on || s[3] ? "#fff" : GREEN) + ";font:bold 13px/26px Arial,sans-serif;text-align:center\">" + (k + 1) + "</div>" +
      (last ? "" : "<div style=\"width:2px;height:34px;background:#DDEBE2;margin:2px 0 2px 12px\"></div>") + "</td>" +
      "<td style=\"vertical-align:top;padding:2px 0 12px 8px\"><div class=\"e-label\" style=\"font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:" + colour + "\">" + esc(s[0]) + "</div>" +
      "<div class=\"e-h\" style=\"font-size:15px;font-weight:bold;color:#111\">" + esc(s[1]) + "</div><div class=\"e-muted\" style=\"font-size:14px;color:#555\">" + esc(s[2]) + "</div></td></tr>";
  }).join("") + "</table>";
}
/* a countdown bar for the reminders: how much of the time is used up */
function bar(label, fraction, colour) {
  var pct = Math.max(4, Math.min(100, Math.round(fraction * 100)));
  return '<div style="margin:16px 0"><div class="e-muted" style="font-size:12px;font-weight:bold;letter-spacing:.06em;text-transform:uppercase;color:#555;margin-bottom:6px">' + esc(label) + "</div>" +
    '<div style="height:12px;border-radius:999px;background:#E6E6E6"><div style="width:' + pct + "%;height:12px;border-radius:999px;background:" + colour + '"></div></div></div>';
}
function callout(kind, title, body) {
  var bg = kind === "alert" ? "#FCE8E6" : kind === "warn" ? "#FFF4DE" : "#F2F8F4", br = kind === "alert" ? "#B3261E" : kind === "warn" ? "#E0A500" : GREEN;
  return '<div class="e-' + (kind === "alert" ? "alert" : kind === "warn" ? "warn" : "box") + '" style="margin:18px 0;padding:14px 16px;border-left:4px solid ' + br + ";background:" + bg + ';border-radius:0 12px 12px 0"><p class="e-h" style="margin:0 0 6px;font-weight:bold;color:#111">' + title + "</p>" + body + "</div>";
}
function sendMail(to, subject, inner, site) {
  var o = { to: to, name: "Clean Energy Forum", subject: subject, htmlBody: wrap(inner, site) };
  if (prop("REPLY_TO")) o.replyTo = prop("REPLY_TO");
  try { MailApp.sendEmail(o); return true; }
  catch (err) { mailFailed(to, subject, err); return false; }
}
/* a failed email never breaks the form, but it is written down where you can see it */
function mailFailed(to, subject, err) {
  var msg = new Date().toISOString() + " to " + to + " (" + subject + "): " + String(err).slice(0, 300);
  try { PropertiesService.getScriptProperties().setProperty("LAST_MAIL_ERROR", msg); } catch (e) { }
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName("Email problems") || ss.insertSheet("Email problems");
    if (sh.getLastRow() < 1) sh.appendRow(["When", "To", "Subject", "What went wrong"]);
    sh.appendRow([new Date(), to, subject, String(err).slice(0, 500)]);
  } catch (e) { }
}
function agreementBlock(a) {
  return a ? '<div style="margin:10px 0 0;padding:14px 16px;border-left:4px solid ' + GREEN + ';background:#F7F6F2;border-radius:0 10px 10px 0;font-size:14px"><b>' + esc(a.title) + '</b> <span style="color:#888">(' + esc(a.id) + ")</span><br>" + esc(a.text) + "</div>" : "";
}
/* the welcome email: to everyone on the team, or only to "only" (new members added later) */
function welcomeAll(team, info, only) {
  var set = settings(), wa = set["WhatsApp group link"] || "";
  var people = only || [team.lead].concat(team.mates);
  people.forEach(function (m) {
    var isLead = m.email === team.lead.email;
    var dates = table([["Kick-off", info.kickoff], ["Week 2 milestone due (required)", info.checkin], ["Final submission due", info.final], ["Review", "Week of " + info.review]]);
    var inner = '<h1 style="margin:0 0 6px;font-size:24px;line-height:1.25;color:#111">You’re in, ' + esc(first(m.name)) + ".</h1>" +
      '<p style="margin:0;color:#444">' + (isLead ? "You’ve" : esc(team.lead.name) + " has") + " signed " + (isLead && !team.mates.length ? "up" : (team.teamname ? "team <b>" + esc(team.teamname) + "</b>" : "your team") + " up") +
      " for <b>" + esc(info.problem) + "</b>: " + esc(info.project) + "</p>" + idBox(info.id) +
      "<p style=\"margin:0\">Your team page is where you see your team, change teammates, hand in the week 2 milestone and your final work. Sign in with the button below, or with your application ID and this email.</p>" +
      button(info.link, "Open your team page") +
      (team.mates.length ? section("Your team", esc(teamLines(team)).replace(/\n/g, "<br>")) : "") +
      section("Dates", dates) +
      section("What happens next", "<ol style=\"margin:0;padding-left:20px\"><li>At kick-off you get view access to the confidential data, with this email address. The link appears on your team page.</li><li>Build for 4 weeks. Hand in the required week 2 milestone on your team page; teams without it are dropped.</li><li>By the end of week 4, hand in a PDF report and your code on your team page (a short video is optional).</li><li>Present to the mentor in week 5.</li></ol>") +
      (info.mentor ? section("Your mentor", esc(info.mentor)) : "") +
      section("Participants’ WhatsApp group", wa ? '<a href="' + esc(wa) + '" style="color:' + GREEN + ';font-weight:bold">Join the group</a>' : "We’ll send the link before kick-off.") +
      section(isLead ? "What you agreed to" : "The rules you’re agreeing to", (isLead ? "" : "<p style=\"margin:0 0 6px\">" + esc(team.lead.name) + " confirmed you’ve read and agree to these. Please read them now.</p>") + agreementBlock(info.agree) +
        '<p style="margin:10px 0 0;font-size:14px">Full rules and FAQs: <a href="' + esc(info.page) + '" style="color:' + GREEN + '">' + esc(String(info.page).replace(/^https?:\/\//, "")) + "</a></p>") +
      (isLead ? "" : '<p style="margin:18px 0 0;padding:12px 14px;background:#FFF8E5;border-radius:10px;font-size:14px"><b>Didn’t agree to join, or don’t agree with these rules?</b> Reply to this email and we’ll take you off the team.</p>') +
      '<p style="margin:18px 0 0;font-size:14px;color:#666">This is a hands-on project, not a test or a selection. If your work stands out, the lab may invite you to keep working with them.</p>';
    sendMail(m.email, "You’re in: " + info.problem + " (" + info.id + ")", inner, info.site);
  });
}
function sendAck(to, a) {
  var steps = a.steps || [];
  sendMail(to, a.subject, "<p>Hi " + esc(a.first) + ",</p><p>" + esc(a.text) + "</p>" +
    (steps.length ? "<p><b>What happens next</b></p><ol>" + steps.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>" : "") +
    (a.whatsapp ? '<p><a href="' + esc(a.whatsapp) + '" style="color:' + GREEN + ';font-weight:bold">Join our WhatsApp community</a></p>' : ""), a.site);
}

/* ───────────── formatting ───────────── */
function formatTab(sh) {
  var have = headersOf(sh), n = have.length, rows = Math.max(sh.getMaxRows(), 2);
  sh.getRange(1, 1, 1, n).setFontWeight("bold").setBackground(GREEN).setFontColor("#FFFFFF").setVerticalAlignment("middle").setWrap(true);
  sh.setRowHeight(1, 40);
  sh.setFrozenRows(1);
  sh.setFrozenColumns(Math.min(isAppTab(sh.getName()) ? 3 : 2, n));
  var kc = have.indexOf("Team key") + 1; if (kc) sh.getRange(2, kc, rows - 1, 1).setFontColor("#999999");
  sh.getRange(2, 1, rows - 1, 1).setNumberFormat("dd mmm yyyy, hh:mm");
  have.forEach(function (h, i) {
    var w = LONG.test(h) ? 300 : /email/i.test(h) ? 220 : h === "Submitted" ? 140 : h === "Status" || h === "Times sent" ? 110 : h === "Notes" ? 260 : 150;
    sh.setColumnWidth(i + 1, w);
    sh.getRange(2, i + 1, rows - 1, 1).setWrap(LONG.test(h) || h === "Notes").setVerticalAlignment("top");
  });
  var sc = /^(Check-ins|Submissions)$/.test(sh.getName()) ? 0 : have.indexOf("Status") + 1;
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

/* ───────────── the CEF menu ───────────── */
function onOpen() {
  SpreadsheetApp.getUi().createMenu("CEF")
    .addItem("Send week 2 milestone reminders (teams that haven’t handed it in)", "sendCheckinReminders")
    .addItem("Send week 4 reminders (teams that haven’t handed in)", "sendReminders")
    .addItem("Give data access to all teams (at kick-off)", "giveDataAccess")
    .addItem("Drop teams with no week 2 milestone (after 10 Jan)", "dropMissedWeek2")
    .addItem("Set up scheduled emails (run once)", "setUp")
    .addItem("Resend the welcome email to the selected rows", "resendSelected")
    .addSeparator()
    .addItem("Edit email wording and dates", "openTemplates")
    .addItem("Send me a test email", "testEmail")
    .addItem("Tidy formatting", "tidyAll")
    .addToUi();
}
function dataKey(sheet) { return String(sheet).replace(/ applications$/, "") + " data folder link"; }
function dataFolder(sheet) {
  var url = String(settings()[dataKey(sheet)] || ""), m = /[-\w]{25,}/.exec(url);
  if (!m) return null;
  try { return DriveApp.getFolderById(m[0]); } catch (e) { try { return DriveApp.getFileById(m[0]); } catch (e2) { return null; } }
}
function grant(item, email) { try { item.addViewer(email); return true; } catch (e) { mailFailed(email, "Data access", e); return false; } }
function revoke(item, email) { try { item.removeViewer(email); } catch (e) { } }
/* after the week 2 deadline: every Accepted team without a milestone is marked Dropped, loses data access and is told.
   Runs by itself just after the deadline (scheduled when you give data access), or from the CEF menu. Safe to run again. */
function dropMissedWeek2(e) {
  var manual = !e, ui = null; try { if (manual) ui = SpreadsheetApp.getUi(); } catch (x) { manual = false; }
  if (Date.now() < Date.parse(WEEK2_DUE)) { if (ui) ui.alert("The week 2 deadline hasn’t passed yet (10 January, 11:59 pm IST). Nothing was changed."); return; }
  var ss = SpreadsheetApp.getActiveSpreadsheet(), ci = ss.getSheetByName("Check-ins"), dropped = [], site = settings()["Website"] || "https://cleanenergyforum.in";
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()) && sh.getLastRow() > 1; }).forEach(function (sh) {
    var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues(), folder = null, fetched = false;
    data.forEach(function (r, i) {
      var a = { g: function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(r[k]).trim(); } };
      if (a.g("Status") !== "Accepted") return;
      if (kept(a) || (ci && findRowById(ci, a.g("Application ID")))) return;   /* "Keep in project" = Yes overrides the rule */
      var t = teamOf(a), people = [t.lead].concat(t.mates);
      sh.getRange(i + 2, col(have, "Status")).setValue("Dropped");
      addNote(sh, i + 2, "Dropped " + stamp() + ": no week 2 milestone");
      if (a.g("Data access")) { if (!fetched) { folder = dataFolder(sh.getName()); fetched = true; } if (folder) people.forEach(function (m) { revoke(folder, m.email); }); sh.getRange(i + 2, col(have, "Data access")).setValue(""); }
      people.forEach(function (m) {
        sendMail(m.email, "You’re no longer in " + sh.getName().replace(/ applications$/, "") + " (" + a.g("Application ID") + ")", droppedEmail(m, sh.getName().replace(/ applications$/, ""), a.g("Application ID"), site), site);
      });
      logEmail(sh, i + 2, "dropped");
      dropped.push(a.g("Application ID"));
    });
  });
  if (ui) ui.alert(dropped.length ? "Dropped " + dropped.length + " team(s) with no week 2 milestone: " + dropped.join(", ") + "." : "Every Accepted team has handed in its milestone. Nobody was dropped.");
}
/* schedules dropMissedWeek2 for 5 minutes after the deadline, once */
function scheduleWeek2Drop() {
  try {
    var has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "dropMissedWeek2"; });
    if (!has) ScriptApp.newTrigger("dropMissedWeek2").timeBased().at(new Date(Date.parse(WEEK2_DUE) + 5 * 60000)).create();
    return true;
  } catch (e) { mailFailed("(Schedule)", "Week 2 automatic drop", e); return false; }
}

/* kick-off: every member of every Accepted team gets view access to their problem's data folder; Withdrawn teams lose it */
function giveDataAccess() {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActiveSpreadsheet(), done = 0, skipped = [], missing = [], mailed = 0, granted = [];
  var set = settings(), kt = template("kickoff"), site = set["Website"] || "https://cleanenergyforum.in";
  /* count first, so the day's email limit is never hit halfway */
  var need = 0;
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()) && sh.getLastRow() > 1; }).forEach(function (sh) {
    var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues();
    data.forEach(function (r) { var g = function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(r[k]).trim(); };
      if (g("Status") === "Accepted" && !g("Data access")) need += 1 + (g("Teammate 1 email") ? 1 : 0) + (g("Teammate 2 email") ? 1 : 0); });
  });
  if (need > MailApp.getRemainingDailyQuota()) { ui.alert("That’s " + need + " kick-off emails, more than today’s remaining Google limit (" + MailApp.getRemainingDailyQuota() + "). Run this again tomorrow, or ask for a higher limit."); return; }
  if (need && ui.alert("Give data access and send the kick-off email?", need + " people will get view access to their problem’s data folder and one email each.", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()) && sh.getLastRow() > 1; }).forEach(function (sh) {
    var folder = dataFolder(sh.getName());
    if (!folder) { missing.push(dataKey(sh.getName())); return; }
    var have = ensureHeaders(sh, ["Data access"]).have, data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues();
    data.forEach(function (r, i) {
      var a = { g: function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(r[k]).trim(); } }, t = teamOf(a), cell = sh.getRange(i + 2, col(have, "Data access"));
      var people = [t.lead].concat(t.mates);
      if (a.g("Status") === "Withdrawn") { if (a.g("Data access")) { people.forEach(function (m) { revoke(folder, m.email); }); cell.setValue(""); } return; }
      if (a.g("Status") !== "Accepted" || a.g("Data access")) return;
      var ok = people.filter(function (m) { return grant(folder, m.email); }).length;
      if (ok) { cell.setValue("Given " + stamp() + (ok < people.length ? " (" + (people.length - ok) + " failed, see Email problems)" : "")); done++;
        if (String(a.g("Emails sent")).indexOf("kick-off") < 0) people.forEach(function (m) {
          if (kickoffEmail(m, a, sh.getName().replace(/ applications$/, ""), site, set, teamOf(a))) mailed++;
        });
        logEmail(sh, i + 2, "kick-off");
      }
      else skipped.push(a.g("Application ID"));
    });
  });
  var sched = scheduleWeek2Drop();
  ui.alert((missing.length ? "Add these to the Settings tab first: " + missing.join(", ") + ".\n\n" : "") + "Gave data access to " + done + " team(s) and sent " + mailed + " kick-off email(s)." + (sched ? "\n\nTeams without a week 2 milestone will be dropped automatically on 11 January at 12:04 am." : "") + (skipped.length ? " Couldn’t for: " + skipped.join(", ") + "." : ""));
}

var DEFAULT_SETTINGS = [
  ["WhatsApp group link", ""],
  ["Cool roofs data folder link", ""],
  ["Clean air data folder link", ""],
  ["Signed agreements folder link", ""],
  ["Kick-off call link (optional)", ""],
  ["Community WhatsApp link", ""],
  ["Website", "https://cleanenergyforum.in"]];
var DEFAULT_TEMPLATES = [
  ["kickoff", "Your data is ready: {problem} ({id})",
    "Hi {first},\n\nIt’s kick-off for {problem}. Your team’s data is ready.\n\n1. Open your team page: {team_link}\n2. Press “Open the data”. It opens only for this email address ({email}), so sign in to Google with it if asked.\n3. Start with the Starter kit on the problem page: {problem_page}\n{call}\nYour week 2 milestone is due on 10 January, 11:59 pm IST, on your team page. It’s required: teams without it are dropped. Final hand-in is due on 24 January.\n\nThe data is confidential: don’t share it, publish it or paste it into AI tools.\n\nGood luck,\nClean Energy Forum"],
  ["checkin", "Your week 2 milestone is due 10 January: {problem} ({id})",
    "Hi {first},\n\nYour team’s week 2 milestone is due on 10 January at 11:59 pm IST. It’s required: teams without it are dropped from the project and lose access to the data. There’s no extension.\n\nWhat to hand in is on your team page: {team_link}\n\nClean Energy Forum"],
  ["reminder", "One week to go: {problem} ({id})",
    "Hi {first},\n\nOne week to go on {problem}. Hand in on your team page before the deadline:\n• your PDF report, 3 to 5 pages (required)\n• a link to your code, kept private and shared with the mentor\n• optional: a short demo video\n• {extra}\n\n{team_link}\n\nYou’ve got this,\nClean Energy Forum"]];

function setupTabs() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var st = ss.getSheetByName("Settings");
  if (st && st.getLastRow() >= 1) { var have0 = st.getRange(1, 1, Math.max(st.getLastRow(), 1), 1).getValues().map(function (r) { return r[0]; }); DEFAULT_SETTINGS.forEach(function (s) { if (have0.indexOf(s[0]) < 0) st.appendRow(s); }); }
  if (!st) { st = ss.insertSheet("Settings"); st.getRange(1, 1, 1, 2).setValues([["Setting", "Value"]]); st.getRange(2, 1, DEFAULT_SETTINGS.length, 2).setValues(DEFAULT_SETTINGS); st.setColumnWidth(1, 300); st.setColumnWidth(2, 420); st.getRange(1, 1, 1, 2).setFontWeight("bold").setBackground(GREEN).setFontColor("#fff"); st.setFrozenRows(1);
    st.getRange(DEFAULT_SETTINGS.length + 3, 1).setValue("The WhatsApp link goes into every welcome email and onto each team page. The data folder links are used by CEF > Give data access. Dates live on the website."); }
  var tp = ss.getSheetByName("Email templates");
  if (!tp) {
    tp = ss.insertSheet("Email templates");
    tp.getRange(1, 1, 1, 3).setValues([["Email", "Subject", "Message"]]);
    tp.getRange(2, 1, DEFAULT_TEMPLATES.length, 3).setValues(DEFAULT_TEMPLATES).setWrap(true).setVerticalAlignment("top");
    tp.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground(GREEN).setFontColor("#fff"); tp.setFrozenRows(1);
    tp.setColumnWidth(1, 110); tp.setColumnWidth(2, 300); tp.setColumnWidth(3, 620);
    tp.getRange(DEFAULT_TEMPLATES.length + 3, 1).setValue("Words in {curly brackets} are filled in for each person: {first} {name} {problem} {id} {team} {team_link} {whatsapp} {site} {private_note}.");
  }
  upgradeTemplates(tp);
  return { st: st, tp: tp };
}
/* older sheets keep the first wording of the reminder; bring it up to date once */
function upgradeTemplates(tp) {
  tp.getDataRange().getValues().forEach(function (r, i) {
    var d = DEFAULT_TEMPLATES.filter(function (t) { return t[0] === r[0]; })[0];
    if (d && /check-in/i.test(String(r[1]) + String(r[2]))) tp.getRange(i + 1, 2, 1, 2).setValues([[d[1], d[2]]]);   /* older check-in wording */
  });
  var keys = tp.getDataRange().getValues().map(function (r) { return r[0]; });
  DEFAULT_TEMPLATES.forEach(function (t) { if (keys.indexOf(t[0]) < 0) tp.appendRow(t); });
  tp.getDataRange().getValues().forEach(function (r, i) { if (r[0] === "reminder" && /2-page write-up|3-minute demo video/.test(r[2])) tp.getRange(i + 1, 3).setValue(DEFAULT_TEMPLATES.filter(function (t) { return t[0] === "reminder"; })[0][2]); });
}
function openTemplates() { var t = setupTabs(); SpreadsheetApp.getActiveSpreadsheet().setActiveSheet(t.tp); }
function settings() { var st = setupTabs().st, m = {}; st.getDataRange().getValues().slice(1).forEach(function (r) { m[r[0]] = r[1]; }); return m; }
function template(key) { var tp = setupTabs().tp, t = null; tp.getDataRange().getValues().slice(1).forEach(function (r) { if (r[0] === key) t = { subject: r[1], body: r[2] }; }); return t; }

function sendCheckinReminders() { sendTemplate("checkin", "milestone reminder", "Check-in"); }
function sendReminders() { sendTemplate("reminder", "week 4 reminder", "Final submission"); }

/* emails every Accepted team that hasn't done the thing yet; never twice */
function sendTemplate(key, label, doneCol) {
  var ui = SpreadsheetApp.getUi(), ss = SpreadsheetApp.getActiveSpreadsheet(), set = settings(), t = template(key), list = [];
  if (!t) { ui.alert("The ‘" + key + "’ template is missing from the Email templates tab."); return; }
  ss.getSheets().filter(function (sh) { return isAppTab(sh.getName()) && sh.getLastRow() > 1; }).forEach(function (sh) {
    var have = headersOf(sh), data = sh.getRange(2, 1, sh.getLastRow() - 1, have.length).getValues();
    data.forEach(function (r, i) {
      var g = function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(r[k]); };
      if (g("Status") !== "Accepted" || g(doneCol) || g("Emails sent").indexOf(label) >= 0) return;
      list.push({ sh: sh, row: i + 2, g: g });
    });
  });
  if (!list.length) { ui.alert("Nobody to email: every Accepted team has already done this or had the " + label + "."); return; }
  var people = list.reduce(function (n, x) { return n + 1 + (x.g("Teammate 1 email") ? 1 : 0) + (x.g("Teammate 2 email") ? 1 : 0); }, 0);
  if (people > MailApp.getRemainingDailyQuota()) { ui.alert("That’s " + people + " emails, more than today’s remaining Google limit (" + MailApp.getRemainingDailyQuota() + "). Try again tomorrow."); return; }
  if (ui.alert("Send the " + label + "?", list.length + " team(s), " + people + " people. Each row is marked so nobody gets it twice.", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var sent = 0, site = set["Website"] || "https://cleanenergyforum.in";
  list.forEach(function (x) {
    var g = x.g, problem = x.sh.getName().replace(/ applications$/, "");
    var members = [{ name: g("Full name"), email: g("Email") }];
    [1, 2].forEach(function (i) { if (g("Teammate " + i + " email")) members.push({ name: g("Teammate " + i + " name"), email: g("Teammate " + i + " email") }); });
    members.forEach(function (m) {
      var vars = { first: first(m.name), name: m.name, problem: problem, id: g("Application ID"), team: g("Team name") || g("Full name"),
        team_link: site + "/team/#" + g("Application ID") + "." + g("Team key"), whatsapp: set["WhatsApp group link"] || "", site: site,
        private_note: "", extra: /roof/i.test(problem) ? "your results table (Google Sheet or CSV link)" : "a link to try your bot" };
      var fill = function (s) { return String(s).replace(/\{(\w+)\}/g, function (mm, k) { return vars[k] != null ? vars[k] : mm; }); };
      if (sendMail(m.email, fill(t.subject), esc(fill(t.body)).replace(/\n/g, "<br>").replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:' + GREEN + '">$1</a>'), site)) sent++;
    });
    logEmail(x.sh, x.row, label);
  });
  ui.alert("Sent the " + label + " to " + sent + " of " + people + " people.");
}

/* resend the welcome email (with the team page link) to every member of the selected rows */
function resendSelected() {
  var ui = SpreadsheetApp.getUi(), sh = SpreadsheetApp.getActiveSheet(), set = settings();
  if (!isAppTab(sh.getName())) { ui.alert("Open an applications tab and select the rows first."); return; }
  var rng = sh.getActiveRange(), rows = [];
  for (var r = rng.getRow(); r < rng.getRow() + rng.getNumRows(); r++) if (r > 1) rows.push(r);
  if (!rows.length || ui.alert("Resend the welcome email?", rows.length + " application(s). Every member gets it again.", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  var site = set["Website"] || "https://cleanenergyforum.in", problem = sh.getName().replace(/ applications$/, "");
  rows.forEach(function (row) {
    var have = headersOf(sh), v = sh.getRange(row, 1, 1, have.length).getValues()[0];
    var a = { g: function (h) { var k = have.indexOf(h); return k < 0 ? "" : String(v[k]).trim(); } };
    if (!a.g("Team key") || a.g("Status") === "Withdrawn") return;
    var page = a.g("Project page") || site + "/research/";
    welcomeAll(teamOf(a), { id: a.g("Application ID"), problem: problem, project: "", link: site + "/team/#" + a.g("Application ID") + "." + a.g("Team key"), page: page,
      kickoff: "28 December 2026", checkin: "10 January 2027", final: "24 January 2027", review: "25 January 2027", mentor: "", data: /roof/i.test(problem) ? "We’ll share the confidential data through a private link on your team page. Never forward it." : "", agree: null, site: site }, null);
    logEmail(sh, row, "welcome (resent)");
  });
  ui.alert("Done.");
}
