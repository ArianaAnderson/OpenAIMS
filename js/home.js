/* Home page: the working Color Grid and the list of areas. */
import { el, load } from "./common.js";
import { colorGrid } from "./render.js";

// Nothing chosen here is saved.
document.querySelector("#grid").append(colorGrid(null, () => {}));

const catalog = await load("data/catalog.json");
document.querySelector("#totals").textContent = `${catalog.instruments.length} questionnaires in ${catalog.areas.length} areas`;
document.querySelector("#areas").append(...catalog.areas.map((area) =>
  el("li", {}, el("a", { href: `instruments.html#area-${area.id}` }, el("span", {}, area.name), el("span", {}, String(area.instruments.length))))));
