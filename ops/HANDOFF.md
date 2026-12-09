# HANDOFF: what each person needs to know

Written Wed 9 Dec, 03:10, updated 04:40 (section 2a is new; section 2b lists what changed after an outside judge read the entry). This file is local (not in git). Muaz relays it.
All of it is on `main` on GitHub since 06:39 on Wed 9 Dec (commit `0ea034e`), and the live page shows it. Pull `main` before you touch anything. The files under `ops/` are on Muaz's Mac only; he will send you your section.

## 00. Changed again on Wed 9 Dec, late afternoon: app orders, and anyone can be moved. Read this first.

Muaz asked for two things: count online orders, and let the whole crew help, not only Ben. Both are in. Every benefit number moved. The 5G story, the cameras and the forecast did not.

**The new headline (simulated, 30 rush mornings the rules had never seen, one order in three on the app, median):**

| | Same crew, no Lancar | Stricter crew, no Lancar | With Lancar |
|---|---|---|---|
| Customers lost per rush morning | 22 | 7 | 5 |
| Table-minutes left dirty | 624 | 447 | 358 |
| Order to drink, minutes | 4.0 | 5.2 | 4.1 |
| App customer's wait, minutes | 0.7 | 1.6 | 0.8 |
| Wait to order, minutes | 2.3 | 2.3 | 3.3 (worse) |

- "Same crew" helps on the bar when it is behind and walks the tables otherwise. "Stricter crew" walks the tables every 10 minutes whatever the bar is doing.
- Lancar lost fewer customers than the same crew on 30 of 30 mornings; fewer than the stricter crew on 25, more on 2, the same on 3.
- **Never show 22 and 5 without the 7 beside them.** A judge will ask whether the baseline is fair; the 7 is the answer.
- The cost, said in the same breath: ordering takes about a minute longer, because the counter pauses while the till person clears tables.
- Source: `results/before-after-app.json`, block `holdout_seeds_91_120`. Method: `results/how-measured.md`.
- "One order in three on the app" is 33%, the share Starbucks reports for its US company-operated stores (Q3 FY26; link in the method note). One chain, one country.
- The old "12.5 to 7" is the earlier study with every order at the counter. It is still in the repo and no longer the headline.

**What Lancar does now.** It picks whoever the shop can spare that minute: the floater while the bar has room; the till person while 4 or fewer are queueing (the counter pauses, the door sign says so); otherwise one barista, taking turns, never the last one.

**Caleb (deck, benefit).** Slide 7 headline: "Customers lost per rush morning: 22 to 5, simulated", with the 7 on the slide. Cost line: "about a minute longer to order". Slide 6: the guided run is about 85 seconds and ends on "1 with Lancar, 6 without". Slide 8: 84.0 to 80.1 kWh, 4.7% less. New pictures are in `ops/shots/submission/`; picture 3 is now `3-everyone-helps.png`. The full list is at the bottom of `ops/DECK_OUTLINE.md`.

**Lyn (energy, architecture).** Energy moved a little because the full-day runs now have app orders too: **84.0 to 80.1 kWh a day, 4.7% less** (range 3.6% to 6.0%), Seating B closed about 6.5 of 15 hours, nobody in a zone above 26 °C, no day with more walk-outs. The rules did not change. If the architecture picture shows where orders come from, add "app orders" beside the till. Nothing else in the picture changes.

**Shaqilah (forecast, results).** The forecast is untouched. `results/` has one new file, `before-after-app.json`, made by `node web/tests/run-app-orders.js`; `energy-day.json` was rerun; `how-measured.md` is rewritten around the new study.

## 0. Changed on Wed 9 Dec, afternoon. (Superseded where section 00 says so.)

The live page is a new one: a model of the shop with the door sign, the crew watch and the owner's phone beside it. The old page is still at `web/classic.html`. Three things changed that touch your work.

- **5G story (Lyn, Caleb).** Each camera has its own SIM and sends video over 5G to AI at the operator's edge, which returns counts. No gateway, no server in the shop. Retired: "850 bytes", "one gateway", "no video leaves the shop", "slice or private APN". The only outside number: a fixed camera sends 2 to 4 Mbps upstream, a use 5G RedCap was specified for (Ericsson on 3GPP Release 17, https://arxiv.org/abs/2203.05634, Table I). Privacy line now: frames are analysed at the edge and dropped; only counts are kept.
- **Five cameras (Lyn).** One for each zone (Seating A, Seating B, Pick-up, Queue) and camera 5 outside the door, which counts who comes in and who walks on. No alert reads camera 5; it is how a real shop would measure customers lost. If the architecture picture counts cameras, it should say five.
- **Energy (Lyn, Caleb).** A closed zone's air-conditioning goes from 24 °C to 26 °C (eco) and its lights dim. Nothing is switched off, so the shop never looks shut. New figure: **84.0 to 79.9 kWh a day, 4.9% less** (range 3.6% to 5.8%), Seating B closed 6.8 of 15 hours, nobody in a zone above 26 °C, and on no day more walk-outs than with all units on. The old figure (76.2, 9.3%) came from also switching the unit off after 30 minutes; do not use it. Lights are drawn on the model only: no lighting kWh is claimed. Lyn: if your engine has an "off" step, the page still accepts it, but the pitch says "never off".
- **Customers-lost numbers did not change.** 12.5 to 7, lower on 26 of 30.
- **Pictures and film** are retaken from the new page: `ops/shots/submission/` and `ops/video/lancar-guided-run.mp4`. The guided run is about 75 seconds.

## 1. The earlier numbers (superseded by section 00: do not copy from here)

Old headline, now wrong: "walk-outs 3 to 1, dirty table-minutes 443 to 353".

New headline (simulated, 30 rush mornings Lancar's settings had never seen, median):

| | Without Lancar | With Lancar |
|---|---|---|
| Customers lost per rush morning | 12.5 | 7 |
| Drinks served | 135.5 | 139 |
| Table-minutes left dirty | 425 | 360 |
| Wait for a drink, minutes | 2.4 | 3.1 (worse) |
| Air-conditioning per day, kWh | 84.0 | 79.9 (4.9% less) |

- "Customers lost" = people who walked past a queue of 14 or more, plus people who left after 8 minutes with a drink and no seat.
- Lower on 26 of 30 mornings, higher on 1, the same on 3.
- Say the cost in the same breath: drinks take 0.7 of a minute longer, on all 30 mornings.
- The number who left with no seat did not improve (2 and 2). Do not claim it did.
- Source: `results/before-after.json`, block `holdout_seeds_61_90`. Method and what not to quote: `results/how-measured.md`.
- Every figure is simulated. Say "simulated" on any slide that shows one.

Why they changed: the old simulator let the queue grow to 30 or more with nobody leaving, which no judge would believe. Customers now walk past a queue of 14. Lancar gained a second move, sending the floater to take orders along the queue with a handheld, and the comparison now uses a stronger "without Lancar" crew.

## 2. The one-line pitch

"In a rush, a café has one spare pair of hands. Lancar tells them where to stand."

One loop is the hero: counts from four zones of the shop every 2 seconds, one alert to one person with the reason, and a result read from the same counts. Forecast, energy, the door screen and the 5G link support that loop as tabs.

## 2a. Words and the story: use these on slides and diagrams

The rush story changed. Old: "a lecture ends next door". New, on the page, the form text and the script: **"8:22. Two delayed trains reach the station next door, and the crowd walks into a mall café with four crew."** A delay is something the forecast cannot know, which is why live counts are needed. (Muaz can veto this; see `QUESTIONS.md` Q12.)

One name for each thing, the same as the page:

| Say | Not |
|---|---|
| counts from four zones | four counts |
| take orders along the queue | second order point |
| did not join the queue | turned away |
| left with no seat | walk-outs |
| drinks waiting | drinks on order |
| the feed cuts out (Now tab, guided run); the link (5G tab) | the link drops |
| about 40 seconds longer for a drink (0.7 of a minute) | 40 seconds, 5 fewer customers |
| ~~about 850 bytes a message~~ | retired with the gateway story; see section 0 |
| with Lancar, without Lancar | with live alerts, as run today |
| result, simulated | measured |

Do not say "5 fewer customers". Say "12.5 to 7".

## 2b. What changed after outside judges read it (04:40)

A reviewer who saw only the rubric, the README, the form text and the pictures gave 65 of 100. Weakest: AI (7 of 15) and 5G (8 of 15). These changes answer it. Use the same lines on slides and diagrams.

- **AI on the live screen.** The board has an **Arrivals** row: people who joined the queue in the last 10 minutes beside the forecast for that hour. In the guided run it reads "above" at 08:24, two minutes after the trains and before the queue reaches the door. The line to say: "The forecast plans the day. It cannot know about two late trains, so the board checks arrivals against it live."
- **Forecast, with its false alarms.** "55 of 72 rush hours with 29 false alarms; copying last week catches 40 with 25." Say both halves.
- **The trend.** "We tried alerting on a 5-minute trend. It did no better on unseen mornings, so the board shows it and it raises no alert." Do not say the trend is "off": the judge saw it on the board.
- **5G, one sentence.** "Each camera has a SIM and sends video over 5G to AI at the operator's edge, so the shop needs no server and no cable run." Lyn: please draw it that way (five cameras → 5G → AI at the edge → Lancar → door sign, watch, phone).
- **The alert's reason is longer.** "Queue is 9, 1 past the door. The bar has 2 drinks waiting and can take more orders. Ben is the floater, so Chong and Dina stay on the bar."
- **The queue row** no longer shows a wait estimate. It reads "8 places inside" or "1 past the door, in the walkway". Only the door screen quotes minutes.
- **Cover picture** is now the end of the guided run (`ops/shots/submission/1-result.png`). Its headline reads "Customers lost this morning: 8 with Lancar, 14 without", with 12.5 → 7 over 30 mornings under it. The other five follow in time order; the list is in `ops/SUBMISSION.md`.
- **A second outside judge gave 66.** It found small mismatches between pictures, now fixed or explained on the page, and two things only people can fix: no picture shows a real phone, and nothing shows a café worker was asked (`QUESTIONS.md` Q16). It also quoted the forecast's "stand-in" sentence as the biggest AI weakness (Q15).
- **The real phone now shows the whole reason.** The crew page and the lock-screen text carry both lines: why this zone, and why this person.
- **Roster against the demo.** The roster asks for 5 crew at 08:00 and the guided run plays 4. The page now says the run plays the morning on the planned crew, before anyone approves the part-timer. Say the same if asked.
- **Guided run and the phone.** The run answers each alert after 8 seconds whether or not a phone is linked. A real tap before that is taken at once; tested at 1, 2, 4 and 6 seconds, the captions, the results and the lost counts (8 against 14) stay the same and the run is only shorter.
- **A third outside judge gave 66 (04:30).** Same two weak spots: the result comes from rules and not from the forecast, and the numbers would fit on 4G. `JUDGE_QA.md` has spoken answers to both ("Why not 4G?" is new). Whether the form should also say it is Muaz's call (`QUESTIONS.md` Q17); the paste-ready text does not. It also asked for the result number in the form's summary; it is there now.
- **Approve roster** now adds the part-timer to both shops, so the with/without table stays a fair comparison.

## 3. Caleb (benefit, deck)

- Replace any "3 to 1" or "443 to 353" with the table above.
- No ringgit or CO₂ figure exists yet. `benefit/assumptions.csv` still has only its header row. A slide may show money only if a row in that file has a source link.
- The news figures in the old pitch page ("40 minutes for one coffee", "300+ people at UTC Kuantan", "4 hours at a bank in Bangi", "25,000 restaurant workers short") were not checked. Leave them out unless you have the article open and can link it.
- Deck outline in the organisers' 8-section order: `ops/DECK_OUTLINE.md` (Muaz will send it when it is written).
- Screenshots for slides: Muaz will send a folder.

## 4. Shaqilah (forecast, results)

- The page still runs on the stand-in forecast (`web/standin/forecast_standin.py`, Maven Roasters data). Your `forecast/forecast.json` replaces it. Keep the shape in `contract/forecast.example.json`.
- To switch the page to your forecast (Muaz runs this): copy `forecast/forecast.json` over `web/data/forecast.json`, then `node web/tests/run-before-after.js`, `node web/tests/run-energy-day.js`, `node web/tests/build-bundle.js`, and all `web/tests/check-*.js`. The numbers in section 1 will move, because arrivals follow the forecast.
- The stand-in is scored on a decision, which judges like better than an error percentage: on unseen days it flags 55 of 72 rush hours (with 29 false alarms), against 40 of 72 for "same as last week". If your model reports the same count, the two can be compared on one line.
- The stand-in roster rule staffs by station (till, baristas, floor) and adds one spare person in a rush hour. Yours can differ.
- `results/how-measured.md` was rewritten with the new numbers. Read it before quoting one.

## 5. Lyn (energy, architecture)

- The page runs on the stand-in `web/standin/energy.js`. Yours replaces it if it exports `window.LancarEnergy = { plan, kwh }` as agreed.
- One guard was added outside your code: while the link to the shop is down or a zone's sensor is blocked, the page holds the air-conditioning as it is. It will not close a zone on a count it cannot trust.
- Energy result (stand-in rules, simulated): 84.0 to 79.9 kWh a day, 4.9% less, range 3.6% to 5.8%. The unit is never switched off, only set to 26 °C. No cost showed in these runs: on no day did more customers walk out than with all units on, and nobody sat in a zone above 26 °C.
- For the architecture diagram, these parts exist in the demo: simulated camera and sensors, counts only leave the shop (never the picture), a message every 2 seconds, the rules, the crew phone (the real leg, over ntfy and the mobile network), the door screen, the energy plan.
- The 5G tab states which parts are simulated and which are real. Please keep the diagram consistent with it.

## 6. Things added beside the data contract (nothing in it changed)

The zone-state message is unchanged and the contract check still passes.

| Added | Where | What it is |
|---|---|---|
| `who_why` | optional field on an alert | one sentence on why this person was picked |
| `basis` | optional field on an alert | `"threshold"` or `"trend"` |
| `in_min` | optional field on an alert | minutes until the spill, on trend alerts only |
| `take_orders` | new alert type | the floater takes orders along the queue with a handheld |
| `at_capacity` | note to the supervisor, not an alert | the queue is past the door and nobody can be spared |
| `sensor-health` | new bus topic | a zone's sensor is blocked or reading again |
| `feed-health` | new bus topic | the link to the shop is fresh, late or lost |

Say so if any of this should be written into `contract/` or rolled back.

## 7. What the demo page does now

- **Play the guided run**: about 75 seconds, the same morning every time (06:50 to 08:43). Quiet zone closed (26 °C, lights dimmed), forecast reopens it, rush at 08:22, camera 4 counts the queue, Lancar sends Ben to the queue, the same morning without Lancar under the shop, camera 5 outside the door, a table alert with its result, the feed cuts out and comes back, then the result: 8 against 14.
- **More → Results**: the table in section 1, a plot of all 30 mornings, and the row that got worse. More also holds Forecast, The day, Why 5G and How it works.
- **Break it**: "Cut the feed 90 s" and "Block a sensor" show what Lancar does on stale data.
- **Use a real phone**: the alert goes to a real phone over the internet. This is the only part that is not simulated.

## 7a. The new page (preview, Wed 9 Dec)

https://mmuazhr.github.io/lancar/web/next/ is the page we move to once Muaz says swap. Pictures of the demo will change after that.
- **Lyn:** the 5G story is now camera with a SIM → video over 5G → AI at the operator's edge → counts → door sign, watch, phone. Privacy line: "frames are analysed and dropped, only counts are kept". The architecture diagram should match. No server and no cabling in the shop.
- **Shaqilah:** your time-to-spill idea, zone-by-hour grid, "why this forecast" breakdown and five-step loop are in (More → Forecast, More → How it works). Numbers on the page come from `results/` and the forecast files only.
- **Caleb:** Results (More → Results) has the per-morning chart for a slide: fewer lost on 26 of 30 mornings, more on 1, same on 3; the drink wait gets worse, 2.4 → 3.1 min.
- **Everyone, new on Wed 9 Dec 12:20:** people in the model now walk; grey figures outside are passers-by (scenery, not counted); a red figure is a customer the simulator recorded as lost, so red figures always equal the "Customers lost" number. There are five cameras: one per zone and one outside the door, each with rays to the ground it reads. A small live picture sits beside each camera; click it for a large one with a box on everyone that camera counts ("All cameras" opens all five). If a judge asks: it is drawn from the simulator, there is no real video and no real detector, and the panel says "simulated". We show no accuracy, frame-rate or delay number because we measured none.
- **Lyn:** five cameras now (pick-up has its own, on a post at the till end of the counter; camera 5 is on a post outside the door). If the architecture picture counts cameras, it should say five.

## 8. Still open for Muaz

See `ops/QUESTIONS.md`. The two that matter most: may `main` be pushed (it updates the public page), and ten minutes with a real phone on mobile data so the assumed 8-second answer time can be replaced by a measured one.
