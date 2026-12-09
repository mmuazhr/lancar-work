# Ideas parked (Wed 9 Dec, 15:40)

From a side discussion with Muaz. Nothing here is built unless a line says so. This file is local (not in git).

## The frame

Three clocks on the same camera counts:

| Clock | Decides |
|---|---|
| Live, seconds | Who moves right now |
| Forecast, days | Roster, zones, prep |
| Layout, months | Where things stand |

A repeated miss moves down a level: an alert that fires every day should become a schedule; a schedule that cannot fix it should become a layout change. Each level hands a plan back up.

Today the two layers sit side by side. The alert rules do not read the forecast. The forecast only (1) reopens or closes Seating B, (2) flags rush hours for the roster on the old page, (3) supplies the simulated customers.

## Links between the layers (Muaz's ideas, with notes)

1. **Counts back into the forecast.** The till only records buyers. Camera 5 counts who walked on, so the forecast can learn the real size of a rush. Not built.
2. **AI looks ahead for events.** Days ahead: public and school holidays, payday, Ramadan hours, mall promos, weather. Minutes ahead: train delay notices, app orders already placed. Not built. Cannot be proven on our data: the forecast is trained on a New York café's sales.
3. **Forecast helps live decisions.** Same queue of 9: rush starting, open the second till now; rush ending in 10 minutes, hold. Table round and restock before the rush. Not built. The one link we tried (alert early on a trend) lost: 7.5 customers against 7 on the hold-out mornings. Each new link must win on unseen mornings.
4. **Forecast takes over when the cameras go quiet.** Muaz: "when the sensor cutoff/or blocked - i think this is where the forecast coming, ofc 90s cut off no need to forecast, maybe 120 sec and above where forecast model come in and say hay check the table if it is okay or something". Reading: after 120 s with no counts, one notice built from the forecast for this hour plus the last counts seen, marked as an estimate. Not built. Passed to the engine session as an idea, not a task.
5. **Space module.** Month-end suggestions for movable items; set-ups for promo or event days on request; move the counter or the queue when the line always ends up outside; the system draws the new layout. Parked. Muaz will have WorkBuddy build the first version.

## What exists for the space module

- Branch `feat/layout-designer`, commit `d0b1336`, not merged, not pushed. The simulator, the rules and the batch runner accept an optional layout (queue room inside the door, walk-on length, tables per zone). Left out, every stored result is byte-identical (`before-after.json` a9d842c1, `energy-day.json` 446246a7). New test `web/tests/check-layout.js` passes.
- Spec for WorkBuddy: `evidence/muaz/prompts/06-layout-designer-spec.md` (untracked file in the main checkout; commit it with the WorkBuddy evidence).
- To start: `git checkout feat/layout-designer` in a separate working copy, or merge that one commit first. It touches a few lines of `web/js/sim.js` that the online-orders branch also edits, so expect a small merge there.

## Things to keep honest

- Only queue room and tables per zone have numbers. Table size, counter position and walking distance are not simulated.
- The gain from more queue room rests on one hand-set assumption (a newcomer walks on once 6 people stand outside). Show both readings.
- One seed is not a result. On seed 3, rush, without Lancar: 12 places inside instead of 8 took walk-ons from 8 to 4. Do not quote it.
- No language model behind an "ask" box until there is a server. A keyword box must be labelled as one.
- For Thursday's pitch these are "next steps" unless built and measured.
