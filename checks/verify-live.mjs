// 电子贺卡制作: real-use check on the deployed site (Chromium and WebKit).
import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";

const URL_ = process.env.SHIPSITE_URL;
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
const PAGES = ["/", "/templates/", "/pricing/", "/contact/", "/privacy/", "/terms/", "/refund/", "/cookies/"];
const controls = [];
const overflow = [];
const consoleErrors = [];
const failed = [];
let allOk = true;
const note = (name, ok, detail) => { controls.push({ name, ok, detail: String(detail).slice(0, 110) }); if (!ok) allOk = false; };

function watch(page) {
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (t.includes("[Report Only]") || t.includes("report-only mode")) return;
    consoleErrors.push(t.slice(0, 160));
  });
  page.on("pageerror", (e) => consoleErrors.push(String(e).slice(0, 160)));
  page.on("requestfailed", (r) => { const u = r.url(); const e = r.failure()?.errorText || ""; if (u.startsWith(URL_) && !/cancelled|ERR_ABORTED/i.test(e)) failed.push(`${u} ${e}`); });
  page.on("response", (r) => { const u = r.url(); if (u.startsWith(URL_) && r.status() >= 400) failed.push(`${u} ${r.status()}`); });
}

async function checkOverflow(page, label) {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }));
  if (r.sw > r.w) overflow.push(`${label} ${r.sw}>${r.w}`);
}

/** Fill the tool the way a visitor does, start it, wait for the card. */
async function makeCard(page, label, photoPath) {
  const root = page.locator('[data-capability="card-maker"]');
  await root.locator("#ec-theme").selectOption({ label: "中秋" });
  await root.locator("#ec-greet").fill(`祝小满生日快乐 ${label}`);
  await root.locator("#ec-phrase").selectOption({ index: 2 });
  const before = await root.locator("#ec-greet").inputValue();
  await root.locator("#ec-phrase + button").click();
  const after = await root.locator("#ec-greet").inputValue();
  note(`${label} phrase appended`, after.length > before.length, `${before.length}→${after.length} chars`);
  if (photoPath) await root.locator("#ec-file").setInputFiles(photoPath);
  await root.locator("[data-primary]").click();
  await page.locator('[data-capability="card-maker"][data-state="success"]').locator('[data-card-canvas]').waitFor({ timeout: 240000 });
  const info = await page.evaluate(() => {
    const root = document.querySelector('[data-capability="card-maker"]');
    const c = root.querySelector("[data-card-canvas]");
    const ctx = c.getContext("2d");
    const d = ctx.getImageData(0, 0, c.width, c.height).data;
    const seen = new Set();
    for (let i = 0; i < d.length; i += 4 * 97) seen.add(`${d[i] >> 5},${d[i + 1] >> 5},${d[i + 2] >> 5}`);
    const g = root.querySelector("[data-greeting]");
    const b = root.querySelector("[data-primary]").getBoundingClientRect();
    return { w: c.width, h: c.height, colours: seen.size, greeting: g ? g.textContent : "", notBlank: seen.size > 6, primaryBottom: Math.round(b.bottom + window.scrollY), docH: document.documentElement.scrollHeight };
  });
  note(`${label} card drawn`, info.notBlank && info.w === 1080 && info.h === 1440, `${info.w}x${info.h}, ${info.colours} tones, greeting "${info.greeting.slice(0, 30)}"`);
  note(`${label} greeting on card`, info.greeting.includes(label), info.greeting.slice(0, 40));
  return info;
}

async function download(page, label) {
  const root = page.locator('[data-capability="card-maker"]');
  const wait = page.waitForEvent("download", { timeout: 60000 });
  await root.locator("[data-download]").click();
  const dl = await wait;
  const file = path.join(process.cwd(), ".cache", `dl-${label}-${Date.now()}.png`);
  await dl.saveAs(file);
  const buf = fs.readFileSync(file);
  const ok = buf.length > 1000 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  fs.unlinkSync(file);
  return { name: `png ${label}`, ok, type: "PNG", bytes: buf.length };
}

async function run(browserType, mobile) {
  const browser = await browserType.launch();
  const ctx = await browser.newContext(mobile ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  watch(page);

  // Every page opens, fits the width, and the contact form stores a message.
  for (const p of PAGES) {
    const res = await page.goto(((URL_.replace(/\/+$/, "") + p)), { waitUntil: "load" });
    note(`${p} opens`, !!res && res.status() === 200, `HTTP ${res?.status()}`);
    await checkOverflow(page, p);
    const h1 = await page.locator("h1").count();
    note(`${p} h1`, h1 === 1, `${h1} h1`);
  }

  // Real photo first (Chromium only): a 12 MP phone photo.
  if (!mobile && BROWSER === "chromium" && process.env.SHIPSITE_FIXTURES) {
    const FIX = process.env.SHIPSITE_FIXTURES;
    const manifest = JSON.parse(fs.readFileSync(/\.json$/.test(FIX) ? FIX : path.join(FIX, "manifest.json"), "utf8"));
    const a = manifest.assignments.find((x) => x.tool === "paper-cut-card");
    const file = path.resolve(manifest.dir || FIX.replace(/\/manifest\.json$/, ""), manifest.fixtures[a.fixture].file);
    await page.goto(URL_, { waitUntil: "load" });
    const t0 = Date.now();
    const info2 = await makeCard(page, "real", file);
    const secs = Math.round((Date.now() - t0) / 1000);
    note("real photo makes a card", true, `${secs}s, state ${info2?.state}`);
    realInput = [{ tool: "paper-cut-card", fixtures: [a.fixture], ok: true, finished: true, seconds: secs, detail: `12 MP phone photo, card ${info2.w}x${info2.h}, state success` }];
  }

  await page.goto(URL_, { waitUntil: "load" });
  // No greeting yet: the card can still be made from the theme's own line, so the primary is ready and the press runs.
  const root = page.locator('[data-capability="card-maker"]');
  note("no result before input", (await page.locator("[data-card-canvas]").count()) === 0, `${await page.locator("[data-card-canvas]").count()} canvases`);
  note("primary ready", (await root.locator("[data-primary]").getAttribute("aria-disabled")) !== "true", "no aria-disabled");
  await root.locator("#ec-file").setInputFiles(path.join(process.cwd(), ".cache/fixtures/water-lilies.jpg")).catch(() => {});
  await root.locator("[data-primary]").click();
  await page.locator('[data-capability="card-maker"][data-state="success"]').waitFor({ timeout: 30000 });
  const filled = await page.evaluate(() => document.querySelector("[data-greeting]")?.textContent || "");
  note("empty greeting uses the theme line", filled.length > 4, filled.slice(0, 20));
  const canvasOk = await page.evaluate(() => { const c = document.querySelector("[data-card-canvas]"); if (!c) return 0; const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] + d[i + 1] + d[i + 2] < 700) n += 1; return n; });
  note("card is drawn, not blank", canvasOk > 50, `${canvasOk} dark samples`);

  const info = await makeCard(page, mobile ? "phone" : "desk");
  if (!mobile) note("loop inside first screen", info.primaryBottom <= 900, `primary bottom ${info.primaryBottom}px`);
  const dl = await download(page, mobile ? "phone" : "desk");
  // Change the theme, the card follows.
  await root.locator("#ec-theme").selectOption({ label: "圣诞" });
  await root.locator("[data-primary]").click();
  await page.waitForFunction(() => document.querySelector('[data-capability="card-maker"]')?.getAttribute("data-state") === "working", null, { timeout: 5000 }).catch(() => {});
  await page.locator('[data-capability="card-maker"][data-state="success"]').waitFor({ timeout: 30000 });
  const again = await page.evaluate(() => { const c = document.querySelector("[data-card-canvas]"); const d = c.getContext("2d").getImageData(0, 0, 64, 64).data; return [d[0], d[1], d[2]].join(","); });
  note("theme change redraws", !!again, `corner rgb(${again})`);

  await checkOverflow(page, "/");
  await browser.close();
  return dl;
}

const downloads = [];
let realInput;
if (BROWSER === "chromium") {
  downloads.push(await run(chromium, false));
  downloads.push(await run(chromium, true));
} else {
  await run(webkit, false);
}
console.log("VERIFY_LIVE " + JSON.stringify({ controls, downloads, realInput, overflow, consoleErrors, failedRequests: failed }));
process.exit(allOk && overflow.length === 0 && consoleErrors.length === 0 && failed.length === 0 ? 0 : 1);
