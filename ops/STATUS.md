# STATUS: Lancar, as found

Written Wed 9 Dec 2026, about 00:05 MYT. Branch `feat/judge-ready`, cut from `feat/demo-loop` (same tree as `main` and `origin/main`, commit `3ffab10`).

This folder (`ops/`) is local only. It is listed in `.git/info/exclude`, so nothing here reaches the public repo. Judges get the GitHub link in the submission form, and a public scorecard that says "AI: 6 of 15" would hurt us.

## How I checked

- Read every tracked file, the git log, `PLAN.md`, `task.md`, the organisers' briefing deck (36 pages), the participant guide PDF, and the event site's Challenge 01 brief and FAQ.
- Ran the demo from the repo (`python3 -m http.server`, open `/web/`), clicked every tab and every scenario, and took 23 screenshots at desktop, 13-inch laptop and phone sizes. They are in `ops/shots/before/`.
- Ran the six check scripts in `web/tests/`. All pass.
- No forks, no pull requests and no issues exist on GitHub (`gh pr list`, `gh api .../forks`).

## What works

| Piece | Evidence |
|---|---|
| Live page loads with no sign-in and no console errors | `ops/shots/before/01-first-paint.png` |
| Simulated shop: arrivals from the forecast, queue, till, bar, pickup, two seating zones, dirty tables, crew | `web/js/sim.js`, `web/tests/check-sim.js` |
| Zone-state messages every 2 simulated seconds in the frozen contract shape | `contract/zone-state.json`, `web/js/sim.js` `zoneState()` |
| Lancar's rule picks who can be spared and raises a "clear tables" alert | `web/js/rules.js`, `03-alert-waiting.png` |
| On-screen crew phone, **On it**, crew member walks over, tables clear | `04-alert-answered.png` |
| Real phone by QR code (no app): alert reaches the phone, tap comes back | `web/js/push.js`, `web/js/qr.js`, `web/crew.html`, `web/tests/check-push.js` |
| Time-to-spill for the queue and for seating | `web/js/dashboard.js` `timeToSpill()` |
| Flow and space tab: journey boxes and a zone-use heat strip | `05-after-rush-tab-space.png` |
| Plan-ahead tab: 7-day forecast, roster, mall-event scenario, approve | `05-after-rush-tab-plan.png` |
| Energy tab: per-zone AC state, kWh against "all units on" | `web/js/energy-ui.js`, `web/standin/energy.js` |
| Door screen driven by the same feed | `05-after-rush-tab-door.png` |
| Network tab: the path, message size, where 5G fits, link what-if | `05-after-rush-tab-net.png` |
| 30-seed before/after runs and a full-day energy run, with an honest method note | `results/before-after.json`, `results/energy-day.json`, `results/how-measured.md` |
| WorkBuddy proof: 9 masked screenshots and 5 prompt specs | `evidence/muaz/` |

## What is broken

| # | Problem | Evidence |
|---|---|---|
| B1 | **The shop stalls after one manual tap.** One click on **On it** sets `humanTapped` for good, which switches off the 12-second auto-answer. Every later alert then holds the simulation at real speed for 30 seconds. A judge who taps once and then looks at other tabs sees a frozen shop. | `web/js/dashboard.js` (`humanTapped`), `web/js/app.js` (`alertsOpen`); shots `05-*` and `06-*` show the clock moving 10 simulated seconds while set to 4x |
| B2 | **"Zone empty" does nothing visible in the morning.** At 08:21 Seating B empties but its AC stays on and "Saved so far" reads 0.00 kWh, because a rush is forecast. The energy step only works from the 13:30 start. | `06-zone-empty-energy.png` |
| B3 | **The proof is not on the page.** `results/before-after.json` is never loaded and `web/js/runs.js` is not in `index.html`. No tab shows before/after. | `web/index.html` script list |
| B4 | **No "data is old" state.** The header always says "live". During a link outage (Network tab) the zone cards keep their last values with no warning. The brief asks for "how recent and reliable the estimate is" and for an "unknown" state when the view is blocked. The earlier pitch page had "Cover the camera"; this build lost it. | `web/js/dashboard.js` `render()` |
| B5 | **The queue spills and Lancar says nothing.** The queue card turns red and predicts the spill, but the only alert type is `clear_tables`. The brief's own scenario is a queue reaching the walkway. | `web/js/rules.js`, `05-after-rush-tab-space.png` (11 in queue, 3 in the walkway, no alert about it) |
| B6 | `door.html` opened on its own shows "Waiting for the shop feed" for ever. | `07-door-standalone.png` |
| B7 | Clipped labels on the floor drawing ("ar" for Bar, "Ben (break"), and two overlapping time labels under the heat strip. | `01-first-paint.png`, `05-after-rush-tab-space.png` |
| B8 | Two hints disagree: the top strip says "press Sudden rush", the phone says "Press Sudden rush, then Tables dirty". | `01-first-paint.png` |
| B9 | On a phone the simulation, the controls and the dashboard stack in one long column, so cause and effect are never on screen together. | `09b-mobile-full.png` |
| B10 | The page will not load from a double-clicked file (it fetches JSON), so there is no offline fallback if venue Wi-Fi drops. | `web/js/plan.js` `load()` |
| B11 | `task.md` says 1 of 62 tasks done. In fact milestones M1 to M4 are built. | `task.md` progress table |
| B12 | `README.md` is a team notice board: fork instructions and times. It has no problem statement, no diagram and no run steps. | `README.md` |

## What is simulated, stubbed or assumed

Every item below is labelled on the page unless noted.

| Item | State |
|---|---|
| Camera, sensors, 5G IoT gateway, the 5G link | Simulated in the browser. Labelled. |
| Customers, crew, tables | Simulated agents with a fixed seed. |
| Forecast | A real ridge regression trained on public Maven Roasters data (Hell's Kitchen outlet), tested on 28 held-out days. Labelled "stand-in" because Shaqilah owns the final model. `web/standin/forecast_standin.py` |
| Mall-event uplift ×1.8 | Assumption, stated in `web/data/forecast.json`. |
| Roster rule | `max(2, ceil(high / 14) + 1)`, capped at 6. Asks for 4 crew at 06:00 for 12 expected orders, which looks wrong on screen. |
| Energy rules | Stand-in (`web/standin/energy.js`) until Lyn's engine lands. |
| AC power per zone | Hand-set constants in `web/js/sim.js`. Not from a real unit. |
| Crew answer time in the 30-seed runs | Assumed 8 seconds. Not yet timed on a real phone. |
| Ringgit and CO₂ | Absent. `benefit/assumptions.csv` has a header row only. |
| Alert to a phone | Real once a phone is linked (ntfy.sh over the internet). On-screen phone otherwise. |

## Each person's tasks and their real state

Teammates work 09:00 to 21:00. Their tasks are **not started because their day has not begun**, not because anyone is stuck.

| Person | Task (from `PLAN.md` §6) | State | Evidence |
|---|---|---|---|
| Muaz | M0 repo and contract | Done | `contract/*.json`, commit `e6aff73` |
| Muaz | M1 simulator | Done | `web/js/sim.js`, `web/js/floor.js` |
| Muaz | M2 dashboard and stand-ins | Done | `web/js/dashboard.js`, `web/standin/` |
| Muaz | M3 alert loop | Built. Real-phone timing and the 03:00 go/no-go are not recorded | `web/js/push.js`, `web/crew.html`; `results/how-measured.md` "Still to measure" |
| Muaz | M4 door screen, heatmap, journey, plan-ahead | Done | `web/js/{door,heat,journey,plan}.js` |
| Muaz | M5 integrate real forecast and energy; before/after runs; card on the page | In progress. Runs done on stand-ins; the card is missing (B3) | `results/`, `web/js/runs.js` |
| Muaz | M7 backup video | Not started | none |
| Muaz | M8 submit | Not started. Draft Owner not yet decided | participant guide, "1-Member Rule" |
| Shaqilah | S1 data and prep | Not started | `forecast/` holds only `README.md` |
| Shaqilah | S2 forecast model | Not started (stand-in exists) | `web/data/forecast.json` is the stand-in |
| Shaqilah | S3 roster and scenarios | Not started (stand-in exists) | `web/data/roster.json` |
| Shaqilah | S4 method note and sense check | Not started (Muaz drafted the note) | `results/how-measured.md` says "Draft by Muaz" |
| Lyn | L1 energy rules | Not started. Replied "on it" in the team chat on 8 Dec | `energy/` holds only `README.md` |
| Lyn | L2 energy engine and panel | Not started (stand-in exists) | `web/standin/energy.js`, `web/js/energy-ui.js` |
| Lyn | L3 architecture diagram and privacy note | Not started | `architecture/` holds only `README.md` |
| Lyn | L4 link and phone tests | Not started (scheduled Wed 16:30) | none |
| Caleb | C1 benefit numbers | Not started | `benefit/assumptions.csv` has a header only |
| Caleb | C2 deck skeleton | Not started | `deck/` holds only `README.md` |
| Caleb | C3 evidence collector | Not started | `evidence/caleb/`, `lyn/`, `shaqilah/` are empty |
| Caleb | C4, C5 deck v1, script, final PDF | Not started | none |

## Submission facts that shape the work

From the participant guide and the briefing deck:

- Judges pick the Top 10 between 12:00 and 13:00 on Thursday from the submission form, across 20 to 25 teams. That is two or three minutes a team.
- The form holds: a title (3 to 50 characters), a summary, a description (up to 3,000 characters covering problem, AI, 5G and value), up to 6 screenshots (the first is the cover), 1 to 3 WorkBuddy or CodeBuddy screenshots, a live URL, a GitHub link, a demo video link and up to 5 tech tags. The deck is 8 to 10 slides in the organisers' 8-section order.
- One person creates the draft and only that person can edit or submit it. A draft cannot be deleted.
- Finalists get a 5-minute pitch and 3 minutes of questions.
- The event site says "greater weight will be given to solutions that demonstrate clear sustainability benefits".
