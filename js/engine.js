/* ==========================================================================
   Open AIMS engine: the rules of a survey, with nothing drawn on screen
   ==========================================================================
   Every page uses this file, and tests/engine.test.mjs checks it.

     survey links   makeLink, readLink
     skip rules     isShown, shownRows
     pages          matrices, paginate
     results        columns, clean, toCsv, parseCsv, codebook
   ========================================================================== */
import { scoreBook } from "./scoring.js";

/* ---- Survey links ---------------------------------------------------------
   Qualtrics carried the choices from the intake survey to the master survey as
   Use_B001 ... Use_B132. Here one link carries them, so no server is needed:

     survey.html?s=2-3-4-7&id=K7M2QX9P&t=Choir%20study

     s   block numbers, in any order. 7 means B007.
     id  random ID of this survey, saved with every response
     t   title      o  organization      c  contact      n  introduction
   -------------------------------------------------------------------------- */
export const LIMITS = { t: 120, o: 120, c: 120, n: 1200 };

export function makeLink(base, survey) {
  const query = new URLSearchParams();
  query.set("s", survey.codes.map((code) => Number(code.slice(1))).join("-"));
  query.set("id", survey.id);
  for (const [key, limit] of Object.entries(LIMITS)) {
    const value = String(survey[key] || "").trim().slice(0, limit);
    if (value) query.set(key, value);
  }
  return new URL("survey.html?" + query, base).href;
}

// Reads a link. Unknown block numbers are reported, never silently dropped.
export function readLink(link, catalog) {
  const query = new URL(link, "https://example.org/").searchParams;
  const asked = (query.get("s") || "").split("-").filter(Boolean).map((n) => "B" + n.padStart(3, "0"));
  const known = catalog.instruments.map((item) => item.code);
  const survey = {
    // Always in the order of the master survey, whatever order the link has.
    codes: known.filter((code) => asked.includes(code)),
    unknown: asked.filter((code) => !known.includes(code)),
    id: /^[A-Z0-9]{8}$/.test(query.get("id") || "") ? query.get("id") : "",
  };
  for (const [key, limit] of Object.entries(LIMITS)) survey[key] = (query.get(key) || "").slice(0, limit);
  return survey;
}

// Random text with no letters or numbers that are easily confused (0 O 1 I L).
export function randomId(length) {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const out = [];
  while (out.length < length) {
    // Numbers of 248 and up are skipped, so that every letter is equally likely.
    for (const n of crypto.getRandomValues(new Uint8Array(length))) if (n < 248 && out.length < length) out.push(letters[n % 31]);
  }
  return out.join("");
}

/* ---- Skip rules ------------------------------------------------------------
   show_if is a list, and every rule in it must be true.
     { name, is }      that answer was given
     { name, is_not }  that answer was not given (true when skipped)
     { any }           at least one box of that question is ticked
   -------------------------------------------------------------------------- */
export function isShown(part, answers) {
  return (part.show_if || []).every((rule) => {
    if (rule.any) return Object.keys(answers).some((key) => key.startsWith(rule.any + "_") && answers[key] === 1);
    return "is" in rule ? answers[rule.name] === rule.is : answers[rule.name] !== rule.is_not;
  });
}

export const shownRows = (question, answers) => (question.rows || []).filter((row) => isShown(row, answers));

/* ---- Pages ------------------------------------------------------------------
   One questionnaire at a time. A long one is cut into pages of about a dozen
   items, and its instructions are repeated at the top of each page.
   -------------------------------------------------------------------------- */
const PAGE = 12;

/* Turns questions into matrices for display. Neighbors that share the same
   answers become rows of one matrix, and a question with a few short answers
   becomes a matrix of one row. Only the layout changes: names, answer numbers,
   wording, order, and skip rules stay as they are in the data file. */
export function matrices(questions) {
  const out = [];
  const same = (a, b) => JSON.stringify(a.options) === JSON.stringify(b.options) && a.default === b.default;
  for (const q of questions) {
    let next = q;
    const short = q.kind === "single" && q.options.length <= 7 && q.options.every((o) => plain(o.label).length <= 34);
    if (short) next = { qid: q.qid, kind: "matrix", text: "", options: q.options, image: q.image, rows: [{ name: q.name, text: q.text, show_if: q.show_if }] };
    const last = out.at(-1);
    // A lead-in such as "In the past month..." belongs only to its own rows, so
    // matrices join only when their lead-ins are the same.
    if (last?.kind === "matrix" && next.kind === "matrix" && same(last, next) && (last.text || "") === (next.text || "") && !last.image && !next.image && !last.show_if && !next.show_if) {
      out[out.length - 1] = { ...last, rows: [...last.rows, ...next.rows] };
    } else out.push(next);
  }
  return out;
}

export function paginate(instrument) {
  const pages = [];
  let page = [], size = 0;
  const close = () => { if (page.length) pages.push(page); page = []; size = 0; };
  for (const question of matrices(instrument.questions)) {
    const items = question.kind === "info" ? 0 : question.rows ? question.rows.length : 2;
    // Start a new page when this question would not fit, unless the page so far
    // is only a heading. The heading must stay with the question it introduces.
    if (size && size + items > PAGE + 3) close();
    if (["matrix", "slider"].includes(question.kind) && items > PAGE + 3) {
      const parts = Math.ceil(items / PAGE), each = Math.ceil(items / parts);
      for (let i = 0; i < items; i += each) {
        page.push({ ...question, rows: question.rows.slice(i, i + each), start: i });
        close();
      }
    } else { page.push(question); size += items; }
  }
  close();
  return pages.map((questions) => ({ instrument, questions }));
}

/* ---- Results ----------------------------------------------------------------
   One response is one row. Column names are the short name of the
   questionnaire and the item number, such as PHQ9_01.
     PHQ9_01          number of the answer chosen
     DEMO_05_4        tick boxes: one column per box, 1 ticked, 0 not
     DEMO_05_6_text   what was typed beside an answer
     GRID_01          square of the Color Grid, with GRID_01_x and GRID_01_y
   An empty cell means the question was skipped or was not shown.
   -------------------------------------------------------------------------- */
export const ABOUT = ["response_id", "survey_id", "survey_title", "participant", "started", "finished", "minutes", "finished_all", "instruments", "version"];

// Every column of a questionnaire, with what is needed to describe it.
export function columns(instrument) {
  const out = [];
  const add = (name, question, more) => out.push({ name, question, ...more });
  for (const q of instrument.questions) {
    if (q.rows) {
      for (const row of q.rows) {
        add(row.name, q, { item: row.text, type: q.kind === "matrix" ? "code" : "number" });
        if (row.text_entry) add(row.name + "_text", q, { item: row.text + ": typed answer", type: "text" });
      }
    } else if (q.kind === "multi") {
      for (const option of q.options) {
        add(`${q.name}_${option.code}`, q, { item: option.label, type: "tick" });
        if (option.text_entry) add(`${q.name}_${option.code}_text`, q, { item: option.label + ": typed answer", type: "text" });
      }
    } else if (q.kind === "colorgrid") {
      add(q.name, q, { item: "Square chosen, A1 to J10. A to J runs from negative to positive, and 1 to 10 from low to high energy.", type: "text" });
      add(q.name + "_x", q, { item: "Position from negative (0) to positive (100)", type: "number" });
      add(q.name + "_y", q, { item: "Position from low energy (0) to high energy (100)", type: "number" });
    } else if (q.name) {
      add(q.name, q, { item: "", type: q.options ? "code" : "text" });
      for (const option of q.options || []) {
        if (option.text_entry) add(`${q.name}_${option.code}_text`, q, { item: option.label + ": typed answer", type: "text" });
      }
    }
  }
  return out;
}

// Answers to save. Leaves out answers to questions that are now hidden, which
// happens when a person goes back and changes an earlier answer.
export function clean(instruments, answers) {
  const out = {};
  for (const instrument of instruments) {
    for (const question of instrument.questions) {
      if (question.kind === "info" || !isShown(question, out)) continue;
      const names = question.rows ? shownRows(question, out).map((row) => row.name) : [question.name];
      for (const column of columns({ questions: [question] })) {
        const mine = names.some((name) => column.name === name || column.name.startsWith(name + "_"));
        if (mine && answers[column.name] !== undefined && answers[column.name] !== "") out[column.name] = answers[column.name];
      }
      // Once one box is ticked, the boxes left empty are a real 0.
      if (question.kind === "multi" && question.options.some((o) => answers[`${question.name}_${o.code}`] === 1)) {
        for (const option of question.options) out[`${question.name}_${option.code}`] ??= 0;
      }
      // Text typed beside an answer counts only while that answer is chosen.
      for (const option of question.options || []) {
        const typed = `${question.name}_${option.code}_text`;
        const chosen = question.kind === "multi" ? out[`${question.name}_${option.code}`] === 1 : out[question.name] === option.code;
        if (typed in out && !chosen) delete out[typed];
      }
    }
  }
  return out;
}

/* ---- Files ------------------------------------------------------------------ */
// Text that begins like a formula gets an apostrophe, so that opening the file
// in a spreadsheet cannot run something a stranger typed.
function cell(value) {
  if (value === undefined || value === null) return "";
  let text = String(value);
  if (typeof value !== "number" && /^[=+\-@\t\r]/.test(text) && !/^-?\d+(\.\d+)?$/.test(text)) text = "'" + text;
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

// The first character tells Excel that the file is UTF-8.
export function toCsv(rows, header) {
  return "\ufeff" + [header, ...rows.map((row) => header.map((name) => row[name]))].map((line) => line.map(cell).join(",")).join("\r\n") + "\r\n";
}

export function parseCsv(text) {
  const lines = [];
  let line = [], value = "", quoted = false;
  text = text.replace(/^\ufeff/, "");
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { value += '"'; i += 1; }
      else if (c === '"') quoted = false;
      else value += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { line.push(value); value = ""; }
    else if (c === "\n") { line.push(value.replace(/\r$/, "")); lines.push(line); line = []; value = ""; }
    else value += c;
  }
  if (value || line.length) { line.push(value); lines.push(line); }
  const header = lines.shift() || [];
  return lines.filter((l) => l.some(Boolean)).map((l) => Object.fromEntries(header.map((name, i) => [name, l[i] ?? ""])));
}

// Wording with the bold and underline marks removed.
export const plain = (text) => String(text || "").replace(/<br>/g, " ").replace(/<[^>]+>/g, "")
  .replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

// One line for each column of the results: what was asked, and what each
// number means.
export function codebook(instruments) {
  const header = ["column", "questionnaire", "question", "item", "answers", "shown_when", "qualtrics_question"];
  const rule = (r) => r.any ? `any ${r.any} box is ticked` : "is" in r ? `${r.name} = ${r.is}` : `${r.name} is not ${r.is_not}`;
  // The answers of a questionnaire come first, then its scores.
  const rows = instruments.flatMap((instrument) => [...columns(instrument).map(({ name, question, item, type }) => {
    const row = (question.rows || []).find((r) => name.startsWith(r.name));
    return {
      column: name, questionnaire: instrument.name, question: plain(question.text), item: plain(item),
      answers: type === "code" ? question.options.map((o) => `${o.code} = ${plain(o.label)}`).join("; ")
        : type === "tick" ? "1 = ticked; 0 = not ticked" : type === "number" ? `${question.min ?? 0} to ${question.max ?? 100}` : "text",
      shown_when: [...(question.show_if || []), ...((row && row.show_if) || [])].map(rule).join(" and "),
      qualtrics_question: question.qid,
    };
  }), ...scoreBook(instrument.code, instrument.name)]);
  return toCsv(rows, header);
}

/* ---- Safety ------------------------------------------------------------------
   Items that ask about suicidal thoughts. Any answer above 0 shows crisis
   contacts at once. Nobody is alerted, and the page says so.
   -------------------------------------------------------------------------- */
export const SAFETY_ITEMS = ["PHQ9_09", "BDI_09"];
export const needsSupport = (answers) => SAFETY_ITEMS.some((name) => answers[name] > 0);
