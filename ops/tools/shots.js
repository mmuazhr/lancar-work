// Headless screenshots of every demo screen. Local tool, not part of the repo.
// Usage: node ops/tools/shots.js <outDir> [baseUrl]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const path = require("path");
const fs = require("fs");

const out = path.resolve(process.argv[2] || "ops/shots/before");
const base = process.argv[3] || "http://127.0.0.1:8137/web/";
fs.mkdirSync(out, { recursive: true });

async function main() {
  const browser = await chromium.launch();
  const errors = [];

  async function page(viewport, scale) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: scale || 2 });
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    p.on("pageerror", (e) => errors.push("pageerror: " + e.message));
    p.on("requestfailed", (r) => errors.push("requestfailed: " + r.url()));
    return p;
  }
  async function shot(p, name, full) {
    await p.screenshot({ path: path.join(out, name + ".png"), fullPage: full !== false });
    console.log("saved", name);
  }

  // Desktop: first paint, then each tab, then the loop.
  const d = await page({ width: 1440, height: 900 });
  await d.goto(base);
  await d.waitForTimeout(1500);
  await shot(d, "01-first-paint", false);
  await shot(d, "01b-first-paint-full");
  const tabs = await d.$$eval("[data-tab]", (els) => els.map((e) => e.getAttribute("data-tab")));
  for (const t of tabs) {
    await d.click(`[data-tab="${t}"]`);
    await d.waitForTimeout(700);
    await shot(d, "02-tab-" + t);
  }
  await d.click('[data-tab="live"]');
  await d.click('[data-scenario="rush"]');
  await d.click('[data-speed="4"]');
  // Wait for the first alert on the on-screen phone.
  let alerted = false;
  for (let i = 0; i < 80 && !alerted; i++) {
    await d.waitForTimeout(500);
    alerted = (await d.$(".btn-onit")) !== null;
  }
  console.log("alert appeared:", alerted);
  await shot(d, "03-alert-waiting");
  if (alerted) { await d.click(".btn-onit"); await d.waitForTimeout(1500); await shot(d, "04-alert-answered"); }
  for (const t of tabs) {
    await d.click(`[data-tab="${t}"]`);
    await d.waitForTimeout(700);
    await shot(d, "05-after-rush-tab-" + t);
  }
  // Plan-ahead scenario and energy scenario
  await d.click('[data-tab="live"]');
  await d.click('[data-scenario="zone_empty"]');
  await d.waitForTimeout(6000);
  await d.click('[data-tab="energy"]');
  await d.waitForTimeout(500);
  await shot(d, "06-zone-empty-energy");

  // Other pages
  const door = await page({ width: 1280, height: 720 });
  await door.goto(base + "door.html");
  await door.waitForTimeout(1500);
  await shot(door, "07-door-standalone");
  const crew = await page({ width: 390, height: 844 }, 3);
  await crew.goto(base + "crew.html");
  await crew.waitForTimeout(800);
  await shot(crew, "08-crew-no-topic");

  // Phone-sized first visit to the main page (a judge opening the link on a phone)
  const m = await page({ width: 390, height: 844 }, 3);
  await m.goto(base);
  await m.waitForTimeout(1500);
  await shot(m, "09-mobile-first-paint", false);
  await shot(m, "09b-mobile-full");

  // 13-inch laptop
  const l = await page({ width: 1280, height: 720 });
  await l.goto(base);
  await l.waitForTimeout(1500);
  await shot(l, "10-laptop-1280-first-paint", false);

  console.log("errors:", JSON.stringify(errors, null, 1));
  await browser.close();
}
main().catch((e) => { console.error(e); process.exit(1); });
