/* Checks of the data files and the survey engine.
   Run from the main folder:  node --test tests/                              */
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import * as engine from "../js/engine.js";
import { scoreColumns } from "../js/scoring.js";

const read = (path) => JSON.parse(readFileSync(new URL("../" + path, import.meta.url), "utf8"));
const catalog = read("data/catalog.json");
const open = catalog.instruments.filter((item) => !item.held);
const all = Object.fromEntries(open.map((item) => [item.code, read(`data/instruments/${item.code}.json`)]));
// The private file is only on the lab's computer. Without it, only the public
// questionnaires are checked.
const privateFile = new URL("../private/held-instruments.json", import.meta.url);
const everything = { ...all, ...(existsSync(privateFile) ? JSON.parse(readFileSync(privateFile)) : {}) };

test("the catalog has all 132 questionnaires, each in one area", () => {
  // The master survey is not strictly in number order, so sort first.
  const codes = catalog.instruments.map((item) => item.code).sort();
  assert.deepEqual(codes, Array.from({ length: 132 }, (_, i) => "B" + String(i + 1).padStart(3, "0")));
  assert.deepEqual(catalog.areas.flatMap((area) => area.instruments).sort(), codes);
});

test("held questionnaires have no wording in public files", () => {
  const files = readdirSync(new URL("../data/instruments", import.meta.url)).sort();
  assert.deepEqual(files, open.map((item) => item.code + ".json").sort());
  for (const item of catalog.instruments) if (item.held) assert.ok(item.permission.who && item.permission.link.startsWith("https://"));
});

test("every question is complete", () => {
  const kinds = ["info", "matrix", "single", "multi", "text", "slider", "sum", "colorgrid", "faces"];
  const names = new Set();
  for (const instrument of Object.values(everything)) {
    const mine = engine.columns(instrument).map((c) => c.name);
    assert.ok(mine.length, instrument.code);
    for (const name of mine) { assert.ok(!names.has(name), "repeated column " + name); names.add(name); assert.match(name, /^[A-Za-z][A-Za-z0-9_]{0,60}$/); }
    for (const q of instrument.questions) {
      assert.ok(kinds.includes(q.kind), q.kind);
      if (["matrix", "single", "multi", "faces"].includes(q.kind)) {
        const codes = q.options.map((o) => o.code);
        assert.ok(codes.length > 1 || q.kind === "multi", `${instrument.code} ${q.name}`);
        assert.equal(new Set(codes).size, codes.length, `${instrument.code} ${q.name}: two answers share a number`);
      }
      // A rule may only depend on a question in the same questionnaire.
      for (const rule of [q, ...(q.rows || [])].flatMap((part) => part.show_if || [])) {
        const target = rule.any || rule.name;
        assert.ok(mine.some((name) => name === target || name.startsWith(target + "_")), `${instrument.code}: rule about missing ${target}`);
      }
      if (q.image) assert.ok(existsSync(new URL("../" + q.image.src, import.meta.url)));
      assert.doesNotMatch(JSON.stringify([q.text, q.rows, q.options]), /<(?!\/?(strong|u|ul|ol|li)>|br>)[a-z/]|\$\{/i, `${instrument.code} ${q.name}`);
    }
  }
});

test("corrected answer numbers", () => {
  assert.deepEqual(all.B007.questions.find((q) => q.kind === "matrix").options.map((o) => o.code), [0, 1, 2, 3]);
  assert.ok(engine.columns(all.B013).some((c) => c.name === "PHQ9_09"));
});

test("a link carries the choices in master order", () => {
  const link = engine.makeLink("https://x.org/a/intake.html", { codes: ["B013", "B002"], id: "K7M2QX9P", t: "Art & \"song\" <b>", n: "One\nTwo" });
  assert.ok(link.startsWith("https://x.org/a/survey.html?"));
  const survey = engine.readLink(link, catalog);
  assert.deepEqual(survey.codes, ["B002", "B013"]);
  assert.equal(survey.t, "Art & \"song\" <b>");
  assert.equal(survey.n, "One\nTwo");
  assert.deepEqual(engine.readLink("survey.html?s=2-999&id=bad", catalog).unknown, ["B999"]);
  assert.equal(engine.readLink("survey.html?s=2&id=bad", catalog).id, "");
  const full = engine.makeLink("https://x.org/", { codes: open.map((i) => i.code), id: "K7M2QX9P" });
  assert.equal(engine.readLink(full, catalog).codes.length, open.length);
});

test("random IDs", () => {
  const ids = Array.from({ length: 500 }, () => engine.randomId(8));
  assert.equal(new Set(ids).size, 500);
  for (const id of ids) assert.match(id, /^[A-HJKMNP-Z2-9]{8}$/);
});

test("skip rules", () => {
  assert.ok(engine.isShown({}, {}));
  assert.ok(engine.isShown({ show_if: [{ name: "A", is: 1 }] }, { A: 1 }));
  assert.ok(!engine.isShown({ show_if: [{ name: "A", is: 1 }] }, {}));
  assert.ok(engine.isShown({ show_if: [{ name: "A", is_not: 1 }] }, {}));
  assert.ok(engine.isShown({ show_if: [{ any: "A" }] }, { A_2: 1 }));
  assert.ok(!engine.isShown({ show_if: [{ any: "A" }] }, { A_2: 0 }));
});

test("pages keep every item once and are not too long", () => {
  for (const instrument of Object.values(everything)) {
    const names = (questions) => questions.flatMap((q) => q.rows ? q.rows.map((r) => r.name) : q.name || q.qid);
    const pages = engine.paginate(instrument);
    assert.deepEqual(pages.flatMap((p) => names(p.questions)), names(instrument.questions), instrument.code);
    for (const page of pages) assert.ok(page.questions.reduce((n, q) => n + (q.rows ? q.rows.length : q.kind === "info" ? 0 : 1), 0) <= 15, instrument.code);
  }
});

// Answers everything, then checks that a downloaded file gives back the same.
test("every questionnaire survives saving and opening", () => {
  for (const instrument of Object.values(everything)) {
    const answers = {};
    for (const q of instrument.questions) {
      const code = q.options && q.options.at(-1).code;
      if (q.kind === "matrix") q.rows.forEach((r) => { answers[r.name] = code; });
      else if (q.rows) q.rows.forEach((r) => { answers[r.name] = q.min; });
      else if (q.kind === "multi") answers[`${q.name}_${code}`] = 1;
      else if (q.kind === "colorgrid") Object.assign(answers, { [q.name]: "F3", [q.name + "_x"]: 55, [q.name + "_y"]: 25 });
      else if (q.kind !== "info") answers[q.name] = q.options ? code : "=1+1, \"a\"\nb";
    }
    const saved = engine.clean([instrument], answers);
    const header = engine.columns(instrument).map((c) => c.name);
    for (const name of Object.keys(saved)) assert.ok(header.includes(name), name);
    const [row] = engine.parseCsv(engine.toCsv([{ response_id: "x", ...saved }], ["response_id", ...header]));
    for (const name of header) {
      const text = String(saved[name] ?? "");
      assert.equal(row[name], text.startsWith("=") ? "'" + text : text, name);
    }
    // The codebook has every answer column, then one line for each score column.
    assert.deepEqual(engine.parseCsv(engine.codebook([instrument])).map((line) => line.column), [...header, ...scoreColumns(instrument.code)]);
  }
});

test("hidden answers are not saved", () => {
  const instrument = { questions: [
    { kind: "single", name: "A", options: [{ code: 1, label: "Yes" }, { code: 2, label: "Other", text_entry: true }] },
    { kind: "text", name: "B", show_if: [{ name: "A", is: 1 }] },
    { kind: "text", name: "C", show_if: [{ name: "B", is: "x" }] } ] };
  assert.deepEqual(engine.clean([instrument], { A: 2, A_2_text: "t", B: "x", C: "y" }), { A: 2, A_2_text: "t" });
  assert.deepEqual(engine.clean([instrument], { A: 1, A_2_text: "t", B: "x", C: "y" }), { A: 1, B: "x", C: "y" });
});

test("crisis contacts appear for any answer above zero", () => {
  assert.ok(engine.needsSupport({ PHQ9_09: 1 }));
  assert.ok(!engine.needsSupport({ PHQ9_09: 0 }));
});
