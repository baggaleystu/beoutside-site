/**
 * Be Outside Time Audit → Google Sheet
 *
 * This script lives inside Stu's Google Sheet (Extensions → Apps Script).
 * When a participant presses "Send to Stu" in the Time Audit, their answers
 * arrive here and are written into the Sheet:
 *
 *   Participants  one row per person
 *   Tasks         one row per task (same columns as the tool's CSV export)
 *   Designs       one row per tool designed together in the walkthrough
 *                 (the workflow steps, who does what, what a person checks,
 *                 the tool instructions, the pilot and how the time is used)
 *   Summary       live totals by organization and the biggest time drains
 *   Insights      patterns across every client: kinds of work, where the
 *                 time hides (handoffs and waiting), and check-ins coming due
 *
 * If the same person sends again, their earlier rows are replaced, not
 * duplicated. Opening the web address in a browser only shows a short
 * "connected" message.
 *
 * Client email: when Stu presses "Email the plan", this script emails the
 * plan and tool instructions to the client from Stu's account, with Stu
 * copied. It only does this when the request carries the secret email key
 * (kept in this script's private settings and in Netlify, never in the
 * public code), and never more than MAX_EMAILS_PER_DAY times a day.
 * Run setupEmail() once to create the key and allow sending.
 *
 * Before we meet: clients fill in /meet/ before the first session. Their
 * answers land in Participants with source "before we meet", and Stu gets a
 * short email with a session_link that opens the session with their answers
 * already filled in (counts toward the same daily email limit).
 *
 * Sketches: workflow sketches drawn in the session are saved as images in
 * a Drive folder called "Be Outside sketches", linked from the Designs tab,
 * and embedded in the client email.
 *
 * Setup steps are in SETUP.md next to this file.
 */

var PEOPLE_COLS = [
  "audit_id", "sent_at", "name_or_role", "organization", "audience", "tasks",
  "hours_per_week", "hours_won_back_per_week", "hours_won_back_per_year", "time_plan",
  "email",  // optional: only when the participant asks Stu to follow up
  // added Dec 2026 (kept at the end so older rows stay lined up)
  "team_size", "follow_up_by", "emailed_at", "favorite_work",
  "next_steps", "founding_client", "quote_total",
  // added Dec 16 2026: the homepage Mini Time Audit (source = "mini audit")
  "source", "top_areas", "hours_range", "hand_off", "unused_software", "already_uses",
  // added Dec 16 2026: the session's needs check and Publish prompts
  "three_hours_back", "who_uses_next", "build_next_alone",
  // added Dec 16 2026: setting-specific questions and share permission
  "tech_reviewer", "data_settings_checked", "reviewer_before_send", "ok_to_share",
  // added Dec 16 2026: the needs assessment, Before we meet, and the recommended next step
  "working_well", "three_months", "ai_feelings", "stays_human", "who_says_yes",
  "next_path", "recommended_next", "session_link",
];
var TASK_COLS = [
  "audit_id", "sent_at", "name_or_role", "organization", "audience", "task", "hours_per_week",
  "energy_drain", "repetitive", "human_touch", "ai_fit_score", "verdict",
  "hours_won_back_per_week", "tool_idea", "time_plan",
  "category", "mistake_cost", "team_size",
];
var DESIGN_COLS = [
  "audit_id", "sent_at", "name_or_role", "organization", "audience", "task", "hours_per_week",
  "workflow_steps", "focus_step", "ai_assisted_steps", "human_led_steps", "person_always_checks",
  "similar_process", "why_it_takes_long", "tool_instructions", "tests_done", "test_notes",
  "pilot", "time_goes_to", "protect_the_time",
  "category", "steps", "handoffs", "steps_waiting_hours", "steps_waiting_days", "baseline_minutes", "follow_up_by",
  "sketch_url", "build_kind", "new_workflow", "templates_to_make",
  // added Dec 16 2026: the Wonder prompts
  "wonder_notice", "wonder_strategies", "told_about_ai",
];
var LONG_COLS = { tool_instructions: 6000, workflow_steps: 1500, new_workflow: 3000, session_link: 12000 };
var MAX_DESIGNS = 12;
var NUMBER_COLS = {
  tasks: 1, tests_done: 1, hours_per_week: 1, hours_won_back_per_week: 1, hours_won_back_per_year: 1,
  energy_drain: 1, ai_fit_score: 1,
  quote_total: 1, steps: 1, handoffs: 1, steps_waiting_hours: 1, steps_waiting_days: 1, baseline_minutes: 1,
};
var MAX_EMAILS_PER_DAY = 25;
var MAX_BYTES = 5000000;  // a few KB of answers, plus up to 3 sketch images
var MAX_TASKS = 60;
var MAX_TEXT = 300;

// ── receiving a send ─────────────────────────────────────────
function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false;
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body) return reply({ ok: false, error: "Nothing was sent." });
    if (body.length > MAX_BYTES) return reply({ ok: false, error: "That audit is too large." });

    var data = JSON.parse(body);
    if (!data || data.kind !== "be-outside-time-audit-send") {
      return reply({ ok: false, error: "That isn't a Time Audit." });
    }
    var id = String(data.audit_id || "");
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return reply({ ok: false, error: "The audit is missing its id." });

    var p = data.participant || {};
    var tasks = Array.isArray(data.tasks) ? data.tasks.slice(0, MAX_TASKS) : [];
    var designs = Array.isArray(data.designs) ? data.designs.slice(0, MAX_DESIGNS) : [];
    var sentAt = new Date();
    var shared = {
      audit_id: id,
      sent_at: sentAt,
      name_or_role: p.name_or_role,
      organization: p.organization,
      audience: p.audience,
      time_plan: p.time_plan,
      source: p.source === "mini audit" || p.source === "before we meet" ? p.source : "time audit",
    };

    locked = lock.tryLock(20000);
    if (!locked) return reply({ ok: false, error: "The Sheet is busy. Try again in a moment." });

    // Sketches become image files in Drive, linked from the Designs tab.
    var sketches = readSketches(data);
    var sketchUrls = saveSketches(sketches, p, sentAt);

    // Email first, so the Sheet records whether it went out.
    var emailed = "";
    if (data.action === "email") {
      var sent = sendClientEmail(data, sketches);
      if (!sent.ok) return reply(sent);
      emailed = sentAt;
    }
    shared.emailed_at = emailed;
    if (shared.source === "before we meet") notifyStu(p);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var people = ensureSheet(ss, "Participants", PEOPLE_COLS);
    var taskSheet = ensureSheet(ss, "Tasks", TASK_COLS);
    var designSheet = ensureSheet(ss, "Designs", DESIGN_COLS);
    ensureSummary(ss);
    ensureInsights(ss);

    var replaced = removeRowsWithId(people, id) > 0;
    removeRowsWithId(taskSheet, id);
    removeRowsWithId(designSheet, id);

    var personRow = PEOPLE_COLS.map(function (c) {
      return cell(c, c in shared ? shared[c] : p[c]);
    });
    appendRows(people, [personRow]);

    var taskRows = tasks.map(function (t) {
      t = t || {};
      return TASK_COLS.map(function (c) { return cell(c, c in shared ? shared[c] : t[c]); });
    });
    appendRows(taskSheet, taskRows);

    var designRows = designs.map(function (d) {
      d = d || {};
      d.sketch_url = sketchUrls[String(d.task || "").trim()] || "";
      return DESIGN_COLS.map(function (c) { return cell(c, c in shared ? shared[c] : d[c]); });
    });
    appendRows(designSheet, designRows);

    return reply({ ok: true, replaced: replaced, tasks: taskRows.length, designs: designRows.length, emailed: !!emailed });
  } catch (err) {
    return reply({ ok: false, error: "The Sheet couldn't read that audit." });
  } finally {
    if (locked) lock.releaseLock();
  }
}

// Opening the web address in a browser shows this, and nothing else.
function doGet() {
  return ContentService.createTextOutput("The Be Outside Time Audit is connected to this Sheet.");
}

// Run from the Apps Script editor to create the tabs. Running it again
// is safe: it keeps every response and rewrites the Summary formulas.
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSheet(ss, "Participants", PEOPLE_COLS);
  ensureSheet(ss, "Tasks", TASK_COLS);
  ensureSheet(ss, "Designs", DESIGN_COLS);
  ensureSummary(ss);
  writeSummary(ss.getSheetByName("Summary"));
  ensureInsights(ss);
  writeInsights(ss.getSheetByName("Insights"));
  var blank = ss.getSheetByName("Sheet1");
  if (blank && blank.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(blank);
}

// ── helpers ──────────────────────────────────────────────────
function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Numbers stay numbers. Text is trimmed, capped, and anything that
// starts like a formula (= + - @) is stored as plain text, so nobody
// can slip a formula into the Sheet through the public send address.
function cell(col, v) {
  if (v instanceof Date) return v;
  if (NUMBER_COLS[col]) {
    var n = Number(v);
    return v === "" || v == null || !isFinite(n) ? "" : n;
  }
  var raw = String(v == null ? "" : v);
  // Long fields keep their line breaks; everything else is one tidy line.
  var s = LONG_COLS[col]
    ? raw.replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, LONG_COLS[col])
    : raw.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, MAX_TEXT);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

// Creates the tab with its header row. If columns were added to the
// script later (like "email"), adds the missing headers at the end.
function ensureSheet(ss, name, cols) {
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight("bold");
    sh.setFrozenRows(1);
    return sh;
  }
  var head = sh.getRange(1, 1, 1, cols.length).getValues()[0];
  if (head.join("\u0001") !== cols.join("\u0001")) {
    sh.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight("bold");
  }
  return sh;
}

function appendRows(sh, rows) {
  if (!rows.length) return;
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(rows);
}

// Deletes every row whose first column is `id`. Returns how many.
function removeRowsWithId(sh, id) {
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  var removed = 0;
  for (var i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) !== id) continue;
    var end = i;
    while (i - 1 >= 0 && String(ids[i - 1][0]) === id) i--;
    sh.deleteRows(i + 2, end - i + 1);
    removed += end - i + 1;
  }
  return removed;
}

function ensureSummary(ss) {
  if (ss.getSheetByName("Summary")) return;
  writeSummary(ss.insertSheet("Summary", 0));
}

// Before the first response, QUERY has no numbers to add up and shows
// #VALUE!, so each table shows a short waiting note instead.
function writeSummary(sh) {
  var waiting = "Waiting for the first response";
  sh.getRange("A1").setValue("By organization").setFontWeight("bold").setFontSize(13);
  sh.getRange("A2").setFormula(
    "=IFERROR(QUERY(Participants!A:J, \"select D, count(A), sum(G), sum(H), sum(I) where A <> '' " +
    "group by D order by sum(H) desc " +
    "label D 'Organization', count(A) 'Participants', sum(G) 'Hours a week listed', " +
    "sum(H) 'Hours a week back', sum(I) 'Hours a year back'\", 1), \"" + waiting + "\")"
  );
  sh.getRange("H1").setValue("Biggest time drains, all groups").setFontWeight("bold").setFontSize(13);
  sh.getRange("H2").setFormula(
    "=IFERROR(QUERY(Tasks!A:O, \"select F, count(A), sum(G), sum(M) where A <> '' " +
    "group by F order by sum(M) desc limit 25 " +
    "label F 'Task', count(A) 'People', sum(G) 'Hours a week', sum(M) 'Hours a week back'\", 1), \"" + waiting + "\")"
  );
  sh.setFrozenRows(2);
}

// ── client email ─────────────────────────────────────────────
// Run once from the editor: creates the secret email key, asks Google
// for permission to send email as you, and prints the key in the log
// (View → Logs) so you can paste it into Netlify as SESSION_MAIL_KEY.
function setupEmail() {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty("EMAIL_KEY");
  if (!key) {
    key = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    props.setProperty("EMAIL_KEY", key);
  }
  MailApp.getRemainingDailyQuota();  // triggers the permission prompt
  sketchFolder();                    // and the one for saving sketches to Drive
  Logger.log("Paste this into Netlify as SESSION_MAIL_KEY:\n" + key);
}

// Run this if the key might have been seen by someone else: it makes a
// new key right away (the old one stops working) and prints the new one.
function rotateEmailKey() {
  PropertiesService.getScriptProperties().deleteProperty("EMAIL_KEY");
  setupEmail();
}

function sendClientEmail(data, sketches) {
  var want = PropertiesService.getScriptProperties().getProperty("EMAIL_KEY");
  if (!want || typeof data.key !== "string" || data.key !== want) {
    return { ok: false, error: "Client email isn't set up yet." };
  }
  var to = String(data.to || "").trim();
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[A-Za-z]{2,}$/.test(to) || to.length > 120) {
    return { ok: false, error: "That email address doesn't look right." };
  }
  var props = PropertiesService.getScriptProperties();
  var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
  var count = props.getProperty("MAIL_DAY") === today ? Number(props.getProperty("MAIL_COUNT") || 0) : 0;
  if (count >= MAX_EMAILS_PER_DAY) return { ok: false, error: "Today's email limit is reached. Try again tomorrow." };

  var text = String(data.email_text || "").replace(/\r/g, "").slice(0, 20000);
  var subject = String(data.email_subject || "Your Be Outside plan").replace(/[\u0000-\u001f]+/g, " ").slice(0, 140);
  var me = Session.getEffectiveUser().getEmail();
  var inline = {}, files = [], cids = {};
  (sketches || []).forEach(function (sk, i) {
    inline["sketch" + i] = sk.blob; cids[sk.key] = "sketch" + i; files.push(sk.blob);
  });
  var plain = text.replace(/^\[\[sketch: (.*)\]\]$/gm, "(Your workflow sketch is attached.)");
  var opts = {
    to: to,
    bcc: me,
    replyTo: me,
    name: "Stu Baggaley · Be Outside",
    subject: subject,
    body: plain,
    htmlBody: emailHtml(text, cids),
  };
  if (files.length) { opts.inlineImages = inline; opts.attachments = files; }
  MailApp.sendEmail(opts);
  props.setProperty("MAIL_DAY", today);
  props.setProperty("MAIL_COUNT", String(count + 1));
  return { ok: true };
}

// A short note to Stu when a client fills in Before we meet, with the link
// that opens the session with their answers. Never blocks the save.
function notifyStu(p) {
  try {
    var link = String(p.session_link || "");
    if (!/^https:\/\/beoutside\.life\/session\/#prep=[A-Za-z0-9_-]+$/.test(link) || link.length > 12000) return;
    var props = PropertiesService.getScriptProperties();
    var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd");
    var count = props.getProperty("MAIL_DAY") === today ? Number(props.getProperty("MAIL_COUNT") || 0) : 0;
    if (count >= MAX_EMAILS_PER_DAY) return;
    var who = String(p.name_or_role || "A client").replace(/[\u0000-\u001f]+/g, " ").slice(0, 80);
    var org = String(p.organization || "").replace(/[\u0000-\u001f]+/g, " ").slice(0, 80);
    var me = Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: me,
      name: "Be Outside",
      subject: "Before we meet: " + who + (org ? " · " + org : ""),
      body: who + (org ? " (" + org + ")" : "") + " filled in Before we meet.\n\n" +
        "Open the session with their answers ready (log in as usual):\n" + link + "\n\n" +
        "Their answers are also in the Participants tab.",
    });
    props.setProperty("MAIL_DAY", today);
    props.setProperty("MAIL_COUNT", String(count + 1));
  } catch (err) {}
}

// Plain text → a simple, readable email: CAPS lines become headings,
// the tool instructions (between the dashed lines) become a copyable box.
function emailHtml(text, cids) {
  cids = cids || {};
  var esc = function (t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  var out = [], box = null;
  text.split("\n").forEach(function (line) {
    if (/^-{10,}$/.test(line.trim())) {
      if (box === null) { box = []; }
      else {
        out.push('<pre style="white-space:pre-wrap;font:13px/1.55 Menlo,Consolas,monospace;background:#F4F1EA;border:1px solid #DAD4C6;padding:14px 16px;margin:12px 0">' + esc(box.join("\n")) + "</pre>");
        box = null;
      }
      return;
    }
    if (box !== null) { box.push(line); return; }
    var sk = line.match(/^\[\[sketch: (.*)\]\]$/);
    if (sk) {
      if (cids[sk[1]]) out.push('<img src="cid:' + cids[sk[1]] + '" alt="Workflow sketch" style="display:block;width:100%;max-width:620px;border:1px solid #DAD4C6;margin:10px 0">');
      return;
    }
    if (!line.trim()) { out.push('<div style="height:10px"></div>'); return; }
    if (/^[A-Z0-9 :&'\-\u00b7]{6,}$/.test(line.trim()) && /[A-Z]{3}/.test(line)) {
      out.push('<p style="margin:18px 0 6px;font:600 12px Arial,sans-serif;letter-spacing:2px;color:#667D6B">' + esc(line.trim()) + "</p>");
      return;
    }
    out.push('<p style="margin:0 0 4px;font:15px/1.6 Georgia,serif;color:#1E2820">' + esc(line) + "</p>");
  });
  if (box !== null) out.push("<pre>" + esc(box.join("\n")) + "</pre>");
  // Letterhead: logo and contour lines on top, contact line at the bottom.
  var head = '<img src="https://beoutside.life/brand/letterhead.png" width="640" alt="Be Outside · AI takes the busywork. You take the walk." style="display:block;width:100%;max-width:640px;height:auto;border:0;margin:0 0 22px">';
  var foot = '<p style="margin:30px 0 0;padding-top:12px;border-top:2px solid #2C3A35;font:13px/1.5 Arial,sans-serif;color:#58625B"><b style="color:#2C3A35">Be Outside LLC</b> · Stu Baggaley · <a href="mailto:stu@beoutside.life" style="color:#58625B">stu@beoutside.life</a> · <a href="https://beoutside.life" style="color:#58625B">beoutside.life</a> · Smithfield, Utah</p>';
  return '<div style="max-width:640px">' + head + out.join("") + foot + "</div>";
}

// ── insights across every client ─────────────────────────────
function ensureInsights(ss) {
  if (ss.getSheetByName("Insights")) return;
  writeInsights(ss.insertSheet("Insights", 1));
}

function writeInsights(sh) {
  var waiting = "Waiting for the first response";
  var q = function (cell, title, range, query) {
    sh.getRange(cell).offset(-1, 0).setValue(title).setFontWeight("bold").setFontSize(13);
    sh.getRange(cell).setFormula('=IFERROR(QUERY(' + range + ', "' + query + '", 1), "' + waiting + '")');
  };
  sh.clear();
  // Tasks: P category, Q mistake_cost, R team_size, E audience, G hours, M hours back
  q("A2", "Kinds of work: where the hours go", "Tasks!A:R",
    "select P, count(A), sum(G), sum(M) where A <> '' and P <> '' group by P order by sum(G) desc " +
    "label P 'Kind of work', count(A) 'Tasks', sum(G) 'Hours a week', sum(M) 'Hours a week back'");
  q("G2", "By setting", "Tasks!A:R",
    "select E, P, count(A), sum(G) where A <> '' and P <> '' group by E, P order by sum(G) desc limit 20 " +
    "label E 'Setting', P 'Kind of work', count(A) 'Tasks', sum(G) 'Hours a week'");
  q("A24", "If AI got it wrong…", "Tasks!A:R",
    "select Q, count(A), sum(G) where A <> '' and Q <> '' group by Q order by count(A) desc " +
    "label Q 'Mistake cost', count(A) 'Tasks', sum(G) 'Hours a week'");
  q("G24", "By team size", "Tasks!A:R",
    "select R, count(A), sum(G), sum(M) where A <> '' and R <> '' group by R order by sum(G) desc " +
    "label R 'Team size', count(A) 'Tasks', sum(G) 'Hours a week', sum(M) 'Hours a week back'");
  // Designs: U category, V steps, W handoffs, X waits hours, Y waits days, Z baseline, AA follow_up_by
  q("A36", "Where the time hides in the workflows we built", "Designs!A:AA",
    "select U, count(A), avg(V), avg(W), sum(X), sum(Y), avg(G) where A <> '' and U <> '' group by U order by count(A) desc " +
    "label U 'Kind of work', count(A) 'Workflows', avg(V) 'Avg steps', avg(W) 'Avg handoffs', sum(X) 'Steps waiting hours', " +
    "sum(Y) 'Steps waiting days', avg(G) 'Avg hours a week'");
  q("A50", "Check-ins coming due", "Designs!A:AE",
    "select AA, D, C, F, G, AC where A <> '' and AA is not null order by AA " +
    "label AA 'Check in by', D 'Organization', C 'Name or role', F 'Workflow', G 'Hours a week (start)', AC 'What we built'");
  sh.setFrozenRows(1);
}

// ── workflow sketches ────────────────────────────────────────
// Up to 3 JPEG sketches arrive as base64 text. Anything that isn't a
// real, reasonably sized JPEG is ignored.
function readSketches(data) {
  var list = Array.isArray(data.sketches) ? data.sketches.slice(0, 3) : [];
  var out = [];
  list.forEach(function (sk, i) {
    if (!sk || typeof sk.jpeg !== "string" || sk.jpeg.length > 1800000 || !/^[A-Za-z0-9+/=]+$/.test(sk.jpeg)) return;
    var bytes = Utilities.base64Decode(sk.jpeg);
    if (bytes.length < 4 || (bytes[0] & 255) !== 0xFF || (bytes[1] & 255) !== 0xD8) return;  // JPEG header
    var task = String(sk.task || "Workflow").replace(/[\u0000-\u001f\/\\]+/g, " ").trim().slice(0, 80);
    out.push({ key: String(sk.task || "").trim(), task: task, blob: Utilities.newBlob(bytes, "image/jpeg", "workflow-sketch-" + (i + 1) + ".jpg") });
  });
  return out;
}

function saveSketches(sketches, p, when) {
  var urls = {};
  if (!sketches.length) return urls;
  try {
    var folder = sketchFolder();
    var stamp = Utilities.formatDate(when, Session.getScriptTimeZone(), "yyyy-MM-dd");
    var who = String(p.organization || p.name_or_role || "Client").replace(/[\u0000-\u001f\/\\]+/g, " ").trim().slice(0, 60);
    sketches.forEach(function (sk) {
      var f = folder.createFile(sk.blob.copyBlob().setName(who + " · " + sk.task + " · " + stamp + ".jpg"));
      urls[sk.key] = f.getUrl();
    });
  } catch (err) { /* the sketch still goes in the email even if Drive is unavailable */ }
  return urls;
}

function sketchFolder() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty("SKETCH_FOLDER");
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var f = DriveApp.createFolder("Be Outside sketches");
  props.setProperty("SKETCH_FOLDER", f.getId());
  return f;
}

