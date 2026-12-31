/* Checks storage/Code.gs with the stand-in for Google in fake-google.mjs.
   Run from the main folder:  node --test tests/                              */
import test from "node:test";
import assert from "node:assert/strict";
import { start } from "./fake-google.mjs";

const hash = "a".repeat(64), other = "b".repeat(64);
const survey = { action: "survey", survey_id: "K7M2QX9P", key_hash: hash, codes: ["B002", "B015"], title: "=HYPERLINK(1)" };
const response = { response_id: "ABCDEFGHJKMNPQRS", survey_id: "K7M2QX9P", participant: "007", GRID_01: "F3", GRID_01_x: 55 };

test("a response is saved once and read only with the key", () => {
  const { tabs, send } = start();
  assert.ok(!send({ action: "response", survey_id: "K7M2QX9P", response }).ok, "survey must be registered first");
  assert.ok(send(survey).ok);
  assert.ok(send(survey).ok, "sending again is harmless");
  assert.ok(!send({ ...survey, key_hash: other }).ok, "nobody can take over a survey");
  assert.equal(tabs.Surveys.cells.length, 2);
  assert.ok(send({ action: "response", survey_id: "K7M2QX9P", response }).ok);
  assert.ok(send({ action: "response", survey_id: "K7M2QX9P", response }).ok);
  assert.equal(tabs.Responses.cells.length, 2);
  assert.deepEqual(send({ action: "results", survey_id: "K7M2QX9P", key_hash: hash }).rows, [response]);
  const wrong = send({ action: "results", survey_id: "K7M2QX9P", key_hash: other });
  const missing = send({ action: "results", survey_id: "AAAAAAAA", key_hash: hash });
  assert.ok(!wrong.ok && wrong.error === missing.error && !wrong.rows);
});

test("one survey's key does not open another survey", () => {
  const { send } = start();
  send(survey);
  send({ ...survey, survey_id: "AAAAAAAA", key_hash: other });
  send({ action: "response", survey_id: "K7M2QX9P", response });
  assert.deepEqual(send({ action: "results", survey_id: "AAAAAAAA", key_hash: other }).rows, []);
});

test("held wording needs a recorded permission", () => {
  const { tabs, send } = start({ B015: { code: "B015" }, B056: { code: "B056" } });
  const ask = (codes) => send({ action: "held", survey_id: "K7M2QX9P", codes });
  assert.ok(!ask(["B015"]).ok);
  send(survey);
  assert.ok(!ask(["B015"]).ok);
  tabs.Surveys.cells[1][8] = "B015";
  assert.deepEqual(ask(["B015"]).instruments, { B015: { code: "B015" } });
  assert.ok(!ask(["B015", "B056"]).ok);
});

test("bad messages are refused", () => {
  const { send } = start();
  send(survey);
  for (const message of [{}, { action: "constructor", survey_id: "K7M2QX9P" }, { ...survey, survey_id: "x" }, { ...survey, survey_id: "BBBBBBBB", codes: ["<b>"] },
    { action: "response", survey_id: "K7M2QX9P", response: { ...response, "=x": 1 } }, { action: "response", survey_id: "K7M2QX9P", response: { ...response, a: {} } },
    { action: "response", survey_id: "K7M2QX9P", response: { ...response, a: "x".repeat(50000) } }]) assert.equal(send(message).ok, false);
});
