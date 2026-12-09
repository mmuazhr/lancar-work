// Smoke test of the live page: errors, stall fix, feed cut, blocked sensor.
// Usage: node ops/tools/smoke.js [outDir] [baseUrl]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const path = require("path"), fs = require("fs");
const out = path.resolve(process.argv[2] || "ops/shots/wip");
const base = process.argv[3] || "http://127.0.0.1:8137/web/";
fs.mkdirSync(out, { recursive: true });
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errors = [];
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  p.on("pageerror", (e) => errors.push("pageerror: " + e.message));
  p.on("requestfailed", (r) => errors.push("requestfailed: " + r.url()));
  const shot = async (n, full) => { await p.screenshot({ path: path.join(out, n + ".png"), fullPage: !!full }); console.log("saved", n); };
  const clock = () => p.$eval("#clock", (e) => e.textContent);
  const log = () => p.$$eval("#d-log-body li", (lis) => lis.map((li) => Array.from(li.children).map((d) => d.textContent).join(" | ")));

  await p.goto(base);
  await p.waitForTimeout(1500);
  await shot("s1-first-paint", true);
  await p.click('[data-scenario="rush"]');
  await p.click('[data-speed="4"]');
  // Never tap: every alert must answer itself and the clock must keep moving.
  const t0 = await clock();
  await p.waitForTimeout(45000);
  const t1 = await clock();
  console.log("clock", t0, "->", t1);
  console.log("log:\n  " + (await log()).join("\n  "));
  await shot("s2-after-rush", true);
  // Tap one by hand, then watch that later alerts still answer themselves.
  const btn = await p.$(".btn-onit");
  if (btn) { await btn.click(); console.log("tapped by hand"); }
  await p.waitForTimeout(30000);
  console.log("clock", await clock());
  console.log("log:\n  " + (await log()).join("\n  "));
  // Feed cut
  await p.click('[data-speed="1"]');
  await p.click('[data-fault="link"]');
  await p.waitForTimeout(1200);
  console.log("feed after cut:", await p.$eval("#d-live", (e) => e.textContent), "| door:", await p.$eval("#doorstrip", (e) => e.textContent));
  await shot("s3-feed-lost", true);
  await p.waitForTimeout(2500);
  console.log("feed later:", await p.$eval("#d-live", (e) => e.textContent));
  // Blocked sensor
  await p.click('[data-fault="camera"]');
  await p.waitForTimeout(800);
  console.log("seat_b row:", await p.$eval("#row-seat_b", (e) => e.innerText.replace(/\s+/g, " ")));
  await shot("s4-sensor-blocked", true);
  await p.click('[data-fault="camera"]');
  await p.waitForTimeout(500);
  console.log("log:\n  " + (await log()).slice(0, 4).join("\n  "));
  console.log("sofar:", await p.$eval("#d-sofar-body", (e) => e.innerText.replace(/\n/g, " ; ")));
  for (const t of ["proof", "space", "energy", "plan", "net"]) { await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(500); await shot("s5-tab-" + t, true); }
  console.log("errors:", JSON.stringify(errors, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
