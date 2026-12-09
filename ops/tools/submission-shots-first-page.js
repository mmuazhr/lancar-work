// The six pictures for the submission form, taken from the guided run on a stepped clock so
// they are the same every time. Usage: node ops/tools/submission-shots.js [outDir]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const fs = require("fs");
const out = process.argv[2] || "ops/shots/submission-first-page";
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 })).newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:8137/web/classic.html?tour=1&manual=1");
  await p.waitForFunction(() => window.LancarApp && LancarApp.tour);
  const settle = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const title = () => p.evaluate(() => document.querySelector('#tour [data-t="title"]').textContent);
  // Step until `test` (run in the page) is true, then `extraS` more real seconds of the run.
  async function until(test, extraS) {
    await p.evaluate(([src, extra]) => {
      const f = new Function("return (" + src + ")()"); let n = 0;
      while (!f() && n++ < 30 * 600) LancarApp.tick(1 / 30);
      for (let i = 0; i < extra * 30; i++) LancarApp.tick(1 / 30);
    }, [test.toString(), extraS || 0]);
    await settle(); await p.waitForTimeout(150);
  }
  const shot = async (name) => { await p.screenshot({ path: `${out}/${name}.png` }); console.log(name, "|", await title()); };
  const cap = (re) => `() => ${re}.test(document.querySelector('#tour [data-t="title"]').textContent)`;

  await until(cap("/forecast says/"), 1);                await shot("2-forecast");
  await until(cap("/Lancar sends/"), 4);                 await shot("3-alert");
  // For the deck: the comparison caption once it can quote customers lost, with the table beside it.
  await until(`() => /Customers lost so far/.test(document.querySelector('#tour [data-t="say"]').textContent)`, 1);
  await p.waitForTimeout(700);                           await shot("8-without");
  await until(cap("/feed from the shop cuts out/"), 0);
  await until(`() => LancarApp.dash.feed() === "lost"`, 1); await shot("4-link-down");
  // The cover: the end of the run, with the morning's result as the headline and 30 mornings under it.
  await until(`() => !LancarApp.tour.running()`, 1);     await p.waitForTimeout(700); await shot("1-result");
  await p.click("#tour .tour-stop"); await settle();
  await p.click('[data-tab="net"]'); await settle(); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector("main.stage").scrollIntoView()); await settle();
  const stage = p.locator("main.stage"); // the whole tab, however tall
  await stage.screenshot({ path: `${out}/5-5g.png` }); console.log("5-5g");
  await p.click('[data-tab="plan"]'); await settle(); await p.waitForTimeout(200);
  await stage.screenshot({ path: `${out}/6-plan.png` }); console.log("6-plan");
  await p.click('[data-tab="energy"]'); await settle(); await p.waitForTimeout(200);
  await stage.screenshot({ path: `${out}/7-energy.png` }); console.log("7-energy (for the deck)");
  console.log("page errors:", errors.length);
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
