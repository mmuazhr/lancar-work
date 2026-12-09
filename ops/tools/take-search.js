// Looks for a morning that tells the guided run's story: for each seed and rush time, lists the
// alerts before the rush and in the 15 simulated minutes after it. Same path as the page takes.
// Usage: node ops/tools/take-search.js 1-40 08:21,08:22,08:24
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const [a, b] = (process.argv[2] || "1-20").split("-").map(Number);
const rushes = (process.argv[3] || "08:22").split(",");
const base = "http://127.0.0.1:8137/web/";
const jobs = [];
for (let s = a; s <= b; s++) for (const r of rushes) jobs.push([s, r]);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  async function one([seed, rush]) {
    const p = await ctx.newPage();
    await p.goto(base + "?tour=1&manual=1&seed=" + seed);
    await p.waitForFunction(() => window.LancarApp && LancarApp.tour);
    const r = await p.evaluate(([rush, TAP]) => {
      const A = LancarApp, C = LancarTour.CUES;
      C.length = 0;
      C.push({ at: "06:21", speed: 20 }, { at: rush, run: (c) => c.sim.scenario("rush") }, { after: 20 * 60, end: true });
      let n = 0; const marks = {}; const R = (rush.split(":")[0] * 3600 + rush.split(":")[1] * 60);
      const notices = [];
      A.bus.subscribe("notice", (x) => notices.push(x.t.slice(11, 19)));
      if (TAP === 20) A.dash.hasPhone = () => true;
      while (A.tour.running() && n++ < 30 * 900) { A.tick(1 / 30); if (TAP < 8) { const w = A.dash.records().find((x) => x.status === 'waiting'); if (w && A.now() - w.sent_s >= TAP) A.dash.tapOnIt('demo'); } const m = Math.floor((A.now() - R) / 60); if (m >= 6 && m % 3 === 0 && !marks[m]) marks[m] = A.shadow.metrics().lost + ">" + A.sim.metrics().lost; }
      return {
        recs: A.dash.records().map((r) => ({ t: r.alert.t.slice(11, 19), type: r.alert.type, zone: r.alert.zone, to: r.alert.to, st: r.status, went: r.dispatched_to, out: r.outcome, why: r.alert.why })),
        notices, marks, live: A.sim.metrics(), base: A.shadow.metrics(), end: A.sim.state().t.slice(11, 19)
      };
    }, [rush, +(process.env.TAP || 8)]);
    await p.close();
    const post = r.recs.filter((x) => x.t >= rush), pre = r.recs.filter((x) => x.t < rush);
    const f = (x) => `${x.t} ${x.type === "take_orders" ? "ORDERS" : "tables:" + x.zone.slice(-1)}>${x.to}${x.went && x.went !== x.to ? "(" + x.went + ")" : ""}${x.out ? " [" + x.out + "]" : x.st === "on_it" ? "" : " <" + x.st + ">"}`;
    const d = (k) => `${r.base[k]}→${r.live[k]}`;
    return `seed ${String(seed).padStart(2)} rush ${rush} | pre ${pre.length}: ${pre.map((x) => x.t.slice(0, 5) + (x.type === "take_orders" ? "O" : "T") + x.to[0]).join(" ")} | lost ${d("lost")} served ${d("served")} walk ${d("walkouts")} | lost by min ${Object.keys(r.marks).map((k) => k + ":" + r.marks[k]).join(" ")} | notices ${r.notices.join(",")}\n      ${post.map(f).join("\n      ")}`;
  }
  const out = [];
  let i = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < jobs.length) { const j = i++; out[j] = await one(jobs[j]); } }));
  console.log(out.join("\n"));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
