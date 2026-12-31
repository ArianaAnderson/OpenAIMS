/* Writes docs/SCORING.md from js/scoring-keys.js, so that the document and the
   code cannot disagree. tests/scoring.test.mjs fails if it is out of date.
   Run from the main folder:  node tools/write_scoring_doc.mjs                  */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { KEYS, NOT_SCORED } from "../js/scoring-keys.js";
import { bandList, howScored } from "../js/scoring.js";

const catalog = JSON.parse(readFileSync(new URL("../data/catalog.json", import.meta.url), "utf8"));
const names = Object.fromEntries(catalog.instruments.map((item) => [item.code, item.name.trim()]));

export function scoringDoc() {
  const out = [
    "# How scores are calculated", "",
    "This file is written by `tools/write_scoring_doc.mjs` from `js/scoring-keys.js`. Edit that file, not this one.", "",
    `Open AIMS scores ${Object.keys(KEYS).length} of the ${Object.keys(KEYS).length + Object.keys(NOT_SCORED).length} available questionnaires. The other ${Object.keys(NOT_SCORED).length} are [listed below](#not-scored) with the reason.`, "",
    "## Where to find the scores", "",
    "**People see their own scores** on the last page of the survey, as soon as they finish, with the range and any published level.", "",
    "**For the whole study,** open the [Results page](https://arianaanderson.github.io/OpenAIMS/results.html) and choose your survey files. The scores are in the table you download, after the answers of each questionnaire. The codebook describes them. Files from earlier versions of Open AIMS can be scored too.", "",
    "| Column | What it holds |", "|---|---|",
    "| `PHQ9_total` | The score. Its name depends on the questionnaire |",
    "| `PHQ9_total_level` | The published level, only for questionnaires that have one |",
    "| `PHQ9_unanswered` | How many items needed for the scores were not answered |", "",
    "## Rules for every score", "",
    "- **Saved answers never change.** Some are saved with other numbers than the authors use. They are converted for the score only.",
    "- **A score is empty if any item it needs is missing.** Nothing is filled in. The KDQOL-36 is the exception, explained below.",
    "- **A level is a screening result, not a diagnosis.**",
    "- **Do not use this on old Qualtrics exports.** Some of their answer numbers were wrong. See [CHECKS.md](CHECKS.md).", "",
    "## Scores", ""];
  for (const [code, key] of Object.entries(KEYS)) {
    out.push(`### ${names[code]}`, "", `\`${code}\` · [Published scoring](${key.source})`, "");
    if (key.note) out.push(key.note, "");
    out.push("| Column | Score | How it is made | Range | Higher means |", "|---|---|---|---|---|");
    for (const s of key.scales) out.push(`| \`${key.short}_${s.id}\` | ${s.label} | ${howScored(key, s)} | ${s.range ? s.range.join(" to ") : s.words.join(", ")} | ${s.high || ""} |`);
    out.push("");
    // Substances share the same levels, so repeated lines are written once.
    const levels = new Map();
    for (const s of key.scales) if (s.bands) levels.set(bandList(s), [...(levels.get(bandList(s)) || []), `\`${key.short}_${s.id}\``]);
    for (const [text, columns] of levels) out.push(`Levels for ${columns.join(", ")}: ${text}.`, "");
  }
  out.push("## Not scored", "", "| Questionnaire | Why |", "|---|---|");
  for (const [code, why] of Object.entries(NOT_SCORED)) out.push(`| ${names[code]} (\`${code}\`) | ${why} |`);
  return out.join("\n") + "\n";
}

// Write the file only when this is run, not when the test imports it.
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) writeFileSync(new URL("../docs/SCORING.md", import.meta.url), scoringDoc());
