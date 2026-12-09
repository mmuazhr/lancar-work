// The optional floor layout: left out, nothing changes; given, the simulator and the rules use it.
// Run from the repo root: node web/tests/check-layout.js
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ctx = { console, Math, Date, JSON };
ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["rng.js", "bus.js", "sim.js", "rules.js", "link.js", "runs.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "js", f), "utf8"), ctx, { filename: f });
}

let failed = 0;
function check(name, ok, detail) {
  console.log((ok ? "PASS " : "FAIL ") + name + (detail ? "  -> " + detail : ""));
  if (!ok) failed++;
}
const run = (layout, alerts) => ctx.LancarRuns.runOne({ seed: 3, minutes: 180, scenario: "rush", alerts: !!alerts, layout });

const plain = run(undefined), same = run({ queueRoom: 8, tables: { seat_a: 6, seat_b: 5 } });
check("today's layout spelled out gives the same morning", JSON.stringify(plain) === JSON.stringify(same));

const zones = (layout) => ctx.LancarSim.create({ seed: 3, layout }).zoneState().zones;
const seats = (layout, id) => zones(layout).filter((z) => z.id === id)[0].seats;
check("tables per zone set the seats in the zone message", seats({ tables: { seat_a: 4, seat_b: 7 } }, "seat_a") === 8 && seats({ tables: { seat_a: 4, seat_b: 7 } }, "seat_b") === 14);
check("seats are unchanged with no layout", seats(undefined, "seat_a") === 12 && seats(undefined, "seat_b") === 10);

const roomy = run({ queueRoom: 12 }), fixed = run({ queueRoom: 12, balkAt: 14 });
check("more room inside the door loses no more customers to walking on", roomy.turned_away <= plain.turned_away, roomy.turned_away + " vs " + plain.turned_away);
check("with the walk-on length held at 14, room inside changes nobody's mind without Lancar", fixed.turned_away === plain.turned_away, fixed.turned_away + " vs " + plain.turned_away);

const noSeats = run({ tables: { seat_a: 1, seat_b: 1 } });
check("two tables in the whole shop means more people leave with no seat", noSeats.walkouts > plain.walkouts, noSeats.walkouts + " vs " + plain.walkouts);

const rules = ctx.LancarRules.create({ queueRoom: 12 });
const msg = ctx.LancarSim.create({ seed: 3 }).zoneState();
msg.zones.forEach((z) => { if (z.id === "queue") z.people = 10; });
let alerted = false;
for (let i = 0; i < 40; i++) {
  msg.t = new Date(Date.parse(msg.t) + 2000).toISOString();
  if (rules.onZoneState(JSON.parse(JSON.stringify(msg))).some((e) => e.kind === "alert" && e.alert.type === "take_orders")) alerted = true;
}
check("a queue of 10 raises no queue alert when 12 fit inside", !alerted);

console.log(failed ? failed + " CHECK(S) FAILED" : "\nALL CHECKS PASSED");
process.exitCode = failed ? 1 : 0;
