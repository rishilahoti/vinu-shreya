/** @OnlyCurrentDoc */
// RSVP receiver for the car journey invite. The line above limits the script to this one sheet.
// 1. Create a Google Sheet, then Extensions > Apps Script, and paste this file in.
// 2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
// 3. Copy the /exec URL into RSVP_SHEET_URL in car-journey-source/app.jsx and rebuild.
const FIELDS = ["name", "attending", "guests", "ceremonies", "note"];

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(["Time", "Name", "Attending", "Guests", "Ceremonies", "Note"]);
  // cap each value and stop a guest's text being run as a spreadsheet formula
  const clean = (v) => String(v || "").slice(0, 1000).replace(/^[=+\-@]/, "'$&");
  sheet.appendRow([new Date()].concat(FIELDS.map((f) => clean(e.parameter[f]))));
  return ContentService.createTextOutput("ok");
}
