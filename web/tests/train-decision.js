// Fits the decision tree that chooses who clears tables, or whether to wait.
// Run from the repo root: node web/tests/train-decision.js   (about two minutes on a laptop)
// Writes web/data/decision-tree.json. The same command gives the same file.
//
// How: on simulated mornings kept for training only, the script stops at moments where a zone has
// dirty tables and plays the rest of that morning once for each choice on offer (wait, the
// floater, the till person, a barista). Each replay is scored as the minutes every customer
// waited plus LOST_MIN minutes for each customer lost. A small tree is then fitted to say, from
// the camera counts at that moment, which choice saved the most on average. A second round
// repeats this on the moments the first tree itself reaches.
//
// Mornings: training uses 2001 onwards. Mornings 1 to 30 are for comparing settings. The test
// mornings are not touched by this script.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { spawn } = require("child_process");

const root = path.join(__dirname, "..", "..");
const ctx = { console, Math, Date, JSON };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["rng.js", "bus.js", "sim.js", "rules.js", "link.js", "runs.js", "decision.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, "web", "js", f), "utf8"), ctx, { filename: f });
}
const forecast = JSON.parse(fs.readFileSync(path.join(root, "web", "data", "forecast.json"), "utf8"));
const rateCurve = forecast.rows.filter((r) => r.date === "2026-12-09" && r.scenario === "base");

const LOST_MIN = 10;        // one customer lost weighs as much as ten minutes of waiting
const TRAIN_FROM = 2001;    // first training morning
const MORNINGS = 800;       // per round
const PER_MORNING = 14;     // moments replayed per morning
const EXPLORE = [0.35, 0.2]; // share of random choices while collecting moments, round 1 and round 2
const MAX_DEPTH = 4, MIN_LEAF = 250, MIN_ROLE = 80, KEEP_GAIN = 0.5, CLIP = 60;
const FEATURES = ["queue", "drinks", "pickup", "standing", "dirty", "free", "dirty_all", "free_all", "seated", "joined5", "pickup5", "queue_slope", "free_slope", "short5", "floater", "till", "bar"];
const ROLES = ctx.LancarDecision.ROLES;
const WORKERS = 9;

// A morning as in the study: 180 minutes, one order in three on the app, the crew's own habits.
// Three mornings in four get the surge; one in four is an ordinary morning.
function morning(seed, decide) {
  return ctx.LancarRuns.runOne({ seed, minutes: 180, scenario: seed % 4 === 0 ? null : "rush", plan: false, ackDelayS: 8, rateCurve, rounds: true,
    onlineShare: ctx.LancarSim.APP_SHARE, alerts: true, decide, totals: true });
}
function cost(m) { const t = m.totals; return t.queue_min + t.drink_min + t.app_min + t.standing_min + LOST_MIN * t.lost; }
// The first choices are scripted, the rest are left to `rest`.
function scripted(seed, script, rest) {
  let k = 0; const log = [];
  const m = morning(seed, (seen, options) => {
    let a = k < script.length ? script[k] : rest(seen, options);
    if (options.indexOf(a) < 0) a = "wait";
    log.push({ seen, options: options.slice(), a }); k++;
    return a;
  });
  return { m, log };
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- collecting what-if moments (run in worker processes) ----------
function collect(from, to, round, tree) {
  const base = tree ? ctx.LancarDecision.fromTree(tree) : ctx.LancarDecision.hand, out = [];
  for (let seed = from; seed <= to; seed++) {
    const r = rng(seed * 7919 + round);
    const walk = scripted(seed, [], (seen, options) => (r() < EXPLORE[round - 1] ? options[Math.floor(r() * options.length)] : base(seen, options)));
    const script = walk.log.map((d) => d.a);
    let open = []; walk.log.forEach((d, i) => { if (d.options.length >= 2) open.push(i); });
    for (let n = 0; n < PER_MORNING && open.length; n++) {
      const k = open.splice(Math.floor(r() * open.length), 1)[0], d = walk.log[k], costs = {};
      d.options.forEach((a) => { costs[a] = Math.round(cost(scripted(seed, script.slice(0, k).concat([a]), base).m) * 100) / 100; });
      out.push({ seed, seen: d.seen, costs });
    }
  }
  return out;
}

// ---------- fitting ----------
// gain of a choice in one moment: minutes saved against waiting, clipped so one wild morning cannot decide a leaf
function gains(s) { const g = {}; ROLES.forEach((r) => { if (s.costs[r] != null) g[r] = Math.max(-CLIP, Math.min(CLIP, s.costs.wait - s.costs[r])); }); return g; }
function leafOf(rows) {
  const gain = {};
  ROLES.forEach((r) => {
    let n = 0, sum = 0; rows.forEach((s) => { if (s.g[r] != null) { n++; sum += s.g[r]; } });
    if (n >= MIN_ROLE && sum / n >= KEEP_GAIN) gain[r] = Math.round(sum / n * 100) / 100;
  });
  return { n: rows.length, gain };
}
// minutes saved in these moments by following the leaf (the largest kept gain on offer; else wait)
function saved(leaf, rows) {
  let total = 0;
  rows.forEach((s) => { let best = null, bg = 0; ROLES.forEach((r) => { if (s.g[r] != null && leaf.gain[r] > bg) { best = r; bg = leaf.gain[r]; } }); if (best) total += s.g[best]; });
  return total;
}
function cuts(rows, f) {
  const v = Array.from(new Set(rows.map((s) => s.seen[f]))).sort((a, b) => a - b), mids = [];
  for (let i = 1; i < v.length; i++) mids.push((v[i - 1] + v[i]) / 2);
  if (mids.length <= 24) return mids;
  const pick = []; for (let i = 0; i < 24; i++) pick.push(mids[Math.floor((i + 0.5) * mids.length / 24)]);
  return Array.from(new Set(pick));
}
function grow(rows, depth) {
  const here = leafOf(rows);
  if (depth >= MAX_DEPTH || rows.length < 2 * MIN_LEAF) return here;
  let best = null; const base = saved(here, rows);
  FEATURES.forEach((f) => cuts(rows, f).forEach((at) => {
    const lo = rows.filter((s) => s.seen[f] <= at), hi = rows.filter((s) => s.seen[f] > at);
    if (lo.length < MIN_LEAF || hi.length < MIN_LEAF) return;
    const win = saved(leafOf(lo), lo) + saved(leafOf(hi), hi) - base;
    if (!best || win > best.win + 1e-9) best = { win, f, at, lo, hi };
  }));
  if (!best || best.win <= 0) return here;
  return { split: best.f, at: Math.round(best.at * 100) / 100, n: rows.length, low: grow(best.lo, depth + 1), high: grow(best.hi, depth + 1) };
}
// Cut back any split that does not save minutes on moments the tree was not grown on.
function prune(node, grownOn, check) {
  if (!node.split) return node;
  const lo = (r) => r.filter((s) => s.seen[node.split] <= node.at), hi = (r) => r.filter((s) => s.seen[node.split] > node.at);
  node.low = prune(node.low, lo(grownOn), lo(check)); node.high = prune(node.high, hi(grownOn), hi(check));
  const flat = leafOf(grownOn), follow = (n, r) => (n.split ? follow(n.low, r.filter((s) => s.seen[n.split] <= n.at)) + follow(n.high, r.filter((s) => s.seen[n.split] > n.at)) : saved(n, r));
  return follow(node, check) > saved(flat, check) ? node : flat;
}
// Leaf figures from every moment, once the shape is fixed; leaves that agree are merged.
function settle(node, rows) {
  if (!node.split) return leafOf(rows);
  const low = settle(node.low, rows.filter((s) => s.seen[node.split] <= node.at)), high = settle(node.high, rows.filter((s) => s.seen[node.split] > node.at));
  const order = (l) => (l.split ? null : ROLES.filter((r) => l.gain[r] > 0).sort((a, b) => l.gain[b] - l.gain[a]).join(">"));
  if (order(low) !== null && order(low) === order(high)) return leafOf(rows);
  return { split: node.split, at: node.at, n: rows.length, low, high };
}
function fit(samples) {
  samples.forEach((s) => { s.g = gains(s); });
  const grownOn = samples.filter((s) => s.seed % 4 !== 1), check = samples.filter((s) => s.seed % 4 === 1);
  return settle(prune(grow(grownOn, 0), grownOn, check), samples);
}

// ---------- main ----------
function workers(round, treeFile) {
  const per = Math.ceil(MORNINGS / WORKERS), first = TRAIN_FROM + (round - 1) * MORNINGS, jobs = [];
  for (let w = 0; w < WORKERS; w++) {
    const from = first + w * per, to = Math.min(first + MORNINGS - 1, from + per - 1);
    if (from > to) continue;
    jobs.push(new Promise((resolve, reject) => {
      const args = [__filename, "--collect", String(from), String(to), String(round)].concat(treeFile ? [treeFile] : []);
      const child = spawn(process.execPath, args, { stdio: ["ignore", "pipe", "inherit"] }); let text = "";
      child.stdout.on("data", (d) => { text += d; });
      child.on("close", (code) => (code === 0 ? resolve(JSON.parse(text)) : reject(new Error("worker " + from + " exited " + code))));
    }));
  }
  return Promise.all(jobs).then((parts) => [].concat.apply([], parts));
}

if (process.argv[2] === "--collect") {
  const tree = process.argv[6] ? JSON.parse(fs.readFileSync(process.argv[6], "utf8")) : null;
  process.stdout.write(JSON.stringify(collect(Number(process.argv[3]), Number(process.argv[4]), Number(process.argv[5]), tree)));
} else {
  (async () => {
    const out = path.join(root, "web", "data", "decision-tree.json"), tmp = path.join(require("os").tmpdir(), "lancar-tree-round1.json");
    const one = await workers(1, null);
    const tree1 = { root: fit(one) };
    fs.writeFileSync(tmp, JSON.stringify(tree1));
    console.log("round 1:", one.length, "moments from mornings", TRAIN_FROM, "to", TRAIN_FROM + MORNINGS - 1);
    const two = await workers(2, tmp);
    console.log("round 2:", two.length, "moments from mornings", TRAIN_FROM + MORNINGS, "to", TRAIN_FROM + 2 * MORNINGS - 1);
    const tree = {
      what: "Who clears tables, or wait. Leaf gains are minutes of customer waiting saved against waiting, averaged over simulated what-if moments.",
      made_by: "node web/tests/train-decision.js",
      trained_on: { mornings: [TRAIN_FROM, TRAIN_FROM + 2 * MORNINGS - 1], moments: two.length, moments_round_1: one.length, replays_scored_as: "minutes every customer waited + " + LOST_MIN + " for each customer lost" },
      lost_min: LOST_MIN,
      root: fit(two)
    };
    fs.writeFileSync(out, JSON.stringify(tree, null, 1) + "\n");
    ctx.LancarDecision.describe(tree).forEach((l) => console.log("  " + (l.when.join(" and ") || "always") + "  ->  " + l.then + "  (" + l.n + " moments)"));
    console.log("wrote " + path.relative(root, out));
  })().catch((e) => { console.error(e); process.exit(1); });
}
