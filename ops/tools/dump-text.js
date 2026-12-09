// Writes the visible words of every screen and state to ops/copy/*.txt, for the copy review.
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const fs = require("fs");
const base = "http://127.0.0.1:8137/web/";
const out = (name, text) => fs.writeFileSync("ops/copy/" + name + ".txt", text.replace(/\n{3,}/g, "\n\n"));
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  const p = await ctx.newPage();
  await p.goto(base + "?manual=1&seed=40");
  await p.waitForFunction(() => window.LancarApp);
  const text = (sel) => p.evaluate((s) => { const e = document.querySelector(s); return e ? e.innerText : "(missing " + s + ")"; }, sel);
  const run = (simMin, speed) => p.evaluate(([m, sp]) => { LancarApp.setSpeed(sp || 4); const end = LancarApp.now() + m * 60; let n = 0; while (LancarApp.now() < end && n++ < 200000) LancarApp.tick(1 / 30); }, [simMin, speed]);
  await run(1);
  out("01-top-intro-shop", ["[title] " + await p.title(), await text("header.top"), await text("#intro"), await text("section.shop")].join("\n\n"));
  out("02-now-quiet", [await text("section.lancar"), await text("#phone")].join("\n\n"));
  await p.click('[data-scenario="rush"]');
  await p.evaluate(() => { let n = 0; while (!LancarApp.dash.records().some((r) => r.status === "waiting") && n++ < 200000) LancarApp.tick(1 / 30); });
  out("03-now-alert-waiting", [await text("section.lancar"), await text("#phone")].join("\n\n"));
  await run(14, 1);
  out("04-now-after-alerts", [await text("section.lancar"), await text("#phone"), await text(".doorline")].join("\n\n"));
  await p.click('[data-fault="link"]'); await run(1, 0.5);
  out("05-feed-cut", [await text("section.lancar"), await text(".doorline")].join("\n\n"));
  await run(2, 1);
  await p.click('[data-fault="camera"]'); await run(1, 0.5);
  out("06-sensor-blocked", await text("section.lancar"));
  for (const tab of ["proof", "space", "energy", "plan", "net"]) {
    await p.click('[data-tab="' + tab + '"]'); await run(0.2, 1);
    out("1-tab-" + tab, await text("section.lancar"));
  }
  for (const page of ["door.html", "crew.html"]) {
    const q = await ctx.newPage();
    await q.goto(base + page); await q.waitForTimeout(2500);
    out("2-" + page.replace(".html", ""), "[title] " + await q.title() + "\n\n" + await q.evaluate(() => document.body.innerText));
    await q.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
