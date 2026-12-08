/**
 * STM23 WISHLIST CODENAME — Google Apps Script backend
 * ----------------------------------------------------
 * Paste this whole file into: Google Sheet → Extensions → Apps Script.
 * Then run setup() once, and deploy as a Web app (see README.md).
 *
 * Sheets it creates:
 *   Responses   – the logbook. One row per guess:
 *                 Codename | Person they voted | Submitted at | Submission ID
 *   Summary     – the "average answer" table: the most-guessed person per
 *                 codename, how many votes they got, and their share.
 *   Vote Matrix – every codename vs every person, with vote counts.
 */

const RESPONSES_SHEET = 'Responses';
const SUMMARY_SHEET = 'Summary';
const MATRIX_SHEET = 'Vote Matrix';

// Keep this list the same as "codenames" in config.js
const CODENAMES = [
  'Pritong talong',
  'Mayor ng Sitio Malamig',
  'KFC a walang manok',
  'Taga-hawak ng extension chord',
  'Anak ni Mang Inasal',
  'Nosi nosi balasi',
  'Pangalawang asawa ng electric fan',
  'Walang ambag',
  'Secretary ng samahan ng Marites',
  'Siomai Rice na walang toyo',
  'Candido Tirona Hall',
  'Certified Tambay sa 7-11',
  'Ali',
  'Nawawalang Tupperware ni Mama',
  'Puyat-maxxing ng bayan',
  'Manong na may dalang Monoblock',
  'May crush saakin',
  'Taga-patay ng ilaw sa classroom',
  'Prinsipe ng ginisang Monggo',
  'Piso wifi',
  'Kabit ni Hiraya',
  'Amir',
  'Huling Piraso ng bigas',
  'Asong may utang sa G-cash',
  'Reyna ng CR',
  'Hindi kasali sa ambagan',
  'Kenner keme keme kenner keme',
  'Most wanted Criminal',
  'Siomai na may trust issues',
  'Anak ng kapitbahay na maingay',
  'Taga bantay ng videoke',
  'Piso print'
];

/* ===================== ONE-TIME SETUP ===================== */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // --- Responses (logbook) ---
  const resp = ss.getSheetByName(RESPONSES_SHEET) || ss.insertSheet(RESPONSES_SHEET, 0);
  resp.getRange(1, 1, 1, 4).setValues([['Codename', 'Person they voted', 'Submitted at', 'Submission ID']]);
  styleHeader_(resp.getRange(1, 1, 1, 4), '#1f6b45');
  resp.setFrozenRows(1);
  resp.setColumnWidth(1, 260);
  resp.setColumnWidth(2, 260);
  resp.setColumnWidth(3, 170);
  resp.setColumnWidth(4, 190);
  resp.getRange('C:C').setNumberFormat('yyyy-mm-dd hh:mm:ss');

  // --- Summary (most common answer per codename) ---
  const sum = ss.getSheetByName(SUMMARY_SHEET) || ss.insertSheet(SUMMARY_SHEET, 1);
  sum.clear();
  sum.getRange(1, 1, 1, 5).setValues([['Codename', 'Most-guessed person', 'Votes for them', 'Total guesses', 'Share']]);
  styleHeader_(sum.getRange(1, 1, 1, 5), '#c8323c');
  sum.setFrozenRows(1);

  const rows = CODENAMES.map(function (c, i) {
    const r = i + 2;
    const q = 'QUERY(' + RESPONSES_SHEET + '!A:B,"select B, count(A) where A = """&$A' + r + '&""" group by B order by count(A) desc",1)';
    return [
      c,
      '=IFERROR(INDEX(' + q + ',2,1),"—")',
      '=IFERROR(INDEX(' + q + ',2,2),0)',
      '=COUNTIF(' + RESPONSES_SHEET + '!A:A,$A' + r + ')',
      '=IF(D' + r + '=0,"",C' + r + '/D' + r + ')'
    ];
  });
  sum.getRange(2, 1, rows.length, 5).setValues(rows);
  sum.getRange(2, 5, rows.length, 1).setNumberFormat('0%');
  sum.setColumnWidth(1, 270);
  sum.setColumnWidth(2, 270);
  sum.setColumnWidths(3, 3, 120);
  sum.getRange(2, 1, rows.length, 5).setBorder(null, null, null, null, null, true, '#eadfcb', SpreadsheetApp.BorderStyle.SOLID);

  // Total players
  sum.getRange('G1').setValue('Players who submitted');
  sum.getRange('G2').setFormula('=IFERROR(COUNTUNIQUE(FILTER(' + RESPONSES_SHEET + '!D2:D,' + RESPONSES_SHEET + '!D2:D<>"")),0)');
  styleHeader_(sum.getRange('G1'), '#c98d14');
  sum.setColumnWidth(7, 190);

  // --- Vote Matrix (everything at a glance) ---
  const mx = ss.getSheetByName(MATRIX_SHEET) || ss.insertSheet(MATRIX_SHEET, 2);
  mx.clear();
  mx.getRange('A1').setFormula(
    '=IFERROR(QUERY(' + RESPONSES_SHEET + '!A:B,"select A, count(B) where A is not null group by A pivot B",1),"No votes yet")'
  );
  mx.setFrozenRows(1);
  mx.setFrozenColumns(1);

  Logger.log('All set! Now deploy: Deploy → New deployment → Web app.');
  try { SpreadsheetApp.getActive().toast('All set! Now deploy it as a Web app.', 'STM23', 8); } catch (e) {}
}

function styleHeader_(range, color) {
  range.setBackground(color).setFontColor('#ffffff').setFontWeight('bold');
}

/* ===================== WEB APP ENDPOINTS ===================== */

// Website sends guesses here
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const entries = Array.isArray(data.entries) ? data.entries.slice(0, 100) : [];
    if (!entries.length) return json_({ ok: false, error: 'No guesses received.' });

    const sheet = getResponsesSheet_();
    const id = clean_(data.submissionId).slice(0, 64);

    // Ignore exact re-sends (e.g. someone pressed "Try again" after a slow connection)
    if (id) {
      const last = sheet.getLastRow();
      if (last > 1) {
        const ids = sheet.getRange(2, 4, last - 1, 1).getValues();
        for (let i = 0; i < ids.length; i++) {
          if (ids[i][0] === id) return json_({ ok: true, duplicate: true });
        }
      }
    }

    const now = new Date();
    const rows = entries
      .map(function (en) { return [clean_(en.codename), clean_(en.person), now, id]; })
      .filter(function (r) { return r[0] && r[1]; });

    if (rows.length) sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 4).setValues(rows);
    return json_({ ok: true, saved: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

// Results tab reads from here
function doGet(e) {
  try {
    return json_(buildSummary_());
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function buildSummary_() {
  const sheet = getResponsesSheet_();
  const last = sheet.getLastRow();
  const values = last > 1 ? sheet.getRange(2, 1, last - 1, 4).getValues() : [];

  const counts = {};       // codename -> { person: votes }
  const submissions = {};
  values.forEach(function (row) {
    const c = String(row[0]).trim(), p = String(row[1]).trim();
    if (!c || !p) return;
    if (row[3]) submissions[row[3]] = 1;
    counts[c] = counts[c] || {};
    counts[c][p] = (counts[c][p] || 0) + 1;
  });

  const names = CODENAMES.slice();
  Object.keys(counts).forEach(function (c) { if (names.indexOf(c) === -1) names.push(c); });

  const results = names.map(function (c) {
    const tally = counts[c] || {};
    let max = 0, total = 0, top = [];
    Object.keys(tally).forEach(function (p) {
      total += tally[p];
      if (tally[p] > max) { max = tally[p]; top = [p]; }
      else if (tally[p] === max) top.push(p);
    });
    top.sort();
    return { codename: c, top: top, topVotes: max, totalVotes: total };
  });

  return {
    ok: true,
    updatedAt: new Date().toISOString(),
    submissions: Object.keys(submissions).length,
    results: results
  };
}

/* ===================== HELPERS ===================== */
function getResponsesSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(RESPONSES_SHEET);
  if (!sh) {
    sh = ss.insertSheet(RESPONSES_SHEET, 0);
    sh.appendRow(['Codename', 'Person they voted', 'Submitted at', 'Submission ID']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Trim, cap length, and stop anything that looks like a formula from running
function clean_(v) {
  let s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 120);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
