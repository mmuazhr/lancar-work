# Spec 06: Layout designer, first version

Prompt spec for WorkBuddy. Parked on Wed 9 Dec: not started as a page. Scope: **only the new files listed below**. Do not edit any existing file. Do not run git commands. Test pure functions with `node`.

## Why this exists

The challenge is "Intelligent Visitor Flow and Space Utilisation". Today Lancar moves people (who stands where, right now). It says almost nothing about space. This page lets a manager change the floor, test the change on simulated mornings before lifting a table, and ask for a suggestion.

The idea behind it, in one line: an alert that fires every day should become a schedule, and a schedule that cannot fix it should become a layout change.

Everything here is simulated and must say so. No number may be written by hand: every figure on the page is computed in the browser from the simulator.

## What already exists (branch `feat/layout-designer`, commit `d0b1336`)

The simulator accepts another floor layout. Nothing changes when it is left out.

```js
LancarRuns.runOne({ seed, minutes: 180, scenario: "rush", alerts: true,
  layout: { queueRoom: 12, balkAt: undefined, tables: { seat_a: 5, seat_b: 5 } } })
// returns { lost, turned_away, walkouts, wait_min_avg, drink_min_avg, dirty_table_min, standing_min, served, ... }
```

- `queueRoom`: people who fit in the queue inside the door. Today 8.
- `balkAt`: queue length at which a newcomer walks on. Today 14 (6 standing outside). Left out, it follows the door: `queueRoom + 6`.
- `tables`: tables per seating zone. Today Seating A 6, Seating B 5. One customer per table.
- `web/tests/check-layout.js` shows each option taking effect.

These are the **only two levers with numbers**: queue room and tables per zone. Table size, counter position and walking distance are not in the simulator. They may be drawn and dragged, but must be marked "drawn, not tested".

## The one assumption the whole page rests on

"A newcomer walks on once 6 people stand outside the door" is set by hand. Read the other way ("walks on once 14 are queueing in total"), more room inside changes nothing. The page must:

- run both readings and show both,
- say in one plain sentence that the gain depends on this assumption.

## Queue room must cost floor

The simulator has no geometry, so the page's own grid must make it cost something. Rule for this version: the queue lane is cells on the plan; a lane cell cannot share a cell with a table or its two stools; each lane cell holds one person. Extending the lane into a seating zone removes the tables it overlaps. Without this rule a search just answers "maximum queue room".

## Plan coordinates (same as the model on the main page)

Plan is 680 × 600 units. Shop floor x 30–650, y 20–540. Door gap in the front wall x 60–120. Walkway y 546–612.

- Seating A: x 50, y 40, w 270, h 250. Tables at (100,90) (185,90) (270,90) (100,200) (185,200) (270,200).
- Seating B: x 350, y 40, w 290, h 250. Tables at (405,90) (495,90) (585,90) (450,200) (540,200).
- A table has a stool 21 units to its left and right.
- Queue lane today: 8 places from (206,506) leftwards, 20 units apart. Till at x 240–254, y 484–530. Bar from x 300 to 632 at y 468–482. Pick-up area x 306, y 384, w 330, h 76.

## Files to create

```
web/js/layout.js            window.LancarLayout   plan model, checks, simulator settings, search (pure, no DOM)
web/layout.html             the page
web/next/js/designer.js     window.LancarDesigner the page's behaviour
web/next/css/designer.css   every selector prefixed .ld-
web/tests/check-designer.js
```

## `web/js/layout.js` (pure)

- `today()` returns the plan above as data: `{ tables: [{ zone, x, y }], lane: [{ x, y }], fixed: [...] }`.
- `check(plan)` returns a list of problems: overlap, a table outside its zone, a lane that does not reach the till, the door blocked.
- `settings(plan)` returns `{ queueRoom, tables: { seat_a, seat_b } }` by counting lane cells and tables per zone.
- `test(plan, { seeds, scenario, rate })` runs each seed with and without Lancar on today's plan and on `plan`, for both readings of the walk-on rule, and returns medians: customers lost, walked on, left with no seat, wait to order.
- `suggest({ seeds, goal })` lists every plan reachable by extending the lane 0 to 8 cells into Seating A (removing overlapped tables) and by moving up to 2 tables between zones, tests each, and returns the best three with the reason in one sentence. Enumerate; do not write an optimiser.
- Pick on seeds 1–30. Report on seeds 121–150 (ask Muaz first: the other engine work may have reserved a block).

## The page

Laptop only. Must work opened from disk (`file://`): load data through `web/data/bundle.js`, no `fetch`.

1. **Plan, top-down, inline SVG.** Tables drag and snap to a 20-unit grid. The lane's free end drags to make it longer or shorter. Problems from `check` show as one line under the plan.
2. **Test this layout.** Runs `test` and shows today against the new plan, side by side: two plans, one small table of medians, moved items outlined. Both readings of the walk-on rule, with the sentence about the assumption.
3. **Suggest a layout.** Runs `suggest`, shows three small plans with numbers. Clicking one loads it into the plan.
4. **Ask box.** A text field with example chips: "The queue is always outside", "More seats at lunch", "Promo day". It reads a few kinds of request by keyword and sets the goal and the scenario. For a promo the visitor sets the extra customers themselves (a slider, 1.0× to 2.5×): no invented uplift. Anything it cannot read gets: "I can read these requests so far: ...". Label it "reads a few requests by keyword in this version". **Never call it a language model or AI chat.**
5. **Footer.** "Simulated. Queue room and tables per zone are tested. Everything else on the plan is drawn, not tested."

If no layout beats today's, the page says so. It is still a tool for testing a layout.

## Ground rules

- Plain HTML, CSS and JavaScript. No build step, no framework, no CDN, no external fonts.
- Classic `<script>` files, one global each; `layout.js` also loads in node.
- Look: same as the main page (`web/next/css/next.css` variables). Light, calm, plain. No gradients, no glow, no emoji, no exclamation marks.
- Do not touch `web/next/js/twin.js`, `web/index.html`, `web/js/sim.js`, `web/js/rules.js`, `web/js/runs.js`. The link from the main page's More menu is added by Muaz at merge.
- Write no layout number into the README, the form text or the deck. The engine may still change.

## Tests (`web/tests/check-designer.js`)

- `settings(today())` equals `{ queueRoom: 8, tables: { seat_a: 6, seat_b: 5 } }`.
- Extending the lane over a table removes that table and adds lane places.
- `check` reports an overlap, and reports nothing for `today()`.
- `test(today())` gives the same medians for "today" and "new plan".
- `suggest` returns at most three plans, each passing `check`, none equal to today.

## Later, not in this version

- Drawing the new layout in the isometric model.
- A real language model behind the ask box (needs a server; the site has none).
- Month report from real counts: which alerts repeat, how often the queue is outside, seat use by hour.
- Event and promo days planned from the forecast.
