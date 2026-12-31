/* ==========================================================================
   Open AIMS study storage: keeps responses in a private Google Sheet
   ==========================================================================
   This runs in Google Apps Script, attached to the study's Google Sheet. It
   does not run on the website. Setup steps: docs/STORAGE_SETUP.md

   WHAT IT DOES
     survey     registers a survey made with the intake form ("Surveys" tab)
     response   saves one finished response ("Responses" tab, one row each)
     results    returns the responses of one survey to someone with its key
     held       returns the wording of a held questionnaire, but only for a
                survey that has its permission recorded

   WHAT KEEPS DATA PRIVATE
     - Reading responses needs the results key. The Sheet keeps only the key's
       fingerprint, so the key cannot be read from the Sheet.
     - Anyone with a survey link can add responses to it, as in most survey
       tools. They cannot read any.

   RECORDING A PERMISSION
     In the "Surveys" tab, type the codes of the permitted questionnaires in
     that survey's "licensed" cell, such as: B015 B080
   ========================================================================== */

var SURVEYS = "Surveys";
var RESPONSES = "Responses";
var SURVEY_COLUMNS = ["survey_id", "created", "title", "organization", "contact", "name", "email", "codes", "licensed", "key_hash"];
var RESPONSE_COLUMNS = ["received", "response_id", "survey_id", "participant", "started", "finished", "answers"];
var HELD_FILE = "held-instruments.json";
var MAX_ANSWERS = 45000;         // a Sheets cell holds 50,000 characters
var MAX_SURVEYS_PER_DAY = 200;   // stops a flood of made-up surveys
var SURVEY_ID = /^[A-Z0-9]{8}$/;
var RESPONSE_ID = /^[A-Z0-9]{16}$/;
var KEY_HASH = /^[a-f0-9]{64}$/;
var CODE = /^B\d{3}$/;

/* ---- Run once by hand, from the Apps Script editor ------------------------- */

// Makes the tabs and asks for permissions. If the private questionnaire file is
// in this Google Drive, it also remembers where.
function setUp() {
  getTab(SURVEYS, SURVEY_COLUMNS);
  getTab(RESPONSES, RESPONSE_COLUMNS);
  var files = DriveApp.getFilesByName(HELD_FILE);
  if (files.hasNext()) PropertiesService.getScriptProperties().setProperty("heldFile", files.next().getId());
}

/* ---- Messages from the website ----------------------------------------------- */

function doPost(event) {
  var lock = LockService.getScriptLock();  // one at a time, so rows cannot mix
  try {
    lock.waitLock(30000);
    var message = JSON.parse(event.postData.contents);
    if (!SURVEY_ID.test(message.survey_id)) throw new Error("Invalid survey ID");
    var actions = { survey: saveSurvey, response: saveResponse, results: getResults, held: getHeld };
    if (!Object.prototype.hasOwnProperty.call(actions, message.action)) throw new Error("Unknown request");
    var answer = actions[message.action](message) || {};
    SpreadsheetApp.flush();
    answer.ok = true;
    return reply(answer);
  } catch (error) {
    return reply({ ok: false, error: String(error.message || error) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the address in a browser shows only that it works.
function doGet() {
  return reply({ ok: true, message: "Open AIMS study storage is running." });
}

function reply(answer) {
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

/* ---- Surveys --------------------------------------------------------------------- */

// Register a survey. Sending the same one again changes nothing, and nobody
// can replace a survey that is already there.
function saveSurvey(message) {
  if (!KEY_HASH.test(message.key_hash)) throw new Error("Invalid results key");
  if (!Array.isArray(message.codes) || !message.codes.length || message.codes.length > 200 || !message.codes.every(function (c) { return CODE.test(c); })) throw new Error("Invalid questionnaires");
  var old = findSurvey(message.survey_id);
  if (old) {
    if (old.key_hash !== message.key_hash) throw new Error("This survey ID is already used");
    return;
  }
  var sheet = getTab(SURVEYS, SURVEY_COLUMNS);
  var now = new Date().toISOString();
  var today = rows(sheet, SURVEY_COLUMNS).filter(function (row) { return row.created.slice(0, 10) === now.slice(0, 10); });
  if (today.length >= MAX_SURVEYS_PER_DAY) throw new Error("Too many surveys were made today. Try again tomorrow.");
  add(sheet, SURVEY_COLUMNS, {
    survey_id: message.survey_id, created: now, title: short(message.title), organization: short(message.organization), contact: short(message.contact),
    name: short(message.name), email: short(message.email), codes: message.codes.join(" "), licensed: "", key_hash: message.key_hash,
  });
}

function short(text) { return String(text || "").slice(0, 200); }

function findSurvey(id) {
  return rows(getTab(SURVEYS, SURVEY_COLUMNS), SURVEY_COLUMNS).filter(function (row) { return row.survey_id === id; })[0];
}

/* ---- Responses --------------------------------------------------------------------- */

// Save one response. The answers stay together as text in one cell, because
// surveys differ and a Sheet cannot hold a column for every question of every
// questionnaire. The results page turns them back into columns.
function saveResponse(message) {
  var response = message.response;
  if (!response || !RESPONSE_ID.test(response.response_id) || response.survey_id !== message.survey_id) throw new Error("Invalid response");
  if (!findSurvey(message.survey_id)) throw new Error("This survey is not registered");
  Object.keys(response).forEach(function (name) {
    if (!/^[A-Za-z][A-Za-z0-9_]{0,60}$/.test(name)) throw new Error("Unexpected answer name");
    var value = response[name];
    if (value !== null && typeof value === "object") throw new Error("Unexpected answer");
  });
  var text = JSON.stringify(response);
  if (text.length > MAX_ANSWERS) throw new Error("The answers are too long to save");
  var sheet = getTab(RESPONSES, RESPONSE_COLUMNS);
  // Trying again after a lost connection must not save the response twice.
  var saved = rows(sheet, RESPONSE_COLUMNS).some(function (row) { return row.response_id === response.response_id; });
  if (saved) return;
  add(sheet, RESPONSE_COLUMNS, {
    received: new Date().toISOString(), response_id: response.response_id, survey_id: response.survey_id, participant: short(response.participant),
    started: short(response.started), finished: short(response.finished), answers: text,
  });
}

// A wrong ID and a wrong key give the same message, so nobody can use this to
// find out which surveys exist.
function getResults(message) {
  var survey = findSurvey(message.survey_id);
  if (!survey || !KEY_HASH.test(message.key_hash) || survey.key_hash !== message.key_hash) throw new Error("The survey ID or results key is not right");
  return { rows: rows(getTab(RESPONSES, RESPONSE_COLUMNS), RESPONSE_COLUMNS)
    .filter(function (row) { return row.survey_id === message.survey_id; })
    .map(function (row) { return JSON.parse(row.answers); }) };
}

/* ---- Held questionnaires --------------------------------------------------------------- */

function getHeld(message) {
  var survey = findSurvey(message.survey_id);
  var allowed = survey ? survey.licensed.split(/[\s,;]+/) : [];
  var asked = message.codes;
  if (!survey || !Array.isArray(asked) || !asked.every(function (code) { return CODE.test(code) && allowed.indexOf(code) !== -1; })) throw new Error("Permission is not recorded for this survey");
  var id = PropertiesService.getScriptProperties().getProperty("heldFile");
  if (!id) throw new Error("The private questionnaire file is not set up");
  var all = JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString());
  var out = {};
  asked.forEach(function (code) {
    if (!all[code]) throw new Error("Questionnaire not found");
    out[code] = all[code];
  });
  return { instruments: out };
}

/* ---- Helpers ------------------------------------------------------------------------------ */

function getTab(name, headings) {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.getRange(1, 1, 1, headings.length).setValues([headings]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Every row of a tab, as objects. Columns must stay in their first order.
function rows(sheet, names) {
  if (sheet.getLastRow() < 2) return [];
  return sheet.getRange(2, 1, sheet.getLastRow() - 1, names.length).getValues().map(function (values) {
    var row = {};
    names.forEach(function (name, i) { row[name] = String(values[i]); });
    return row;
  });
}

// The leading apostrophe, which Sheets hides, keeps text exactly as sent and
// stops it from running as a formula.
function add(sheet, names, row) {
  sheet.getRange(sheet.getLastRow() + 1, 1, 1, names.length).setValues([names.map(function (name) { return "'" + row[name]; })]);
}
