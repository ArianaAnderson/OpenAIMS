/* Checks the whole website in a real browser, at desktop and phone sizes.
   Needs Playwright once:  npm install --no-save playwright && npx playwright install chromium
   Then, from the main folder:  node tests/browser.mjs

   It makes a survey with the intake form, takes it, and opens the results. It
   does this without storage, and again with a stand-in for Google storage. Then
   it opens every page of every questionnaire. The 81 held ones are included
   only where private/held-instruments.json exists. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { extname } from "node:path";
import { chromium } from "playwright";
import { start } from "./fake-google.mjs";
import { parseCsv } from "../js/engine.js";

const root = new URL("../", import.meta.url);
const shots = process.env.SHOTS;   // a folder for pictures of each page, if wanted
if (shots) mkdirSync(shots, { recursive: true });
const held = existsSync(new URL("private/held-instruments.json", root)) ? JSON.parse(readFileSync(new URL("private/held-instruments.json", root))) : null;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  const file = new URL("." + request.url.split("?")[0], root);
  if (!existsSync(file)) { response.writeHead(404); return response.end(); }
  response.writeHead(200, { "Content-Type": TYPES[extname(file.pathname)] || "text/plain" });
  response.end(readFileSync(file));
}).listen(0);
const site = `http://localhost:${server.address().port}/`;
const browser = await chromium.launch();
const problems = [];

async function open(width, storage) {
  const context = await browser.newContext({ viewport: { width, height: 800 }, acceptDownloads: true });
  const page = await context.newPage();
  page.on("console", (m) => { if (["error", "warning"].includes(m.type())) problems.push(m.text()); });
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("request", (r) => { if (!r.url().startsWith(site) && !/^(data|blob):/.test(r.url()) && !storage) problems.push("outside request " + r.url()); });
  if (storage) {
    await page.route("**/js/config.js", (route) => route.fulfill({ contentType: "text/javascript",
      body: 'export const STORAGE_URL = "https://script.google.com/macros/s/test/exec"; export const VERSION = "test"; export const CONTACT = "";' }));
    await page.route("https://script.google.com/**", (route) => route.fulfill({ contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(storage.send(JSON.parse(route.request().postData()))) }));
  }
  return page;
}

const check = async (page, name) => {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (over > 0) problems.push(`${name} is ${over} pixels too wide`);
  // Matrix headings must fit their columns, and no code may show as text.
  const wrong = await page.evaluate(() => [
    ...[...document.querySelectorAll(".grid-head > span")].filter((s) => s.scrollWidth > s.clientWidth + 1).map((s) => "heading cut off: " + s.innerText),
    ...(document.body.innerText.includes("[object") ? ["stray code in the text"] : [])]);
  for (const words of wrong) problems.push(`${name} ${words}`);
  await page.evaluate(() => scrollTo(0, 0));
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
};
const saved = async (page, button) => {
  const [file] = await Promise.all([page.waitForEvent("download"), page.click(button)]);
  return { path: await file.path(), text: readFileSync(await file.path(), "utf8") };
};

// Answers everything visible, page by page, until the end page.
async function take(page, name) {
  let pages = 0;
  while (await page.locator(".progress").count()) {
    pages += 1;
    await page.evaluate(() => {
      const shown = (node) => node.offsetParent !== null;
      document.querySelectorAll("fieldset").forEach((set) => {
        const radios = [...set.querySelectorAll("input[type=radio]")];
        const boxes = [...set.querySelectorAll("input[type=checkbox]")];
        if (shown(set)) (radios[0] || boxes[0])?.click();
      });
      document.querySelectorAll("input[type=range]").forEach((r) => r.click());
      document.querySelectorAll(".typed, textarea, .question > input").forEach((t) => { if (shown(t)) { t.value = "2"; t.dispatchEvent(new Event("input")); } });
      document.querySelectorAll(".sum-line input").forEach((t, i) => { t.value = i ? 0 : 100; t.dispatchEvent(new Event("input")); });
    });
    if (await page.locator(".pad").count()) { await page.focus(".pad"); await page.keyboard.press("ArrowUp"); }
    await check(page, `${name}-${String(pages).padStart(3, "0")}`);
    const before = await page.locator("h1").textContent();
    await page.click("button:has-text('Next')");
    // Something was blank, so the page gave its reminder. Continue.
    if (await page.locator("h1").textContent() === before) await page.click("button:has-text('Next')");
    assert.ok(pages < 900);
  }
  return pages;
}

for (const width of [1280, 375]) {
  for (const storage of [null, start(held)]) {
    const page = await open(width, storage), name = `${width}${storage ? "-storage" : ""}`;
    await page.goto(site + "index.html");
    await page.waitForSelector("#areas li");
    await page.locator(".pad").click({ position: { x: 200, y: 60 } });
    await check(page, name + "-home");
    await page.goto(site + "instruments.html#area-15");
    await page.waitForSelector(".entry");
    await page.fill("#find", "sleep");
    await check(page, name + "-list");
    await page.goto(site + "intake.html");
    await page.fill("#t", "Choir Study");
    await check(page, name + "-intake1");
    await page.click("text=Next: what to measure");
    for (const area of ["1", "2", "7"]) await page.check(`input[value='${area}']`);
    await check(page, name + "-intake2");
    await page.click("button:has-text('Next')");
    for (const code of ["B001", "B007", "B013"]) await page.check(`input[value='${code}']`);
    assert.equal(await page.isDisabled("input[value='B015']"), !storage);
    if (storage && held) await page.check("input[value='B015']");
    await check(page, name + "-intake3");
    await page.click("text=Make my survey");
    if (storage) await page.waitForSelector("text=Results key");
    await check(page, name + "-intake4");
    const link = await page.getAttribute("a:has-text('Try the survey')", "href");
    const keys = storage && (await page.locator(".link-box").nth(1).innerText()).match(/[A-Z2-9]{8,}/g);
    if (storage && held) {
      await page.goto(link);
      await page.waitForSelector("text=waiting for permission");
      storage.tabs.Surveys.cells[1][8] = "B015";
    }
    await page.goto(link);
    await page.fill("#participant", "P1");
    await check(page, name + "-start");
    await page.click("text=I agree");
    // Blank answers bring one reminder, and reloading keeps the place.
    await page.click("button:has-text('Next')");
    await page.waitForSelector("text=press Next again to skip");
    while (!(await page.locator(".pad").count())) await page.click("button:has-text('Next')");
    await page.reload();
    await page.waitForSelector(".pad");
    await take(page, name + "-page");
    if (storage) await page.waitForSelector("text=Your answers are saved");
    await check(page, name + "-end");
    // The person sees the same scores that the results page adds later.
    const seen = await page.locator(".scores").innerText();
    const file = await saved(page, "text=Download my answers");
    const [row] = parseCsv(file.text);
    assert.equal(row.participant, "P1");
    assert.equal(row.GAD7_01, "0");
    assert.equal(row.DEMO_02, "");
    assert.equal(row.GRID_01, "F6");
    await page.goto(site + "results.html");
    await page.waitForTimeout(200);
    await page.setInputFiles("#files", { name: "one.csv", mimeType: "text/csv", buffer: Buffer.from(file.text) });
    await page.waitForSelector("text=1 response from 1 survey");
    await check(page, name + "-results");
    const table = await saved(page, "text=Download one table");
    const [scored] = parseCsv(table.text);
    assert.equal(scored.PHQ9_09, "0");
    // The table has scores that match its answers.
    const added = [1, 2, 3, 4, 5, 6, 7].reduce((total, i) => total + Number(scored[`GAD7_0${i}`]), 0);
    assert.equal(scored.GAD7_unanswered, "0");
    assert.equal(scored.GAD7_total, String(added));
    assert.ok(scored.GAD7_total_level);
    assert.match(seen, new RegExp(`Anxiety symptoms\\s+0 to 21\\. Higher means more anxiety\\.\\s+${scored.GAD7_total}\\s+${scored.GAD7_total_level}`));
    assert.match(seen, new RegExp(`Social connectedness\\s+3 to 15\\. Higher means more socially connected\\.\\s+${scored.SCSS_total}\\s`));
    // Opening that table again gives the same table.
    await page.setInputFiles("#files", { name: "again.csv", mimeType: "text/csv", buffer: Buffer.from(table.text) });
    assert.equal((await saved(page, "text=Download one table")).text, table.text);
    await page.fill("#link", link);
    const book = parseCsv((await saved(page, "text=Download the codebook")).text);
    assert.ok(book.length > 30);
    assert.ok(book.some((line) => line.column === "PHQ9_total"));
    if (storage) {
      await page.fill("#survey-id", keys[0]);
      await page.fill("#key", keys[1]);
      const [stored] = parseCsv((await saved(page, "text=Download responses")).text);
      assert.equal(stored.participant, "P1");
      assert.equal(stored.GAD7_total, scored.GAD7_total);
    }
    await page.context().close();
    console.log("ok", name);
  }
}

// Every page of every questionnaire.
const catalog = JSON.parse(readFileSync(new URL("data/catalog.json", root)));
const codes = catalog.instruments.filter((item) => !item.held || held).map((item) => item.code);
for (const width of [1280, 375]) {
  const storage = start(held);
  storage.send({ action: "survey", survey_id: "ALLALLAL", key_hash: "a".repeat(64), codes });
  storage.tabs.Surveys.cells[1][8] = codes.join(" ");
  const page = await open(width, storage);
  await page.goto(`${site}survey.html?s=${codes.map((c) => Number(c.slice(1))).join("-")}&id=ALLALLAL`);
  await page.click("text=I agree");
  const pages = await take(page, `all-${width}`);
  assert.equal(await page.locator(".scores h3").count(), 48);   // 47 scored, and one rating
  await check(page, `all-${width}-end`);
  // Reports whether even a survey with everything in it fits in storage.
  await page.waitForSelector("text=/answers are (not )?saved|not saved yet/");
  console.log("ok", codes.length, "questionnaires,", pages, "pages at", width, "|", (await page.locator("[role=status]").innerText()).split("\n")[0]);
}
await browser.close();
server.close();
console.log(problems.length ? "PROBLEMS\n" + [...new Set(problems)].join("\n") : "No problems found.");
process.exitCode = problems.length ? 1 : 0;
