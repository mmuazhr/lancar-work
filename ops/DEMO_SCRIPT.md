# DEMO SCRIPT: 5:00, then 3:00 of questions

Top 10 pitch, Thu 10 Dec 13:10. One laptop, one phone. Spoken words are in quotes; everything else is what your hands do. The guided run takes 86 seconds on its own clock, so the middle of this script cannot drift.

## Before you walk up

1. Laptop on mains, browser at 100% zoom, window full screen, one tab.
2. Open the page with the guided run ready to start: `https://mmuazhr.github.io/lancar/` (or `http://localhost:8000/web/` from the repo if the venue Wi-Fi is poor; `python3 -m http.server 8000` in the repo folder).
3. Phone, optional and worth it: press **Use a real phone**, scan the code with the phone on mobile data, leave the crew page open, sound on. Hand the phone to a teammate or hold it up.
4. Second tab, as the fallback: the video file `ops/video/lancar-guided-run.mp4`, paused at 0:00.
5. Reset between runs: reload the page. The guided run plays the same morning every time.
6. The run answers each alert after 8 seconds, with or without a phone linked, so the numbers below always hold. A tap on the real phone inside those 8 seconds is taken at once: tested at 1, 2, 4 and 6 seconds, the captions and the end numbers are the same and the run is up to 18 seconds shorter, so the clock times in the table come early after caption 5. (With a tap inside 2 seconds, the second result reads "3 standing → 1" where the table says "→ 0".) Rehearse it twice.

## The five minutes

| Time | Rubric | Say | Do |
|---|---|---|---|
| 0:00–0:20 | Problem fit | "8:22. Two delayed trains reach the station next door, and the crowd walks into a café with four crew. A third of them ordered on the app, so the bar is full before the queue is. Cups pile up on the tables, people stand with a drink and nowhere to sit, and they leave. Someone could move. No one can see the whole floor." | Page is on the first screen: the model of the shop, the door sign, the watch, the owner's phone. |
| 0:20–0:27 | Problem fit | "In a rush a café has one spare pair of hands. Lancar tells them where to stand." | Click **Play the guided run**. |
| 0:27–0:36 | AI, Sustainability | "6:50. Seating B is empty, so Lancar closed it. Air-con up to 26, lights dimmed, nothing switched off. At 7 the forecast says 45 orders in the 8 o'clock hour. That is a rush, so the zone reopens to cool down." | Hands off. Captions 1 and 2. Point at "26 °C ECO" on the back wall, then at it changing to 24. |
| 0:36–0:41 | Problem fit | "Ben is the floater. He clocks in at 8:20." | Caption 3. The clock runs fast. |
| 0:41–0:47 | Prototype, AI | "8:22. The trains are in. Two and a half times the usual crowd, and no forecast knew. The green figures ordered on the app. Camera 3 is counting pick-up." | Caption 4. Camera 3's picture opens by itself: point at the boxes and the count under it. |
| 0:47–1:04 | **Wow.** Prototype, 5G | "There. Aina's watch buzzes: clear tables in Seating B, and the counter pauses. It says why. Three dirty tables, one clean one left, and only one person queueing. So the till can stop for three minutes and all three hands stay on the bar. The door sign tells the next customer the counter is back in a moment." | Caption 5. Point at the watch, then at the yellow "Counter paused" tag on the till, then at the door sign. With a real phone linked it buzzes now: hold it up, tap **On it**. If nobody taps, the run answers after 8 seconds. |
| 1:04–1:21 | Benefit | "Under the shop: the same morning with no Lancar. Same customers, same crew, same app orders. People holding a drink with no seat: none here, three there. They give up after eight minutes." | Caption 6. Point at the three tiles under the shop. The numbers move, so read them off the screen. |
| 1:21–1:32 | Prototype | "Tables again. Ben is already clearing, so Chong takes it. The baristas take turns and one always stays on the bar. And each alert ends with a result, read from the same counts: three dirty tables to zero in two minutes twenty." | Captions 7 and 8. Point at the two blue figures in Seating A, then at the owner's phone. |
| 1:32–1:53 | 5G | "Now the feed from the shop cuts out. Every camera reads Feed lost. After 30 seconds Lancar holds its alerts and the door sign stops sending customers to tables. It will not send anyone on a stale count." | Captions 9 and 10. The floor goes grey, then clears. |
| 1:53–2:40 | Benefit | "This morning: one customer lost with Lancar, six without. And the price, on screen: about a minute longer to order, because the counter paused. One morning proves little, so here are thirty the rules had never seen. The same crew without Lancar loses 22 customers. A stricter crew, who walk the tables every ten minutes whatever the bar is doing, lose 7, but their drinks take over five minutes. Lancar loses 5 and the drink takes four. Fewer lost than the same crew on all thirty mornings. It is all simulated, and it is all in the repo." | Caption 11. Click **More**, then **Results**. Point at 22 and 5 in the first line, then the plot, then the three columns, then the rows marked "worse". |
| 2:40–3:10 | AI | "Two kinds of AI. The forecast is real: trained on six months of public café sales, tested on 28 days it had not seen. It caught 55 of 72 rush hours. Copying last week catches 40. It cannot know about two late trains, so Lancar checks live arrivals against it. The second kind is vision: AI that turns camera video into counts. That part is simulated, and the page says so. Who moves is rules, on purpose, so a supervisor can read the reason." | In the sheet click **Forecast**. Point at the 08:00 bar and the first line. Then **Close** and click **All cameras**. |
| 3:10–3:45 | 5G | "Why 5G. Each camera has a SIM and sends video upstream to AI at the operator's edge. So a rented shop unit needs no server and no cable run, and mall Wi-Fi, shared with every shopper, is not in the path. A fixed camera sending two to four megabits upstream is a use 5G RedCap was specified for. Frames are analysed and dropped. Only counts are kept. The cameras, the link and the edge are simulated today. The alert to the phone is real." | Click **All cameras** again to close them. **More**, then **Why 5G**. Point along the five boxes left to right. |
| 3:45–4:10 | Sustainability | "Energy. Outside the rush, Seating B is close to empty. Lancar kept it closed for six and a half of the fifteen hours: air-con at 26 instead of 24, lights dimmed, never off, so the shop never looks shut. 84 kilowatt-hours a day down to about 80, just under five percent, in simulation. Switching the unit off saved more, but people then sat in a warm zone, so we dropped it." | In the sheet click **The day**. Point at the Seating B row, then the kWh line. |
| 4:10–5:00 | Impact, next step | "Customers lost on a simulated rush morning: five with Lancar, twenty-two for the same crew without it. It costs a minute at the counter. Next step is a week in a real café with real cameras, on the crew's own phones. We measure three things we assumed: how well a detector counts real tables, how long a real barista takes to tap On it, and how many customers really order ahead. Thank you." | **Close** the sheet. Leave the model on screen during questions. |

## If something goes wrong

| Problem | Do |
|---|---|
| Venue internet is down | Use `http://localhost:8000/web/`. Everything on the page runs offline. Only the real-phone alert needs the internet; skip it and let the on-screen phone answer. |
| The phone does not buzz | Keep talking. The on-screen phone shows the same alert and the run answers it after 8 seconds. |
| The page looks wrong or freezes | Switch to the video tab and narrate over it with the same words. |
| A judge interrupts mid-run | Click **Stop the guided run**. Use the buttons under the shop: **Sudden rush**, **Dirty tables**, **Cut the feed 90 s**, **Block a camera**. Or click a camera. |
| Running long at 3:45 | Skip the energy row. Go from 5G straight to the close. |

## Numbers you may say, and where each comes from

| Number | Source |
|---|---|
| Customers lost 22 (same crew, no Lancar), 7 (stricter crew, no Lancar), 5 (Lancar); fewer than the same crew on 30 of 30 mornings, fewer than the stricter crew on 25, more on 2 | `results/before-after-app.json`, `holdout_seeds_91_120` (simulated) |
| Order to drink 3.95 / 5.2 / 4.1 minutes (say "four", "over five", "four"); wait to order 2.25 → 3.3 (say "about a minute longer") | same block |
| One order in three on the app: 33% is the share of transactions Starbucks reports as mobile orders in its US company-operated stores, Q3 FY26 | Starbucks Card, Loyalty & Mobile Dashboard, updated 7 July 2026 (link in `results/how-measured.md`). One chain, one country: say so if asked |
| 55 of 72 rush hours with 29 false alarms, 40 (with 25) for last week's rule, 28 test days | `web/data/forecast-report.json` |
| A fixed camera sends 2 to 4 Mbps upstream | Ericsson's overview of 3GPP Release 17 RedCap, Table I: https://arxiv.org/abs/2203.05634. Say no other bitrate, frame rate, delay or accuracy figure: none is measured |
| 84 → 80.1 kWh (say "about 80"), 4.7% (say "just under five percent"); Seating B closed 6.5 of 15 hours | `results/energy-day.json` and `results/how-measured.md` (simulated) |
| 3 dirty, 1 clean table left, 1 queueing; none against three with no seat; 3 dirty → 0 in 2 min 20 s; 1 against 6 lost at the end; 0.9 minutes longer to order | on screen during the guided run (simulated, morning 53) |
| The earlier study, every order at the counter: 12.5 → 7 | `results/before-after.json`, `holdout_seeds_61_90`. Only if a judge asks about a shop with no app orders |

Say "simulated" at least once in each of the benefit, 5G and energy parts. Never say "22 to 5" without the stricter crew's 7 in the same breath. Do not say a ringgit or CO₂ figure: none is sourced.
