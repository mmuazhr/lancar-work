// Headless checks for web/js/sim.js. Run from the repo root: node web/tests/check-sim.js
// Loads the classic scripts into a fake `window` (no DOM), then tests the frozen contract.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..", "..");
const ctx = { console, Math, Date, JSON, setTimeout, clearTimeout };
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of ["rng.js", "bus.js", "sim.js"]) {
  vm.runInContext(fs.readFileSync(path.join(root, "web", "js", f), "utf8"), ctx, { filename: f });
}

let failed = 0;
function check(name, ok, detail) {
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? "  -> " + detail : ""));
  if (!ok) failed++;
}
const sameKeys = (a, b) => JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b).sort());

const { LancarSim, LancarBus, LancarRng } = ctx;
check("globals exist", !!(LancarSim && LancarBus && LancarRng));
check("no document used", typeof ctx.document === "undefined");

// Contract shape
const contract = JSON.parse(fs.readFileSync(path.join(root, "contract", "zone-state.json"), "utf8"));
const sim = LancarSim.create({ seed: 7 });
for (let i = 0; i < 900; i++) sim.step(); // 30 simulated minutes
const zs = sim.zoneState();
check("top-level keys match contract", sameKeys(zs, contract), Object.keys(zs).join(","));
check('source is "simulated"', zs.source === "simulated");
check("timestamp is +08:00 ISO", /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+08:00$/.test(zs.t), zs.t);
for (const cz of contract.zones) {
  const z = (zs.zones || []).find((x) => x.id === cz.id);
  check("zone " + cz.id + " keys match", !!z && sameKeys(z, cz), z ? Object.keys(z).join(",") : "missing");
}
check("one sensor entry per zone", (zs.sensors || []).length === 4, String((zs.sensors || []).length));
for (const s of zs.sensors || []) {
  check("sensor " + s.zone + " keys match", sameKeys(s, contract.sensors[0]), Object.keys(s).join(","));
}

// Determinism: same seed, same sequence
function trace(seed, steps) {
  const s = LancarSim.create({ seed });
  const out = [];
  for (let i = 0; i < steps; i++) { s.step(); out.push(JSON.stringify(s.zoneState())); }
  return out.join("\n");
}
check("same seed gives identical 600-step sequence", trace(7, 600) === trace(7, 600));
check("different seed gives a different sequence", trace(7, 600) !== trace(8, 600));

// Headless run, repeatable, and the rush actually loads the shop
const a = LancarSim.runHeadless({ seed: 7, minutes: 90, scenario: "rush" });
const b = LancarSim.runHeadless({ seed: 7, minutes: 90, scenario: "rush" });
check("runHeadless is repeatable", JSON.stringify(a) === JSON.stringify(b), JSON.stringify(a));
for (const k of ["served", "wait_min_avg", "dirty_table_min", "standing_min", "walkouts", "turned_away", "lost", "kwh", "kwh_baseline"]) {
  check("metric " + k + " is a finite number", Number.isFinite(a[k]), String(a[k]));
}
check("lost is turned away plus walk-outs", a.lost === a.turned_away + a.walkouts, JSON.stringify(a));
const calm = LancarSim.runHeadless({ seed: 7, minutes: 90 });
check("the old scenario name still works", LancarSim.create({ seed: 7 }).scenario("lunch_rush") === true);
check("a rush serves more people than a calm run", a.served > calm.served, a.served + " vs " + calm.served);
check("kwh equals baseline when nothing is switched off", Math.abs(a.kwh - a.kwh_baseline) < 1e-6, a.kwh + " vs " + a.kwh_baseline);

// Scenario and controls
const s2 = LancarSim.create({ seed: 7 });
for (let i = 0; i < 300; i++) s2.step();
const before = s2.zoneState().zones.find((z) => z.id === "seat_a").dirty_tables;
s2.scenario("tables_dirty");
s2.step();
const after = s2.zoneState().zones.find((z) => z.id === "seat_a").dirty_tables;
check("tables_dirty raises dirty tables in seat_a", after > before, before + " -> " + after);
s2.dispatch("Dina", "clear_tables", "seat_a");
for (let i = 0; i < 300; i++) s2.step(); // 10 simulated minutes
const cleared = s2.zoneState().zones.find((z) => z.id === "seat_a").dirty_tables;
check("dispatch clears the dirty tables", cleared < after, after + " -> " + cleared);
s2.setAc("seat_b", "off");
for (let i = 0; i < 60; i++) s2.step();
const sb = s2.zoneState().sensors.find((x) => x.zone === "seat_b");
check("AC off draws 0 kW but keeps kw_baseline", sb.kw === 0 && sb.kw_baseline > 0 && sb.ac === "off", JSON.stringify(sb));
const m = s2.metrics();
check("kwh drops below baseline after AC off", m.kwh < m.kwh_baseline, m.kwh + " vs " + m.kwh_baseline);

// A crew move has a cost, and nobody on a break can be sent
const s3 = LancarSim.create({ seed: 7 });
check("someone on a break cannot be dispatched", s3.dispatch("Ben", "clear_tables", "seat_a") === false);
function drinkWait(pullBarista) {
  const s = LancarSim.create({ seed: 7, rounds: false });
  s.scenario("rush");
  for (let i = 0; i < 1500; i++) {
    if (pullBarista && i % 150 === 0) { s.scenario("tables_dirty"); s.dispatch("Dina", "clear_tables", "seat_a"); }
    s.step();
  }
  return s.metrics().drink_min_avg;
}
check("pulling a barista makes drinks slower", drinkWait(true) > drinkWait(false), drinkWait(false) + " -> " + drinkWait(true));
const wz = LancarSim.create({ seed: 7 }).zoneState().zones;
check("an empty shop has every table free", wz[2].tables_free === 6 && wz[3].tables_free === 5 && wz[1].waiting_seat === 0);
check("an unknown task is refused", LancarSim.create({ seed: 7 }).dispatch("Dina", "mop_floor", "seat_a") === false);

// Queue: customers balk at a queue out in the walkway, and the handheld order point.
// The rush starts at 08:10 (step 1200), as in the before/after runs, when the forecast is busiest.
const BALK_AT = 14, RUSH_AT = 1200, WALK_STEPS = 10;
const ORDERS_MIN_S = 60, ORDERS_DONE_AT = 2, ORDERS_BAR_BEHIND = 6, ORDERS_MAX_S = 1200;
// Every customer who joined the queue (in_total) is still queueing, ordering, or has ordered (pickup in_total).
function accounted(s) {
  const zs = s.zoneState(), st = s.state();
  return zs.zones[0].in_total === st.queue.length + (st.atTill ? 1 : 0) + (st.order2 ? 1 : 0) + zs.zones[1].in_total;
}
// Nobody takes orders here: no floater and no rounds, so the queue only ever meets the till.
const noFloater = LancarSim.defaultCrew().filter((c) => c.role !== "floater");
const sq = LancarSim.create({ seed: 3, rounds: false, crew: noFloater });
let maxQ = 0, balance = true;
for (let i = 0; i < 3600; i++) {
  if (i === RUSH_AT) sq.scenario("rush");
  sq.step(); maxQ = Math.max(maxQ, sq.state().queue.length); balance = balance && accounted(sq);
}
const mb = sq.metrics();
check("the queue never grows past the balking point", maxQ === BALK_AT, "longest queue " + maxQ);
check("customers are turned away once the queue is out in the walkway", mb.turned_away > 0, String(mb.turned_away));
check("every arrival is accounted for at every step", balance);

// The handheld: one person takes orders along the queue while the till keeps going.
function handheld(sendAtStep) {
  const s = LancarSim.create({ seed: 3, rounds: false });
  const log = { sent: null, refused: null, sawOrder2: null, crewTask: null, barWhileAway: 0, arrivedStep: null, returnStep: null, freeStep: null, accounted: true,
    exitRule: true, exitAtReturn: null };
  for (let i = 0; i < 5400; i++) {
    if (i === RUSH_AT) s.scenario("rush");
    if (i === sendAtStep) {
      log.sent = s.dispatch("Ben", "take_orders", "queue");
      log.refused = s.dispatch("Chong", "take_orders", "queue") === false;
    }
    s.step();
    const st = s.state(), ben = st.crew.find((c) => c.name === "Ben");
    log.accounted = log.accounted && accounted(s);
    if (st.order2 && !log.sawOrder2) { log.sawOrder2 = st.order2; log.crewTask = ben.task; }
    if (ben.phase === "orders" && log.arrivedStep === null) log.arrivedStep = i;
    if (ben.phase === "orders") log.barWhileAway = Math.max(log.barWhileAway, st.bar.making.length);
    // The exit rule, read from the outside: once their minimum stay is over the order taker goes back
    // when the queue is short or the bar is behind (or at the cap), but never with a customer half ordered.
    const stayed = log.arrivedStep === null ? 0 : (i - log.arrivedStep) * 2;
    const exitNow = stayed >= ORDERS_MAX_S || (stayed >= ORDERS_MIN_S && (st.queue.length <= ORDERS_DONE_AT || st.bar.pending >= ORDERS_BAR_BEHIND));
    if (ben.phase === "orders" && !st.order2 && i > log.arrivedStep && exitNow) log.exitRule = false; // should have left
    if (ben.phase === "return" && log.returnStep === null) { log.returnStep = i; log.exitAtReturn = exitNow; }
    if (log.returnStep !== null && log.freeStep === null && !ben.busy) log.freeStep = i;
  }
  log.metrics = s.metrics();
  return log;
}
const sendAt = 1560; // 08:22: twelve minutes into the rush, and Ben's shift has started
const hh = handheld(sendAt);
check("take_orders can be dispatched to the floater", hh.sent === true);
check("only one handheld: a second order taker is refused", hh.refused === true);
check("the handheld serves a customer with their own till time", !!hh.sawOrder2 && hh.sawOrder2.total_s >= 45 && hh.sawOrder2.total_s <= 75 && hh.crewTask === "take_orders", JSON.stringify(hh.sawOrder2));
// dispatch() runs before the step, so the 10-step walk ends on step sendAt + 9
check("the order taker arrives after the 20 s walk", hh.arrivedStep === sendAt + WALK_STEPS - 1, String(hh.arrivedStep));
check("taking orders leaves the floater off the bar", hh.barWhileAway <= 2, String(hh.barWhileAway));
const stint = (hh.returnStep - hh.arrivedStep) * 2;
check("the stint lasts at least the minimum stay and at most the cap plus one order", stint >= ORDERS_MIN_S && stint <= ORDERS_MAX_S + 75 + 2, stint + " s");
check("the order taker leaves exactly when the queue is short or the bar is behind", hh.exitRule === true && hh.exitAtReturn === true, "at " + stint + " s");
check("the order taker walks back and is free again", hh.freeStep === hh.returnStep + WALK_STEPS, hh.returnStep + " -> " + hh.freeStep);
check("every arrival is accounted for with the handheld open", hh.accounted);
const none = handheld(-1);
check("the handheld turns fewer people away", hh.metrics.turned_away < none.metrics.turned_away, none.metrics.turned_away + " -> " + hh.metrics.turned_away);
check("...and serves more of them", hh.metrics.served > none.metrics.served, none.metrics.served + " -> " + hh.metrics.served);
check("same seed and same calls give the same run, handheld included", JSON.stringify(handheld(sendAt)) === JSON.stringify(hh));
function arrivalsBy(sendAtStep) {
  const s = LancarSim.create({ seed: 3, rounds: false });
  for (let i = 0; i < 5400; i++) {
    if (i === RUSH_AT) s.scenario("rush");
    if (i === sendAtStep) s.dispatch("Ben", "take_orders", "queue");
    s.step();
  }
  return s.zoneState().zones[0].in_total + s.metrics().turned_away;
}
check("the handheld changes who joins, never who arrives", arrivalsBy(sendAt) === arrivalsBy(-1), arrivalsBy(sendAt) + " vs " + arrivalsBy(-1));

// The routine round clears tables only, as before. A crew that opens the second order point by
// itself (roundOrders) takes orders on the round when the queue is past the door.
function roundTakesOrders(rounds, roundOrders) {
  const s = LancarSim.create({ seed: 3, rounds, roundOrders });
  let seen = false;
  for (let i = 0; i < 3600 && !seen; i++) {
    if (i === RUSH_AT) s.scenario("rush");
    s.step(); seen = s.state().crew.some((c) => c.task === "take_orders");
  }
  return seen;
}
check("by default the round never takes orders", roundTakesOrders(true, undefined) === false);
check("with roundOrders the round takes orders when the queue is past the door", roundTakesOrders(true, true) === true);
check("with no rounds nobody takes orders unasked", roundTakesOrders(false, true) === false);

// The bar is never left empty: the second barista cannot be sent while the first is away.
const sbar = LancarSim.create({ seed: 7 });
for (let i = 0; i < 300; i++) sbar.step();
sbar.scenario("tables_dirty");
check("one barista can be sent", sbar.dispatch("Chong", "clear_tables", "seat_a") === true);
check("the last barista at the bar cannot be sent", sbar.dispatch("Dina", "clear_tables", "seat_a") === false && sbar.dispatch("Dina", "take_orders", "queue") === false);
const st0 = LancarSim.create({ seed: 7 }).state();
check("state has order2 and a task per crew member", st0.order2 === null && st0.crew.every((c) => c.task === null));

// ---------- app orders ----------
// The same seed with and without app orders: the same people arrive, some of them ordered ahead.
function day(share, extra) {
  const sim = LancarSim.create(Object.assign({ seed: 11, onlineShare: share }, extra || {}));
  let seenAppInQueue = false, sawReadyApp = false;
  for (let i = 0; i < 30 * 150; i++) { // 150 simulated minutes, through the morning peak
    sim.step();
    const st = sim.state();
    if (st.queue.some((c) => c.app)) seenAppInQueue = true;
    if (sim.zoneState().zones[1].ready_app > 0) sawReadyApp = true;
  }
  const z = sim.zoneState().zones;
  return { m: sim.metrics(), in_queue: z[0].in_total, in_pickup: z[1].in_total, seenAppInQueue, sawReadyApp, zoneKeys: Object.keys(z[1]).join(","), sim };
}
const walkIn = day(0), mixed = day(LancarSim.APP_SHARE);
check("APP_SHARE is exported", LancarSim.APP_SHARE === 0.33, String(LancarSim.APP_SHARE));
check("with no app share the metrics and the zone message keep their old shape", !("app_served" in walkIn.m) && walkIn.zoneKeys.indexOf("ready_app") < 0, walkIn.zoneKeys);
check("with a share, app customers are served", mixed.m.app_served > 20 && mixed.m.app_served < mixed.m.served, mixed.m.app_served + " of " + mixed.m.served);
check("an app customer never stands in the queue", mixed.seenAppInQueue === false);
check("app orders are a share of the orders, not extra: fewer people join the queue", mixed.in_queue < walkIn.in_queue, mixed.in_queue + " against " + walkIn.in_queue);
const share = mixed.m.app_orders / (mixed.m.app_orders + mixed.in_queue);
check("about a third of the orders came in on the app", share > 0.25 && share < 0.41, share.toFixed(2));
check("a finished app drink waits on the shelf and is reported as ready_app", mixed.sawReadyApp === true);
check("the app customer's wait is measured from walking in", mixed.m.app_wait_min_avg >= 0 && mixed.m.app_wait_min_avg < mixed.m.drink_min_avg, mixed.m.app_wait_min_avg + " against " + mixed.m.drink_min_avg);
check("the same seed and share give the same morning", JSON.stringify(day(LancarSim.APP_SHARE).m) === JSON.stringify(mixed.m));

// The till person can be sent to the tables; the counter takes no orders until they are back.
const stp = LancarSim.create({ seed: 7 });
stp.scenario("rush");
for (let i = 0; i < 30 * 100; i++) stp.step(); // well into the morning, customers arriving
stp.scenario("tables_dirty");
check("the till person can be sent to clear tables", stp.dispatch("Aina", "clear_tables", "seat_a") === true);
let ordersWhileAway = 0, awaySteps = 0, ordersBefore = stp.zoneState().zones[1].in_total, queuedAway = 0, queueShrank = false, lastQueue = 0;
for (let i = 0; i < 400; i++) {
  stp.step();
  const aina = stp.state().crew.find((c) => c.name === "Aina");
  if (!aina.where) break;
  awaySteps++;
  const q = stp.state().queue.length;
  if (awaySteps > 30) { if (q < lastQueue) queueShrank = true; queuedAway = Math.max(queuedAway, q); }
  lastQueue = q;
  if (awaySteps > 30) ordersWhileAway = stp.zoneState().zones[1].in_total - ordersBefore; // the customer already at the till finishes first
  else ordersBefore = stp.zoneState().zones[1].in_total;
}
check("nobody orders at the counter while the till person is away", awaySteps > 30 && ordersWhileAway === 0, awaySteps + " steps away, " + ordersWhileAway + " orders");
check("the queue waits where it is until the till person is back", queuedAway > 0 && !queueShrank, "up to " + queuedAway + " queueing, queue " + (queueShrank ? "moved" : "did not move"));
check("the till person comes back", stp.state().crew.find((c) => c.name === "Aina").where === null);

// ---------- bar and counter switches ----------
// Every drink started, in order, with what was still waiting once the bar had filled its hands.
// App and counter orders all join the bar's list before the bar step, so whatever is still waiting
// after a start was already waiting when it was chosen.
function barStarts(extra) {
  const s = LancarSim.create(Object.assign({ seed: 7, onlineShare: LancarSim.APP_SHARE, extraMetrics: true }, extra));
  s.scenario("rush");
  const seen = {}, starts = [], states = [];
  for (let i = 0; i < 30 * 90; i++) {
    s.step();
    const st = s.state();
    states.push(st);
    for (const sl of st.bar.making) {
      if (seen[sl.id]) continue;
      seen[sl.id] = true;
      starts.push({ app: !!sl.app, appWaiting: st.bar.pending_app, shopWaiting: st.bar.pending - st.bar.pending_app });
    }
  }
  return { starts, states, m: s.metrics() };
}
{
  const one = barStarts({ barLanes: { inStore: 1 } });
  let turns = 0, wrong = 0;
  for (let i = 1; i < one.starts.length; i++) {
    const a = one.starts[i - 1], b = one.starts[i];
    if (a.app !== b.app) turns++;
    else if (b.app ? b.shopWaiting > 0 : b.appWaiting > 0) wrong++; // the same lane twice while the other had a drink waiting
  }
  check("bar lanes with N=1: app and counter drinks take turns whenever both are waiting", wrong === 0 && turns > 20, turns + " turns, " + wrong + " out of turn");
  const three = barStarts({ barLanes: { inStore: 3 } });
  let run = 0, longest = 0, early = 0;
  for (const b of three.starts) {
    if (b.app) { run = 0; continue; }
    run++; longest = Math.max(longest, run);
    if (run > 3 && b.appWaiting > 0) early++;
  }
  check("bar lanes with N=3: never a fourth counter drink while an app drink waits", early === 0 && longest >= 3, "longest counter run " + longest);
  const plain = LancarSim.create({ seed: 7, onlineShare: LancarSim.APP_SHARE });
  check("without lanes the bar state keeps its old shape", !("pending_app" in plain.state().bar));
}
check("extraMetrics adds the app customer's order-to-drink time", typeof barStarts({}).m.app_total_min_avg === "number" && !("app_total_min_avg" in mixed.m));

// Later pick-up for app orders: in a rush some app customers are told a later time and walk in that
// much later than they would have; with no pacing nobody is.
function pickupTimes(extra) {
  const s = LancarSim.create(Object.assign({ seed: 7, onlineShare: LancarSim.APP_SHARE, extraMetrics: true }, extra));
  const walkedIn = {};
  for (let i = 0; i < 30 * 120; i++) {
    if (i === 30 * 40) s.scenario("rush");
    s.step();
    const st = s.state();
    for (const p of st.pickup) if (p.app && walkedIn[p.id] == null) walkedIn[p.id] = st.now_s;
  }
  return { walkedIn, m: s.metrics() };
}
{
  const plain = pickupTimes({}), paced = pickupTimes({ appPacing: { owed: 3 } }), stubborn = pickupTimes({ appPacing: { owed: 3, stubbornShare: 1 } });
  let later = 0, earlier = 0;
  for (const id of Object.keys(plain.walkedIn)) {
    if (paced.walkedIn[id] == null) continue;
    if (paced.walkedIn[id] > plain.walkedIn[id] + 30) later++;
    if (paced.walkedIn[id] < plain.walkedIn[id] - 30) earlier++;
  }
  check("app pacing in a rush pushes pick-up times back", paced.m.pickup_pushed_min > 0 && plain.m.pickup_pushed_min === 0, plain.m.pickup_pushed_min + " -> " + paced.m.pickup_pushed_min + " min");
  check("...and the customers told so walk in later, nobody earlier", later > 0 && earlier === 0, later + " later, " + earlier + " earlier");
  let moved = 0;
  for (const id of Object.keys(plain.walkedIn)) if (stubborn.walkedIn[id] != null && Math.abs(stubborn.walkedIn[id] - plain.walkedIn[id]) > 30) moved++;
  check("customers who ignore the new time walk in when they first meant to", stubborn.m.pickup_pushed_min > 0 && moved === 0, moved + " moved");
  check("a pushed-back app customer waits longer from ordering to drink", paced.m.app_total_min_avg > plain.m.app_total_min_avg, plain.m.app_total_min_avg + " -> " + paced.m.app_total_min_avg);
}

// The till person helps the bar when nobody is queueing: never a fourth hand, never starting a drink
// with someone waiting, and back at the till as soon as the drink in hand is done.
{
  const s = LancarSim.create({ seed: 7, onlineShare: LancarSim.APP_SHARE, tillHelpsBar: true });
  let most = 0, helped = 0, startedWithQueue = 0, leftUnserved = 0, refused = null, lastTill = null;
  for (let i = 0; i < 30 * 120; i++) {
    if (i === 30 * 40) s.scenario("rush");
    s.step();
    const st = s.state(), mine = st.bar.making.filter((m) => m.till);
    most = Math.max(most, st.bar.making.length);
    const aina = st.crew.find((x) => x.role === "till");
    const justDone = lastTill !== null && !mine.length;
    if (mine.length && mine[0].id !== lastTill) { helped++; if (st.queue.length || st.atTill) startedWithQueue++; }
    // someone queueing while she is at her post: she is either taking an order or finishing a drink
    // (the step her drink is done in, the order starts on the next one: the till comes before the bar in a step)
    if (st.queue.length && !aina.busy && !st.atTill && !mine.length && !justDone) leftUnserved++;
    lastTill = mine.length ? mine[0].id : null;
    if (mine.length && refused === null) refused = s.dispatch(aina.name, "clear_tables", "seat_a");
  }
  check("with tillHelpsBar the till person makes drinks", helped > 5, helped + " drinks");
  check("the bar never has more than BAR_HANDS_MAX drinks on the go", most <= 3, String(most));
  check("she never starts a drink with someone queueing", startedWithQueue === 0, String(startedWithQueue));
  check("someone queueing always has the till person taking orders or finishing her drink", leftUnserved === 0, leftUnserved + " steps");
  check("she cannot be sent to tables with a drink in hand", refused === false);
  const plainState = LancarSim.create({ seed: 7 }).state();
  check("without tillHelpsBar the bar state keeps its old shape", plainState.bar.making.every((m) => !("till" in m)));
}

// The floater can start earlier and leave as much earlier, so the paid time stays the same.
{
  for (const f of ["rules.js", "link.js", "runs.js"]) vm.runInContext(fs.readFileSync(path.join(root, "web", "js", f), "utf8"), ctx, { filename: f });
  const R = ctx.LancarRuns, start = LancarSim.DEFAULT_START_S, base = LancarSim.defaultCrew(start);
  const ben = (crew) => crew.find((c) => c.role === "floater");
  const moved = R.shiftFloater(base, { minutes: 180, floaterStartMin: 30 });
  const paid = (c, end) => (c.until_s || end) - c.from_s;
  check("floaterStartMin moves the shift and keeps the paid time", ben(moved).from_s === start + 30 * 60 && paid(ben(moved), start + 180 * 60) === paid(ben(base), start + 180 * 60), JSON.stringify(ben(moved)));
  check("floaterStartMin 50 is the usual shift", JSON.stringify(R.shiftFloater(base, { minutes: 180, floaterStartMin: 50 })) === JSON.stringify(base));
  const s = LancarSim.create({ seed: 7, crew: moved });
  let first = null, last = null;
  for (let i = 0; i < 30 * 180; i++) {
    s.step();
    const b = s.state().crew.find((c) => c.role === "floater");
    if (!b.on_break) { if (first === null) first = s.state().now_s; last = s.state().now_s; }
  }
  check("the floater is on the floor from the new start to the new end", first === start + 30 * 60 && last === start + 160 * 60 - 2, (first - start) / 60 + " to " + (last - start + 2) / 60 + " min");
  const one = (extra) => JSON.stringify(R.runOne(Object.assign({ seed: 7, minutes: 120, scenario: "rush", alerts: true, onlineShare: LancarSim.APP_SHARE }, extra)));
  check("runOne with floaterStartMin 50 is the same morning as without it", one({ floaterStartMin: 50 }) === one({}));
  check("runOne with floaterStartMin 30 is a different morning", one({ floaterStartMin: 30 }) !== one({}));
}

// pauseUnattended: a drink only moves on while somebody is making it. A barista is sent off to the
// tables every five minutes and the floater goes off shift early, so drinks lose their maker. Hands
// in a step are read from the outside: who was not away on a task before the step (tasks change at
// its end) and not on a break or off shift after it (shifts are read at its new time).
{
  const R = ctx.LancarRuns;
  function bar(pause) {
    const crew = R.shiftFloater(LancarSim.defaultCrew(LancarSim.DEFAULT_START_S), { minutes: 180, floaterStartMin: 30 });
    const s = LancarSim.create({ seed: 5001, crew, pauseUnattended: pause });
    const log = { over: 0, conserved: true, pausedSeen: 0, keptTime: 0, wrongTime: 0 };
    const moved = {}, total = {};
    let before = s.state();
    for (let i = 0; i < 30 * 180; i++) {
      if (i === RUSH_AT) s.scenario("rush");
      if (i % 150 === 75 && i > RUSH_AT) { s.scenario("tables_dirty"); s.dispatch("Dina", "clear_tables", "seat_a"); before = s.state(); }
      s.step();
      const after = s.state(), z = s.zoneState().zones[1];
      const hands = Math.min(3, after.crew.filter((c, k) => (c.role === "bar" || c.role === "floater") && !before.crew[k].busy && !c.on_break).length);
      let progressed = 0;
      for (const d of before.bar.making) {
        const now = after.bar.making.find((x) => x.id === d.id);
        if (!now || now.left_s < d.left_s) { progressed++; moved[d.id] = (moved[d.id] || 0) + 1; }
        else if (now.left_s === d.left_s && now.paused) log.pausedSeen++;
      }
      for (const d of after.bar.making) if (total[d.id] == null) total[d.id] = d.total_s;
      for (const d of before.bar.making) {
        if (after.bar.making.some((x) => x.id === d.id)) continue;
        if (moved[d.id] === Math.ceil(total[d.id] / 2)) log.keptTime++; else log.wrongTime++; // finished after exactly its own making time
      }
      if (progressed > hands) log.over++;
      if (z.in_total !== z.drinks_waiting + s.metrics().served) log.conserved = false;
      before = after;
    }
    log.m = s.metrics();
    return log;
  }
  const on = bar(true), off = bar(false);
  check("without pauseUnattended a drink can finish with nobody making it (the old behaviour)", off.over > 0, off.over + " steps with more drinks moving than hands");
  check("pauseUnattended: drinks moving never exceed hands at the bar", on.over === 0, on.over + " steps over");
  check("pauseUnattended: a drink with no maker stands still", on.pausedSeen > 0, on.pausedSeen + " drink-steps paused");
  check("pauseUnattended: every finished drink took exactly its own making time", on.wrongTime === 0 && on.keptTime > 100, on.keptTime + " right, " + on.wrongTime + " wrong");
  check("pauseUnattended: every drink ordered is waiting, made or served at every step", on.conserved && off.conserved);
  const plainBar = LancarSim.create({ seed: 5001 }).state().bar;
  check("without pauseUnattended the bar state keeps its old shape", plainBar.making.every((m) => !("paused" in m)));
  const one = (extra) => JSON.stringify(R.runOne(Object.assign({ seed: 5001, minutes: 180, scenario: "rush", alerts: true, onlineShare: LancarSim.APP_SHARE }, extra)));
  check("runOne passes pauseUnattended on", one({ pauseUnattended: true }) !== one({}));
}

// countOpenWaits: the customers still waiting at the end join the averages with their wait so far.
// The waits are rebuilt from the outside: a walk-in reaches pick-up the step they order, an app
// customer the step they walk in; whoever is still there without a seat to wait for holds no drink.
// (Customers still waiting have often waited less than the average so far, so counting them can
// lower an average as well as raise it; the check is that each average is exactly the served
// customers plus the open ones.)
{
  function morning(open, extra) {
    const s = LancarSim.create(Object.assign({ seed: 5002, onlineShare: LancarSim.APP_SHARE, extraMetrics: true, countOpenWaits: open }, extra));
    const firstSeen = {};
    for (let i = 0; i < 30 * 60; i++) { // read 60 minutes in, inside the surge, while many are still waiting
      if (i === RUSH_AT) s.scenario("rush");
      s.step();
      const st = s.state();
      for (const p of st.pickup) if (firstSeen[p.id] == null) firstSeen[p.id] = st.now_s;
    }
    return { s, st: s.state(), m: s.metrics(), tot: s.totals(), z: s.zoneState().zones, firstSeen };
  }
  const off = morning(false), on = morning(true);
  const r1 = (x) => Math.round(x * 10) / 10;
  const st = on.st, now = st.now_s;
  const waiting = st.pickup.filter((p) => !p.seat_wait);
  const walkOpen = waiting.filter((p) => !p.app), appOpen = waiting.filter((p) => p.app);
  const queueSum = st.queue.reduce((a, q) => a + q.waited_s, 0);
  const reached = on.z[1].in_total - on.m.app_served - appOpen.length + (st.atTill ? 1 : 0) + (st.order2 ? 1 : 0); // walk-ins who reached the till
  const walkServed = on.m.served - on.m.app_served;
  const expect = {
    wait_min_avg: r1((on.tot.queue_min * 60 + queueSum) / (reached + st.queue.length) / 60),
    drink_min_avg: r1((on.tot.drink_min * 60 + walkOpen.reduce((a, p) => a + now - on.firstSeen[p.id], 0)) / (walkServed + walkOpen.length) / 60),
    app_wait_min_avg: r1((on.tot.app_min * 60 + appOpen.reduce((a, p) => a + now - on.firstSeen[p.id], 0)) / (on.m.app_served + appOpen.length) / 60)
  };
  const got = { wait_min_avg: on.m.wait_min_avg, drink_min_avg: on.m.drink_min_avg, app_wait_min_avg: on.m.app_wait_min_avg };
  check("countOpenWaits: the same morning, only the averages and two counts differ", JSON.stringify(Object.assign({}, on.m, got, { app_total_min_avg: 0, open_walkin: undefined, open_app: undefined })) === JSON.stringify(Object.assign({}, off.m, got, { app_total_min_avg: 0 })));
  check("countOpenWaits: each average is the served customers plus the open ones, waits so far", JSON.stringify(got) === JSON.stringify(expect), JSON.stringify(got) + " vs " + JSON.stringify(expect));
  check("countOpenWaits: someone was still waiting at the end", st.queue.length + walkOpen.length + appOpen.length > 0, st.queue.length + " queueing, " + walkOpen.length + " walk-ins and " + appOpen.length + " app customers at pick-up");
  check("countOpenWaits: open_walkin counts the queue, the till, the handheld and walk-ins with no drink", on.m.open_walkin === st.queue.length + (st.atTill ? 1 : 0) + (st.order2 ? 1 : 0) + walkOpen.length, String(on.m.open_walkin));
  check("countOpenWaits: open_app counts app orders received and not handed over", on.m.open_app === on.m.app_orders - on.m.app_served && on.m.open_app >= appOpen.length, on.m.open_app + " of " + on.m.app_orders);
  check("countOpenWaits: app order-to-drink counts the open orders too", off.m.app_total_min_avg !== on.m.app_total_min_avg || on.m.open_app === 0, off.m.app_total_min_avg + " -> " + on.m.app_total_min_avg);
  const paced = morning(true, { appPacing: { owed: 3 } });
  check("countOpenWaits: an app order pushed back and not yet at the bar is still open", paced.m.open_app > paced.m.app_orders - paced.m.app_served, paced.m.open_app + " > " + (paced.m.app_orders - paced.m.app_served));
  check("without countOpenWaits the metrics keep their old shape", !("open_walkin" in off.m) && !("open_app" in off.m));
  const R = ctx.LancarRuns;
  const one = (extra) => R.runOne(Object.assign({ seed: 5002, minutes: 180, scenario: "rush", alerts: true, onlineShare: LancarSim.APP_SHARE }, extra));
  check("runOne passes countOpenWaits on", "open_walkin" in one({ countOpenWaits: true }) && !("open_walkin" in one({})));
}

// surgeStartMin moves the rush scenario's surge; the customers due before it are the same.
{
  const R = ctx.LancarRuns;
  const one = (extra) => JSON.stringify(R.runOne(Object.assign({ seed: 5003, minutes: 180, scenario: "rush", alerts: true, onlineShare: LancarSim.APP_SHARE, extraMetrics: true }, extra)));
  check("surgeStartMin 40 is the usual rush morning", one({ surgeStartMin: 40 }) === one({}));
  check("surgeStartMin 70 is a different morning", one({ surgeStartMin: 70 }) !== one({}));
  check("surgeStartMin 70: the first 40 minutes are the usual rush morning's", one({ surgeStartMin: 70, minutes: 40 }) === one({ minutes: 40 }));
  check("surgeStartMin 70: up to minute 70 nothing differs from a morning with no surge", one({ surgeStartMin: 70, minutes: 70 }) === one({ scenario: undefined, minutes: 70 }));
  check("...and by minute 90 the surge has changed the morning", one({ surgeStartMin: 70, minutes: 90 }) !== one({ scenario: undefined, minutes: 90 }));
  // Arrivals in the first 40 minutes, step by step, from the simulator the same way runOne drives it.
  const arrivals = (at) => {
    const s = LancarSim.create({ seed: 5003, onlineShare: LancarSim.APP_SHARE }), out = [];
    for (let i = 0; i < 30 * 180; i++) {
      if (i === at * 30) s.scenario("rush");
      s.step();
      if (i < 30 * 40) { const z = s.zoneState().zones; out.push(z[0].in_total + "/" + z[1].in_total + "/" + s.metrics().turned_away); }
    }
    return out.join(",");
  };
  check("surgeStartMin 70: the same arrivals before minute 40 as the usual rush", arrivals(70) === arrivals(40));
}

// app_on_time_share. With no pacing the promised time is the time the customer walks in, so a drink
// is late exactly when its owner walks in before it is ready (app_late), but for a drink finished in
// the very step its owner walks in: walk-ins are handled before the bar in a step, so that one is
// late by app_late and on time by the promise.
{
  function onTime(extra) {
    const s = LancarSim.create(Object.assign({ seed: 5004, onlineShare: LancarSim.APP_SHARE, extraMetrics: true }, extra));
    const seen = {};
    for (let i = 0; i < 30 * 180; i++) {
      if (i === RUSH_AT) s.scenario("rush");
      s.step();
      for (const p of s.state().pickup) if (p.app) seen[p.id] = true;
    }
    return { m: s.metrics(), arrived: Object.keys(seen).length };
  }
  const plain = onTime({}), paced = onTime({ appPacing: { owed: 3 } });
  const fromLate = 1 - plain.m.app_late / plain.arrived;
  check("app_on_time_share with no pacing matches the app customers who found their drink ready", plain.m.app_on_time_share >= fromLate - 0.001 && plain.m.app_on_time_share <= fromLate + 0.03, plain.m.app_on_time_share + " vs " + fromLate.toFixed(3));
  check("app_on_time_share is a share", paced.m.app_on_time_share >= 0 && paced.m.app_on_time_share <= 1, String(paced.m.app_on_time_share));
  check("pacing changes which pick-up time a drink is measured against", paced.m.app_on_time_share !== plain.m.app_on_time_share, plain.m.app_on_time_share + " -> " + paced.m.app_on_time_share);
  check("without extraMetrics there is no app_on_time_share", !("app_on_time_share" in LancarSim.create({ seed: 5004, onlineShare: LancarSim.APP_SHARE }).metrics()));
}

// extraCrew adds people for one run, with hours in minutes into the run.
{
  const R = ctx.LancarRuns, start = LancarSim.DEFAULT_START_S;
  const crew = R.addExtraCrew(LancarSim.defaultCrew(start), { extraCrew: [{ name: "Faiz", role: "floater", fromMin: 40, untilMin: 100 }] });
  const s = LancarSim.create({ seed: 7, crew });
  let first = null, last = null, size = 0;
  for (let i = 0; i < 30 * 180; i++) {
    s.step();
    const st = s.state(), f = st.crew.find((c) => c.name === "Faiz");
    size = st.crew.length;
    if (!f.on_break) { if (first === null) first = st.now_s; last = st.now_s; }
  }
  check("extraCrew: the crew has five people", size === 5 && crew.map((c) => c.name).join() === "Aina,Chong,Dina,Ben,Faiz", crew.map((c) => c.name).join());
  check("extraCrew: the extra person is on the floor from minute 40 to minute 100", first === start + 40 * 60 && last === start + 100 * 60 - 2, (first - start) / 60 + " to " + (last - start + 2) / 60 + " min");
  const full = R.addExtraCrew(LancarSim.defaultCrew(start), { extraCrew: [{ name: "Faiz", role: "floater" }] });
  check("extraCrew: with no untilMin the extra person stays to the end", full[4].from_s === start && !("until_s" in full[4]));
  const moved = R.addExtraCrew(R.shiftFloater(LancarSim.defaultCrew(start), { minutes: 180, floaterStartMin: 30 }), { extraCrew: [{ name: "Faiz", role: "floater", fromMin: 50 }] });
  check("extraCrew: an extra floater starting at minute 50 is not moved by floaterStartMin", moved[4].from_s === start + 50 * 60 && moved[3].from_s === start + 30 * 60);
  const one = (extra) => R.runOne(Object.assign({ seed: 7, minutes: 180, scenario: "rush", alerts: false, onlineShare: LancarSim.APP_SHARE }, extra));
  const four = one({}), five = one({ extraCrew: [{ name: "Faiz", role: "floater" }] });
  check("extraCrew: an extra full-shift floater serves at least as many drinks", five.served >= four.served, four.served + " -> " + five.served);
  check("extraCrew: an empty list is the usual morning", JSON.stringify(one({ extraCrew: [] })) === JSON.stringify(four));
}

console.log(failed === 0 ? "\nALL CHECKS PASSED" : "\n" + failed + " CHECK(S) FAILED");
process.exit(failed === 0 ? 0 : 1);
