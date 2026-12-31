/* A small stand-in for Google Sheets and Drive, so storage/Code.gs can be
   tested without a Google account. Used by the other files in this folder. */
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Starts empty storage and returns a way to send it messages.
export function start(held) {
  const tabs = {}, settings = {};
  const sheet = () => {
    const cells = [];
    return { cells, setFrozenRows() {}, getLastRow: () => cells.length,
      getRange: (r, c, h, w) => ({
        // Like Sheets, a leading apostrophe is hidden when the cell is read.
        setValues(values) { values.forEach((line, i) => { cells[r - 1 + i] = line.map((v) => String(v).replace(/^'/, "")); }); return this; },
        setFontWeight() {}, getValues: () => cells.slice(r - 1, r - 1 + h).map((line) => line.slice(c - 1, c - 1 + w)) }) };
  };
  const context = vm.createContext({
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: { flush() {}, getActiveSpreadsheet: () => ({ getSheetByName: (n) => tabs[n], insertSheet: (n) => (tabs[n] = sheet()) }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (n) => settings[n], setProperty: (n, v) => { settings[n] = v; } }) },
    DriveApp: { getFilesByName: () => ({ hasNext: () => Boolean(held), next: () => ({ getId: () => "file" }) }),
      getFileById: () => ({ getBlob: () => ({ getDataAsString: () => JSON.stringify(held) }) }) },
    ContentService: { MimeType: {}, createTextOutput: (text) => ({ text, setMimeType() { return this; } }) },
  });
  vm.runInContext(readFileSync(new URL("../storage/Code.gs", import.meta.url), "utf8"), context);
  context.setUp();
  return { tabs, send: (message) => JSON.parse(context.doPost({ postData: { contents: JSON.stringify(message) } }).text) };
}
