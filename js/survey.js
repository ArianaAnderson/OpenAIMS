/* ==========================================================================
   Survey page: shows the questionnaires that the link asks for
   ==========================================================================
   Order: introduction and optional ID, then each questionnaire in the order of
   the master survey, then the end page, which saves the answers and shows the
   person's scores.

   Answers are kept in this browser tab until the survey is finished, so
   reloading the page does not lose them. Closing the tab erases them.
   ========================================================================== */
import { ABOUT, clean, columns, isShown, needsSupport, paginate, randomId, readLink, shownRows, toCsv } from "./engine.js";
import { count, download, el, fileName, load } from "./common.js";
import { draw } from "./render.js";
import { scoreList } from "./scoring.js";
import { ask, connected } from "./storage.js";
import { VERSION } from "./config.js";

const main = document.querySelector("main");
let survey, instruments, pages, state;

/* ---- Start ------------------------------------------------------------------ */
start().catch((error) => stop("This survey could not be opened", error.message));

async function start() {
  const catalog = await load("data/catalog.json");
  survey = readLink(location.href, catalog);
  if (!survey.codes.length) return stop("This link has no questionnaires in it", "Ask the person who sent it for a new link, or make a survey with the intake form.", true);
  if (survey.unknown.length || !survey.id) return stop("This link is not complete", "Part of it may have been cut off when it was copied. Ask the person who sent it for the full link.");
  document.title = `${survey.t || "Survey"} | Open AIMS`;

  const items = survey.codes.map((code) => catalog.instruments.find((item) => item.code === code));
  const held = items.filter((item) => item.held);
  let extra = {};
  if (held.length) {
    // The wording of these is not on the website. Storage sends it only when
    // the owner has recorded a permission for this survey.
    try {
      if (!connected) throw new Error("needs permission");
      extra = (await ask("held", { survey_id: survey.id, codes: held.map((item) => item.code) })).instruments;
    } catch {
      return stop("This survey is waiting for permission", `The owner's permission is not recorded yet for: ${held.map((item) => item.name).join("; ")}.`);
    }
  }
  instruments = await Promise.all(items.map((item) => item.held ? extra[item.code] : load(`data/instruments/${item.code}.json`)));
  pages = instruments.flatMap(paginate);

  // Pick up where this tab left off, but only for exactly the same survey.
  const key = "openaims:" + location.search;
  const kept = JSON.parse(sessionStorage.getItem(key) || "null");
  state = kept || { page: -1, answers: {}, participant: "", response_id: randomId(16), started: "", finished: "", saved: false };
  state.keep = () => sessionStorage.setItem(key, JSON.stringify(state));
  state.page === -1 ? introduction() : state.page >= pages.length ? finish() : show();
}

function stop(title, text, link) {
  main.replaceChildren(el("h1", { tabindex: "-1" }, title), el("p", {}, text), link ? el("p", {}, el("a", { class: "button", href: "intake.html" }, "Start the intake survey")) : null);
}

// Put a new page on screen. Moving to the heading tells screen readers that
// the page changed.
function screen(...parts) {
  main.replaceChildren(...parts.filter(Boolean));
  scrollTo(0, 0);
  main.querySelector("h1").focus({ preventScroll: true });
}

/* ---- Introduction -------------------------------------------------------------- */
function introduction() {
  const id = el("input", { id: "participant", maxlength: "120", autocomplete: "off", value: state.participant });
  const total = instruments.reduce((sum, i) => sum + i.questions.reduce((n, q) => n + (q.kind === "info" ? 0 : (q.rows || [1]).length), 0), 0);
  screen(
    el("h1", { tabindex: "-1" }, survey.t || "Survey"),
    survey.o ? el("p", { class: "lead" }, survey.o) : null,
    // The study's own introduction, when there is one. It is shown as plain text.
    survey.n ? survey.n.split(/\n+/).map((part) => el("p", {}, part)) : el("p", {}, "This survey asks about your experiences and well-being. It is part of a project that measures the impact of the arts."),
    el("ul", { class: "plain-list" },
      el("li", {}, "Taking part is voluntary. You can stop at any time by closing the page."),
      el("li", {}, "You can skip any question."),
      el("li", {}, connected ? "Your answers are sent to the study's private storage when you finish." : "Your answers stay on this device. At the end you can download them and give them to the study team."),
      instruments.some((i) => scoreList(i.code, {}).length) ? el("li", {}, "You will see your scores at the end.") : null,
      el("li", {}, `There are up to ${count(total, "question")}.`)),
    el("form", { onsubmit: (event) => {
      event.preventDefault();
      state.participant = id.value.trim();
      state.started ||= new Date().toISOString();
      go(1);
    } },
    el("label", { for: "participant" }, "Email address or participant ID"),
    el("p", { class: "hint", id: "participant-hint" }, "To stay anonymous, leave this blank."),
    (id.setAttribute("aria-describedby", "participant-hint"), id),
    el("p", {}, "By pressing the button below, you agree to take part."),
    el("button", { class: "button", type: "submit" }, "I agree, start the survey")),
    survey.c ? el("p", { class: "hint" }, `Questions about this study: ${survey.c}`) : null,
  );
}

/* ---- Pages of questions ---------------------------------------------------------- */
const visible = (page) => page.questions.some((q) => q.kind !== "info" && isShown(q, state.answers) && (!q.rows || shownRows(q, state.answers).length));

// Move forward (1) or back (-1), passing pages that have nothing to show.
function go(step) {
  do state.page += step; while (state.page >= 0 && state.page < pages.length && !visible(pages[state.page]));
  state.keep();
  if (state.page < 0) { state.page = -1; introduction(); }
  else if (state.page >= pages.length) finish();
  else show();
}

function show() {
  const page = pages[state.page];
  const boxes = [];
  const support = el("div", { role: "alert" });
  // Crisis contacts appear on the page with the question that calls for them,
  // and again at the end.
  const names = page.questions.flatMap((q) => q.rows ? q.rows.map((row) => row.name) : [q.name]);
  const supportNeeded = () => needsSupport(Object.fromEntries(names.map((name) => [name, state.answers[name]])));
  const set = (name, value) => {
    if (value === undefined) delete state.answers[name]; else state.answers[name] = value;
    state.keep();
    boxes.forEach((box) => box.update(state.answers));
    if (supportNeeded() && !support.firstChild) support.append(crisis());
  };
  boxes.push(...page.questions.map((q) => draw(q, state.answers, set)));
  boxes.forEach((box) => box.update(state.answers));
  if (supportNeeded()) support.append(crisis());
  const reminder = el("div", { role: "alert" });
  let reminded = false;

  const which = instruments.indexOf(page.instrument) + 1;
  const form = el("form", { novalidate: true, onsubmit: (event) => {
    event.preventDefault();
    // One reminder about blanks. The second press continues.
    const blank = missing(page);
    if (blank.length && !reminded) {
      reminded = true;
      reminder.replaceChildren(el("p", { class: "notice" }, `${count(blank.length, "question")} on this page ${blank.length === 1 ? "is" : "are"} blank. You can answer, or press Next again to skip.`));
      for (const row of form.querySelectorAll("[data-row]")) row.classList.toggle("missed", blank.includes(row.dataset.row));
      return;
    }
    go(1);
  } }, boxes, page.instrument.notice ? el("p", { class: "hint" }, page.instrument.notice) : null, support, reminder,
  el("div", { class: "buttons" }, el("button", { type: "button", class: "button quiet", onclick: () => go(-1) }, "Back"), el("button", { type: "submit", class: "button" }, "Next")));

  screen(
    el("div", { class: "progress" }, el("progress", { max: String(pages.length), value: String(state.page), "aria-label": "Progress" }),
      el("span", {}, `Part ${which} of ${instruments.length}`)),
    // Questionnaire titles are in their own text, as they were in Qualtrics, so
    // this heading is only for screen readers.
    el("h1", { tabindex: "-1", class: "sr-only" }, `${survey.t || "Survey"}: part ${which} of ${instruments.length}, page ${state.page + 1} of ${pages.length}`),
    form);
}

// Names of the shown items on this page that have no answer.
function missing(page) {
  return page.questions.filter((q) => q.kind !== "info" && isShown(q, state.answers)).flatMap((q) => {
    if (q.rows) return shownRows(q, state.answers).map((row) => row.name);
    return q.kind === "multi" && q.options.some((o) => state.answers[`${q.name}_${o.code}`] === 1) ? [] : [q.name];
  }).filter((name) => state.answers[name] === undefined);
}

function crisis() {
  return el("div", { class: "support" },
    el("p", {}, el("strong", {}, "If you are thinking about hurting yourself, please reach out now.")),
    el("p", {}, "In the United States, call or text ", el("a", { href: "tel:988" }, "988"), " at any hour. In an emergency, call 911. Elsewhere, call your local emergency number."),
    el("p", {}, "No one is alerted by your answers."));
}

/* ---- End --------------------------------------------------------------------------- */
function response() {
  const minutes = (new Date(state.finished) - new Date(state.started)) / 60000;
  return {
    response_id: state.response_id, survey_id: survey.id, survey_title: survey.t, participant: state.participant,
    started: state.started, finished: state.finished, minutes: Math.round(minutes * 10) / 10, finished_all: "yes",
    instruments: survey.codes.join(" "), version: VERSION, ...clean(instruments, state.answers),
  };
}

function save() {
  const header = [...ABOUT, ...instruments.flatMap((i) => columns(i).map((c) => c.name))];
  download(`${fileName(survey.t)}-${state.response_id}.csv`, toCsv([response()], header));
}

// The person's scores, worked out on this device from the same answers that are
// saved. Published levels are shown as they are. Nothing is said about what a
// score means for this person, because a screening result is not a diagnosis.
function scores() {
  const row = clean(instruments, state.answers);
  const lists = instruments.map((i) => [i.name.trim(), scoreList(i.code, row)]);
  const scored = lists.filter(([, list]) => list.length), others = lists.filter(([, list]) => !list.length).map(([name]) => name);
  if (!scored.length) return null;
  const line = ({ label, value, range, high, level }) => el("div", { class: "score" },
    el("dt", {}, label, range ? el("span", { class: "hint" }, `${range[0]} to ${range[1]}. Higher means ${high}.`) : null),
    el("dd", {}, value === "" ? el("span", { class: "hint" }, "No score: a needed answer is blank") : [el("strong", {}, String(value)), level ? el("span", {}, level) : null]));
  return el("section", { class: "scores", "aria-labelledby": "scores" },
    el("h2", { id: "scores" }, "Your scores"),
    el("p", {}, "These scores come from your answers. They are not a diagnosis. If a score worries you, talk with a health professional."),
    scored.flatMap(([name, list]) => [el("h3", {}, name), el("dl", {}, list.map(line))]),
    others.length ? el("p", { class: "hint" }, `No score is calculated for: ${others.join("; ")}.`) : null);
}

async function finish() {
  state.finished ||= new Date().toISOString();
  state.keep();
  const status = el("div", { role: "status" });
  const file = el("button", { type: "button", class: "button", onclick: save }, "Download my answers");
  const back = el("button", { type: "button", class: "button quiet", onclick: () => { state.finished = ""; go(-1); } }, "Go back to my answers");
  screen(
    el("h1", { tabindex: "-1" }, connected ? "Thank you" : "One last step"),
    connected ? status : el("p", {}, "Thank you for taking part. Your answers are only on this device. Download the file, then give it to the study team. Closing this page erases them."),
    needsSupport(state.answers) ? crisis() : null,
    el("div", { class: "buttons" }, connected ? null : back, file),
    scores());
  if (!connected) return;

  file.classList.add("quiet");
  const send = async () => {
    status.replaceChildren(el("p", {}, "Saving your answers..."));
    try {
      await ask("response", { survey_id: survey.id, response: response() });
      state.saved = true;
      state.keep();
      status.replaceChildren(el("p", {}, "Your answers are saved. You can close this page."));
    } catch (error) {
      status.replaceChildren(el("p", { class: "notice" }, `Your answers are not saved yet. ${error.message} You can also download them.`),
        el("button", { type: "button", class: "button", onclick: send }, "Try again"));
    }
  };
  // The same response ID is used each time, so trying again cannot save twice.
  state.saved ? status.replaceChildren(el("p", {}, "Your answers are saved. You can close this page.")) : send();
}
