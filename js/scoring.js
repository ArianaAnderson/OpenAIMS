/* ==========================================================================
   Open AIMS scoring: turns saved answers into scores
   ==========================================================================
   The rules for each questionnaire are in js/scoring-keys.js. This file only
   does the arithmetic, and nothing here draws on screen.

     scoreColumns(code)   the columns that scoring adds for a questionnaire
     score(code, row)     the scores of one person
     scoreBook(code)      lines that describe the scores, for the codebook
     scoreList(code, row) the scores of one person, in words, for the last page
                          of the survey

   Rules that hold for every questionnaire:
     - Saved answers are read and never changed.
     - A score is left empty unless every item it needs was answered. No answer
       is guessed. The KDQOL-36 is the one exception (see atLeast in the keys).
     - SHORT_unanswered says how many items were missing.
     - Participants see their scores on the last page of the survey.
   ========================================================================== */
import { ANSWER_IS_SCORE, ASSIST_SUBSTANCES, KEYS } from "./scoring-keys.js";

// A number, or null when the cell is empty or is not a number. Files hold text,
// and the survey page holds numbers, so both are accepted.
export function number(value) {
  if (value === undefined || value === null || String(value).trim() === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

// Two decimals, so that averages do not look more exact than they are.
const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const sum = (list) => list.reduce((a, b) => a + b, 0);
const column = (short, item) => `${short}_${String(item).padStart(2, "0")}`;

/* Points for one item, or null when it was not answered. A number that the item
   cannot have counts as unanswered. */
function points(key, scale, item, row) {
  const saved = number(row[column(key.short, item)]);
  if (saved === null) return null;
  if (key.points) return key.points[item][saved] ?? null;
  const [low, high] = key.codes;
  if (!Number.isInteger(saved) || saved < low || saved > high) return null;
  // Reversing turns the lowest answer into the highest, for example 7 into 1.
  // Some FTND items have fewer answers than codes allows. None of them is
  // reversed, so this does not matter.
  const turned = (scale.reverse || key.reverse || []).includes(item) ? low + high - saved : saved;
  return turned + (key.shift || 0);
}

// A plain sum or mean.
function plainScore(key, scale, row) {
  const answered = scale.items.map((item) => points(key, scale, item, row)).filter((n) => n !== null);
  if (!answered.length || answered.length < scale.items.length * (scale.atLeast ?? 1)) return "";
  return round((scale.method === "mean" ? sum(answered) / answered.length : sum(answered)) * (scale.times || 1));
}

/* ---- Scores that are not a plain sum or mean --------------------------------
   Each returns { values, unanswered }: the scores by id, and how many items that
   were needed had no answer.
   ------------------------------------------------------------------------------ */
const SPECIAL = {
  // Item 1 asks whether a trauma happened. The rest are shown only after Yes (1).
  pcptsd5(row) {
    const gate = number(row.PCPTSD5_01);
    if (gate === 2) return { values: { total: 0 }, unanswered: 0 };
    const answers = [2, 3, 4, 5, 6].map((i) => number(row[column("PCPTSD5", i)]));
    const missing = answers.filter((a) => a !== 1 && a !== 2).length;
    if (gate !== 1) return { values: {}, unanswered: 1 };
    return { values: missing ? {} : { total: answers.filter((a) => a === 1).length }, unanswered: missing };
  },

  // Items 1 to 3 are emotional. Items 4 to 14 are social and psychological.
  // Answers: 0 never, 1 once or twice, 4 almost every day, 5 every day.
  mhcsf(row) {
    const answers = Array.from({ length: 14 }, (_, i) => points(KEYS.B023, {}, i + 1, row));
    const missing = answers.filter((a) => a === null).length;
    if (missing) return { values: {}, unanswered: missing };
    const enough = (test) => answers.slice(0, 3).some(test) && answers.slice(3).filter(test).length >= 6;
    return { values: { category: enough((a) => a >= 4) ? "Flourishing" : enough((a) => a <= 1) ? "Languishing" : "Moderate" }, unanswered: 0 };
  },

  // Saved 88 means none, 77 and 99 mean no answer, and 0 means that the number
  // of days was typed beside the choice.
  hrqol(row) {
    const days = (item) => {
      const saved = number(row[item]);
      if (saved === 88) return 0;
      const typed = saved === 0 ? number(row[item + "_0_text"]) : null;
      return typed !== null && typed >= 0 && typed <= 30 ? typed : null;
    };
    const both = [days("CDCHRQOL_02"), days("CDCHRQOL_03")];
    const missing = both.filter((d) => d === null).length;
    if (missing) return { values: {}, unanswered: missing };
    const unhealthy = Math.min(30, sum(both));
    return { values: { unhealthy, healthy: 30 - unhealthy }, unanswered: 0 };
  },

  // Six questions, each asked about ten substances. ASSIST_01 has a tick box for
  // each substance ever used. The other questions show only the ticked ones.
  assist(row) {
    const values = {};
    let unanswered = 0;
    ASSIST_SUBSTANCES.forEach((id, i) => {
      const used = number(row[`ASSIST_01_${i + 1}`]);
      if (used === 0) { values[id] = 0; return; }
      if (used !== 1) return;
      // Tobacco leaves out the question about failing to do what was expected.
      const answers = [2, 12, 22, 32, 42, 52].filter((first) => !(i === 0 && first === 32)).map((first) => number(row[column("ASSIST", first + i)]));
      const missing = answers.filter((a) => a === null).length;
      unanswered += missing;
      if (!missing) values[id] = sum(answers);
    });
    // Nobody can say which substances were used, so the first question is missing.
    if (ASSIST_SUBSTANCES.every((_, i) => number(row[`ASSIST_01_${i + 1}`]) === null)) unanswered = 1;
    return { values, unanswered };
  },
};

/* ---- What the results page uses ---- */

// The label for a score, from the published cutoffs. Empty when there is no score.
export function band(scale, value) {
  if (!scale.bands || value === "" || value === undefined) return "";
  return scale.bands.filter(([lowest]) => value >= lowest).at(-1)[1];
}

export function scoreColumns(code) {
  const key = KEYS[code];
  if (!key) return [];
  return [...key.scales.flatMap((s) => [`${key.short}_${s.id}`, ...(s.bands ? [`${key.short}_${s.id}_level`] : [])]), `${key.short}_unanswered`];
}

/* Scores of one person. Every column is always given, even when empty, so that
   scores in a table that is opened a second time are replaced and never kept. */
export function score(code, row) {
  const key = KEYS[code];
  if (!key) return {};
  const special = key.special ? SPECIAL[key.special](row) : { values: {}, unanswered: 0 };
  const out = {};
  for (const scale of key.scales) {
    const value = scale.items ? plainScore(key, scale, row) : special.values[scale.id] ?? "";
    out[`${key.short}_${scale.id}`] = value;
    if (scale.bands) out[`${key.short}_${scale.id}_level`] = band(scale, value);
  }
  // Items used by more than one score are counted once.
  const items = [...new Set(key.scales.flatMap((s) => s.items || []))];
  out[`${key.short}_unanswered`] = items.length ? items.filter((item) => points(key, {}, item, row) === null).length : special.unanswered;
  return out;
}

/* Scores of one person in words, for the last page of the survey. Each line has
   label, value, range, high, and level. A value or level is empty when there is
   none. Returns an empty list for a questionnaire that has no score. */
export function scoreList(code, row) {
  const own = ANSWER_IS_SCORE[code];
  if (own) return [{ label: own.label, value: number(row[own.column]) ?? "", range: own.range, high: own.high, level: "" }];
  const key = KEYS[code];
  if (!key) return [];
  const found = score(code, row);
  return key.scales.map((s) => ({ label: s.label, value: found[`${key.short}_${s.id}`], range: s.range, high: s.high, level: band(s, found[`${key.short}_${s.id}`]) }));
}

/* ---- Descriptions, for the codebook and docs/SCORING.md ---- */

// Item numbers as short text: 1, 2, 3, 5 becomes "1 to 3, 5".
export function itemList(items) {
  const runs = [];
  for (const n of [...items].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last && n === last[1] + 1) last[1] = n; else runs.push([n, n]);
  }
  return runs.map(([a, b]) => a === b ? `${a}` : b === a + 1 ? `${a}, ${b}` : `${a} to ${b}`).join(", ");
}

// How one score is made, in words.
export function howScored(key, scale) {
  if (scale.how) return scale.how;
  const reversed = (scale.reverse || key.reverse || []).filter((item) => scale.items.includes(item));
  const parts = [scale.items.length === 1 ? `Item ${scale.items[0]}` : `${scale.method === "mean" ? "Average" : "Sum"} of items ${itemList(scale.items)}`];
  if (scale.times) parts.push(`times ${scale.times}`);
  if (reversed.length) parts.push(`reversed: ${itemList(reversed)}`);
  if (key.shift) parts.push(`answers scored ${key.codes[0] + key.shift} to ${key.codes[1] + key.shift}`);
  if (key.points) parts.push("points for each item are in js/scoring-keys.js");
  return parts.join("; ");
}

// Published levels in words: "0 to 4 = Minimal; 5 to 9 = Mild".
export function bandList(scale) {
  return (scale.bands || []).map(([lowest, label], i, all) => {
    // The highest whole number before the next level starts.
    const highest = i + 1 < all.length ? all[i + 1][0] - 1 : scale.range[1];
    return `${lowest === highest ? lowest : `${lowest} to ${highest}`} = ${label}`;
  }).join("; ");
}

// Codebook lines for the scores of one questionnaire. The names of the parts
// match the header in codebook() in js/engine.js.
export function scoreBook(code, name) {
  const key = KEYS[code];
  if (!key) return [];
  const line = (id, question, item, answers) => ({ column: `${key.short}_${id}`, questionnaire: name, question, item, answers });
  return [
    ...key.scales.flatMap((scale) => [
      line(scale.id, `Score: ${scale.label}`, howScored(key, scale), scale.words ? scale.words.join("; ") : `${scale.range[0]} to ${scale.range[1]}. Higher means ${scale.high}`),
      ...(scale.bands ? [line(scale.id + "_level", `Level: ${scale.label}`, "From published cutoffs. A screening result, not a diagnosis", bandList(scale))] : []),
    ]),
    line("unanswered", "Items needed for the scores that were not answered", "", "number"),
  ];
}
