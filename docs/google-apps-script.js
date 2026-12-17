/**
 * OPTIONAL Google Sheets backend for the Christmas Coffee Bar.
 *
 * Use this if you want orders saved permanently in a Google Sheet
 * (the default ntfy backend only keeps messages for about 12 hours).
 *
 * SETUP (about 3 minutes):
 *  1. Create a new Google Sheet, e.g. "Coffee Bar Orders".
 *  2. In the Sheet: Extensions > Apps Script. Delete the sample code and paste this whole file.
 *  3. Click Deploy > New deployment > gear icon > Web app.
 *       - Execute as: Me
 *       - Who has access: Anyone
 *     Click Deploy and authorize when asked.
 *  4. Copy the Web app URL (ends in /exec).
 *  5. In config.js set:   appsScriptUrl: "https://script.google.com/macros/s/XXXX/exec"
 *     Commit + push. The app now uses the Sheet instead of ntfy.
 *     To go back to ntfy, set appsScriptUrl: "".
 *
 * The "Events" tab is an append-only log; the app replays it to rebuild the queue.
 */

var SHEET_NAME = "Events";

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(["received", "type", "id", "guest", "drink", "milk", "extraShot", "sweetness", "notes", "status", "beforeTs", "scope", "ts", "json"]);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Guest/barista devices POST each event here as text/plain JSON.
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ev = JSON.parse(e.postData.contents);
    if (!ev || !ev.type) return json_({ ok: false, error: "bad event" });
    getSheet_().appendRow([
      new Date(), ev.type || "", ev.id || "", ev.guest || "", ev.drink || "", ev.milk || "",
      ev.extraShot === true ? "Yes" : (ev.extraShot === false ? "No" : ""),
      ev.sweetness || "", ev.notes || "", ev.status || "", ev.beforeTs || "", ev.scope || "", ev.ts || "",
      JSON.stringify(ev)
    ]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// The app reads the full event log with GET ?action=list
function doGet(e) {
  var sh = getSheet_();
  var values = sh.getDataRange().getValues();
  var events = [];
  for (var i = 1; i < values.length; i++) {
    try { events.push(JSON.parse(values[i][13])); } catch (err) {}
  }
  return json_({ events: events });
}
