// Moving work and hands across time: the floater's hours moved earlier when a rush is forecast, and
// app orders promised a later pick-up when the bar is overloaded. Mornings 5001 to 5300 only, paired:
// every arm sees the same customers, the same morning type and the same forecast on each morning.
// Every arm runs with pauseUnattended (a drink with nobody making it stands still), countOpenWaits
// (customers still waiting at the end count with their wait so far) and extraMetrics.
// Run from the repo root: node web/tests/probe-timeshift.js [path/to/rows.json]
// Prints the tables; with a path, also writes every morning's row there (never into results/).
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

const SEEDS = Array.from({ length: 300 }, (_, i) => 5001 + i);
const LOST_MAX = 7;
const DOOR_WINS = 200;
const forecast = JSON.parse(fs.readFileSync(path.join(root, "web", "data", "forecast.json"), "utf8"));
const rateCurve = forecast.rows.filter((r) => r.date === "2026-12-09" && r.scenario === "base");
const BASE = { minutes: 180, plan: false, ackDelayS: 8, rateCurve, rounds: true, onlineShare: 0.33, extraMetrics: true, pauseUnattended: true, countOpenWaits: true };
const USUAL_START = 50;   // the floater's usual start, minutes into the run
const ALWAYS_EARLY = 30;  // a crew that always brings the floater in at minute 30

// ---------- the morning and the forecast ----------
// Morning type, from the seed alone: one stream of its own per morning (not one the simulator uses),
// six draws in a fixed order whatever the branch, so every arm and every hit rate sees the same draws.
//   u1 < 0.75: a rush morning, the surge starting at minute 20 + floor(u2 * 81) (20 to 100 inclusive);
//   otherwise a morning with no surge.
// Forecast model (an assumption, not measured): on a rush morning the forecast flags the rush when
// u3 < hit (so a higher hit rate flags every morning a lower one does, plus more), and puts its start
// at the true start + (-10 + floor(u4 * 21)) minutes (an error of -10 to +10, whole minutes). On a
// morning with no surge it raises a false alarm when u5 < 0.2, at minute 20 + floor(u6 * 81).
// Flagged at minute T: the floater starts at min(50, max(0, T - 10)); not flagged: at 50.
const FALSE_ALARM = 0.2;
function morningOf(seed) {
  const r = ctx.LancarRng.create((seed ^ 0x3C6EF372) >>> 0);
  const u = [r(), r(), r(), r(), r(), r()];
  const rush = u[0] < 0.75;
  return { seed, rush, surgeStartMin: rush ? 20 + Math.floor(u[1] * 81) : null, u };
}
function forecastStart(mo, hit) {
  const u = mo.u;
  let flagAt = null;
  if (mo.rush) { if (u[2] < hit) flagAt = mo.surgeStartMin - 10 + Math.floor(u[3] * 21); }
  else if (u[4] < FALSE_ALARM) flagAt = 20 + Math.floor(u[5] * 81);
  return flagAt === null ? USUAL_START : Math.min(USUAL_START, Math.max(0, flagAt - 10));
}
const MORNINGS = SEEDS.map(morningOf);

// ---------- arms ----------
// Table rule "picky": send someone only with 2 or more dirty tables in the zone and 2 or more people
// standing; with a short queue (4 or fewer) the floater first if the bar owes fewer than 3 drinks,
// otherwise the till first, then the other, then a barista; with a longer queue the floater, then a
// barista. Whatever is not on offer is skipped; nothing on offer: wait.
function picky(seen, options) {
  if (!(seen.dirty >= 2 && seen.standing >= 2)) return "wait";
  const order = seen.queue <= 4 ? (seen.drinks < 3 ? ["floater", "till", "bar"] : ["till", "floater", "bar"]) : ["floater", "bar"];
  for (const who of order) if (options.indexOf(who) >= 0) return who;
  return "wait";
}
const RULES = { live: { alerts: true, tillSpareAt: ctx.LancarRules.TILL_SPARE_AT }, ff: { alerts: true }, picky: { alerts: true, decide: picky } };
const PACING = { p0: null, p5: { owed: 5 }, p3: { owed: 3 } };
const HIT = 0.76;

// An arm: fixed options, plus how the floater's start is chosen ("usual", "always30" or a hit rate).
const ARMS = {};
const LANCAR = [];
ARMS.C0 = { opts: { alerts: false }, floater: "usual", label: "crew, no system" };
ARMS.C1 = { opts: { alerts: false }, floater: "always30", label: "crew, floater always at 30" };
ARMS.C2 = { opts: { alerts: false }, floater: HIT, label: "crew, floater from forecast" };
ARMS.C3 = { opts: { alerts: false, roundsAlways: true }, floater: "usual", label: "stricter crew" };
ARMS.C4 = { opts: { alerts: false, roundsAlways: true }, floater: "always30", label: "stricter crew, floater at 30" };
for (const rule of Object.keys(RULES)) for (const fl of ["f50", "fc"]) for (const pk of Object.keys(PACING)) {
  const id = rule + "_" + fl + "_" + pk;
  ARMS[id] = { opts: Object.assign({}, RULES[rule], PACING[pk] ? { appPacing: PACING[pk] } : {}), floater: fl === "f50" ? "usual" : HIT };
  LANCAR.push(id);
}
for (const h of [0, 0.5, 1]) {
  const id = "picky_fc_p5_hit" + Math.round(h * 100);
  ARMS[id] = { opts: Object.assign({}, RULES.picky, { appPacing: { owed: 5 } }), floater: h };
  LANCAR.push(id);
}
ARMS.picky_fc_p5_stub50 = { opts: Object.assign({}, RULES.picky, { appPacing: { owed: 5, stubbornShare: 0.5 } }), floater: HIT };
LANCAR.push("picky_fc_p5_stub50");
// Separates the causes: no table alerts, but the forecast floater and the app's pacing.
ARMS.noalerts_fc_p5 = { opts: { alerts: false, appPacing: { owed: 5 } }, floater: HIT };
LANCAR.push("noalerts_fc_p5");
const PICKY6 = LANCAR.filter((id) => /^picky_(f50|fc)_p[035]$/.test(id));

function floaterStart(arm, mo) {
  if (arm.floater === "usual") return USUAL_START;
  if (arm.floater === "always30") return ALWAYS_EARLY;
  return forecastStart(mo, arm.floater);
}

const r1 = (x) => Math.round(x * 10) / 10;
function runArm(id) {
  const arm = ARMS[id];
  return MORNINGS.map((mo) => {
    const fs0 = floaterStart(arm, mo);
    const opts = Object.assign({ seed: mo.seed }, BASE, arm.opts, { floaterStartMin: fs0 },
      mo.rush ? { scenario: "rush", surgeStartMin: mo.surgeStartMin } : { scenario: undefined });
    const m = ctx.LancarRuns.runOne(opts);
    const walk = m.served - m.app_served, app = m.app_served;
    // door = queue wait + order to drink for walk-ins. The 45 to 75 s spent ordering at the till is in
    // neither average; it is the same customers and the same till times in every arm.
    const door = r1(m.wait_min_avg + m.drink_min_avg);
    return {
      seed: mo.seed, rush: mo.rush, surge_start_min: mo.surgeStartMin, floater_start_min: fs0,
      lost: m.lost, order: m.wait_min_avg, drink: m.drink_min_avg, door,
      app_in: m.app_wait_min_avg, app_o2d: m.app_total_min_avg, on_time: m.app_on_time_share, pushed: m.pickup_pushed_min,
      // customer-weighted: walk-ins by served - app_served, app customers by app_served
      pool_o2d: r1((door * walk + m.app_total_min_avg * app) / (walk + app)),
      pool_in: r1((door * walk + m.app_wait_min_avg * app) / (walk + app)),
      stand: m.standing_min, served: m.served, open_walkin: m.open_walkin, open_app: m.open_app
    };
  });
}

const t0 = Date.now();
const rows = {};
for (const id of Object.keys(ARMS)) rows[id] = runArm(id);
const secs = Math.round((Date.now() - t0) / 1000);

// ---------- summaries ----------
function quantile(sorted, q) { const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos); return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo); }
function median(v) { v = v.filter((x) => x != null); return v.length ? Math.round(quantile(v.slice().sort((a, b) => a - b), 0.5) * 1000) / 1000 : null; }
function mean(v) { v = v.filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 1000) / 1000 : null; }
const COLS = [
  ["lost", "lost"], ["order", "order"], ["drink", "drink"], ["door", "door"], ["app_in", "appIn"], ["app_o2d", "appO2D"],
  ["on_time", "onTime"], ["pushed", "pushed"], ["pool_o2d", "poolO2D"], ["pool_in", "poolIn"], ["stand", "stand"],
  ["served", "served"], ["open_walkin", "openW"], ["open_app", "openA"], ["floater_start_min", "flStart"]
];
const ids = Object.keys(ARMS);
const w = Math.max(...ids.map((id) => id.length)) + 1;
const fmt = (x) => (x == null ? "-" : String(Math.round(x * 100) / 100)).padStart(8);
function table(title, fn, list) {
  console.log("\n" + title);
  console.log("arm".padEnd(w) + COLS.map(([, h]) => h.padStart(8)).join(""));
  for (const id of list) console.log(id.padEnd(w) + COLS.map(([k]) => fmt(fn(rows[id].map((r) => r[k])))).join(""));
}

const nRush = MORNINGS.filter((m) => m.rush).length;
console.log("Mornings 5001 to 5300 (" + SEEDS.length + "): " + nRush + " rush, " + (SEEDS.length - nRush) + " with no surge. App share 0.33, 180 minutes, forecast.json 2026-12-09 base.");
console.log("Every arm: pauseUnattended, countOpenWaits, extraMetrics. Minutes unless noted; onTime is a share; lost and served are customers.");
const flagged = (hit) => MORNINGS.filter((m) => forecastStart(m, hit) < USUAL_START).length;
console.log("Forecast (assumed model): floater moved earlier on " + flagged(HIT) + " mornings at hit " + HIT + " (" + MORNINGS.filter((m) => !m.rush && forecastStart(m, HIT) < USUAL_START).length + " of them false alarms); at hit 0: " + flagged(0) + ", 0.5: " + flagged(0.5) + ", 1.0: " + flagged(1) + ".");
console.log("Run time " + secs + " s.");
table("MEDIANS", median, ids);
table("MEANS", mean, ids);

// The comparator: whichever of C0 and C1 has the lower median walk-in door; C0 on a tie.
const comparator = median(rows.C1.map((r) => r.door)) < median(rows.C0.map((r) => r.door)) ? "C1" : "C0";
console.log("\nCOMPARATOR: " + comparator + " (lower median door of C0 " + median(rows.C0.map((r) => r.door)) + " and C1 " + median(rows.C1.map((r) => r.door)) + "; C0 on a tie)");

const PAIRED = [["door", "door"], ["app_in", "appIn"], ["pool_in", "poolIn"], ["pool_o2d", "poolO2D"], ["lost", "lost"]];
// lower / higher / same on paired mornings, and the median of (arm - reference) per morning
function paired(id, ref, keep) {
  const a = rows[id], b = rows[ref], idx = a.map((_, i) => i).filter((i) => !keep || keep(a[i]));
  return PAIRED.map(([k, h]) => {
    let lo = 0, hi = 0, same = 0;
    const d = idx.map((i) => { const x = r1(a[i][k] - b[i][k]); if (x < 0) lo++; else if (x > 0) hi++; else same++; return x; });
    return h + " " + lo + "/" + hi + "/" + same + " " + (median(d) >= 0 ? "+" : "") + median(d);
  }).join(" | ") + "  (n=" + idx.length + ")";
}
const pw = w + 9;
console.log("\nPAIRED, all 300 mornings. Per measure: mornings lower/higher/same than the reference, then the median per-morning difference (arm minus reference).");
for (const id of LANCAR) for (const ref of [comparator, "C0"].filter((x, i, l) => l.indexOf(x) === i)) console.log((id + " vs " + ref).padEnd(pw) + paired(id, ref));
console.log("\nPAIRED, the six picky arms, rush mornings and no-surge mornings apart.");
for (const [name, keep] of [["rush", (r) => r.rush], ["no surge", (r) => !r.rush]]) {
  console.log("-- " + name);
  for (const id of PICKY6) for (const ref of [comparator, "C0"].filter((x, i, l) => l.indexOf(x) === i)) console.log((id + " vs " + ref).padEnd(pw) + paired(id, ref, keep));
}

// ---------- the questions ----------
const Q = [
  ["doorMed", "median door below the comparator's", (id) => median(rows[id].map((r) => r.door)) < median(rows[comparator].map((r) => r.door))],
  ["door200", "door lower on at least " + DOOR_WINS + " of 300 mornings", (id) => rows[id].filter((r, i) => r.door < rows[comparator][i].door).length >= DOOR_WINS],
  ["appInOK", "median app in-shop wait not above the comparator's", (id) => median(rows[id].map((r) => r.app_in)) <= median(rows[comparator].map((r) => r.app_in))],
  ["lost<=7", "median lost <= " + LOST_MAX, (id) => median(rows[id].map((r) => r.lost)) <= LOST_MAX],
  ["appO2DOK", "median app order-to-drink not above the comparator's", (id) => median(rows[id].map((r) => r.app_o2d)) <= median(rows[comparator].map((r) => r.app_o2d))]
];
console.log("\nANSWERS against the comparator (" + comparator + "):");
Q.forEach(([h, text]) => console.log("  " + h.padEnd(9) + text));
console.log("arm".padEnd(w) + Q.map(([h]) => h.padStart(10)).join("") + "   all");
for (const id of LANCAR) {
  const ans = Q.map(([, , f]) => f(id));
  console.log(id.padEnd(w) + ans.map((x) => (x ? "yes" : "no").padStart(10)).join("") + "   " + (ans.every(Boolean) ? "YES" : "no"));
}

const out = process.argv[2];
if (out) {
  const armsOut = {};
  for (const id of ids) armsOut[id] = Object.assign({}, ARMS[id], { opts: Object.assign({}, ARMS[id].opts, ARMS[id].opts.decide ? { decide: "picky" } : {}) });
  fs.writeFileSync(out, JSON.stringify({ seeds: [SEEDS[0], SEEDS[SEEDS.length - 1]], base: Object.assign({}, BASE, { rateCurve: "forecast.json 2026-12-09 base" }),
    mornings: MORNINGS.map((m) => ({ seed: m.seed, rush: m.rush, surge_start_min: m.surgeStartMin })), comparator, arms: armsOut, rows }) + "\n");
  console.log("wrote " + out);
}
