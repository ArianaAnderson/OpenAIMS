/* Questionnaires page: all of them by area, with a search box. */
import { count, el, load } from "./common.js";

const catalog = await load("data/catalog.json");
const byCode = Object.fromEntries(catalog.instruments.map((item) => [item.code, item]));

document.querySelector("#list").append(...catalog.areas.map((area) =>
  el("section", { class: "area", id: `area-${area.id}` }, el("h2", {}, area.name), area.instruments.map((code) => {
    const item = byCode[code];
    return el("article", { class: "entry", "data-words": `${item.name} ${item.about} ${area.name}`.toLowerCase() },
      el("h3", {}, item.name), el("span", { class: "hint" }, count(item.items, "question")),
      item.about ? el("p", {}, item.about) : null,
      item.held ? el("p", { class: "held" }, `Not available here without permission from ${item.permission.who}. ${item.permission.why} `, el("a", { href: item.permission.link }, "Read their terms")) : null);
  }))));

// The list is drawn after the page opens, so jump to the area in the address now.
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

document.querySelector("#find").addEventListener("input", (event) => {
  const words = event.target.value.toLowerCase().split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const area of document.querySelectorAll(".area")) {
    for (const entry of area.querySelectorAll(".entry")) {
      entry.hidden = !words.every((word) => entry.dataset.words.includes(word));
      if (!entry.hidden) shown += 1;
    }
    area.hidden = !area.querySelector(".entry:not([hidden])");
  }
  document.querySelector("#found").textContent = words.length ? `${count(shown, "questionnaire")} found` : "";
});
