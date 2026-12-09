# PROGRESS

A new session can resume from this file alone. Read `STATUS.md` and `SCORECARD.md` next.

## Rework requested: Wed 9 Dec, 10:30 (after the mentor session)

Muaz's words: the idea feels typical, the page has too many components and too much to read, he wants an isometric 3D view with a heat map, real iPhone and watch layouts, and no need to keep the WorkBuddy design. Keep in mind: customers first, increase revenue, reduce cost, improve customer experience. Deadline: as soon as possible (form locks Thu 10 Dec 12:00).

The mentor pushed on: the benefit to the customer, why it needs 5G, where the AI is, and that it looks like existing products. The mentor's five questions: the real problem; what 5G with AI makes possible that was hard before; how it improves life and business; how the prototype becomes a commercial operation; why it needs 5G.

Answers from the interview (all Muaz's choices):
- Layout A: 3D shop on the left, door sign, watch and iPhone stacked on the right, three numbers under the shop, everything else behind a menu.
- Look 1, "paper model": light, white walls, cream floor, warm heat, small dark figures.
- Screens: door sign for the customer, watch for the crew, iPhone for the owner.
- 5G story: camera with a SIM, video over 5G to AI at the operator's edge, no server or cabling in the shop. Privacy line becomes "frames analysed and dropped, only counts kept". Lyn's diagram changes.
- Shaqilah's WorkBuddy page (her own full version: forecast and plan, live floor, how it works; synthetic sales, 7.1% error): take her best ideas into ours (time-to-spill countdown, zone-by-hour heat grid, "why this forecast" breakdown, door-screen wording, 5-step loop). One page, one set of numbers.
- Forecast: keep the model trained on real public sales, show it her way, present it as the team's forecast, drop the "stand-in" label.
- Review: push the new page to `/lancar/web/next/` on the live site; the current page stays untouched until Muaz says swap.
- 3D view: plain canvas, no library (decided by me; reasons: nothing to download, works offline, records the same every time).

## Where it stands: Wed 9 Dec, 04:35

Pushed. Muaz said yes to Q1 and `main` went to GitHub at 06:39 on Wed 9 Dec as a plain fast-forward (`3ffab10..0ea034e`). The Pages build finished in 45 s. The guided run played on the live page afterwards: 82 s, 11 captions, customers lost 8 with Lancar and 14 without, no page errors, no failed requests (`ops/shots/live-after-push.png`). The branch `feat/judge-ready` is local only and equals `main`.

All five phases are done on `feat/judge-ready`. At the newest commit (`0ea034e`): all 8 check scripts pass, the smoke test passes, and `bash ops/tools/fresh-clone.sh` played the guided run three times from a fresh clone with identical timelines (82 s, 11 captions, customers lost 8 with Lancar and 14 without).

What happened after 03:10:
- Copy pass on the page and the pitch files, design review with one confirm round, `ops/SLOP_LOG.md` (sections 1 to 6).
- An outside judge (rubric, README, form text, six pictures only) gave 65 of 100. A code reviewer broke the demo three ways. Every item they raised is listed in `ops/SLOP_LOG.md` section 6 with what changed.
- New on the page because of them: the **Arrivals** row (last 10 minutes against the forecast), a queue-alert reason that says the bar can take the orders, a capacity note that no longer contradicts the alert after it, a comparison caption that quotes the table's own numbers, one kWh total, a guided run that answers at 8 s with or without a phone, and captions that scroll to what they point at.
- A second outside judge gave 66. Its mismatches are fixed or explained on the page (`ops/SLOP_LOG.md`, "Second outside judge"). The crew page and the lock screen now carry the "why you" line.
- A third outside judge read the final pictures and gave 66 again. After it, only form text and notes changed: the caption for picture 2, a result number in the summary, and eight new answers in `ops/JUDGE_QA.md`.
- A real phone answering early (1, 2, 4 or 6 seconds) leaves the captions and the lost counts the same (8 against 14); the run is only shorter.
- Form description is 2,838 characters of 3,000. Six pictures in `ops/shots/submission/` (cover is the end of the run: 8 with Lancar, 14 without). Film re-recorded at 1920×1080 (88 s, `ops/video/lancar-guided-run.mp4`).
- `main` is fast-forwarded to `feat/judge-ready` and pushed (06:39).
- `ops/SCORECARD.md` has the after-scores at the bottom.

Left for people, not for code:
1. Muaz: Q2 and Q16 (real phone photo and timing, one café supervisor quote), Q3 (who owns the form), Q5 (upload the film), Q12, Q15 and Q17 (the trains story, the stand-in label, whether the form mentions 4G).
2. Teammates: `ops/HANDOFF.md`, sections 1, 2a and 2b first.

Guided-run tools: `node ops/tools/take.js` (prints the timeline; exits non-zero if a caption is up for under 4 s; `REAL=1` also plays it on the wall clock; `V=1` prints the caption text), `node ops/tools/record.js <dir> 30 1600 900` with `DPR=1.2` (one picture per frame, 1920×1080), `node ops/tools/submission-shots.js` (the six form pictures), `node ops/tools/look.js` (five window sizes), `node ops/tools/smoke.js`.

Known small defects: in the film the column headings sit half under the caption bar while the page is scrolled to the comparison table; the crew tag stops showing "sent" once the result is in even if the person is still out; on the guided morning table-minutes left dirty are higher with Lancar (78 against 74), which the page shows and `JUDGE_QA.md` answers.

## Where things are

- Repo: `~/Documents/Project/lancar/repo`. Working branch: `feat/judge-ready` (cut from `feat/demo-loop` = `main` = `origin/main` = `3ffab10`).
- `ops/` and `.claude/` are in `.git/info/exclude`. Never commit them. Stage files by explicit path only (iCloud leaves " 2" duplicate files in the tree).
- No commit may carry a Co-Authored-By line or any mention of an assistant. Commit format: `<type>: <description>`.
- Local preview: a server from an earlier session is already running on `http://127.0.0.1:8137/web/` (started from the repo root). If it is gone: `python3 -m http.server 8137 --bind 127.0.0.1` from the repo root.
- Screenshots: `node ops/tools/shots.js ops/shots/<name>` (uses Playwright from `~/Documents/Project/spm-sejarah-game/node_modules`).
- Checks: `for t in web/tests/check-*.js; do node $t; done` must all print ALL CHECKS PASSED.

## Dates (MYT)

- Wed 9 Dec 09:30 to 09:45: mentor slot, Room 3. Teammates work 09:00 to 21:00.
- Wed 9 Dec 18:00 freeze, 22:00 planned submit.
- Thu 10 Dec 12:00: submission locks. 13:10: Top 10 pitch, 5 min plus 3 min questions.

## Phases

| Phase | State | Output |
|---|---|---|
| 0 Orient | Done about 00:05 | `ops/STATUS.md`, `ops/shots/before/` |
| 1 Score | Done about 00:15 | `ops/SCORECARD.md` (46.5 now, 78 projected) |
| 2 Build | Done 03:10 except teammate file pickup | see "Build notes" below |
| 3 Slop pass | Done 03:50, section 6 added 04:15 | `ops/SLOP_LOG.md` |
| 4 Demo package | Done 04:15 | `ops/DEMO_SCRIPT.md`, `ops/SUBMISSION.md`, `ops/JUDGE_QA.md`, `ops/DECK_OUTLINE.md`, `README.md`, video |
| 5 Verify | Done 04:35 | fresh clone ×3 PASS at `0ea034e`, `ops/SCORECARD.md` after-scores (outside judges: 65, 66, 66), code reviewer once |

## Decisions

| When | Decision | Why |
|---|---|---|
| 00:40 | Internal documents live in `ops/`, outside git | The repo is public and judges get the link |
| 00:40 | Teammates' folders stay untouched. Their tasks are not started because their day starts at 09:00, not because they are stuck | Muaz's rule from 8 Dec: only labelled stand-ins, owners replace them |
| 00:50 | One loop is the hero; the other pillars become supporting tabs, not cut | Rubric asks for one specific problem; the four pillars are Muaz's decision |
| 00:35 | The guided run is one continuous take from a 06:20 start, no reload | Headless search showed close 06:25, eco 06:32, forecast pre-cool 07:00, then the rush; one take is also the recording |
| 00:35 | A shadow simulation shows "the same shift without Lancar" live | Makes before/after visible in the demo itself, not only in a results tab |
| 00:40 | Queue response (was F12, optional) is now in scope | Headless runs showed the queue reaching 20 to 40 people in both arms with Lancar silent; that is the brief's own scenario |
| 01:00 | "Without Lancar" is always the strongest baseline we can build | A judge can only attack a weak baseline; the builder showed the self-directed order point made it worse |
| 00:55 | The direction contract and seed key stay in local files, not in `web/index.html` | The repo is public and carries no tool traces |
| 02:55 | Guided run uses seed 40 with the rush at 08:22 | First alert after the rush is the queue alert to Ben, the queue then sits at 7 against 11 to 14 without Lancar, a table alert follows with a measured result, and the timeline is the same with a 3, 8 or 20 second answer |
| 03:00 | A queue alert's result needs the queue inside the shop for a full minute | "queue 9 → 8 in 2 s" was noise |
| 00:50 | Only numbers from `results/` (labelled simulated) or from a page opened in this session may be quoted | No invented statistics |

## Design direction (chosen 00:50, local notes in `.impeccable/direction.md`)

"Station board": the page is the shift board a café keeps in the back room. Three columns on a laptop: **The shop** (simulated floor, door screen line, scenario buttons), **Lancar** (a ruled board, one row per zone, with the crew as name tags that move to the row Lancar sends them to), **Crew phone**. Light ground, ink text, one blue for Lancar's own moves, red only for "act now", yellow highlighter for "busy", hatching for "unknown". Headings and numerals in the system's DIN face (`--sign`: DIN Alternate on macOS, Bahnschrift on Windows), body in the system font, no web fonts. Tokens live at the top of `web/css/app.css` and every other stylesheet reads them; `floor.js` reads the same variables so the drawing matches. Design-skill seed key `ea59b132` (kept here, not in the public repo).

## Build notes

- Offline copy of the data: `web/data/bundle.js` via `node web/tests/build-bundle.js`. **Re-run it after any change to `web/data/*.json` or `results/*.json`.**
- "Without Lancar" is the strongest baseline: a crew that already walks the tables every 10 minutes. The self-directed order point is a third arm (`crew_order_point`), and it loses more customers.
- Alert settings were chosen on seeds 1 to 30 and run once on seeds 61 to 90. Do not retune without a new hold-out.
- The alert can name Ben while Ben is still taking orders (the rules can not see him come back); a barista then goes instead. Mornings where that happens were kept out of the guided run. It is a known limit, listed for the judge questions.
- If `web/data/forecast.json` changes (Shaqilah's forecast replaces the stand-in), arrivals change, so: rerun `run-before-after.js`, `run-energy-day.js`, `build-bundle.js`, all checks, then `node ops/tools/take.js`. If the gate fails or the story is wrong, pick a new morning with `node ops/tools/take-search.js 1-60 08:22` (want: no alerts before the rush, the first alert after it is ORDERS>Ben, a table alert to Ben with a result follows) and set `PLAN.seed` in `web/js/tour.js`. Then retake the submission pictures and the film, and update the numbers in README, SUBMISSION, DEMO_SCRIPT, JUDGE_QA, DECK_OUTLINE and HANDOFF.
- Fresh-clone test: `bash ops/tools/fresh-clone.sh` (clone, serve, three guided runs, all checks). Passed at `bf9c73d`, three identical runs.
- Submission pictures: `node ops/tools/submission-shots.js`. Film: `node ops/tools/record.js <dir> 30` then ffmpeg (command in the tool's header).
- Tools: `node ops/tools/look.js` (five window sizes, three states, into `ops/shots/look/`), `node ops/tools/smoke.js` (stall, feed cut, blocked sensor, tabs).

## Wed 9 Dec, 11:26 MYT: the new page at `web/next/` (preview, current page untouched)

Live: https://mmuazhr.github.io/lancar/web/next/ · commits `8e3c10f`, `0a14ad7`, `4c4c9f7`, `f3145aa` on `main`, all inside `web/next/`.

- **Page:** paper-model shop with heat on the left; door sign (customer), watch (crew), phone (owner) on the right; three numbers under the shop. Same engine as the current page (`../js/*`), drawn by `web/next/js/twin.js`, `view.js`, `cues.js`.
- **Behind "More":** one side sheet, five tabs (`web/next/js/sheets.js`): Results (30 hold-out mornings, per-morning chart, what got worse), Forecast (hourly bars, rush line at 35, "why this forecast" from the model's own terms), The day (zone-by-hour grid, Seating B closed 7.1 of 15 hours, 84.0 → 76.2 kWh), Why 5G (camera with SIM → 5G → edge AI → counts), How it works (five steps, real against simulated).
- **Time-to-spill tag:** "Queue at the door in about N min" on the model, read from the engine's own 5-minute trend line; shown at 10 minutes or less, while the feed is fresh, the queue count is known and nobody is already sent. **It does not meet the plan's own test:** the demo's rules do not act on the trend (they wait for the queue to pass the door), so the tag counts down and the alert then reads "queue 9 → 7". Q21 asks Muaz to keep or drop it.
- **Generated data (additive, nothing shared touched):** `python3 web/next/tools/forecast_why.py` → `web/next/data/forecast-why.js` (asserts every hour equals `web/data/forecast.json`); `node web/next/tools/day_grid.js` → `web/next/data/day-grid.js` (30 full days, seeds 1 to 30, all zones open).
- **Checks:** `node ops/tools/parity.js [live-url]` (old page against new: same alerts, outcomes, feed cut, end time, 8 against 14); 8 `web/tests/check-*.js` pass; pages tested at 1366×768, 375 wide, and from `file://`; all re-run on the live site.
- **Outside source opened today:** Ericsson overview of 3GPP Release 17 RedCap (arXiv 2203.05634), Table I: video surveillance 2 to 4 Mbps economic video, uplink heavy. Only the 2 to 4 Mbps figure is on the page.

**Found, not fixed (shared file, wait for the swap):** `web/standin/forecast_standin.py` gives every future weekday the same "last four weeks" input, taken from the four days `n_days - 7w` (Saturdays, since the data ends on a Friday). Measured on 9 Dec by recomputing the seven days with same-weekday rows (nothing written): 26 of 105 hours change, the largest by 4 orders (Wed 07:00, 23 → 19), Wed 08:00 to 10:00 go 45/44/44 → 46/45/45, and no hour crosses the rush level of 35. Fixing it changes `forecast.json`, so arrivals, so every result. The page says "Same hour in recent weeks" and shows no average.

**Still to do, on Muaz's word:** the swap, then six pictures, film, form text, README, demo script, Q&A, deck outline; stale privacy lines (`README.md:31`, `README.md:39`, `web/index.html:40`, `web/js/net.js:229`, form text, Q&A); the forecast "stand-in" sentence. Not built: break-even box.

## Wed 9 Dec, 12:20 MYT: walking crowd and camera views at `web/next/` (preview)

Commits `46c878e` (movement), `f10f801`, `60f0661`, `f31c52b` (cameras) on `main`, only `web/next/`. Engine and shared files untouched; parity with the old page still "same" on all eight lines.

- **Movement (`web/next/js/crowd.js`):** every figure walks at a steady pace along waypoints instead of sliding between sim states. Measured per drawn frame: largest step 8.8 plan units at 1x, 18.5 at 4x, none over 20 (`scratchpad smooth.js`).
- **Passers-by:** grey figures on the far side of the walkway. Scenery only: not in the simulator, not counted anywhere. The key under the heat scale says customer / passer-by / lost.
- **Walk-aways:** one red figure for each customer the simulator records as lost. `turned_away` → comes to the end of the queue, pauses, walks on ("walked on"); `walkouts` → the pick-up customer with no seat walks out ("no seat, left"). Guided run: 8 red figures, tile says 8. They react to the queue's length (sim rule: 14 in the queue), not to the door sign.
- **Cameras:** four, one per zone. 1 and 2 on the north wall (Seating A, B), 4 on the west wall (queue), 3 on a post at the till end of the pick-up counter (moved there on Muaz's word, 12:35). Each draws thin rays from its lens to the corners of its zone; stronger on hover or when open; dashed grey when the feed is lost; none when the lens is blocked.
- **Camera pictures (`web/next/js/camview.js`), as Muaz asked at 12:25 to 12:35:** one box per camera, no tabs. A small live picture sits beside each camera on the model with a thin line to it. Click the small picture (or the camera) and it becomes a large box at the foot of the model; "All cameras" opens all four large. Each large box: the zone outlined, a box on each person the simulator holds in that zone, and "Sent to Lancar" with the count last received. Boxes matched the received count within 1 on 10 of 10 samples per camera, local and live. Blocked lens: dark frame, "Lens blocked". Feed lost: "Feed lost". No confidence, frame rate, resolution, bitrate or delay shown, because none is measured. Small pictures are hidden below 1100 px wide.
- **Independent review (fresh reviewer, 12:30):** red figures equal the lost count in four runs; shared files untouched; no tool mentions; no invented numbers. Fixed from it: walking pace is now capped at twice a walk (largest step per frame 5.1 units at 1x, was 8.8); the feed-lost picture no longer says which leg failed. Left as is: a page opened in a background tab shows no red figures for losses before its first frame; several no-seat walk-outs in one frame overlap.
- **What to say if asked:** the pictures are drawn from the simulator, not from video. No real camera, no real detector. Each large box says "Simulated".
- Last commit `f31c52b`. Parity "same" on all eight lines, 8 engine checks pass, pages pass at 1366x768, 375 wide and from disk.

## Wed 9 Dec, afternoon: the swap, never-off energy, lamps, camera 5

- **Swapped.** `web/index.html` is the model page; the old page is `web/classic.html` (banner on it says so); `web/next/index.html` redirects. Way back: `git revert 3affdb7`. `node ops/tools/parity.js` compares the two pages and still reads "same" on all eight lines.
- **No live camera.** Muaz decided: keep the labelled simulation, no detection model.
- **Camera 3's small picture** hangs outside the model like the others (all small pictures now hang from points on the outside of the building; test: scratchpad `outside.js`, four screen sizes, both views).
- **Energy: never off.** Removed the "off after 30 empty minutes" rule from `web/standin/energy.js`. Reran `web/tests/run-energy-day.js`: 84.0 → 79.87 kWh, 4.9% (3.6 to 5.8) after the reopen fix below (it read 79.75 and 5.05% before the fix), warm person-minutes 35 → 0. `results/before-after.json` is byte-identical after a rerun, so the customers-lost numbers stand. Updated: `results/how-measured.md`, `web/data/bundle.js`, `web/tests/check-energy.js`, README, form text, script, Q&A, deck outline.
- **Air-conditioning units and lamps** on the back wall of each seating zone (`fittings()` in `web/next/js/twin.js`). The unit shows its set temperature from the simulator ("24 °C", "26 °C ECO"); lamps dim when the zone is closed. Lamps are drawn only: no lighting kWh.
- **Camera 5, outside the door** (post at the far edge of the walkway). Counts: came in = the queue zone's `in_total` from the zone message; walked on = the simulator's `turned_away`. No rule reads it, nothing added to the contract. The guided run opens camera 4 at caption 4 and camera 5 at caption 6.
- **Pictures:** `node ops/tools/submission-shots.js` → `ops/shots/submission/` (11 pictures; the form's six are listed in `SUBMISSION.md`). Old page's pictures: `ops/shots/submission-first-page/`.
- **Film:** `DPR=1.5 node ops/tools/record.js <dir> 30 1440 900`, then ffmpeg → `ops/video/lancar-guided-run.mp4`.
- **After an independent review (14:40):** (1) reopen bug in `web/standin/energy.js` rule 1: it tested the unit's mode, so a zone closed less than 7 minutes before a rush or a full Seating A stayed closed (unit on, zone shut) for as long as the rush lasted. Now tests "closed". New test in `check-energy.js` fails on the old rule. Days with more walk-outs under the energy rules: 3 of 30 → 0. `before-after.json` still byte-identical. (2) The owner's phone said "26 °C" at the moment of closing; eco comes at 12 empty minutes, so the note now reads "lights dimmed, then air-conditioning to 26 °C". (3) Camera 5: header is "Counted at the door" (not "Sent to Lancar"), a red box means walked on only, and the guided run opens it again when the feed is back so the run ends on "76 came in · 8 walked on" beside the tile's 8. (4) `how-measured.md` says where 9.3% and 35 person-minutes come from (commit `c4cb92b`).
- **PLAN.md** has a dated note that the 5G design and the energy rule changed.

## Wed 9 Dec, late afternoon: app orders in every morning, anyone can be moved (branch `feat/online-orders`)

Asked by Muaz at 14:50: count online orders; let Dina and Aina help too; taking orders along the queue is not the point.

- **Simulator.** `onlineShare` (default 0, so the old study and `classic.html` are byte-for-byte unchanged). On the page and in the new study it is `LancarSim.APP_SHARE` = 0.33. App orders are a share of the forecast's orders. They reach the bar 3 to 8 minutes before the customer walks in; the customer skips the queue.
- **Rules.** `tillSpareAt` (page and study: 4). For a tables alert: floater first while the bar has room; the till person first while the bar is loaded and 4 or fewer are queueing (the counter pauses, `pause_counter` on the alert); else one barista, taking turns. Off by default.
- **Study.** `web/tests/run-app-orders.js` → `results/before-after-app.json`. Three arms on the same customers: same crew no Lancar (`bar_first`), stricter crew no Lancar (`rounds`), Lancar. Rules chosen on mornings 1 to 30; mornings 91 to 120 run once. Hold-out medians, customers lost: 22 / 7 / 5. Lancar lower than the same crew on 30 of 30, lower than the stricter crew on 25, higher on 2. Cost: wait to order 2.25 → 3.3 minutes on all 30. Sensitivity (20% and 50% app share, app customers all takeaway, no rush) is in the file and the method note.
- **What the tuning showed.** Letting the till person go did not cut customers lost on mornings 1 to 30 (5 against 5.5). It was kept because drinks come out faster for both kinds of customer. The second till almost never opens once app orders are in (4 times in the 30 hold-out mornings).
- **Energy days** rerun with app orders: 84.0 → 80.1 kWh, 4.7% (3.6 to 6.0), Seating B closed 6.55 h, 0 warm person-minutes, more walk-outs on 0 of 30.
- **Page.** App customers are green; the till shows "Counter paused"; the door sign says "Counter back in a moment · app orders as usual"; watch and owner's phone say "counter pauses/paused". Results sheet shows the three crews and marks every row where Lancar is worse than the same crew. Guided run is morning 53, 86 seconds, 11 captions: the counter pauses and Aina clears Seating B; Ben is already clearing so Chong takes the next one; ends 1 lost against 6, with "0.9 minutes longer to order" in the last caption.
- **Checked.** 8 engine checks (new ones for app orders, the paused counter, barista turns); all three result scripts reproduce their files; `before-after.json` still `a9d842c1d439`; classic's guided run identical to the live one; six long runs with every button pressed, no errors; page opens from disk; Results sheet fits a phone; a tap on a real phone after 1, 2, 4 or 6 seconds gives the same captions and end numbers.
- **Not done.** The crew phone page (`web/crew.html`) shows the pause only inside the reason text. `classic.html` stays walk-in only, and its Energy tab now reads the rerun energy file.

## Blocked

Nothing. Open questions are in `QUESTIONS.md`.
