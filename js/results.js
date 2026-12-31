/* Results page: combine files, add scores, make a codebook, and get stored
   responses. The scoring itself is in js/scoring.js. */
import { ABOUT, codebook, columns, parseCsv, readLink, toCsv } from "./engine.js";
import { count, download, el, fileName, load } from "./common.js";
import { score, scoreColumns } from "./scoring.js";
import { ask, connected, fingerprint } from "./storage.js";

const $ = (id) => document.getElementById(id);
const catalog = await load("data/catalog.json");

// Put rows from one or more surveys in one table. Columns follow the order of
// the master survey, and the scores of a questionnaire follow its answers. A row
// that appears twice is kept once. Scores are always worked out again, so a table
// made here earlier can be opened again.
async function combine(rows) {
  const seen = new Map(rows.map((row) => [row.response_id, row]));
  const used = new Set(rows.flatMap((row) => String(row.instruments).split(" ")));
  const known = await Promise.all(catalog.instruments.filter((item) => used.has(item.code) && !item.held).map((item) => load(`data/instruments/${item.code}.json`)));
  const header = [...ABOUT, ...known.flatMap((i) => [...columns(i).map((c) => c.name), ...scoreColumns(i.code)])];
  for (const row of rows) for (const name of Object.keys(row)) if (!header.includes(name)) header.push(name);
  // Score only the questionnaires that were in each person's survey.
  const scored = [...seen.values()].map((row) => Object.assign({ ...row }, ...String(row.instruments).split(" ").map((code) => score(code, row))));
  return { text: toCsv(scored, header), people: seen.size, repeats: rows.length - seen.size };
}

/* ---- Files from participants ---- */
$("files").addEventListener("change", async () => {
  const says = $("files-say");
  const rows = [], wrong = [];
  for (const file of $("files").files) {
    const found = parseCsv(await file.text());
    if (found.length && found.every((row) => row.response_id && row.survey_id)) rows.push(...found); else wrong.push(file.name);
  }
  const problem = wrong.length ? el("p", { class: "notice" }, `Not from an Open AIMS survey, so left out: ${wrong.join(", ")}`) : "";
  if (!rows.length) return says.replaceChildren(problem);
  const table = await combine(rows);
  const surveys = new Set(rows.map((row) => row.survey_id)).size;
  says.replaceChildren(el("p", {}, `${count(table.people, "response")} from ${count(surveys, "survey")}.${table.repeats ? ` ${count(table.repeats, "repeat")} left out.` : ""}`),
    problem, el("button", { type: "button", class: "button", onclick: () => download("open-aims-results.csv", table.text) }, "Download one table"));
});

/* ---- Codebook ---- */
$("book").addEventListener("submit", async (event) => {
  event.preventDefault();
  const says = $("book-says");
  let survey;
  try { survey = readLink($("link").value.trim(), catalog); } catch { survey = { codes: [] }; }
  if (!survey.codes.length) return says.replaceChildren("That is not an Open AIMS survey link.");
  const open = survey.codes.filter((code) => !catalog.instruments.find((item) => item.code === code).held);
  download(`${fileName(survey.t)}-codebook.csv`, codebook(await Promise.all(open.map((code) => load(`data/instruments/${code}.json`)))));
  const left = survey.codes.length - open.length;
  says.replaceChildren(left ? `Downloaded. ${count(left, "questionnaire")} that needs permission is not in it.` : "Downloaded.");
});

/* ---- Study storage ---- */
$("stored").hidden = !connected;
$("fetch").addEventListener("submit", async (event) => {
  event.preventDefault();
  const says = $("fetch-says");
  says.replaceChildren("Getting the responses...");
  try {
    const reply = await ask("results", { survey_id: $("survey-id").value.trim().toUpperCase(), key_hash: await fingerprint($("key").value.trim().toUpperCase()) });
    if (!reply.rows.length) return says.replaceChildren("No responses yet.");
    const table = await combine(reply.rows);
    download(`open-aims-${$("survey-id").value.trim()}.csv`, table.text);
    says.replaceChildren(`${count(table.people, "response")} downloaded.`);
  } catch (error) { says.replaceChildren(el("span", { class: "error" }, error.message)); }
});
