/* Checks of the scores. The expected numbers were worked out by hand from the
   published rules, not by running the code.
   Run from the main folder:  npm test                                        */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { codebook, columns, parseCsv, toCsv } from "../js/engine.js";
import { ANSWER_IS_SCORE, ASSIST_SUBSTANCES, KEYS, NOT_SCORED } from "../js/scoring-keys.js";
import { bandList, itemList, score, scoreColumns, scoreList } from "../js/scoring.js";
import { scoringDoc } from "../tools/write_scoring_doc.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const open = JSON.parse(read("data/catalog.json")).instruments.filter((item) => !item.held);
const instrument = (code) => JSON.parse(read(`data/instruments/${code}.json`));
const name = (short, item) => `${short}_${String(item).padStart(2, "0")}`;

// Answers from a list: the first is item 1, and so on.
const answers = (short, list) => Object.fromEntries(list.map((value, i) => [name(short, i + 1), value]));
// The same answer to items 1 to n, with some changed.
const all = (short, n, value, changed = {}) => answers(short, Array.from({ length: n }, (_, i) => changed[i + 1] ?? value));

test("every available questionnaire has a key or a reason for having none", () => {
  assert.deepEqual([...Object.keys(KEYS), ...Object.keys(NOT_SCORED)].sort(), open.map((item) => item.code).sort());
});

test("keys fit the real questions and answer numbers", () => {
  const taken = new Set(open.flatMap((item) => columns(instrument(item.code)).map((c) => c.name)));
  for (const [code, key] of Object.entries(KEYS)) {
    const mine = new Map(columns(instrument(code)).map((c) => [c.name, c]));
    assert.match(key.source, /^https:\/\//, code);
    for (const column of scoreColumns(code)) { assert.ok(!taken.has(column), "repeated column " + column); taken.add(column); }
    let highest = -Infinity;
    for (const item of new Set(key.scales.flatMap((s) => s.items || []))) {
      const found = mine.get(name(key.short, item));
      assert.ok(found, `${key.short} has no item ${item}`);
      const { question } = found;
      // A plain score needs every item, so none of them may be hidden by a rule.
      assert.ok(!question.show_if?.length && !question.rows?.find((r) => r.name === found.name)?.show_if?.length, found.name + " can be hidden");
      const saved = question.options ? question.options.map((o) => o.code) : [question.min, question.max];
      const wanted = key.points ? Object.keys(key.points[item]).map(Number) : key.codes;
      assert.equal(Math.min(...saved), Math.min(...wanted), found.name);
      assert.ok(Math.max(...saved) <= Math.max(...wanted), found.name);
      // Reversing an item needs the exact highest number.
      const reversed = [key, ...key.scales].some((part) => (part.reverse || []).includes(item));
      if (reversed) assert.equal(Math.max(...saved), Math.max(...wanted), found.name);
      highest = Math.max(highest, ...saved);
    }
    if (key.codes) assert.equal(highest, key.codes[1], code);
    for (const scale of key.scales) {
      if (scale.items) for (const item of scale.reverse || []) assert.ok(scale.items.includes(item), code);
      if (scale.bands) {
        const starts = scale.bands.map(([lowest]) => lowest);
        assert.equal(starts[0], scale.range[0], code);
        assert.deepEqual(starts, [...starts].sort((a, b) => a - b), code);
      }
    }
  }
});

test("the lowest and highest possible scores are the published ones", () => {
  for (const [code, key] of Object.entries(KEYS)) {
    const mine = new Map(columns(instrument(code)).map((c) => [c.name, c.question]));
    for (const scale of key.scales.filter((s) => s.items)) {
      const low = {}, high = {};
      for (const item of scale.items) {
        // Of the real answers to this item, find the ones worth least and most,
        // by scoring the item on its own.
        const question = mine.get(name(key.short, item));
        const saved = question.options ? question.options.map((o) => o.code) : [question.min, question.max];
        const reversed = (scale.reverse || key.reverse || []).includes(item);
        const worth = (value) => key.points ? key.points[item][value] : reversed ? -value : value;
        const order = [...saved].sort((a, b) => worth(a) - worth(b));
        low[name(key.short, item)] = order[0];
        high[name(key.short, item)] = order.at(-1);
      }
      const column = `${key.short}_${scale.id}`;
      assert.deepEqual([score(code, low)[column], score(code, high)[column]], scale.range, column);
    }
  }
});

test("depression and anxiety", () => {
  const phq = score("B013", answers("PHQ9", [1, 2, 3, 0, 1, 2, 0, 1, 0, 3]));
  assert.deepEqual(phq, { PHQ9_total: 10, PHQ9_total_level: "Moderate", PHQ9_unanswered: 0 });   // item 10 is left out
  assert.equal(score("B007", answers("GAD7", [1, 1, 1, 1, 1, 0, 0, 3])).GAD7_total_level, "Mild");
  // All 1: sixteen items give 1, and the four reversed ones give 2.
  assert.equal(score("B008", all("CESD", 20, 1)).CESD_total, 24);
  // All False: only 1, 5, 7, 11, and 13 count. All True: the other ten.
  assert.equal(score("B121", all("GDS", 15, 2)).GDS_total, 5);
  assert.equal(score("B121", all("GDS", 15, 1)).GDS_total, 10);
});

test("trauma", () => {
  // All "A little bit" (2) is 1 point for each of 20 items.
  const pcl = score("B128", all("PCL5", 20, 2, { 1: 5 }));
  assert.deepEqual([pcl.PCL5_total, pcl.PCL5_intrusion, pcl.PCL5_avoidance, pcl.PCL5_mood, pcl.PCL5_arousal], [23, 8, 2, 7, 6]);
  assert.equal(score("B124", { PCPTSD5_01: 2 }).PCPTSD5_total, 0);
  assert.deepEqual(score("B124", answers("PCPTSD5", [1, 1, 1, 2, 1, 1])), { PCPTSD5_total: 4, PCPTSD5_total_level: "4 or higher", PCPTSD5_unanswered: 0 });
  assert.deepEqual(score("B124", { PCPTSD5_01: 1, PCPTSD5_02: 1 }), { PCPTSD5_total: "", PCPTSD5_total_level: "", PCPTSD5_unanswered: 4 });
  assert.equal(score("B126", all("DESII", 28, 3)).DESII_mean, 20);   // the third answer is 20%
});

test("alcohol, drugs, and tobacco", () => {
  assert.equal(score("B097", answers("AUDIT", [2, 1, 1, 0, 0, 0, 1, 1, 0, 2])).AUDIT_total_level, "Zone II");   // 8
  assert.equal(score("B098", all("DAST10", 10, 0)).DAST10_total, 1);   // No to item 3 counts
  assert.equal(score("B099", answers("CAGEAID", [1, 2, 2, 1])).CAGEAID_total, 2);
  // No to all: items 1, 4, 6, and 8 give 2 each. Yes to all: 56 less those 8.
  assert.equal(score("B100", all("MAST", 25, 2)).MAST_total, 8);
  assert.equal(score("B100", all("MAST", 25, 1)).MAST_total, 48);
  assert.equal(score("B102", answers("FTND", [2, 1, 1, 0, 1, 0])).FTND_total_level, "Medium");   // 5
});

test("ASSIST has one score for each substance", () => {
  const ticks = Object.fromEntries(ASSIST_SUBSTANCES.map((_, i) => [`ASSIST_01_${i + 1}`, i === 0 || i === 1 ? 1 : 0]));
  const tobacco = { ASSIST_02: 6, ASSIST_12: 6, ASSIST_22: 0, ASSIST_32: 8, ASSIST_42: 3, ASSIST_52: 6 };
  const alcohol = { ASSIST_03: 3, ASSIST_13: 3, ASSIST_23: 0, ASSIST_33: 0, ASSIST_43: 0, ASSIST_53: 3 };
  const full = score("B103", { ...ticks, ...tobacco, ...alcohol });
  assert.equal(full.ASSIST_tobacco, 21);   // the 8 is left out
  assert.equal(full.ASSIST_alcohol, 9);
  assert.equal(full.ASSIST_alcohol_level, "Low");   // 9 would be moderate for any other substance
  assert.equal(full.ASSIST_opioids, 0);
  assert.equal(full.ASSIST_unanswered, 0);
  const part = score("B103", { ...ticks, ...tobacco, ASSIST_03: 3 });
  assert.equal(part.ASSIST_alcohol, "");
  assert.equal(part.ASSIST_unanswered, 5);
  const none = score("B103", {});
  assert.equal(none.ASSIST_tobacco, "");
  assert.equal(none.ASSIST_unanswered, 1);
  // The substances are in the order of the real questions.
  const boxes = instrument("B103").questions.find((q) => q.name === "ASSIST_01").options.map((o) => o.label.toLowerCase());
  ASSIST_SUBSTANCES.forEach((id, i) => assert.ok(boxes[i].includes(id.slice(0, 5)), id));
});

test("well-being", () => {
  assert.equal(score("B084", answers("WHO5", [3, 3, 2, 2, 2])).WHO5_percent, 48);
  assert.equal(score("B029", answers("SWLS", [4, 4, 4, 4, 4])).SWLS_total_level, "Neutral");
  // Flourishing needs 1 of items 1 to 3 and 6 of items 4 to 14.
  const mhc = (list) => score("B023", answers("MHCSF", list)).MHCSF_category;
  assert.equal(mhc([4, 2, 2, 4, 4, 4, 5, 5, 5, 2, 2, 2, 2, 2]), "Flourishing");
  assert.equal(mhc([4, 2, 2, 4, 4, 4, 5, 5, 2, 2, 2, 2, 2, 2]), "Moderate");
  assert.equal(mhc([1, 2, 2, 0, 0, 0, 1, 1, 1, 5, 5, 5, 5, 5]), "Languishing");
  // Best answers: 10 for items 1 to 10, and never worrying (0) for 11 and 12.
  const hfm = score("B132", all("HFM", 12, 10, { 11: 0, 12: 0 }));
  assert.deepEqual([hfm.HFM_flourish, hfm.HFM_stability, hfm.HFM_secure], [10, 10, 10]);
  assert.equal(score("B085", all("PERMA", 23, 5, { 23: 9 })).PERMA_overall, 5.25);   // (15 x 5 + 9) / 16
});

test("scales with reversed items", () => {
  // Strongly agree to all: 3 for each of the five positive items, 0 for the rest.
  assert.equal(score("B069", all("RSE", 10, 1)).RSE_total, 15);
  assert.equal(score("B069", answers("RSE", [1, 4, 1, 1, 4, 4, 1, 4, 4, 1])).RSE_total, 30);
  assert.equal(score("B087", answers("GQ6", [7, 7, 1, 7, 7, 1])).GQ6_total, 42);
  assert.equal(score("B088", answers("MLQ", [7, 1, 1, 7, 7, 7, 1, 1, 1, 1])).MLQ_presence, 35);
  // All 4: concern has four plain items (16) and three reversed ones (0).
  assert.equal(score("B077", all("IRI", 28, 4)).IRI_concern, 16);
  // All 1 (Strongly agree): the seven positive items give 4 each, the rest 0.
  assert.equal(score("B113", all("MMQS", 18, 1)).MMQS_total, 28);
  assert.equal(score("B115", all("MMQStr", 19, 1)).MMQStr_total, 76);
});

test("the mood scale reverses different items for each score", () => {
  // All 1. Pleasant: 8 x 1 + 8 x 4. Arousal: 10 + 2 x 4. Positive: 5 + 2 x 4. Negative: 5 + 4.
  const bmis = score("B130", all("BMIS", 16, 1));
  assert.deepEqual([bmis.BMIS_pleasant, bmis.BMIS_arousal, bmis.BMIS_positive, bmis.BMIS_negative], [40, 18, 13, 9]);
});

test("healthy days", () => {
  const days = (row) => { const s = score("B011", row); return [s.CDCHRQOL_unhealthy, s.CDCHRQOL_healthy, s.CDCHRQOL_unanswered]; };
  assert.deepEqual(days({ CDCHRQOL_02: "0", CDCHRQOL_02_0_text: "5", CDCHRQOL_03: "88" }), [5, 25, 0]);
  assert.deepEqual(days({ CDCHRQOL_02: 0, CDCHRQOL_02_0_text: "20", CDCHRQOL_03: 0, CDCHRQOL_03_0_text: "20" }), [30, 0, 0]);
  assert.deepEqual(days({ CDCHRQOL_02: 77, CDCHRQOL_03: 88 }), ["", "", 1]);
  assert.deepEqual(days({ CDCHRQOL_02: 0, CDCHRQOL_02_0_text: "about 5", CDCHRQOL_03: 88 }), ["", "", 1]);
});

test("social connectedness is a sum with loneliness turned around", () => {
  assert.equal(score("B004", answers("SCSS", [4, 3, 2])).SCSS_total, 11);   // 4 + 3 + (6 - 2)
  assert.equal(score("B004", answers("SCSS", [5, 5, 1])).SCSS_total, 15);
  assert.equal(score("B004", answers("SCSS", [5, 5, ""])).SCSS_total, "");
});

test("exercise dependence is a sum of 30 questions", () => {
  assert.equal(score("B048", all("EDS", 30, 1)).EDS_total, 30);
  assert.equal(score("B048", all("EDS", 30, 7)).EDS_total, 210);
  assert.equal(score("B048", { ...all("EDS", 30, 4), EDS_30: "" }).EDS_total, "");   // every question is needed
  assert.equal(scoreList("B048", all("EDS", 30, 4))[0].level, "");                   // no published level fits
});

test("the last page gives each score in words", () => {
  assert.deepEqual(scoreList("B007", all("GAD7", 7, 1)), [{ label: "Anxiety symptoms", value: 7, range: [0, 21], high: "more anxiety", level: "Mild" }]);
  assert.deepEqual(scoreList("B007", {}).map((s) => [s.value, s.level]), [["", ""]]);
  assert.equal(scoreList("B071", { WORTH_01: 0 })[0].value, 0);   // 0 is an answer
  for (const [code, own] of Object.entries(ANSWER_IS_SCORE)) assert.ok(NOT_SCORED[code] && columns(instrument(code)).some((c) => c.name === own.column), code);
  assert.deepEqual(scoreList("B001", {}), []);
  // Every line has what the page needs to show it.
  for (const { code } of open) for (const line of scoreList(code, {})) assert.ok(line.label && (!line.range || line.high), code);
});

test("missing and impossible answers", () => {
  const row = all("PHQ9", 9, 1, { 4: "" });
  assert.deepEqual(score("B013", row), { PHQ9_total: "", PHQ9_total_level: "", PHQ9_unanswered: 1 });
  assert.equal(score("B013", { ...row, PHQ9_04: "7" }).PHQ9_total, "");
  assert.equal(score("B013", { ...row, PHQ9_04: "0" }).PHQ9_total, 8);   // 0 is an answer
  // One scale can be complete while another is not.
  const pcl = score("B128", all("PCL5", 20, 1, { 20: "" }));
  assert.deepEqual([pcl.PCL5_total, pcl.PCL5_intrusion, pcl.PCL5_arousal, pcl.PCL5_unanswered], ["", 0, "", 1]);
  // KDQOL uses the items answered, when at least half were.
  const kidney = (list) => score("B014", Object.fromEntries(list.map((v, i) => [name("KDQOL", 13 + i), v]))).KDQOL_burden;
  assert.equal(kidney([1, 5, "", ""]), 50);
  assert.equal(kidney([5, "", "", ""]), "");
});

test("scoring never changes the answers, and works on text from a file", () => {
  const row = all("RSE", 10, 2);
  const before = structuredClone(row);
  const direct = score("B069", row);
  assert.deepEqual(row, before);
  const [again] = parseCsv(toCsv([row], Object.keys(row)));
  assert.deepEqual(score("B069", again), direct);
  assert.deepEqual(score("B001", {}), {});
});

test("the codebook describes every score column", () => {
  for (const { code } of open) {
    const book = parseCsv(codebook([instrument(code)]));
    const lines = Object.fromEntries(book.map((line) => [line.column, line]));
    for (const column of scoreColumns(code)) assert.ok(lines[column]?.question && lines[column].answers, column);
  }
  assert.equal(itemList([5, 1, 2, 3, 7, 8]), "1 to 3, 5, 7, 8");
  assert.equal(bandList(KEYS.B098.scales[0]), "0 = None; 1 to 2 = Low; 3 to 5 = Moderate; 6 to 8 = Substantial; 9 to 10 = Severe");
});

test("docs/SCORING.md is up to date", () => {
  assert.equal(read("docs/SCORING.md"), scoringDoc(), "run: node tools/write_scoring_doc.mjs");
});
