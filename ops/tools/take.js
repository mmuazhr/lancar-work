// Runs the guided run with the page's clock stopped, and prints what happened and when.
// Usage: node ops/tools/take.js [seeds, e.g. 7,3,12] [rush HH:MM] [baseUrl]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const seeds = process.argv[2] ? process.argv[2].split(",").map(Number) : [null]; // no seed: the run the public sees
const rush = process.argv[3] || "";
const base = process.argv[4] || "http://127.0.0.1:8137/web/";
const verbose = process.env.V === "1";
(async () => {
  const browser = await chromium.launch();
  for (const seed of seeds) {
    const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "?tour=1&manual=1" + (seed === null ? "" : "&seed=" + seed));
    await p.waitForFunction(() => window.LancarApp && LancarApp.tour);
    if (process.env.REAL === "1") {
      // The same run on the wall clock, as a visitor sees it: only the timeline is collected.
      const p2 = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
      p2.on("pageerror", (e) => errors.push(e.message));
      await p2.goto(base + "?tour=1" + (seed === null ? "" : "&seed=" + seed));
      await p2.waitForFunction(() => window.LancarApp && LancarApp.tour);
      await p2.evaluate(() => {
        window.__t0 = performance.now(); window.__caps = []; let last = "";
        const el = document.querySelector('#tour [data-t="title"]');
        window.__iv = setInterval(() => { if (el.textContent !== last) { last = el.textContent; window.__caps.push([+((performance.now() - window.__t0) / 1000).toFixed(1), LancarApp.sim.state().t.slice(11, 19), last]); } if (!LancarApp.tour.running() && !window.__end) window.__end = +((performance.now() - window.__t0) / 1000).toFixed(1); }, 20);
      });
      await p2.waitForFunction(() => window.__end, null, { timeout: 240000 });
      const real = await p2.evaluate(() => ({ caps: window.__caps, end: window.__end, recs: LancarApp.dash.records().map((r) => [r.alert.id, r.alert.type, r.alert.zone, r.alert.to, r.alert.t.slice(11, 19), r.status, r.dispatched_to, r.outcome]), live: LancarApp.sim.metrics(), base: LancarApp.shadow.metrics() }));
      console.log(`\n== seed ${seed} on the real clock: ${real.end}s`);
      real.caps.forEach((c) => console.log(`  [${String(c[0]).padStart(5)}s ${c[1]}] ${c[2]}`));
      console.log("REALJSON " + JSON.stringify({ caps: real.caps.map((c) => [c[1], c[2]]), recs: real.recs, lost: [real.live.lost, real.base.lost] }));
      await p2.close();
    }
    const r = await p.evaluate((rushAt) => {
      const A = LancarApp, FPS = 30, out = { captions: [], events: [] };
      
      const clock = () => A.sim.state().t.slice(11, 19);
      let lastTitle = "", seen = {}, frames = 0, logN = 0;
      out.energy = [];
      A.bus.subscribe("energy-action", (a) => out.energy.push(clock() + " " + a.zone + " " + a.action + " | " + a.reason));
      const titleEl = document.querySelector('#tour [data-t="title"]'), sayEl = document.querySelector('#tour [data-t="say"]');
      while (A.tour.running() && frames < FPS * 400) {
        A.tick(1 / FPS); frames++;
        const real = +(frames / FPS).toFixed(1);
        if (titleEl.textContent !== lastTitle) { lastTitle = titleEl.textContent; out.captions.push({ real, sim: clock(), title: lastTitle, say: sayEl.textContent }); }
        const log = A.dash.log();
        log.forEach((row, i) => {
          const a = row.alert, key = (a ? a.id : row.kind + row.t);
          const st = a ? row.status + "|" + (row.dispatched_to || "") + "|" + (row.outcome || "") : (row.outcome || "");
          if (seen[key] !== st) {
            seen[key] = st;
            out.events.push({ real, sim: clock(), what: a ? a.type + " " + a.zone + " to " + a.to : row.what, status: a ? row.status : "", went: a ? row.dispatched_to : "", via: a ? row.via : "", outcome: row.outcome || "", why: a ? a.why + " | " + (a.who_why || "") : row.why });
          }
        });
      }
      out.real_s = +(frames / FPS).toFixed(1);
      out.end = clock();
      out.live = A.sim.metrics(); out.base = A.shadow.metrics();
      out.records = A.dash.records().map((r) => [r.alert.id, r.alert.type, r.alert.zone, r.alert.to, r.alert.t.slice(11, 19), r.status, r.dispatched_to, r.outcome]);
      return out;
    }, rush);
    const pick = (m) => ["served", "turned_away", "walkouts", "lost", "dirty_table_min", "kwh"].map((k) => k + "=" + (typeof m[k] === "number" ? Math.round(m[k] * 10) / 10 : m[k])).join(" ");
    console.log(`\n== seed ${seed}: ${r.real_s}s real, ends ${r.end}, errors ${errors.length}`);
    console.log("  live:", pick(r.live)); console.log("  base:", pick(r.base));
    r.captions.forEach((c) => console.log(`  [${String(c.real).padStart(5)}s ${c.sim}] ${c.title}` + (verbose ? "\n        " + c.say : "")));
    r.events.forEach((e) => console.log(`    (${String(e.real).padStart(5)}s ${e.sim}) ${e.what} ${e.status} ${e.went ? "-> " + e.went : ""} ${e.outcome}` + (verbose ? "\n        " + e.why : "")));
    if (verbose) r.energy.forEach((e) => console.log("    energy " + e));
    // The gate: every caption stays up long enough to read, and the run is a sensible length.
    const MIN_S = 4;
    r.captions.forEach((c, i) => { const next = i + 1 < r.captions.length ? r.captions[i + 1].real : r.real_s + 99; if (next - c.real < MIN_S) { console.log(`  FAIL caption "${c.title}" was up for ${(next - c.real).toFixed(1)} s`); process.exitCode = 1; } });
    if (r.captions.length < 11) { console.log(`  FAIL only ${r.captions.length} captions shown`); process.exitCode = 1; }
    if (errors.length) { console.log("  FAIL page errors: " + errors.join("; ")); process.exitCode = 1; }
    console.log("MANUALJSON " + JSON.stringify({ caps: r.captions.map((c) => [c.sim, c.title]), recs: r.records, lost: [r.live.lost, r.base.lost] }));
    if (process.env.JSON_OUT) console.log("JSON " + JSON.stringify({ seed, records: r.records, live: r.live, base: r.base, real_s: r.real_s, end: r.end }));
    await p.close();
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
