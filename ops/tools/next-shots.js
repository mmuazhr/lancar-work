/* Screenshots of the main page at chosen moments of the guided run.
   node ops/tools/next-shots.js [width] [height] [prefix] */
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const W = +process.argv[2] || 1440, H = +process.argv[3] || 900, PRE = process.argv[4] || "a";
const OUT = __dirname + "/../shots/next/";
(async () => {
  const b = await chromium.launch();
  const page = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("response", (r) => { if (r.status() >= 400) errors.push(r.status() + " " + r.url()); });
  await page.goto("http://127.0.0.1:8137/web/?tour=1&manual=1");
  await page.waitForFunction(() => window.LancarApp && LancarApp.tour);
  const until = async (name, test, max) => {
    await page.evaluate(([src, max]) => { const t = new Function("A", "return (" + src + ")(A)"); let f = 0; while (!t(LancarApp) && f < max && LancarApp.tour.running()) { LancarApp.tick(1 / 30); f++; } }, [test.toString(), max || 30 * 200]);
    await page.waitForTimeout(200); await page.evaluate(() => LancarTwin.current.settle()); await page.waitForTimeout(500); // people are put where they were heading
    await page.screenshot({ path: OUT + PRE + "-" + name + ".png" });
    console.log(name, await page.evaluate(() => LancarApp.sim.state().t.slice(11, 19) + " scroll " + document.documentElement.scrollHeight + "/" + window.innerHeight));
  };
  await until("1-start", (A) => true);
  await until("2-rush", (A) => A.now() >= 8 * 3600 + 25 * 60);
  await until("3-alert", (A) => A.dash.records().some((r) => r.status === "waiting"));
  await until("4-onit", (A) => A.dash.records().some((r) => r.outcome));
  await until("5-second", (A) => A.dash.records().length > 1 && A.dash.records()[1].status === "on_it" && A.now() - A.dash.records()[1].ack_s > 60);
  await until("6-lost", (A) => A.dash.feed() === "lost");
  await until("7-end", (A) => false, 30 * 300);
  console.log("errors", JSON.stringify(errors));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
