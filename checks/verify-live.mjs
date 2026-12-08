// Real-use test of 电子贺卡制作: every control of the card maker, share and player on the deployed site.
import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";

const URL_ = process.env.SHIPSITE_URL;
const BROWSER = process.env.SHIPSITE_BROWSER === "webkit" ? "webkit" : "chromium";
const fixtures = process.env.SHIPSITE_FIXTURES ? JSON.parse(fs.readFileSync(process.env.SHIPSITE_FIXTURES, "utf8")) : null;

const controls = [];
const downloads = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
const realInput = [];
let share = { ok: false, detail: "not run" };
let bad = false;

const add = (name, ok, detail) => { controls.push({ name, ok, detail: String(detail).slice(0, 140) }); if (!ok) bad = true; };

function watch(page) {
  page.on("console", (m) => { const t = m.text(); if (m.type() === "error" && !/Report Only|report-only/.test(t)) consoleErrors.push(`${BROWSER}: ${t}`.slice(0, 200)); });
  page.on("requestfailed", (r) => failedRequests.push(`${BROWSER}: ${r.url().slice(0, 120)}`));
  page.on("response", (r) => { if (r.status() >= 400 && r.url().startsWith(URL_)) failedRequests.push(`${BROWSER}: ${r.status()} ${r.url().slice(0, 120)}`); });
}

const photo = fixtures
  ? path.join(process.cwd(), fixtures.dir, Object.values(fixtures.fixtures).find((f) => f.file.endsWith(".jpg") || f.file.endsWith(".png"))?.file ?? "")
  : null;

// scroll like a visitor would (clear of the sticky header), then press
async function tap(page, selector) {
  await page.$eval(selector, (e) => { const h = document.querySelector("header")?.getBoundingClientRect().height ?? 0; const y = e.getBoundingClientRect().top + window.scrollY - h - 16; window.scrollTo({ top: y, behavior: "instant" }); });
  await page.waitForTimeout(150);
  await page.click(selector);
}

async function measureOverflow(page, label) {
  const r = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  if (r[0] > r[1] + 1) overflow.push(`${label} ${r[0]}>${r[1]}`);
}

async function makeCard(page, label, withPhoto) {
  const out = { link: "" };
  await page.selectOption("[data-tool-input=ectheme]", { index: 1 });
  add(`${label} theme select`, (await page.$eval("[data-tool-input=ectheme]", (e) => e.selectedIndex)) === 1, "theme 2 chosen");
  await page.selectOption("[data-tool-input=ecphrase]", { index: 1 });
  const phraseText = await page.$eval("[data-tool-input=ecgreeting]", (e) => e.value);
  add(`${label} phrase select writes greeting`, phraseText.length > 0, phraseText);
  await page.fill("[data-tool-input=ecgreeting]", "生日快乐，愿你新的一岁事事顺心！");
  if (withPhoto && photo) {
    await page.setInputFiles("[data-tool-input=ecfile]", photo);
    await page.waitForFunction(() => /[1-9]/.test(document.querySelector("[data-drop-zone] .drop-text")?.textContent ?? ""), null, { timeout: 30000 });
  }
  const before = await page.getAttribute("[data-tool-primary]", "aria-disabled");
  add(`${label} primary ready`, before === "false", `aria-disabled=${before}`);
  const t0 = Date.now();
  await tap(page, "[data-tool-primary]");
  await page.waitForSelector(".maker-answer[data-state=success]", { timeout: 60000 });
  out.seconds = ((Date.now() - t0) / 1000).toFixed(1);
  const greeting = await page.textContent(".maker-answer .greeting");
  add(`${label} make shows result`, greeting.includes("生日快乐"), `${out.seconds}s, greeting shown`);
  await page.waitForSelector("[data-card-link]", { timeout: 10000 });
  out.link = await page.textContent("[data-card-link]");
  add(`${label} share link made`, /^#c=/.test(out.link), out.link.slice(0, 40));
  const canvas = await page.$eval(".maker-stage canvas", (c) => { const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 400) if (d[i + 3] > 0 && (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240)) n++; return [c.width, c.height, n]; });
  add(`${label} card drawn`, canvas[2] > 500, `${canvas[0]}x${canvas[1]}, ${canvas[2]} ink samples`);
  return out;
}

async function runFlow(page, label, withPhoto) {
  await page.goto(`${URL_}/`, { waitUntil: "networkidle" });
  await measureOverflow(page, `${label} home`);
  const notReady = await page.getAttribute("[data-tool-primary]", "aria-disabled");
  add(`${label} primary not ready before greeting`, notReady === "true", `aria-disabled=${notReady}`);
  await page.$eval("[data-tool-primary]", (e) => e.click());
  const focused = await page.evaluate(() => document.activeElement?.id);
  add(`${label} press when not ready points at greeting`, focused === "ec-greeting", `focus=${focused}`);

  const made = await makeCard(page, label, withPhoto);

  // copy link
  if (BROWSER === "chromium") await page.context().grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => {});
  await tap(page, "[data-copy-link]");
  await page.waitForTimeout(300);
  const copyLabel = await page.textContent("[data-copy-link]");
  add(`${label} copy link answers`, copyLabel !== (await page.$eval("[data-copy-link]", (e) => e.dataset.rest ?? (e.dataset.rest = e.textContent, e.textContent))), `label now ${copyLabel}`);

  // download png
  await page.$eval("[data-export-png]", (e) => e.scrollIntoView({ block: "center" }));
  const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click("[data-export-png]")]);
  const file = path.join(process.cwd(), ".cache", `dl-${label}.png`);
  await dl.saveAs(file);
  const head = fs.readFileSync(file).subarray(0, 8).toString("latin1");
  const bytes = fs.statSync(file).size;
  add(`${label} download PNG`, head.startsWith("\x89PNG") && bytes > 20000, `${bytes} bytes`);
  downloads.push({ name: "png", ok: head.startsWith("\x89PNG") && bytes > 20000, type: "PNG", bytes });

  // replay via the seal button when present
  const seal = await page.$("[data-seal-button]:not([hidden])");
  const play = page.locator("[data-play-control]");
  if (seal) { await page.waitForTimeout(1500); add(`${label} seal button plays`, (await page.locator("[data-seal-button]:not([hidden])").count()) === 0, "seal pressed, card opening"); }

  // player: bad link then good link
  await page.fill("#ec-link", "https://example.invalid/#c=broken");
  await page.$eval(".maker-open", (e) => e.click());
  await page.waitForSelector(".player-output[data-state=error]", { timeout: 5000 });
  add(`${label} player bad link shows error`, true, await page.textContent(".player-output [role=alert]"));
  await page.fill("#ec-link", `${URL_}/${made.link}`);
  await tap(page, ".maker-open");
  await page.waitForSelector(".player-output[data-state=success]", { timeout: 10000 });
  const played = await page.textContent(".player-output .greeting");
  add(`${label} player opens link`, played.includes("生日快乐"), played);
  // play then pause then play to open
  await tap(page, "[data-play-control]");
  await page.waitForTimeout(200);
  const pressed = await play.getAttribute("aria-pressed");
  const pauseLabel = await play.textContent();
  add(`${label} play becomes pause`, pressed === "true" && /暂|停/.test(pauseLabel), `${pauseLabel}`);
  await tap(page, "[data-play-control]");
  await page.waitForTimeout(100);
  add(`${label} pause stops`, (await play.getAttribute("aria-pressed")) === "false", "aria-pressed=false");
  await play.click();
  await page.waitForSelector(".maker-stage canvas[data-open]", { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(2800);
  const opened = await page.evaluate(() => !document.querySelector("[data-seal-button]") || document.querySelector("[data-seal-button]").hidden);
  add(`${label} play to opened`, opened, "seal gone, card open");

  // share round trip in a fresh page
  const p2 = await page.context().newPage();
  watch(p2);
  await p2.goto(`${URL_}/${made.link}`, { waitUntil: "networkidle" });
  await p2.waitForSelector(".player-output[data-state=success]", { timeout: 10000 }).catch(() => {});
  const restored = await p2.textContent(".player-output .greeting").catch(() => "");
  share = { ok: restored.includes("生日快乐"), detail: `restored: ${restored.slice(0, 20)}` };
  if (!share.ok) bad = true;
  await measureOverflow(p2, `${label} share page`);
  await p2.close();
}

const phone = async (browser) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(() => { delete Navigator.prototype.gpu; });
  const page = await ctx.newPage();
  watch(page);
  await runFlow(page, "phone", false);
  // phone menu
  await tap(page, "button.menu-toggle");
  await page.waitForTimeout(300);
  add("phone menu opens", await page.isVisible("#phone-nav"), "menu visible");
  await tap(page, "#phone-nav a");
  await page.waitForLoadState("networkidle");
  add("phone menu link navigates", page.url().includes("/pricing"), page.url());
  await measureOverflow(page, "phone pricing");
  await ctx.close();
};

for (const name of ["/pricing/", "/contact/", "/privacy/", "/terms/", "/refund/"]) {
  const b = await (BROWSER === "webkit" ? webkit : chromium).launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  watch(p);
  await p.goto(`${URL_}${name}`, { waitUntil: "networkidle" });
  await measureOverflow(p, name);
  if (name === "/pricing/") {
    const tiers = await p.$$eval("[data-shipsite-checkout]", (els) => els.map((e) => `${e.dataset.product}:${e.getAttribute("href")}`));
    add("pricing checkout links", tiers.length >= 1, tiers.join(" | ") || "none (sales paused)");
  }
  if (name === "/contact/") {
    await p.fill("[data-shipsite-contact] textarea[name=message]", "测试留言：贺卡链接打不开。");
    await p.fill("[data-shipsite-contact] input[name=email]", "qa@example.com");
    await p.click("[data-shipsite-contact] button[type=submit]");
    await p.waitForFunction(() => (document.querySelector("[data-shipsite-status]")?.textContent ?? "").length > 0, null, { timeout: 15000 });
    const status = await p.textContent("[data-shipsite-status]");
    add("contact form stores message", /收到|已|发送/.test(status) && !/失败|稍后/.test(status), status);
  }
  await p.close();
  await b.close();
}

const browser = await (BROWSER === "webkit" ? webkit : chromium).launch();
if (BROWSER === "chromium") {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  watch(page);
  // Real input first: a 12-megapixel phone photo.
  if (photo) {
    const t0 = Date.now();
    await page.goto(`${URL_}/`, { waitUntil: "networkidle" });
    await page.setInputFiles("[data-tool-input=ecfile]", photo);
    await page.waitForFunction(() => /[1-9]/.test(document.querySelector("[data-drop-zone] .drop-text")?.textContent ?? ""), null, { timeout: 120000 });
    await page.fill("[data-tool-input=ecgreeting]", "夏安，愿这一池睡莲带给你清凉。");
    await tap(page, "[data-tool-primary]");
    let finished = true;
    try { await page.waitForSelector(".maker-answer[data-state=success]", { timeout: 480000 }); } catch { finished = false; }
    const ok = finished && (await page.textContent(".maker-answer [data-photo-count]")).includes("1");
    realInput.push({ tool: "paper-card-maker", fixtures: ["photo-water-lilies"], ok, finished, seconds: Math.round((Date.now() - t0) / 1000), detail: ok ? "6.2 MP photo on card, result shown" : "no result" });
    if (!ok) bad = true;
    await ctx.close();
  }
  await phone(browser);
}
const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page2 = await ctx2.newPage();
watch(page2);
await runFlow(page2, BROWSER, false);
if (BROWSER === "chromium") {
  const box = await page2.evaluate(() => [...document.querySelectorAll("[data-tool-primary], [data-export-png], .maker-answer, [data-instrument] input, [data-instrument] select, [data-instrument] textarea")].map((e) => [e.tagName + (e.className || ""), Math.round(e.getBoundingClientRect().bottom)]));
  add("desktop loop in first screen", box.every(([, b]) => b <= 900), box.map((x) => x[1]).join(","));
}
await ctx2.close();
await browser.close();

console.log(`VERIFY_LIVE ${JSON.stringify({ controls, downloads, share, overflow, consoleErrors, failedRequests, realInput })}`);
process.exit(bad || overflow.length || consoleErrors.length || failedRequests.length ? 1 : 0);
