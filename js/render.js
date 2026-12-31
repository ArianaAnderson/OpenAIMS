/* Draws one question of any kind. Each function gets the question, the answers
   so far, and `set(name, value)`, which saves an answer. A value of undefined
   clears it. */
import { el, rich } from "./common.js";
import { isShown, plain } from "./engine.js";

let number = 0;
const newId = () => "q" + (number += 1);

export function draw(question, answers, set) {
  const box = el("section", { class: `question ${question.kind}` });
  DRAW[question.kind](box, question, answers, set);
  if (question.image) box.append(el("img", { src: question.image.src, alt: question.image.alt, class: "picture", loading: "lazy" }));
  // Called after every answer on the page, to show or hide what depends on it.
  box.update = (now) => {
    box.hidden = !isShown(question, now);
    for (const row of box.querySelectorAll("[data-row]")) row.hidden = !isShown(question.rows.find((r) => r.name === row.dataset.row), now);
  };
  return box;
}

/* ---- Pieces ---------------------------------------------------------------- */

// The box for typing beside an answer such as "Other" or "Number of days".
function typed(name, label, answers, set, shown) {
  const days = /number of days/i.test(label);
  const input = el("input", {
    type: "text", class: "typed", "aria-label": `${plain(label)}: type your answer`, value: String(answers[name] ?? ""),
    maxlength: "200", autocomplete: "off", inputmode: days || /^[a-d]\. (Days|Weeks|Months|Years)$/.test(label) ? "numeric" : undefined,
    placeholder: days ? "Days, 1 to 30" : undefined,
    oninput: () => set(name, input.value.trim() || undefined),
  });
  input.hidden = !shown;
  return input;
}

// One answer: a real radio button or tick box inside its label.
function choice(type, group, option, checked, onchange) {
  const input = el("input", { type, name: group, value: String(option.code), checked, onchange: () => onchange(input) });
  return el("label", { class: "choice" }, input, el("span", {}, plain(option.label)));
}

const legend = (question) => el("legend", {}, rich(question.text));

/* ---- Kinds of question ----------------------------------------------------- */
const DRAW = {
  // Instructions, with nothing to answer.
  info(box, q) { box.append(el("div", { class: "words" }, rich(q.text))); },

  // One answer from a list.
  single(box, q, answers, set) {
    const group = newId();
    const boxes = [];
    box.append(el("fieldset", {}, legend(q), el("div", { class: "choices" }, q.options.map((option) => {
      const extra = option.text_entry && typed(`${q.name}_${option.code}_text`, option.label, answers, set, answers[q.name] === option.code);
      if (extra) boxes.push([option, extra]);
      const label = choice("radio", group, option, answers[q.name] === option.code, () => {
        set(q.name, option.code);
        for (const [o, input] of boxes) input.hidden = o !== option;
        if (extra) extra.focus();
      });
      return el("div", { class: "line" }, label, extra);
    }))));
  },

  // Any number of answers from a list.
  multi(box, q, answers, set) {
    box.append(el("fieldset", {}, legend(q), el("p", { class: "hint" }, "Choose all that apply."), el("div", { class: "choices" }, q.options.map((option) => {
      const name = `${q.name}_${option.code}`;
      const extra = option.text_entry && typed(name + "_text", option.label, answers, set, answers[name] === 1);
      const label = choice("checkbox", name, option, answers[name] === 1, (input) => {
        set(name, input.checked ? 1 : undefined);
        if (extra) { extra.hidden = !input.checked; if (input.checked) extra.focus(); }
      });
      return el("div", { class: "line" }, label, extra);
    }))));
  },

  // A grid: many items with the same answers. On a wide screen the answers are
  // columns. On a phone each item is followed by its own answers.
  matrix(box, q, answers, set) {
    // Columns do not fit when many answers meet long wording. Then the answers
    // go under each item, as on a phone.
    const short = q.options.every((o) => plain(o.label).length < 18);
    const wide = (!short && q.options.length > 5 && q.options.some((o) => plain(o.label).length > 26))
      || (q.options.length > 7 && q.rows.some((row) => plain(row.text).length > 90));
    const grid = el("div", { class: "grid" + (wide ? short ? " stacked short" : " stacked" : ""), style: `--answers:${q.options.length}` });
    grid.append(el("div", { class: "grid-head", "aria-hidden": "true" }, el("span"), q.options.map((o) => el("span", {}, plain(o.label)))));
    for (const row of q.rows) {
      const group = newId();
      const line = el("fieldset", { class: "grid-row", "data-row": row.name });
      const label = el("legend", {}, rich(row.text));
      const set_ = (code) => { set(row.name, code); line.classList.remove("missed"); };
      if (answers[row.name] === undefined && q.default !== undefined) set(row.name, q.default);
      line.append(label, el("div", { class: "grid-answers" }, q.options.map((option) =>
        choice("radio", group, option, (answers[row.name] ?? q.default) === option.code, () => set_(option.code)))));
      if (row.text_entry) line.append(typed(row.name + "_text", plain(row.text), answers, set, true));
      grid.append(line);
    }
    if (q.text) box.append(el("div", { class: "words" }, rich(q.text), q.start ? el("span", { class: "hint" }, " (continued)") : null));
    box.append(grid);
  },

  // A line to drag along. It counts as unanswered until it is moved or tapped.
  slider(box, q, answers, set) {
    const same = q.rows.length === 1 && (plain(q.rows[0].text) === plain(q.text) || plain(q.rows[0].text) === "Select an option.");
    if (q.text) box.append(el("div", { class: "words" }, rich(q.text), q.start ? el("span", { class: "hint" }, " (continued)") : null));
    for (const row of q.rows) {
      const id = newId();
      const shown = el("output", { for: id }, answers[row.name] === undefined ? "Not answered" : String(answers[row.name]));
      const input = el("input", { type: "range", id, min: String(q.min), max: String(q.max), step: "1",
        class: answers[row.name] === undefined ? "untouched" : "" });
      input.value = String(answers[row.name] ?? Math.round((q.min + q.max) / 2));
      const save = () => { input.classList.remove("untouched"); shown.textContent = input.value; set(row.name, Number(input.value)); };
      input.addEventListener("input", save);
      input.addEventListener("click", save);
      const ends = q.marks.length ? q.marks : [String(q.min), String(q.max)];
      box.append(el("div", { class: "slide" },
        el("label", { for: id, class: same ? "sr-only" : "" }, same ? plain(q.text) : rich(row.text)),
        el("div", { class: "slide-line" }, input, shown), el("div", { class: "ends", "aria-hidden": "true" }, ends.map((mark) => el("span", {}, mark)))));
    }
  },

  // Numbers that should add up to a total.
  sum(box, q, answers, set) {
    box.append(el("div", { class: "words" }, rich(q.text)));
    const total = el("output", {});
    const count = () => {
      const given = q.rows.map((row) => answers[row.name]).filter((v) => v !== undefined);
      const sum = given.reduce((a, b) => a + b, 0);
      total.textContent = `Total: ${sum}` + (given.length && sum !== q.total ? `. It should be ${q.total}.` : "");
    };
    for (const row of q.rows) {
      const id = newId();
      const input = el("input", { type: "number", id, min: String(q.min), max: String(q.max), value: String(answers[row.name] ?? ""), inputmode: "numeric",
        oninput: () => {
          const value = input.value === "" ? undefined : Math.min(q.max, Math.max(q.min, Math.round(Number(input.value))));
          set(row.name, value);
          count();
        } });
      box.append(el("div", { class: "sum-line" }, el("label", { for: id }, rich(row.text)), input));
    }
    count();
    box.append(el("p", { class: "total", "aria-live": "polite" }, total));
  },

  // Typed answer.
  text(box, q, answers, set) {
    const id = newId();
    const year = /year of birth/i.test(q.text), zip = /zip code/i.test(q.text);
    const input = el(q.long ? "textarea" : "input", { id, maxlength: q.long ? "4000" : year ? "4" : zip ? "10" : "300", autocomplete: "off",
      inputmode: year ? "numeric" : undefined, oninput: () => set(q.name, input.value.trim() || undefined) });
    input.value = answers[q.name] ?? "";
    box.append(el("label", { for: id, class: "words" }, rich(q.text)), input);
  },

  colorgrid(box, q, answers, set) {
    box.append(el("div", { class: "words" }, el("p", {}, "Please rate how you feel ", el("u", {}, "right now"), " by touching the square."),
      el("p", { class: "hint" }, "Left is negative and right is positive. Up is high energy and down is low energy. With a keyboard, use the arrow keys.")));
    box.append(colorGrid(answers[q.name] ? { x: answers[q.name + "_x"], y: answers[q.name + "_y"] } : null, (spot) => {
      set(q.name, spot.square);
      set(q.name + "_x", spot.x);
      set(q.name + "_y", spot.y);
    }));
  },

  // Six faces. The drawings are not on the public website, so the names show.
  faces(box, q, answers, set) { DRAW.single(box, q, answers, set); },
};

/* ---- The Color Grid ---------------------------------------------------------
   Also used on the home page. x runs from negative (0) to positive (100) and y
   from low energy (0) to high energy (100). The square is a letter for x (A to
   J) and a number for y (1 to 10), as in Qualtrics.
   ---------------------------------------------------------------------------- */
export function colorGrid(start, onchange) {
  const mark = el("span", { class: "mark", hidden: true });
  const says = el("p", { class: "reading", "aria-live": "polite" }, "Nothing chosen yet.");
  const pad = el("div", { class: "pad", tabindex: "0", role: "application",
    "aria-label": "Color Grid. Arrow keys move the mark. Left is negative, right is positive, up is high energy, down is low energy." },
  el("img", { src: "images/color-grid.webp", alt: "", width: "825", height: "825", draggable: "false" }), mark);
  let spot = start;
  const show = () => {
    mark.hidden = false;
    mark.style.left = spot.x + "%";
    mark.style.top = 100 - spot.y + "%";
    says.textContent = describe(spot);
  };
  const move = (x, y) => {
    const fit = (v) => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
    spot = { x: fit(x), y: fit(y) };
    spot.square = "ABCDEFGHIJ"[Math.min(9, Math.floor(spot.x / 10))] + (Math.min(9, Math.floor(spot.y / 10)) + 1);
    show();
    onchange(spot);
  };
  const point = (event) => {
    const area = pad.getBoundingClientRect();
    move((event.clientX - area.left) / area.width * 100, 100 - (event.clientY - area.top) / area.height * 100);
  };
  // A click, not a press, so that scrolling past on a phone changes nothing.
  pad.addEventListener("click", point);
  pad.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[event.key];
    if (!step) return;
    event.preventDefault();
    // The first key press puts the mark in the middle. Later ones move it by
    // one square.
    if (spot) move(Math.min(95, Math.max(5, spot.x + step[0])), Math.min(95, Math.max(5, spot.y + step[1])));
    else move(55, 55);
  });
  if (spot) show();
  return el("div", { class: "color-grid" }, pad, says);
}

function describe({ x, y }) {
  const part = (v, low, high) => v < 35 ? low : v > 65 ? high : null;
  const mood = part(x, "negative", "positive"), energy = part(y, "low energy", "high energy");
  return "You chose: " + ([mood || "neither negative nor positive", energy || "medium energy"].join(", ")) + ".";
}
