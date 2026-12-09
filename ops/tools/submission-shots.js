// The pictures for the submission form, taken from the guided run on the main page. The clock is
// stepped one tick per drawn frame, so people walk exactly as they do in the film and the pictures
// are the same every time. Usage: node ops/tools/submission-shots.js [outDir] [baseUrl]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const fs = require("fs");
const out = process.argv[2] || "ops/shots/submission";
const base = process.argv[3] || "http://127.0.0.1:8137/web/";
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1.5 })).newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  await p.goto(base + "?tour=1&manual=1");
  await p.waitForFunction(() => window.LancarApp && LancarApp.tour && window.LancarCamView);
  // Step until `test` (run in the page) is true, then `extraS` more seconds of the run.
  async function until(test, extraS) {
    await p.evaluate(async ([src, extra]) => {
      const f = new Function("A", "return (" + src + ")(A)"), frame = () => new Promise((r) => requestAnimationFrame(r));
      let n = 0;
      while (!f(LancarApp) && n++ < 30 * 600) { LancarApp.tick(1 / 30); await frame(); }
      for (let i = 0; i < extra * 30; i++) { LancarApp.tick(1 / 30); await frame(); }
      await frame(); await frame();
    }, [test.toString(), extraS || 0]);
  }
  const shot = async (name) => {
    await p.waitForTimeout(250);
    await p.screenshot({ path: `${out}/${name}.png` });
    console.log(name, "|", await p.evaluate(() => LancarApp.sim.state().t.slice(11, 19) + " | " + document.querySelector('#tour [data-t="title"]').textContent));
  };
  const sheet = async (key, name) => { await p.evaluate((k) => LancarSheets.show(k), key); await p.waitForTimeout(600); await shot(name); };

  const hhmm = () => p.evaluate(() => LancarApp.sim.state().t.slice(11, 16));
  await until((A) => A.now() >= 6 * 3600 + 51 * 60, 0);                             await shot("6-closed-zone");   // Seating B closed: 26 °C eco, lights dimmed
  await until((A) => A.dash.records().some((r) => r.status === "on_it"), 2);       await shot("2-alert");         // the counter pauses: Aina is on her way to the tables
  await until((A) => A.dash.records().length >= 2 && A.dash.records()[1].status === "on_it", 2.5); await shot("3-everyone-helps"); // the second alert: who actually went
  await until((A) => A.dash.feed() === "lost", 1.5);                               await shot("4-feed-lost");
  await until((A) => !A.tour.running() || A.pace().speed === 0, 1);                await shot("1-result");
  await sheet("results", "5-results");
  await sheet("g5", "7-why-5g");
  await sheet("forecast", "8-forecast");
  await sheet("day", "9-the-day");
  await sheet("how", "10-how-it-works");
  await p.evaluate(() => { LancarSheets.close(); LancarCamView.showAll(); }); await p.waitForTimeout(600); await shot("11-all-cameras");
  console.log("lost shown / tile:", JSON.stringify(await p.evaluate(() => [LancarTwin.current.lostShown(), LancarApp.sim.metrics().lost])), "errors:", JSON.stringify(errors));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
