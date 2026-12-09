# Brief: what is our best option for a strong number?

Private working copy. This file and this branch never go to the public repo.

## The question

We need one honest headline number for a hackathon pitch on **Thu 10 Dec, 12:00 MYT** (last code change that can go live: 03:00 Thu). Six rounds of testing say our system keeps far more customers but does not make anyone faster. The builder's requirement is that efficiency improves: time per customer goes down, or at least both time and customers kept improve together.

**Give us your opinion: what is the best option to get a strong, defensible number from this project in the hours left?** Read the evidence below first. Disagree with our reading where you think it is wrong. You may run the simulator to check an idea, inside the rules in "Rules for any run".

## The project in six lines

- Lancar: an AI "floor manager" for a café. Live counts from cameras (simulated), a forecast of the next minutes, and a decision engine that sends staff alerts ("clear zone B tables now") or decides to wait.
- Challenge: Intelligent Visitor Flow and Space Utilisation. Rubric: working demo 35, problem fit 20, meaningful AI 15, purposeful 5G 15, benefit and sustainability 10, presentation 5.
- Everything is simulated and labelled so. No hardware, no real café data.
- Live page: built from `web/` on `main`. It already claims "fewer customers lost", with cost rows that show what got slower.
- This branch (`work/strong-number`, cut from `feat/trained-decision`) adds off-by-default switches and probes. Nothing here is live.
- The floor manager's trained part is not built. A first training run learned "always wait" under a cost we have since dropped.

## How the simulator works (what matters for the number)

Files: `web/js/sim.js` (the shop), `web/js/rules.js` (alerts and the `decide` hook), `web/js/runs.js` (`LancarRuns.runOne(opts)`), `web/js/decision.js`. Probes and checks in `web/tests/`.

- A morning is 180 minutes in 2-second steps, 07:30 to 10:30. Arrivals follow an hourly curve from `web/data/forecast.json` (a stand-in forecast fitted on a public coffee-shop sales dataset; 23, 45, 44, 44 orders an hour).
- The "rush" scenario adds a surge: 2.5 times the rate for 25 minutes, starting at minute 40 by default.
- Crew of four: Aina (till), Chong and Dina (bar), Ben (floater, on shift from minute 50). At most 3 hands at the bar. A drink takes 90 to 150 s, an order at the till 45 to 75 s.
- 33% of orders come from the app: no till, the drink goes on a shelf, the customer walks in to collect.
- Sit-in customers need a clean table. Tables get dirty when people leave and someone has to clear them. Whoever clears is away from their post.
- **"Lost"** = turned away at the door + walk-outs. A walk-out already has a drink, stood 8 minutes with no seat, and left. So **drinks served is about the same in every arm** on our demand curve (median 140 to 150). Lancar does not sell more drinks in this model; it seats more people.
- Walk-in time measures: `wait_min_avg` (join queue to start of order) and `drink_min_avg` (end of order to drink in hand). "Door" below is their sum. The time at the till is in neither, the same in every arm.
- Without Lancar the crew clears tables on a round (`rounds: true`). "Strict crew" clears on every round regardless (`roundsAlways: true`). Lancar (`alerts: true`) sends someone when the counts say a zone is running out of clean tables.

## What we measured

All figures are simulated medians. "Crew" means the same four people with no system.

### 1. Rush at minute 40, mornings 1 to 30 (about 300 settings tried; these mornings are used up)

| Arm | Lost | Walk-in door, min | App order to drink, min |
|---|---|---|---|
| Crew | 26 | 6.3 | 6.2 |
| Strict crew | 7 | 7.9 | 7.2 |
| Lancar as live | 5.5 | 7.85 | 6.45 |
| Lancar, floater sent first | 5 | 8.5 | 7.5 |
| Crew + bar lanes for walk-ins | 26 | 4.65 | 9.6 |

- Bar lanes (walk-in drinks first) only move waiting from walk-ins to app customers. Pooled over all customers the change is 0.07 minutes.
- Perfect foresight on table decisions (an oracle that tries every option against the true future): lost 3.5 to 5, total waiting minutes 832 to 848 against 954 for the hand-set rule and 958 for the crew. So the ceiling for smarter table decisions alone is about 12%, and it does not beat the crew on walk-in door time.
- 225 threshold rules through the `decide` hook give a smooth trade: extra time per customer against customers lost. +4 s buys 26 to 18.5 lost; +31 s gives 11; +47 s gives 8.5; +58 s gives 3; +94 s gives 1. No rule is faster than the crew.
- Her lunch-peak demand shape from a teammate's forecast (62, 86, 99, 94 orders an hour, no surge): crew lost 106.5 at 12.0 min pooled; Lancar lost 25.5 at 18.5 min. Same trade, larger.

### 2. 300 fresh mornings (5001 to 5300), honest version

`web/tests/probe-timeshift.js`. Three in four mornings have a rush starting anywhere from minute 20 to 100; one in four has none. Two measurement flaws are fixed for every arm (`pauseUnattended`: a drink stops when its maker walks off; `countOpenWaits`: customers still waiting at the end are counted). The forecast is an assumption: flags a rush 76% of the time, off by up to 10 minutes, false alarm on one quiet morning in five. 28 settings fixed in advance.

All 300 mornings:

| Arm | Lost | Walk-in door | App wait in shop | App order to drink | All in-shop waiting per customer* |
|---|---|---|---|---|---|
| C0 crew | 11 | 4.60 | 0.40 | 5.70 | 4.15 |
| C1 crew, floater always from minute 30 | 9 | 4.40 | 0.30 | 5.70 | 3.88 |
| C2 crew, floater on the forecast | 10 | 4.40 | 0.30 | 5.70 | n/a |
| C3 strict crew | 5 | 5.15 | 0.50 | 5.90 | 4.21 |
| C4 strict crew, floater from 30 | 6 | 4.75 | 0.40 | 5.80 | 4.00 |
| Lancar as live | 2 | 5.70 | 0.40 | 5.80 | 4.30 |
| Lancar picky rule + floater on forecast + pick-up push at 3 | 1 | 5.00 | 0.30 | 5.90 | 4.02 |
| Lancar floater-first + floater on forecast + push at 3 | 2 | 4.85 | 0.40 | 6.20 | 3.93 |
| No table alerts, floater on forecast, push at 5 | 9.5 | 4.35 | 0.30 | 5.80 | 3.94 |

Rush mornings only (220):

| Arm | Lost | Walk-in door | All in-shop waiting per customer* |
|---|---|---|---|
| C0 crew | 15.5 | 5.40 | 4.91 |
| C1 crew, floater from 30 | 14.5 | 5.15 | 4.67 |
| C3 strict crew | 6 | 6.25 | 5.12 |
| C4 strict crew, floater from 30 | 7.5 | 5.80 | 4.89 |
| Lancar picky + forecast + push 3 | 2 | 6.15 | 4.77 |
| Lancar floater-first + forecast + push 3 | 3 | 5.95 | 4.66 |

\* queue + drink for walk-ins, in-shop wait for app customers, plus minutes standing with a drink and no seat, divided by drinks served. App share approximated at 33%. Computed after the run from the per-morning rows; not a pre-declared measure. A walk-out's standing stops at 8 minutes, which flatters the arms that lose more people.

What the 300 mornings say:

- **No Lancar setting is faster for walk-ins than the crew.** The best is slower than C1 on about 245 of 300 mornings (median +0.5 min). The bar we wrote in advance (lower on 200 of 300) fails for every Lancar setting.
- **Lost falls from 9 to 11 down to 1 or 2** (rush mornings: from about 15 to 2 or 3). Lower on about 255 of 300 mornings.
- **Counting standing too, total in-shop waiting is a tie** (3.9 to 4.0 against 3.9 to 4.15). Against the strict crews Lancar is a little better on both (lower on 193 to 235 of 300).
- **The forecast adds nothing over a fixed early roster here.** C1 (always early) matches C2 (on the forecast). Moving the floater is worth about 0.2 to 0.4 min; it is a roster change.
- **Pushing app pick-ups is worth about 0.1 to 0.2 min** for walk-ins and costs app customers 0.1 to 0.3 min from order to drink (up to 0.8 on rush mornings).

### 3. Crew size, 300 more fresh mornings (7001 to 7300)

`web/tests/probe-crew-size.js`. Same morning mix and measurement fixes. The fifth person is a second floater: full shift, a fixed hour (minutes 40 to 100), or an hour placed by the forecast.

| Arm | Lost | Walk-in door | All in-shop waiting per customer | Paid staff-minutes |
|---|---|---|---|---|
| Four, no Lancar | 13 | 4.8 | 4.56 | 670 |
| Five, no Lancar (three ways, usual or strict) | 5 to 7 | 4.0 to 4.5 | 3.46 to 3.86 | 730 to 850 |
| Four with Lancar, picky rule | 2 | 5.95 | 4.75 | 670 |
| Five with Lancar, picky rule | 2 | 4.7 to 5.0 | 3.64 to 3.97 | 730 to 850 |

- Four with Lancar lose fewer customers than every plain crew of five (not higher on 296 to 299 of 300 mornings), but walk-ins wait 1.1 to 1.7 minutes longer.
- Same five people with and without Lancar: lost 2 against 6 to 7; walk-in door 0.3 to 0.6 minutes slower (slower on 206 to 260 of 300); in-shop waiting a tie to slightly worse.
- The bar holds three hands, so a fifth person adds no drink speed once the floater is in; they mostly clear tables.
- Here in-shop waiting uses the simulator's exact sums and was declared before the run.

An independent review of the measurement switches found nothing serious. Notes from it: the app on-time share rises by construction when a pick-up is pushed, so do not quote it as a gain; gaps of about 0.1 minute are noise; surges starting before minute 30 are half size.

### 4. Why (our reading)

In the busy period nobody is idle. A pair of hands clearing a table is a pair of hands not making coffee, so table decisions trade time for seats. Outside the rush hands are idle, but the only work that can be moved there is the floater's hours and some app drinks, and both effects are small.

## What we have not tried

- Any table count other than the default, or a crew smaller than four.
- A measure of time until a sit-in customer is seated with a drink (door to seat), tracked per customer. The table above only approximates it.
- Tying a walk-out to money (a customer who never comes back). No sourced figure, so we have not.
- Training the decision model on the new measure. The oracle ceiling suggests about 12% on total waiting minutes at best.
- Anything that changes what the simulator models (prep ahead of a forecast rush, a self-clear nudge to customers, a different table-clearing time). These would need a sourced basis; see the rules.

## Rules for any run

- Mornings (seeds) you may use: **6001 to 6300**. Never 53. Never 61 to 150 (121 to 150 are the single frozen test and must run once only). 1 to 30 and 5001 to 5300 are used up for choosing settings; quote them, do not tune on them. 2001 to 3600 are for training.
- Every new behaviour is off by default. Before any commit: `node web/tests/run-before-after.js && node web/tests/run-app-orders.js`, then `git status --short results/` must print nothing, and all eight `web/tests/check-*.js` must pass.
- No invented effect sizes. A lever may only re-order or re-time work the simulator already models. A habit a crew could do by eye goes to the no-Lancar crews too.
- Do not edit `forecast/`, `energy/`, `architecture/`, `benefit/`, `deck/`, `contract/`, or `evidence/` other than `evidence/muaz/`. Do not change the live engine's default behaviour.
- Commits: `<type>: <description>`, no trailers, no tool or assistant names anywhere.
- Work on this branch or a new one. Never push to `mmuazhr/lancar` (the public repo). Never merge the `notes` branch into a code branch.
- The four newest engine commits before the probe (`2efac0e`, `fe4ff0a`, `341727c`, `3912fc8`) pass the gate and checks but have had no independent review.

## What to send back

1. Your ranked options, at most five. For each: the exact claim in one sentence, the number you expect, what it is compared against, how to measure it honestly, hours of work, and what a sceptical judge would say.
2. Whether you agree that "faster for the customer" is out of reach in this model, and if not, the specific mechanism we missed.
3. Any flaw you see in the measurements above.
4. If you ran anything: the command, the mornings, and the printed output.

## Where things are

- `web/tests/probe-levers.js`, `web/tests/probe-timeshift.js`: the two probes. `web/tests/train-decision.js`: the trainer (old cost; do not debug it as is).
- Branch `notes` (checked out locally as `_notes/` if you are in the local folder): `ops/TASK.md` is the plan and the full record; `ops/QUESTIONS.md`, `ops/HANDOFF.md`, `ops/SUBMISSION.md`; `data/` holds the per-morning rows behind the tables above.
- `results/how-measured.md`: how the published figures are measured.
- `reference/shaqilah-dashboard/`: a teammate's forecast dashboard as downloaded, for reading only. `js/forecast.js` is her hourly demand model; `js/mockdata.js` is generated history, not real sales. Do not edit it, do not copy it into `forecast/`, and do not quote its figures on the site.
