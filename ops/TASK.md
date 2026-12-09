# Lancar floor manager: tasks

Written Wed 9 Dec, 16:40 MYT, from the interview with Muaz. This file is the source; the tracker page mirrors it.
Form locks Thu 10 Dec, 12:00 MYT.

## What we are building

A floor manager that decides and acts. Cameras give live counts. A look-ahead model says what the next minutes look like. The floor manager asks that model when it has something to decide, picks an action (or waits), and sends it to staff. Each night it replays the day's decisions as what-ifs and retunes its own rules.

## The bar it has to clear

| | Must be true on the 30 fresh test mornings |
|---|---|
| Walk-in customer, door to drink (wait to order + order to drink) | Median lower than the same crew without Lancar, and lower on at least 20 of the 30 mornings |
| App customer, order placed to drink in hand | Median not longer than without Lancar |
| Customers lost | Median 7 or fewer |

Shown beside it as costs, whatever they turn out to be: minutes of pick-up time pushed back, alerts per morning, drinks served.

The crew without Lancar gets every habit it can do by eye (first come first served, Aina stepping to the bar when nobody queues, a fixed "4 in-store drinks then 1 app drink"). The floor manager's edge has to come from timing, the cameras and the app.

If the bar is not cleared: stop and ask Muaz. With no answer, the live page stays as it is.

## What the floor manager may decide

| Lever | Status |
|---|---|
| Tables: wait, Ben, Aina or a barista | Hook written on the side branch |
| Bar lanes: two hands on in-store drinks, one on app drinks, first come first served inside each lane, with a set number of in-store drinks before each app drink | To build |
| Later pick-up time for new app orders when the bar is overloaded | To build |
| Aina helps the bar when nobody is queueing | To build. The till was idle 1.1 of 35 rush minutes, so expect little |
| Bring Ben in earlier, same paid hours | Last, and may be cut: honest only if the rush can be forecast |

Left out: a second till or help taking orders (ruled out), "customers in the shop first" (replaced by first come first served per lane), prep before a rush (no sourced speed-up).

## When the floor manager asks the forecast and decides

Muaz left this to the build ("you decide what is the best"), Wed 9 Dec 17:20.

| Trigger | Fires when | Forecast horizon asked | Decision |
|---|---|---|---|
| Tables | A zone has 2 or more dirty tables, or 1 dirty table while someone stands with no seat or no clean table is left | Next 1 to 5 minutes | Wait, Ben, Aina or a barista |
| Bar | A bar hand becomes free and both in-store and app drinks are waiting | Next 1 to 5 minutes | Which lane the next drink comes from |
| App order | A new app order arrives | Next 5 to 10 minutes | The pick-up time to promise |
| Till idle | Nobody is queueing and drinks are owed | none | Aina helps the bar until a customer arrives |
| Heartbeat | Every 60 seconds, even when nothing looks wrong | Next 10 to 15 minutes | Get ahead of a rush: clear now, switch lanes early |
| Start of shift | Once in the morning, again if the day's picture changes | The hours ahead | When Ben starts, when Seating B opens |

### What the forecast tool is asked (Muaz's wording to Shaqilah, 17:25)

"How many people will come within the next 10 minutes that want to dine in?" The forecast returns numbers; the floor manager decides from them (none coming: leave the tables, keep making coffee).

| | Fields |
|---|---|
| Asked with | time now, minutes ahead (default 10), live counts (queue, drinks owed, seated, clean and dirty tables) |
| Answers with | expected arrivals, expected sit-in customers, a low and high value for each |

The stand-in answers in this shape. Shaqilah's model swaps in behind the same question.

Quiet rules: a "wait" on a zone lasts 60 seconds unless something there changes; after staff answer an alert, that zone is quiet for 5 minutes.
The lines above only say when to ask. Whether to act is what the floor manager learns.

How the work is done: helpers write the code (at most two at a time, top tier Opus at medium effort); the main session briefs them, re-runs their tests, reads their diffs and reports.

## Tasks

| # | Task | Status |
|---|---|---|
| 0 | Checkpoint the side branch: checks pass, old results reproduce exactly, commit | Done 17:32: six commits on the side branch, checks pass, old results reproduce exactly |
| 1 | Can-it-win probe on mornings 1 to 30: each lever switched on by hand, one at a time and together, against the fair crew. **Verdict to Muaz by 19:30 tonight** | Done 17:40. **Answer: no.** No hand setting beat a fair crew on walk-in time with lost at 7 or fewer and app customers no slower. Lanes only move waiting from walk-ins to app customers (all-customer time 6.42 with or without them). Stopped for Muaz's decision |
| 2 | Floor manager core: decision points, when it asks the look-ahead model, the levers that passed the probe | Waiting |
| 3 | Training and nightly retune (training mornings only) | Waiting |
| 4 | Freeze and commit the rules, then run the 30 fresh test mornings once | Waiting |
| 5 | Wire into the page: alerts and log show what it decided and why, including "wait" | Waiting |
| 6 | Independent review and all checks | Waiting |
| 7 | Hand-over notes for WorkBuddy: wording, guided run, film, pictures, deck, form | Waiting |

## Decided in the interview

- Total time means door to drink, not door to seated.
- Customers lost may go up to 7 (today's Lancar: 5; same crew without Lancar: 22).
- The look-ahead is a stand-in for now, with a fixed input and output. Shaqilah's model swaps in when her files reach `forecast/`.
- Core done means the engine is wired into the page. WorkBuddy takes the rest.
- Tracker is a private page. At most two helpers at a time, model chosen by how hard the task is.

## Assumed, say if wrong

- The floor manager sends to staff directly, with no approval step. The supervisor sees every decision in the log.
- A later pick-up time assumes app customers come at the later time. It is also tested with a share of them coming at the original time.
- Last moment to put the floor manager on the live page: 03:00 Thu. After that the live page stays.
- Each lever is off by default. The two existing results files must still reproduce exactly.

## Found by the independent check (Wed 9 Dec, 17:50)

- The four levers are sound: drinks are conserved, the bar never exceeds three hands, long app waits stay inside the averages, paid minutes for Ben are equal. The "no" holds whichever crew is the yardstick, per morning, and with the quirk below fixed.
- **Quirk in the live engine, to disclose in `results/how-measured.md` before the lock (engine not to be changed, the test mornings are spent):** a drink already started keeps its finish time when the person making it is sent to clear tables, so it finishes with nobody making it. Per morning on mornings 1 to 30: same crew 0.65 drink-equivalents (0.44% of drinks served), stricter crew 1.78 (1.19%), Lancar 1.27 (0.85%). It helps the stricter crew most, Lancar less, the same crew least.
- Weak spots in the new tests (no conservation test, averages compared rather than single customers) and two unused edge cases in the earlier-floater option. To fix only if the levers are kept.

## Trade-off curve (Wed 9 Dec, 17:55, mornings 1 to 30, 225 threshold settings through the decision hook)

Extra order-plus-drink time per customer (all customers, against the crew that ignores tables) and customers lost: +0 s, 26 · +4 s, 18.5 (one send a morning) · +21 s, 15.5 · +28 s, 12.5 · +31 s, 11 · +37 s, 10 · +47 s, 8.5 · +56 s, 4 · +58 s, 3 (ten sends) · +94 s, 1 (fifteen sends). Today's Lancar rule: +63 s, 5.5. No setting is faster than the crew. Lost at 7 or fewer needs about +50 s. Script and rows: scratch `v2/curve.js`, `v2/curve.json`.

## Time-shift probe: the bar, written before its numbers (Wed 9 Dec, 18:38)

Muaz: "there must be a way" to improve both, and "yes but i need a stronger result". The only lever family with any sign of it moves hands and work across time: Ben's hours moved earlier on the forecast, app orders promised a later pick-up when the bar is overloaded, and the pickier table rule.

- **Mornings:** 300 fresh ones (5001 to 5300), never used before. Three in four have a rush, starting anywhere from minute 20 to 100; one in four has none. Mornings 1 to 30 are retired (about 300 settings tried on them).
- **Measurement fixed for every arm, the crews included:** a drink stops when its maker walks away; customers still waiting at the end of the run are counted.
- **Forecast, an assumption:** it flags a rush 76% of the time (also shown at 0, 50 and 100%), is off by up to 10 minutes on the start, and raises a false alarm on one quiet morning in five.
- **Comparator named in advance:** the no-Lancar crew, or the same crew with Ben always starting early without any forecast, whichever has the lower walk-in time. If Ben-always-early matches Ben-on-forecast, the gain is a roster change, not the system, and is reported that way.
- **Arms fixed in advance:** 5 crews, 18 Lancar settings (3 table rules, Ben default or on forecast, pick-up push off or at 5 or 3 drinks owed), 4 sensitivity runs, 1 run without table alerts. No lanes, no till help.
- **"Stronger" means:** median walk-in order-plus-drink below the comparator's, lower on at least 200 of the 300 mornings, customers lost 7 or fewer, app customer's wait in the shop not longer.
- **Open with Muaz:** app order-to-drink (counted from ordering) will probably be longer, because the pick-up is promised later. Both app measures and the share of app drinks ready at the promised time are reported. He decides whether that passes.
- **If it holds:** freeze the one setting, commit, run mornings 121 to 150 once. If it does not: stop and tell him.

**Candidate check (Wed 9 Dec, 18:50, mornings 1 to 30, rerun by me):** with drinks paused when their maker walks away and end-of-run waiters counted, the hand-set candidate (Ben 20 minutes earlier, pick-up pushed at 5 owed) is no longer faster for walk-ins: 6.44 against the crew's 6.36 minutes (lower on 13 mornings, higher on 17), app wait in the shop 0.89 against 1.11, app order-to-drink 7.14 against 6.09, lost 4 against 26. The earlier 0.25-minute edge came from drinks finishing with nobody making them. Reading: about the same in-shop waiting, 22 more customers kept; not faster.

## Decision (Wed 9 Dec, 18:46)

Muaz: "okay it is what it is but we know we can scale it easily, so coming back what is the decision". Decision taken by the build, his to overrule:

1. **Claim:** Lancar keeps about 22 more customers on a rush morning for about the same wait in the shop. Not "faster".
2. **Floor manager =** pickier table rule (2 dirty tables and 2 people standing) + later pick-up for app orders when the bar is overloaded + Ben's hours moved onto the forecast rush. Which of the three stay depends on the 300-morning test now running.
3. **App customers:** a later promised pick-up is treated as acceptable when told up front, and shown as a cost row. Assumed; he has not answered.
4. **Gate:** one setting frozen and committed, then mornings 121 to 150 run once. Pass = customers lost 7 or fewer, walk-in order-plus-drink within 0.2 minutes of the comparator crew, app wait in the shop not longer. Fail = live page stays.
5. **Then:** wire into the page (alerts and log show what it decided and why, including "wait"), independent review, hand-over notes for WorkBuddy.
6. **Not tonight:** trade-off slider, night-time language-model review, other crew sizes and table counts, lanes, till help. Listed for the "what's next" slide.
7. **Last moment to go live:** 03:00 Thu.
