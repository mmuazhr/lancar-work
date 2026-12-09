// Quick look at the page at several window sizes. Usage: node ops/tools/look.js [outDir] [baseUrl]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const path = require("path"), fs = require("fs");
const out = path.resolve(process.argv[2] || "ops/shots/look");
const base = process.argv[3] || "http://127.0.0.1:8137/web/";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const errors = [];
  for (const [w, h] of [[1440, 900], [1366, 768], [1280, 720], [1920, 1080], [390, 844]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
    const p = await ctx.newPage();
    p.on("console", (m) => { if (m.type() === "error") errors.push(w + ": " + m.text()); });
    p.on("pageerror", (e) => errors.push(w + ": pageerror: " + e.message));
    await p.goto(base);
    await p.waitForTimeout(1200);
    await p.screenshot({ path: path.join(out, `a-first-${w}.png`), fullPage: w < 500 });
    // A rush, with the phone left alone, so an alert is waiting on screen.
    await p.evaluate(() => { document.getElementById("d-auto").checked = false; LancarApp.sim.scenario("rush"); LancarApp.setSpeed(6); });
    await p.waitForFunction(() => LancarApp.dash.records().some((r) => r.status === "waiting"), null, { timeout: 60000 }).catch(() => {});
    await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(out, `b-alert-${w}.png`), fullPage: w < 500 });
    await p.evaluate(() => { LancarApp.dash.tapOnIt("screen"); LancarApp.setSpeed(4); });
    await p.waitForTimeout(6000);
    await p.evaluate(() => { LancarApp.cover("seat_b", true); });
    await p.waitForTimeout(600);
    await p.screenshot({ path: path.join(out, `c-after-${w}.png`), fullPage: true });
    const over = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, sh: document.documentElement.scrollHeight }));
    console.log(w + "x" + h, JSON.stringify(over));
    await ctx.close();
  }
  console.log("errors:", JSON.stringify(errors, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
