/* ==========================================================================
   Intake survey: asks about a study and makes the link to its survey
   ==========================================================================
     1. Your study            title, organization, contact
     2. What to measure       three standard questionnaires, then areas
     3. Questionnaires        a checklist for each area chosen
     4. Your survey           the link, the codebook, and the results key

   This replaces the Qualtrics intake survey and the steps that copied its
   answers into the master survey. Answers stay in this browser tab. When study
   storage is connected, the finished survey is also registered there.
   ========================================================================== */
import { codebook, LIMITS, makeLink, randomId } from "./engine.js";
import { count, download, el, fileName, load } from "./common.js";
import { ask, connected, fingerprint } from "./storage.js";

const KEY = "openaims:intake";
const ADVISED = 4;   // more questionnaires than this makes a long survey
const main = document.querySelector("main");
const catalog = await load("data/catalog.json");
const byCode = Object.fromEntries(catalog.instruments.map((item) => [item.code, item]));

const study = JSON.parse(sessionStorage.getItem(KEY) || "null")
  || { step: 0, t: "", o: "", c: "", n: "", name: "", email: "", defaults: [...catalog.defaults], areas: [], chosen: [] };
const keep = () => sessionStorage.setItem(KEY, JSON.stringify(study));
const STEPS = [aboutStep, areaStep, listStep, linkStep];
const NAMES = ["Your study", "What to measure", "Questionnaires", "Your survey"];
let first = true;
go(study.step);

function go(step) {
  study.step = step;
  keep();
  main.replaceChildren(
    el("p", { class: "step-count" }, `Intake survey, step ${step + 1} of ${STEPS.length}`),
    el("h1", { tabindex: "-1" }, NAMES[step]), ...STEPS[step]().filter(Boolean));
  if (!first) { scrollTo(0, 0); main.querySelector("h1").focus({ preventScroll: true }); }
  first = false;
}

// Codes that will be in the survey: standard ones kept, plus the ones chosen
// in areas that are still selected.
function codes() {
  const open = new Set(catalog.areas.filter((area) => study.areas.includes(area.id)).flatMap((area) => area.instruments));
  return catalog.instruments.map((item) => item.code)
    .filter((code) => study.defaults.includes(code) || (open.has(code) && study.chosen.includes(code)));
}
const questions = (list) => list.reduce((sum, code) => sum + byCode[code].items, 0);

/* ---- 1. Your study ------------------------------------------------------------ */
function field(name, label, hint, more = {}) {
  const input = el(more.long ? "textarea" : "input", { id: name, maxlength: String(LIMITS[name] || 120), type: more.long ? undefined : more.type || "text",
    required: more.required, autocomplete: more.autocomplete || "off", "aria-describedby": hint ? name + "-hint" : undefined,
    oninput: () => { study[name] = input.value; keep(); } });
  input.value = study[name];
  return el("div", { class: "field" }, el("label", { for: name }, label), hint ? el("p", { class: "hint", id: name + "-hint" }, hint) : null, input);
}

function aboutStep() {
  return [
    el("p", {}, "The next steps build a survey for this study. Only the title is required."),
    el("form", { onsubmit: (event) => { event.preventDefault(); if (study.t.trim()) go(1); } },
      field("t", "Title of your study or program", "People taking the survey see this.", { required: true }),
      field("o", "Organization", "People taking the survey see this.", { autocomplete: "organization" }),
      field("c", "Contact for questions", "An email address or phone number that people taking the survey can use.", {}),
      field("n", "Introduction", "What people should know before they agree to take part. Use the wording your ethics board approved. Leave it blank to use a short general one.", { long: true }),
      field("name", "Your name", connected ? "Saved with your survey in the study storage. People taking the survey do not see it." : "Stays in this browser. It is not saved or sent.", { autocomplete: "name" }),
      field("email", "Your email", connected ? "Saved with your survey in the study storage. People taking the survey do not see it." : "Stays in this browser. It is not saved or sent.", { type: "email", autocomplete: "email" }),
      el("div", { class: "buttons" }, el("button", { class: "button" }, "Next: what to measure"))),
  ];
}

/* ---- 2. What to measure ---------------------------------------------------------- */
function pick(value, list, label, about, more = {}) {
  const input = el("input", { type: "checkbox", value, checked: list.includes(value), disabled: more.disabled, onchange: () => {
    if (input.checked) list.push(value); else list.splice(list.indexOf(value), 1);
    keep();
    more.onchange?.();
  } });
  return el("label", { class: "pick" + (more.disabled ? " off" : "") }, input, el("span", {}, el("strong", {}, label), about));
}

function areaStep() {
  const says = el("p", { class: "error", role: "alert" });
  return [
    el("form", { onsubmit: (event) => {
      event.preventDefault();
      if (study.areas.length) go(2);
      else if (codes().length) go(3);
      else says.textContent = "Choose at least one area or keep one standard questionnaire.";
    } },
    el("fieldset", { class: "group" }, el("legend", {}, "Standard questionnaires"),
      el("p", { class: "hint" }, "These short ones are in every survey unless you remove them."),
      study_defaults()),
    el("fieldset", { class: "group" }, el("legend", {}, "Areas to add"),
      el("p", { class: "hint" }, "The next step shows the questionnaires in each area you choose."),
      catalog.areas.map((area) => pick(area.id, study.areas, area.name, el("span", { class: "hint" }, count(area.instruments.length, "questionnaire"))))),
    says,
    el("div", { class: "buttons" }, el("button", { type: "button", class: "button quiet", onclick: () => go(0) }, "Back"), el("button", { class: "button" }, "Next"))),
  ];
}
const study_defaults = () => catalog.defaults.map((code) =>
  pick(code, study.defaults, byCode[code].name, el("span", { class: "hint" }, count(byCode[code].items, "question"))));

/* ---- 3. Questionnaires --------------------------------------------------------------- */
function listStep() {
  const says = el("p", { role: "status" });
  const tally = () => {
    const list = codes();
    const added = list.filter((code) => !study.defaults.includes(code)).length;
    says.replaceChildren(el("strong", {}, `${count(list.length, "questionnaire")}, ${count(questions(list), "question")}. `),
      added > ADVISED ? `We suggest adding no more than ${ADVISED}. You have added ${added}.` : "");
  };
  tally();
  // An area cannot list a standard questionnaire twice.
  const areas = catalog.areas.filter((area) => study.areas.includes(area.id));
  return [
    el("p", {}, `Choose the questionnaires to add. We suggest no more than ${ADVISED}, so that people finish.`),
    el("form", { onsubmit: (event) => {
      event.preventDefault();
      if (codes().length) go(3); else says.textContent = "Choose at least one questionnaire.";
    } },
    areas.map((area) => el("fieldset", { class: "group" }, el("legend", {}, area.name),
      area.instruments.filter((code) => !study.defaults.includes(code)).map((code) => {
        const item = byCode[code];
        const about = [el("span", { class: "hint" }, count(item.items, "question")), item.about ? el("span", {}, item.about) : null];
        if (item.held) about.push(el("span", { class: "hint held" }, connected ? `Needs permission from ${item.permission.who}. The survey opens only after the permission is recorded. ` : `Not available here without permission from ${item.permission.who}. `, el("a", { href: item.permission.link, target: "_blank", rel: "noopener" }, "Read their terms")));
        return pick(code, study.chosen, item.name, about, { disabled: item.held && !connected, onchange: tally });
      }))),
    el("div", { class: "tally" }, says, el("div", { class: "buttons" }, el("button", { type: "button", class: "button quiet", onclick: () => go(1) }, "Back"), el("button", { class: "button" }, "Make my survey")))),
  ];
}

/* ---- 4. Your survey --------------------------------------------------------------------- */
function linkStep() {
  const list = codes();
  const details = JSON.stringify([list, study.t, study.o, study.c, study.n]);
  // A changed survey gets a new ID, so that results from two versions are never
  // mixed. An unchanged one keeps its ID when the page is reloaded.
  if (study.made !== details) Object.assign(study, { made: details, id: randomId(8), key: randomId(20), registered: false });
  keep();
  const link = makeLink(location.href, { ...study, codes: list });
  const copied = el("span", { role: "status", class: "hint" });
  const items = list.map((code) => byCode[code]);
  const held = items.filter((item) => item.held);
  const mail = `mailto:?subject=${encodeURIComponent(study.t)}&body=${encodeURIComponent("Please take this survey:\n\n" + link)}`;
  const status = el("div", { role: "status" });
  if (connected) register(status, list);

  return [
    el("p", { class: "lead" }, `${count(list.length, "questionnaire")}, ${count(questions(list), "question")}. Try it yourself before you share it.`),
    el("section", { class: "part" }, el("h2", {}, "Link to share"), el("p", { class: "link-box" }, link),
      el("div", { class: "buttons" },
        el("a", { class: "button", href: link, target: "_blank", rel: "noopener" }, "Try the survey"),
        el("button", { type: "button", class: "button quiet", onclick: async () => {
          try { await navigator.clipboard.writeText(link); copied.textContent = "Link copied."; } catch { copied.textContent = "Select the link above and copy it."; }
        } }, "Copy link"),
        el("a", { class: "button quiet", href: mail }, "Email link")), copied),
    el("section", { class: "part" }, el("h2", {}, "What is in it"), el("ul", { class: "plain-list" }, items.map((item) => el("li", {}, item.name))),
      held.length ? el("p", { class: "notice" }, `This survey will not open until permission is recorded for: ${held.map((item) => item.name).join("; ")}.`) : null,
      el("div", { class: "buttons" }, el("button", { type: "button", class: "button quiet", onclick: () => go(1) }, "Change my choices"))),
    el("section", { class: "part" }, el("h2", {}, "Getting the results"),
      connected ? status : el("p", {}, "Each person downloads a file at the end and gives it to you. The ", el("a", { href: "results.html" }, "results page"), " combines the files into one table."),
      el("p", {}, "The codebook explains every column and number."),
      el("div", { class: "buttons" }, el("button", { type: "button", class: "button quiet", onclick: async () => {
        const open = await Promise.all(list.filter((code) => !byCode[code].held).map((code) => load(`data/instruments/${code}.json`)));
        download(`${fileName(study.t)}-codebook.csv`, codebook(open));
      } }, "Download the codebook"))),
    el("section", { class: "part" }, el("h2", {}, "Before you share it"),
      el("ul", { class: "plain-list" },
        el("li", {}, "Check that you have permission for each questionnaire. See the ", el("a", { href: "https://github.com/ArianaAnderson/OpenAIMS/blob/main/docs/RIGHTS.md" }, "permissions list"), "."),
        el("li", {}, "Get approval from your ethics board."),
        list.some((code) => ["B013", "B056"].includes(code)) ? el("li", {}, el("strong", {}, "Your survey asks about suicidal thoughts."), " It shows crisis contacts to anyone who reports them, but it does not alert you or anyone else.") : null)),
  ];
}

// Save the survey in the study storage, so it can accept responses.
async function register(status, list) {
  const show = () => status.replaceChildren(
    el("p", {}, "Responses are saved in the study storage. Write these down to get them later. The key is shown only here."),
    el("p", { class: "link-box" }, `Survey ID: ${study.id}`, el("br"), `Results key: ${study.key}`),
    el("p", {}, "Use them on the ", el("a", { href: "results.html" }, "results page"), "."));
  if (study.registered) return show();
  status.replaceChildren(el("p", {}, "Saving your survey..."));
  try {
    await ask("survey", { survey_id: study.id, key_hash: await fingerprint(study.key), codes: list,
      title: study.t, organization: study.o, contact: study.c, name: study.name, email: study.email });
    study.registered = true;
    keep();
    show();
  } catch (error) {
    status.replaceChildren(el("p", { class: "notice" }, `Your survey is not saved yet, so it cannot accept responses. ${error.message}`),
      el("button", { type: "button", class: "button", onclick: () => register(status, list) }, "Try again"));
  }
}
