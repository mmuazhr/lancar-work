/* Plays the guided run on the first page (web/classic.html) and on the main page (web/index.html) and compares what the engine did.
   node ops/tools/parity.js [base-url] */
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const BASE = (process.argv[2] || "").startsWith("http") ? process.argv[2] : "http://127.0.0.1:8137/web/";
async function run(browser, url) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errors = [], bad = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("response", (r) => { if (r.status() >= 400) bad.push(r.status() + " " + r.url()); });
  await page.goto(url + "?tour=1&manual=1"); if (!/classic\.html|index\.html/.test(page.url())) throw new Error("landed on " + page.url());
  await page.waitForFunction(() => window.LancarApp && LancarApp.tour);
  const out = await page.evaluate(() => {
    const A = LancarApp; let f = 0, cut = null, back = null, captions = [], lastTitle = "";
    A.bus.subscribe("feed-health", (h) => { if (h.feed === "lost" && cut == null) cut = A.now(); if (h.feed === "fresh" && cut != null && back == null) back = A.now(); });
    const title = () => { const n = document.querySelector('#tour [data-t="title"]'); return n ? n.textContent : ""; };
    while (A.tour.running() && f < 30 * 600) {
      A.tick(1 / 30); f++;
      const t = title(); if (t && t !== lastTitle) { captions.push((f / 30).toFixed(1) + "s " + t + " | " + document.querySelector('#tour [data-t="say"]').textContent); lastTitle = t; }
    }
    const pick = (m) => ({ lost: m.lost, turned_away: m.turned_away, walkouts: m.walkouts, served: m.served, wait: m.wait_min_avg, drink: m.drink_min_avg, dirty: m.dirty_table_min, kwh: m.kwh, kwh_base: m.kwh_baseline });
    return {
      seconds: +(f / 30).toFixed(1), end_now: A.now(), feed_lost_at: cut, feed_back_at: back,
      records: A.dash.records().map((r) => [r.alert.t.slice(11, 19), r.alert.type, r.alert.zone, r.alert.to, r.status, r.dispatched_to, r.ack_s, r.outcome].join(" | ")),
      log: A.dash.log().map((r) => r.kind + " " + (r.t || r.alert.t).slice(11, 19) + " " + (r.what || r.alert.type) + " " + (r.outcome || "")),
      live: pick(A.sim.metrics()), base: pick(A.shadow.metrics()), energy: A.energy.totals(), compared: (function (c) { return { live: pick(c.live), base: pick(c.base) }; })(A.dash.compared()),
      captions: captions
    };
  });
  out.errors = errors; out.bad = bad;
  await page.close();
  return out;
}
(async () => {
  const b = await chromium.launch();
  const a = await run(b, BASE + "classic.html"), n = await run(b, BASE + "index.html");
  await b.close();
  const keys = ["end_now", "feed_lost_at", "feed_back_at", "records", "log", "live", "base", "energy"];
  let same = true;
  keys.forEach((k) => { const ok = JSON.stringify(a[k]) === JSON.stringify(n[k]); if (!ok) same = false; console.log((ok ? "same  " : "DIFF  ") + k); if (!ok) console.log("  classic:", JSON.stringify(a[k]), "\n  next:   ", JSON.stringify(n[k])); });
  console.log("classic:", a.seconds + " s,", a.captions.length, "captions, errors", JSON.stringify(a.errors), "bad", JSON.stringify(a.bad));
  console.log("next:   ", n.seconds + " s,", n.captions.length, "captions, errors", JSON.stringify(n.errors), "bad", JSON.stringify(n.bad));
  console.log(JSON.stringify({ records: n.records, log: n.log, live: n.live, base: n.base, energy: n.energy, compared: n.compared, end_now: n.end_now, cut: n.feed_lost_at, back: n.feed_back_at }, null, 1));
  if (process.argv.includes("--captions")) console.log(n.captions.join("\n"));
  process.exit(same && !n.errors.length && !n.bad.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
