// A fifth person on the floor against Lancar with four. Mornings 7001 to 7300 only, paired: every
// arm sees the same customers, the same morning type and the same forecast on each morning. The
// morning type and the forecast are drawn from the seed exactly as in probe-timeshift.js.
// Every arm runs with pauseUnattended, countOpenWaits and extraMetrics, like probe-timeshift.js.
// Run from the repo root: node web/tests/probe-crew-size.js [path/to/rows.json]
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

const SEEDS = Array.from({ length: 300 }, (_, i) => 7001 + i);
const WINS = 200;
const forecast = JSON.parse(fs.readFileSync(path.join(root, "web", "data", "forecast.json"), "utf8"));
const rateCurve = forecast.rows.filter((r) => r.date === "2026-12-09" && r.scenario === "base");
const BASE = { minutes: 180, plan: false, ackDelayS: 8, rateCurve, rounds: true, onlineShare: 0.33, extraMetrics: true, pauseUnattended: true, countOpenWaits: true, totals: true };
const MINUTES = 180;
const USUAL_START = 50;   // Ben's usual start, minutes into the run
const HOUR = [40, 100];   // the fifth person's hour when nothing is forecast
const HIT = 0.76;

// ---------- the morning and the forecast (as in probe-timeshift.js) ----------
// u1 < 0.75: a rush morning, the surge starting at minute 20 + floor(u2 * 81); otherwise no surge.
// Forecast model (an assumption, not measured): on a rush morning the rush is flagged when u3 < hit,
// at the true start + (-10 + floor(u4 * 21)) minutes; on a morning with no surge a false alarm is
// raised when u5 < 0.2, at minute 20 + floor(u6 * 81).
const FALSE_ALARM = 0.2;
function morningOf(seed) {
  const r = ctx.LancarRng.create((seed ^ 0x3C6EF372) >>> 0);
  const u = [r(), r(), r(), r(), r(), r()];
  const rush = u[0] < 0.75;
  return { seed, rush, surgeStartMin: rush ? 20 + Math.floor(u[1] * 81) : null, u };
}
// The minute the forecast flags a rush, or null.
function flagAt(mo, hit) {
  const u = mo.u;
  if (mo.rush) return u[2] < hit ? mo.surgeStartMin - 10 + Math.floor(u[3] * 21) : null;
  return u[4] < FALSE_ALARM ? 20 + Math.floor(u[5] * 81) : null;
}
// Ben's start from the forecast, as in probe-timeshift.js: flagged at T, min(50, max(0, T - 10)).
function benStart(mo) {
  const t = flagAt(mo, HIT);
  return t === null ? USUAL_START : Math.min(USUAL_START, Math.max(0, t - 10));
}
// Faiz's hours: full shift, the fixed hour, or one hour placed by the forecast (flagged at T:
// max(0, T - 5) for 60 minutes; not flagged: the fixed hour).
function faizHours(kind, mo) {
  if (kind === "full") return [0, MINUTES];
  if (kind === "hour") return HOUR;
  const t = flagAt(mo, HIT);
  if (t === null) return HOUR;
  const from = Math.max(0, t - 5);
  return [from, Math.min(MINUTES, from + 60)];
}
const MORNINGS = SEEDS.map(morningOf);

// ---------- arms ----------
// Table rule "picky", as in probe-timeshift.js.
function picky(seen, options) {
  if (!(seen.dirty >= 2 && seen.standing >= 2)) return "wait";
  const order = seen.queue <= 4 ? (seen.drinks < 3 ? ["floater", "till", "bar"] : ["till", "floater", "bar"]) : ["floater", "bar"];
  for (const who of order) if (options.indexOf(who) >= 0) return who;
  return "wait";
}
const LIVE = { alerts: true, tillSpareAt: 4 }, PICKY = { alerts: true, decide: picky };
// An arm: fixed options, Faiz's hours (none, "full", "hour" or "fc") and Ben's start ("usual" or "fc").
const ARMS = {
  C4: { opts: { alerts: false }, faiz: null },
  C4s: { opts: { alerts: false, roundsAlways: true }, faiz: null },
  C4o: { opts: { alerts: false, roundOrders: true }, faiz: null },
  C5full: { opts: { alerts: false }, faiz: "full" },
  C5hour: { opts: { alerts: false }, faiz: "hour" },
  C5fc: { opts: { alerts: false }, faiz: "fc" },
  C5full_s: { opts: { alerts: false, roundsAlways: true }, faiz: "full" },
  C5hour_s: { opts: { alerts: false, roundsAlways: true }, faiz: "hour" },
  C5fc_s: { opts: { alerts: false, roundsAlways: true }, faiz: "fc" },
  C5full_o: { opts: { alerts: false, roundOrders: true }, faiz: "full" },
  L4_live: { opts: LIVE, faiz: null },
  L5full_live: { opts: LIVE, faiz: "full" },
  L5hour_live: { opts: LIVE, faiz: "hour" },
  L5fc_live: { opts: LIVE, faiz: "fc" },
  L4_picky: { opts: PICKY, faiz: null },
  L5full_picky: { opts: PICKY, faiz: "full" },
  L5hour_picky: { opts: PICKY, faiz: "hour" },
  L5fc_picky: { opts: PICKY, faiz: "fc" },
  L4_picky_fc_p3: { opts: Object.assign({}, PICKY, { appPacing: { owed: 3 } }), faiz: null, ben: "fc" },
  L4_ff_fc_p3: { opts: { alerts: true, appPacing: { owed: 3 } }, faiz: null, ben: "fc" }
};
const ids = Object.keys(ARMS);
const LANCAR = ids.filter((id) => ARMS[id].opts.alerts);

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
// Minutes on shift within the run, for one person with hours [from, until).
const onShift = (from, until) => Math.max(0, Math.min(MINUTES, until) - Math.max(0, from));
function runArm(id) {
  const arm = ARMS[id];
  return MORNINGS.map((mo) => {
    const ben = arm.ben === "fc" ? benStart(mo) : USUAL_START;
    const fz = arm.faiz ? faizHours(arm.faiz, mo) : null;
    const opts = Object.assign({ seed: mo.seed }, BASE, arm.opts,
      arm.ben === "fc" ? { floaterStartMin: ben } : {},
      fz ? { extraCrew: [{ name: "Faiz", role: "floater", fromMin: fz[0], untilMin: fz[1] }] } : {},
      mo.rush ? { scenario: "rush", surgeStartMin: mo.surgeStartMin } : { scenario: undefined });
    const m = ctx.LancarRuns.runOne(opts), t = m.totals;
    // Ben: 130 minutes, wherever floaterStartMin puts them (shiftFloater keeps the paid time).
    const paid = 3 * MINUTES + (MINUTES - USUAL_START) + (fz ? onShift(fz[0], fz[1]) : 0);
    return {
      seed: mo.seed, rush: mo.rush, surge_start_min: mo.surgeStartMin, ben_start_min: ben, faiz: fz,
      lost: m.lost, turned_away: m.turned_away, walkouts: m.walkouts,
      order: m.wait_min_avg, drink: m.drink_min_avg, door: r1(m.wait_min_avg + m.drink_min_avg),
      app_in: m.app_wait_min_avg, app_o2d: m.app_total_min_avg, stand: m.standing_min,
      served: m.served, app_served: m.app_served, open_walkin: m.open_walkin, open_app: m.open_app, paid,
      // All in-shop waiting per drink served, from the simulator's own sums (served customers and
      // walk-ins who reached the till; waits still open at the end are not in these sums).
      in_shop: m.served ? r2((t.queue_min + t.drink_min + t.app_min + t.standing_min) / m.served) : null
    };
  });
}

const t0 = Date.now();
const rows = {};
for (const id of ids) rows[id] = runArm(id);
const secs = Math.round((Date.now() - t0) / 1000);

// ---------- summaries ----------
function quantile(sorted, q) { const pos = (sorted.length - 1) * q, lo = Math.floor(pos), hi = Math.ceil(pos); return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo); }
function median(v) { v = v.filter((x) => x != null); return v.length ? Math.round(quantile(v.slice().sort((a, b) => a - b), 0.5) * 1000) / 1000 : null; }
function mean(v) { v = v.filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length * 1000) / 1000 : null; }
const COLS = [
  ["lost", "lost"], ["turned_away", "turned"], ["walkouts", "walkout"], ["order", "order"], ["drink", "drink"], ["door", "door"],
  ["app_in", "appIn"], ["app_o2d", "appO2D"], ["stand", "stand"], ["served", "served"], ["app_served", "appSrv"],
  ["open_walkin", "openW"], ["open_app", "openA"], ["in_shop", "inShop"], ["paid", "paid"]
];
const w = Math.max(...ids.map((id) => id.length)) + 1;
const fmt = (x) => (x == null ? "-" : String(Math.round(x * 100) / 100)).padStart(8);
function table(title, fn, keep) {
  console.log("\n" + title);
  console.log("arm".padEnd(w) + COLS.map(([, h]) => h.padStart(8)).join(""));
  for (const id of ids) console.log(id.padEnd(w) + COLS.map(([k]) => fmt(fn(rows[id].filter(keep).map((r) => r[k])))).join(""));
}

const all = () => true, isRush = (r) => r.rush, isQuiet = (r) => !r.rush;
const nRush = MORNINGS.filter((m) => m.rush).length;
const flagged = MORNINGS.filter((m) => flagAt(m, HIT) !== null);
console.log("Mornings 7001 to 7300 (" + SEEDS.length + "): " + nRush + " rush, " + (SEEDS.length - nRush) + " with no surge. App share 0.33, 180 minutes, forecast.json 2026-12-09 base.");
console.log("Every arm: pauseUnattended, countOpenWaits, extraMetrics. Minutes unless noted; lost and served are customers; paid is staff-minutes.");
console.log("Forecast (assumed model, hit " + HIT + "): a rush flagged on " + flagged.length + " mornings (" + flagged.filter((m) => !m.rush).length + " false alarms).");
console.log("inShop = (walk-in queue minutes + walk-in order-to-drink minutes + app in-shop minutes + standing minutes) / drinks served, from the simulator's sums.");
console.log("Run time " + secs + " s.");
for (const [name, keep] of [["all 300 mornings", all], ["rush mornings", isRush], ["no-surge mornings", isQuiet]]) {
  table("MEDIANS, " + name, median, keep);
  table("MEANS, " + name, mean, keep);
}

// Paired: per morning, arm minus reference. Counts are lower / equal / higher.
function diffs(id, ref, k) { return rows[id].map((r, i) => (r[k] == null || rows[ref][i][k] == null ? null : r2(r[k] - rows[ref][i][k]))); }
function count(d) { let lo = 0, eq = 0, hi = 0; for (const x of d) { if (x == null) continue; if (x < 0) lo++; else if (x > 0) hi++; else eq++; } return { lo, eq, hi }; }
function line(id, ref, k, h) {
  const d = diffs(id, ref, k), c = count(d), md = median(d);
  return h + " " + c.lo + "/" + c.eq + "/" + c.hi + " " + (md >= 0 ? "+" : "") + md;
}
const med = (id, k) => median(rows[id].map((r) => r[k]));
const yn = (b) => (b ? "yes" : "no");
const pw = w + w + 4;

const FIVE = ["C5full", "C5hour", "C5fc", "C5full_s", "C5hour_s", "C5fc_s", "C5full_o"];
console.log("\nBAR A. Per measure: mornings lower/equal/higher than the five-crew, then the median per-morning difference (arm minus five-crew).");
console.log("Pass = the arm's median lost not above the five-crew's AND lost not higher on at least " + WINS + " of 300 mornings.");
for (const id of ["L4_picky", "L4_live"]) {
  console.log("-- " + id);
  for (const ref of FIVE) {
    const c = count(diffs(id, ref, "lost")), ok = med(id, "lost") <= med(ref, "lost") && c.lo + c.eq >= WINS;
    console.log((id + " vs " + ref).padEnd(pw) + ["lost", "door", "in_shop"].map((k) => line(id, ref, k, k)).join(" | ") +
      "  medLost " + med(id, "lost") + " vs " + med(ref, "lost") + ", notHigher " + (c.lo + c.eq) + "  -> " + yn(ok));
  }
}

// The twin: the no-Lancar five-crew with the same hours and the lowest median door; ties go to the
// lower median lost, then to the first in the list.
const TWINS = { full: ["C5full", "C5full_s", "C5full_o"], hour: ["C5hour", "C5hour_s"], fc: ["C5fc", "C5fc_s"] };
function twinOf(kind) {
  return TWINS[kind].slice().sort((a, b) => med(a, "door") - med(b, "door") || med(a, "lost") - med(b, "lost"))[0];
}
console.log("\nBAR B. Each Lancar five-crew against its twin. Counts are lower/equal/higher, then the median per-morning difference (arm minus twin).");
console.log("Questions: doorMed = median door not above the twin's; lostMed = median lost below; inShopMed = median inShop below; door" + WINS + " = door lower on at least " + WINS + " of 300.");
for (const kind of ["full", "hour", "fc"]) {
  const twin = twinOf(kind);
  console.log("-- " + kind + ": twin " + twin + " (median door " + TWINS[kind].map((t) => t + " " + med(t, "door") + ", lost " + med(t, "lost")).join("; ") + ")");
  for (const rule of ["live", "picky"]) {
    const id = "L5" + kind + "_" + rule;
    const dc = count(diffs(id, twin, "door"));
    const ans = [["doorMed", med(id, "door") <= med(twin, "door")], ["lostMed", med(id, "lost") < med(twin, "lost")],
      ["inShopMed", med(id, "in_shop") < med(twin, "in_shop")], ["door" + WINS, dc.lo >= WINS]];
    console.log((id + " vs " + twin).padEnd(pw) + ["door", "lost", "in_shop"].map((k) => line(id, twin, k, k)).join(" | "));
    console.log("".padEnd(pw) + ans.map(([h, b]) => h + " " + yn(b)).join("  ") + "   (medians: door " + med(id, "door") + " vs " + med(twin, "door") +
      ", lost " + med(id, "lost") + " vs " + med(twin, "lost") + ", inShop " + med(id, "in_shop") + " vs " + med(twin, "in_shop") + ")");
  }
}

console.log("\nREFERENCE. Every Lancar arm against C4 (four people, no system). Counts are lower/equal/higher, then the median difference.");
for (const id of LANCAR) console.log((id + " vs C4").padEnd(pw) + ["door", "lost", "in_shop"].map((k) => line(id, "C4", k, k)).join(" | "));

const out = process.argv[2];
if (out) {
  const armsOut = {};
  for (const id of ids) armsOut[id] = Object.assign({}, ARMS[id], { opts: Object.assign({}, ARMS[id].opts, ARMS[id].opts.decide ? { decide: "picky" } : {}) });
  fs.writeFileSync(out, JSON.stringify({ seeds: [SEEDS[0], SEEDS[SEEDS.length - 1]], base: Object.assign({}, BASE, { rateCurve: "forecast.json 2026-12-09 base" }),
    mornings: MORNINGS.map((m) => ({ seed: m.seed, rush: m.rush, surge_start_min: m.surgeStartMin, flag_at_min: flagAt(m, HIT) })), arms: armsOut, rows }) + "\n");
  console.log("wrote " + out);
}
