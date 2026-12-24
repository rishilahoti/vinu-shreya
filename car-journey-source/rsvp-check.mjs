// Checks the RSVP phone rules in the page and the sheet script together: node car-journey-source/rsvp-check.mjs
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = f => readFileSync(new URL(f, import.meta.url), "utf8");
const page = read("../public/car-journey/index.html");
const fullPhone = new Function(page.match(/function fullPhone[\s\S]*?\n}\n/)[0] + "return fullPhone")();

// a stand-in sheet, as Sheets does it: a leading ' means text, = is a formula and reads back as its result, bare digits become a number
const rows = [], result = "formula result";
const cell = v => typeof v !== "string" ? v : v[0] === "'" ? v.slice(1) : /^\+?\d+$/.test(v) ? Number(v) : v[0] === "=" ? { formula: v } : v;
const shown = v => v && v.formula ? result : v ?? "";
const sheet = {
  getLastRow: () => rows.length,
  getLastColumn: () => Math.max(0, ...rows.map(r => r.length)),
  appendRow: r => rows.push(r.map(cell)),
  getRange: (r, c, h = 1, w = 1) => ({
    getValues: () => Array.from({ length: h }, (_, i) => Array.from({ length: w }, (_, j) => shown(rows[r - 1 + i][c - 1 + j]))),
    getValue: () => shown(rows[r - 1][c - 1]),
    setValue: v => { rows[r - 1][c - 1] = cell(v); }
  })
};
const doPost = new Function("LockService", "SpreadsheetApp", "ContentService", read("rsvp-sheet.gs") + ";return doPost")(
  { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, { getActiveSpreadsheet: () => ({ getSheets: () => [sheet] }) },
  { createTextOutput: t => ({ setMimeType: () => t }), MimeType: {} });
const send = (name, phone, more) => doPost({ parameter: { name, phone, attending: "Yes", guests: "2", ...more } });

const good = { "98765 43210": "9876543210", "+91 98765 43210": "9876543210", "098765 43210": "9876543210", "919876543210": "9876543210", "0091 98765 43210": "9876543210",
  "+91 098765 43210": "9876543210", "9123456789": "9123456789", "0731 2345678": "7312345678", "+971 50 123 4567": "+971501234567", "00971 50 123 4567": "+971501234567", "+1 415 555-0132": "+14155550132", "+65 8123 4567": "+6581234567",
  "91-0731-2345678": "7312345678", "+44 07911 123456": "+447911123456", "+971 050 123 4567": "+971501234567", "+39 06 1234 5678": "+390612345678", "+880 1712 345678": "+8801712345678", "0011 91 98765 43210": "9876543210" };
for (const [typed, want] of Object.entries(good)) {
  assert.equal(fullPhone(typed), want, typed);
  rows.length = 0;
  send("A", want);
  assert.equal(rows[1][2], want, "sheet: " + typed);
  assert.equal(send("A", want), "updated", "same guest again: " + typed);
}
for (const typed of ["", "98765 432109", "98765 4321", "+91 98765 4321", "+91 98765 432", "+91 98765 432109", "098765 4321", "9876543210 9123456789", "971 50 123 4567", "+"]) assert.equal(fullPhone(typed), "", typed);

rows.length = 0;
rows.push(["Timestamp", "Name", "Phone", "Attending", "Guests", "Ceremonies", "Note", "Times sent", "Meals"], ["", "Rahul Sharma", "", "Yes", 1, "", "first", 1, cell("=E2*2")]);
assert.equal(send("Rahul Sharma", "9876543210"), "added"); // another guest with the same name
assert.equal(rows[1][6], "first");
assert.equal(send("rahul  sharma", ""), "updated"); // no phone on either side: still matched by name
assert.deepEqual(rows[1][8], { formula: "=E2*2" });
assert.equal(send("=Asha", ""), "added");
assert.equal(rows[3][1], "=Asha"); // a guest's text never runs as a formula
assert.equal(send("Rahul S", "9876543210", { attending: "No", guests: "0" }), "updated");
assert.deepEqual([rows.length, rows[2][1], rows[2][3], rows[2][4], rows[2][7]], [4, "Rahul S", "No", 0, 2]);
rows.length = 0;
send("Asha", "971501234567"); // saved before country codes were kept
assert.equal(send("asha", "+971501234567", { attending: "No" }), "updated");
assert.deepEqual([rows.length, rows[1][2], rows[1][3]], [2, "+971501234567", "No"]);
assert.equal(send("Mary", "+1501234567"), "added"); // same last digits, another guest
console.log("RSVP phone and sheet checks passed");
