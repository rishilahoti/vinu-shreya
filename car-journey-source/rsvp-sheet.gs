/** @OnlyCurrentDoc */
// RSVP sheet for Vinamra & Shreya's wedding invite. The line above limits the script to this one sheet.
// One row per guest: when the same phone number sends again, its row is updated instead of a new row being added.
// A reply without a phone number updates the row with the same name, if that row has no phone either.
// Setup: in the Google Sheet, Extensions > Apps Script, paste this file in, then Deploy > New deployment > Web app,
// Execute as: Me, Who has access: Anyone. Copy the /exec URL into RSVP_SHEET_URL in public/car-journey/index.html.
// Changing it later: Deploy > Manage deployments > Edit > Version: New version keeps the same /exec URL.

const SHEET_NAME = ''; // leave empty to use the first tab, or type the tab's name, e.g. 'RSVP'
const COLS = ['Timestamp', 'Name', 'Phone', 'Attending', 'Guests', 'Ceremonies', 'Note', 'Times sent'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // two taps at once can't both add a row
  try {
    const p = (e && e.parameter) || {};
    const name = clean_(p.name, 80);
    if (!name) return reply_('missing name');
    const phone = phone_(p.phone);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = (SHEET_NAME && ss.getSheetByName(SHEET_NAME)) || ss.getSheets()[0];
    const col = headers_(sheet);
    const rowNum = findRow_(sheet, col, phone, name);
    const times = rowNum ? Number(sheet.getRange(rowNum, col['times sent'] + 1).getValue()) || 1 : 0;
    const vals = {
      'timestamp': new Date(),
      'name': safe_(name),
      'attending': safe_(clean_(p.attending, 10)),
      'guests': Number(p.guests) || 0,
      'ceremonies': safe_(clean_(p.ceremonies, 300)),
      'note': safe_(clean_(p.note, 600)),
      'times sent': times + 1
    };
    if (phone) vals['phone'] = "'" + phone; // keeps it as text

    if (rowNum) { // only these columns, so a formula the family adds beside them stays a formula
      for (const h in vals) sheet.getRange(rowNum, col[h] + 1).setValue(vals[h]);
    } else {
      const row = new Array(sheet.getLastColumn()).fill('');
      for (const h in vals) row[col[h]] = vals[h];
      sheet.appendRow(row);
    }
    return reply_(rowNum ? 'updated' : 'added');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return reply_('RSVP script is running');
}

// Finds the guest's row: by phone, or by name alone only when neither the reply nor the row has a phone. 0 = new guest.
function findRow_(sheet, col, phone, name) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const data = sheet.getRange(2, 1, last - 1, sheet.getLastColumn()).getValues();
  const key = norm_(name);
  if (phone) {
    for (let i = 0; i < data.length; i++) {
      if (phone_(data[i][col['phone']]) === phone) return i + 2;
    }
    // the same guest with and without a country code: same last 10 digits and same name
    const tail = v => v.replace('+', '').slice(-10);
    for (let i = 0; i < data.length; i++) {
      if (tail(phone_(data[i][col['phone']])) === tail(phone) && norm_(data[i][col['name']]) === key) return i + 2;
    }
    return 0;
  }
  for (let i = data.length - 1; i >= 0; i--) {
    if (!phone_(data[i][col['phone']]) && norm_(data[i][col['name']]) === key) return i + 2;
  }
  return 0;
}

// Reads row 1 and adds any missing column at the end. Returns { 'header in lower case': index }.
function headers_(sheet) {
  if (sheet.getLastRow() === 0) sheet.appendRow(COLS);
  const width = Math.max(sheet.getLastColumn(), 1);
  const top = sheet.getRange(1, 1, 1, width).getValues()[0].map(h => String(h).trim().toLowerCase());
  COLS.forEach(h => {
    if (top.indexOf(h.toLowerCase()) === -1) {
      top.push(h.toLowerCase());
      sheet.getRange(1, top.length).setValue(h);
    }
  });
  const col = {};
  top.forEach((h, i) => { if (h && !(h in col)) col[h] = i; });
  return col;
}

function phone_(v) {
  const s = String(v == null ? '' : v).trim(), d = s.replace(/\D/g, '');
  if (s[0] === '+' && d.slice(0, 2) !== '91') return d.length >= 8 ? '+' + d.slice(0, 15) : ''; // abroad: keep the country code
  return d.length >= 10 ? d.slice(-10) : ''; // last 10 digits, so +91 98... and 098... match 98...
}
function norm_(v) { return String(v == null ? '' : v).trim().replace(/\s+/g, ' ').toLowerCase(); }
function clean_(v, max) { return String(v == null ? '' : v).trim().slice(0, max); }
function safe_(v) { return /^[=+\-@]/.test(v) ? "'" + v : v; } // text starting with = is not run as a formula
function reply_(text) { return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.TEXT); }
