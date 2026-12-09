// The rush morning with app orders, run with each bar and counter switch (see the top of web/js/sim.js)
// alone and in combination, paired on the same customers (mornings 1 to 30 only). Asks one question:
// does any setting get a walk-in customer from joining the queue to drink in hand faster than the
// best crew without Lancar, while losing 7 or fewer customers and without making app customers wait
// longer from ordering to drink?
// Run from the repo root: node web/tests/probe-levers.js [path/to/rows.json]
// Prints the table; with a path, also writes every morning's row there (never into results/).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..", "..");
const ctx = { console, Math, Date, JSON };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["rng.js", "bus.js", "sim.js", "rules.js", "link.js", "runs.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, "web", "js", f), "utf8"), ctx, { filename: f });
}

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1);
const LOST_MAX = 7;
const forecast = JSON.parse(fs.readFileSync(path.join(root, "web", "data", "forecast.json"), "utf8"));
const rateCurve = forecast.rows.filter((r) => r.date === "2026-12-09" && r.scenario === "base");
const BASE = { minutes: 180, scenario: "rush", plan: false, ackDelayS: 8, rateCurve, rounds: true, onlineShare: 0.33, totals: true, extraMetrics: true };
const TILL = ctx.LancarRules.TILL_SPARE_AT;

function quantile(sorted, q) { const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos); return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo); }
function median(v) { return Math.round(quantile(v.slice().sort((a, b) => a - b), 0.5) * 100) / 100; }

function run(arm) {
  return SEEDS.map((seed) => {
    const m = ctx.LancarRuns.runOne(Object.assign({ seed }, BASE, arm));
    m.seed = seed;
    m.door_min = Math.round((m.wait_min_avg + m.drink_min_avg) * 10) / 10; // walk-in: joining the queue to drink in hand
    m.app_unserved = m.app_orders - m.app_served;
    return m;
  });
}

const COLS = [
  ["lost", "lost"], ["wait_min_avg", "order"], ["drink_min_avg", "drink"], ["door_min", "door"],
  ["app_wait_min_avg", "appIn"], ["app_total_min_avg", "appTot"], ["pickup_pushed_min", "pushed"],
  ["standing_min", "stand"], ["dirty_table_min", "dirty"], ["served", "served"], ["app_unserved", "appUns"], ["alerts", "alerts"]
];
const arms = {}, rows = {};
function add(id, arm) { arms[id] = arm; rows[id] = run(arm); }
function summary(id) { const s = {}; COLS.forEach(([k]) => { s[k] = median(rows[id].map((m) => m[k] || 0)); }); return s; }

// Crews without Lancar.
const A1 = { alerts: false };
add("A1_same_crew", A1);
add("A2_till_helps", Object.assign({}, A1, { tillHelpsBar: true }));
add("A3_till_lanes4", Object.assign({}, A1, { tillHelpsBar: true, barLanes: { inStore: 4 } }));
add("A4_rounds_till_lanes4", { alerts: false, roundsAlways: true, tillHelpsBar: true, barLanes: { inStore: 4 } });
const fairId = ["A1_same_crew", "A2_till_helps", "A3_till_lanes4"].reduce((best, id) => (summary(id).door_min < summary(best).door_min ? id : best));

// Lancar today, and with the floater always sent first.
const L = { L0: { alerts: true, tillSpareAt: TILL }, L0f: { alerts: true } };
Object.keys(L).forEach((lid) => {
  add(lid, L[lid]);
  [2, 3, 4, 6].forEach((n) => add(lid + "_lanes" + n, Object.assign({}, L[lid], { barLanes: { inStore: n } })));
  [3, 5, 8].forEach((k) => add(lid + "_pace" + k, Object.assign({}, L[lid], { appPacing: { owed: k } })));
  add(lid + "_till", Object.assign({}, L[lid], { tillHelpsBar: true }));
  [40, 30].forEach((x) => add(lid + "_floater" + x, Object.assign({}, L[lid], { floaterStartMin: x })));
});
// Lanes by pacing, with the till person helping.
const grid = [];
Object.keys(L).forEach((lid) => [2, 3, 4, 6].forEach((n) => [3, 5, 8].forEach((k) => {
  const id = lid + "_till_lanes" + n + "_pace" + k;
  add(id, Object.assign({}, L[lid], { tillHelpsBar: true, barLanes: { inStore: n }, appPacing: { owed: k } }));
  grid.push(id);
})));

const fair = summary(fairId);
// Meets the owner's goal against the fair crew on medians.
function meets(s) { return s.door_min < fair.door_min && s.lost <= LOST_MAX && s.app_total_min_avg <= fair.app_total_min_avg; }
// The best combination: the lowest door-to-drink among those meeting the goal; failing that, among
// those losing 7 or fewer; failing that, overall.
function bestOf(ids) {
  const pools = [ids.filter((id) => meets(summary(id))), ids.filter((id) => summary(id).lost <= LOST_MAX), ids];
  const pool = pools.find((p) => p.length);
  return pool.reduce((b, id) => (summary(id).door_min < summary(b).door_min ? id : b));
}
const bestGrid = bestOf(grid);
add(bestGrid + "_stubborn50", Object.assign({}, arms[bestGrid], { appPacing: Object.assign({}, arms[bestGrid].appPacing, { stubbornShare: 0.5 }) }));
add(bestGrid + "_no_alerts", Object.assign({}, arms[bestGrid], { alerts: false, tillSpareAt: undefined }));

// Print.
const ids = Object.keys(rows);
const w = Math.max(...ids.map((id) => id.length)) + 1;
console.log("Mornings 1 to 30, rush, app share 0.33. Medians. door = order + drink (walk-ins). beatFair = mornings with door below the fair crew's.");
console.log("FAIR CREW: " + fairId);
console.log("arm".padEnd(w) + COLS.map(([, h]) => h.padStart(7)).join("") + "beatFair".padStart(9) + "  goal");
ids.forEach((id) => {
  const s = summary(id);
  const beat = rows[id].filter((m, i) => m.door_min < rows[fairId][i].door_min).length;
  console.log(id.padEnd(w) + COLS.map(([k]) => String(s[k]).padStart(7)).join("") + String(beat).padStart(9) + "  " + (id === fairId ? "fair" : meets(s) ? "YES" : "-"));
});
const winners = ids.filter((id) => id !== fairId && meets(summary(id)));
const best = bestOf(ids.filter((id) => id !== fairId));
console.log("\nAny setting with door below the fair crew's, lost <= " + LOST_MAX + ", and app order-to-drink no longer than the fair crew's? " + (winners.length ? "YES (" + winners.length + ": " + winners.join(", ") + ")" : "NO"));
console.log("Best arm: " + best + " (" + (meets(summary(best)) ? "meets the goal" : "lowest door among those that come closest") + ")");
[fairId, best].forEach((id) => console.log("  " + id.padEnd(w) + JSON.stringify(summary(id))));

const out = process.argv[2];
if (out) {
  fs.writeFileSync(out, JSON.stringify({ seeds: SEEDS, base: Object.assign({}, BASE, { rateCurve: "forecast.json 2026-12-09 base" }), fair_crew: fairId, arms, rows }, null, 1) + "\n");
  console.log("wrote " + out);
}
