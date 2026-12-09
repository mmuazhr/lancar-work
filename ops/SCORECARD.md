# SCORECARD: scored as a strict judge

Written Wed 9 Dec 2026, about 00:15 MYT, against commit `3ffab10` (what is live on GitHub Pages now).

**How I scored.** The Top 10 are picked in one hour from the submission form, so I scored what a judge sees in two minutes: the live link's first screen, the GitHub README, and the form's text and screenshots. Anything that needs a sixth tab, a second page or an explanation counts as missing. The rubric text is quoted from the briefing deck, page 14.

## Score now: 46.5 / 100

| Criterion | Weight | Score now | Evidence (file, screenshot or demo moment) | What a top entry shows | Gap | Fix | Effort (hrs) | Points gained |
|---|---|---|---|---|---|---|---|---|
| **Working prototype, usability and demonstration.** "Demonstrate a working core task, clear user flow and how the prototype responds when conditions change." | 35 | 19 | The loop works: `03-alert-waiting.png`, `04-alert-answered.png`. But the first screen needs a click and about 25 seconds of waiting. After one manual tap the shop stalls (B1). "Zone empty" shows no change in the morning (B2). No failure case. `door.html` alone dead-ends (B6). | One click plays the whole story with captions. The page reacts on screen to a rush, to a lost data feed and to a quiet hour. It never stalls and never shows a blank state. | No guided path; one stall bug; one dead scenario; no "unknown" state | F1 guided run, F2 unknown state, F5 outcome log, F6 energy step, F11 offline and standalone fixes, F14 small bugs, F9 visual pass | 8.3 | +10 |
| **Problem fit and user understanding.** "Identify one specific problem within a building challenge, who experiences it and why current approaches fall short." | 20 | 9 | The page says "What this is. A coffee shop, simulated." It names no problem, no user and no current approach. `README.md` lists four pillars. The queue reaches the walkway and Lancar does nothing about it (B5). | One sentence a supervisor would say out loud. A named user for each screen. One line on why a QR queue, CCTV and a weekly roster miss it. The brief's own words: zone, reason, how recent, how reliable. | Four pillars read as four problems; the brief's queue scenario is watched but not acted on | F4 problem framing, F2 "how recent", F5 event history, F12 queue-spill response | 4.5 | +6 |
| **Meaningful AI use.** "Show what AI analyses, predicts or recommends, and how its output helps a user decide or act." | 15 | 6 | A real trained forecast with a held-out test, but the page labels it "stand-in" and says "off by 39% of orders". The live decision is fixed thresholds. Time-to-spill is shown and drives nothing. The alert does not say why that person. | Three visible AI outputs in one line: it predicted this, so it recommends that, because of this. A metric tied to the decision. Honest about what is a rule and what is learned. | The prediction and the action are not connected on screen | F7 predict → recommend → why; forecast metric a manager can use | 1.5 | +4.5 |
| **Purposeful 5G integration.** "Explain information flow, why timely/mobile connectivity matters and where 5G fits." | 15 | 7 | The Network tab is good: path, message size, a "where 5G fits" table, a link what-if. But it is the sixth tab, the Live view does not change when the link is bad, and no real mobile leg has been timed. | The information flow drawn in U Mobile's own four boxes. One real leg, timed. A visible consequence when the link is slow or down. | Explained but not demonstrated | F2 link outage shows on the Live view, F8 tab in U Mobile's terms plus a timed real phone | 1 (+2 shared with F2) | +4.5 |
| **Practical benefit and sustainability.** "Explain what improves and one way to check it; show plausible benefits for people, resource use or the environment." | 10 | 4 | `results/how-measured.md` is honest and specific (walk-outs 3 → 1, better in 24 of 30 runs; AC energy −9.3%). None of it is on the page. No ringgit, no CO₂. | One measured improvement on screen with its method and its cost. One sustainability number with a source. | Proof exists but is invisible | F3 proof card, F6 energy step, F13 benefit numbers by file drop | 3 | +4 |
| **Presentation and storytelling.** "Explain the problem, solution and evidence clearly, stay concise and answer questions directly." | 5 | 1.5 | No deck, no script, no video. README is a notice board. | An 8-section deck that stands alone, a 5-minute script, a backup video, direct answers. | Nothing written yet (Caleb starts at 11:30) | F10 demo package, F4 | 3 | +2.5 |
| **Total** | 100 | **46.5** | | | | | | **+31.5 → 78** |

**Weighted total now: 46.5 / 100. Projected after the fixes: 78 / 100.**

The projection is capped on purpose. A strict judge will still take points off because every sensor is simulated, and I have not counted any gain I cannot show on screen. A timed real-phone run over 5G (10 minutes of Muaz's time) is worth about 1.5 of the 5G points and is included in the 78.

## What judges will read as filler

- **Six tabs of equal weight.** They read as a feature list. One loop should be the hero and the rest should support it.
- **"Four pillars".** The rubric asks for one specific problem.
- **The "stand-in" labels** on the forecast and the energy rules. They are honest, but a stranger reads them as "not finished". Say what it is ("trained on public sales data") and keep the owner note small.
- **Tables of numbers with no verdict.** The roster table and the "Live numbers" table make the reader do the work.
- **"off by 39% of orders"** with no explanation that hourly orders at one small shop are noisy and that the model beats the usual rule of thumb.
- **Any ringgit figure without a source.** There are none today. Keep it that way until Caleb's sheet has sources.

## The ranked plan (points per hour)

| Rank | Fix | What changes on screen | Criteria | Hours | Points | Points / hour |
|---|---|---|---|---|---|---|
| 1 | **F6 Energy step that shows something** | The quiet-afternoon start is part of the guided run; Seating B closes and the kWh counter moves | Benefit, Prototype | 0.5 | 2 | 4.0 |
| 2 | **F4 Problem framing** | One problem sentence, the user and "why today's tools miss it" on the page and in the README. Extra pillars demoted to supporting tabs | Fit, Presentation | 1 | 3.5 | 3.5 |
| 3 | **F2 "How recent, how reliable"** | Every zone card shows the age of its data. Cover the camera or cut the link: cards go to "unknown since 08:21:04", alerts pause, the door screen says "Checking". | Prototype, Fit, 5G, AI | 2 | 6 | 3.0 |
| 4 | **F7 AI you can read** | Alert reads: predicted (no clean table in about 2 min), recommended (send Chong), why (Ben is on break, Aina cannot leave the till). Forecast shows a metric a manager uses. Roster rule fixed | AI | 1.5 | 4.5 | 3.0 |
| 5 | **F3 Proof on the page** | A results card: the same morning run 30 times, with and without Lancar, median and "better in N of 30", with the cost shown | Benefit, Prototype | 1.5 | 4 | 2.7 |
| 6 | **F1 Guided, seeded "Play the demo"** | One button runs the brief's own sequence with captions. Fixes the stall (B1). Manual controls stay underneath | Prototype, Presentation | 2.5 | 5.5 | 2.2 |
| 7 | **F5 Outcome in the alert log** | Each alert row ends with what happened: "4 dirty → 0 in 3 min 10 s, nobody left" | Fit, Prototype | 1 | 2 | 2.0 |
| 8 | **F8 5G in U Mobile's terms** | The Network tab uses the four boxes from U Mobile's own architecture slide and their five link criteria. Real-phone seconds measured (needs Muaz) | 5G | 1 | 2 | 2.0 |
| 9 | **F14 Small bugs** | Clipped labels, overlapping axis, hints that disagree | Prototype | 0.3 | 0.5 | 1.7 |
| 10 | **F12 Queue-spill response** | The brief's own scenario: Lancar predicts the queue reaching the walkway, recommends opening a second till, then checks whether the bottleneck only moved | Fit, Prototype, AI | 3.5 | 4 | 1.1 |
| 11 | **F11 Venue-proofing** | Runs from a double-clicked file; `door.html` runs on its own; clear messages when data is missing | Prototype | 1 | 1 | 1.0 |
| 12 | **F9 Visual direction and copy** | One visual direction for a shop supervisor's screen; plain copy | Prototype, Presentation | 3 | 3 | 1.0 |
| 13 | **F10 Demo package** | Submission text, 6 screenshots, backup video, README with a diagram, deck outline, timed script, judge Q&A | Presentation, all at shortlisting | 3 | 2.5 | 0.8 |
| 14 | **F13 Teammate work by file drop** | `forecast/forecast.json` and `benefit/assumptions.csv` are picked up when present, with the stand-in as fallback | Benefit, risk | 1 | 1 | 1.0 |

**Order I will actually build in.** F1 comes first even though it ranks sixth, because the stall bug sits in the demo path and the guided run is also the test harness, the backup recording and the screenshot source. Then F2, F3, F6, F5, F7, F4, F8, F14, F11, F13. F9 (visual pass) goes after the layout stops changing. F10 last. F12 only if everything above is verified by about 05:00 (superseded at 00:40: the queue response moved up, see PROGRESS.md); if not, it is parked and logged.

**Nothing in F10 is optional.** The package scores low per hour, but the shortlist is judged from it.

---

## Score after: Wed 9 Dec, 04:35, at commit `0ea034e` (pushed to `main` at 06:39; the live page shows it)

**How this was scored.** Three times, each by a fresh reader who saw only what a shortlisting judge sees: the rubric, the form text, the README and the six pictures. None of them saw the code, the live page, the film or my notes. Each reading came before the fixes it led to; after the third only form text changed, so no reading has seen the final form text. My own estimate is in the last column and is the least trustworthy number in the table.

| Criterion | Weight | Before (`3ffab10`, my strict score) | Outside judge 1 (03:45) | Outside judge 2 (about 04:15) | Outside judge 3 (04:30, final pictures) | My estimate now |
|---|---|---|---|---|---|---|
| Working prototype, usability, demonstration | 35 | 19 | 26 | 27 | 26 | 28 |
| Problem fit and user understanding | 20 | 9 | 14 | 13 | 13 | 13.5 |
| Meaningful AI use | 15 | 6 | 7 | 8 | 8 | 9 |
| Purposeful 5G integration | 15 | 7 | 8 | 9 | 9 | 9.5 |
| Practical benefit and sustainability | 10 | 4 | 6 | 6 | 7 | 6.5 |
| Presentation and storytelling | 5 | 1.5 | 4 | 3 | 3 | 3.5 |
| **Total** | 100 | **46.5** | **65** | **66** | **66** | **70** |

The 78 projected at 00:15 was too high. It assumed a timed real-phone run and a judge who credits a simulated vision model; neither happened.

**Evidence for each criterion (what a judge can open).**

- **Prototype.** `bash ops/tools/fresh-clone.sh` at `0ea034e`: fresh clone, three guided runs with identical timelines (82 s, 11 captions, customers lost 8 against 14), all 8 check scripts pass. `node ops/tools/smoke.js`: no page errors through a stall, a feed cut, a blocked sensor and every tab. Pictures 3 and 4 show the alert and the feed cut. Film: `ops/video/lancar-guided-run.mp4`, 88 s, 1920×1080.
- **Problem fit.** First screen and README open on one moment, one person and one decision. Still missing: any sign that a café worker was asked (`QUESTIONS.md` Q16).
- **AI.** Picture 2: the forecast triggers the pre-cool. Picture 3: Arrivals reads 2.3 times the forecast. Picture 6: 55 of 72 rush hours with 29 false alarms, against 40 for copying last week. Still held back by the "stand-in" sentence all three judges quoted (Q15), by the headline result coming from rules and not from the forecast, and by the vision model being simulated.
- **5G.** Picture 5: the path in the operator's own four boxes, 846 bytes a message, one RedCap-class SIM, slice or private APN. Picture 4: what a lost feed does. Still missing: a timed real-phone run (Q2).
- **Benefit.** Cover: 8 against 14 on the guided morning, 12.5 → 7 over 30 unseen mornings, lower on 26. Costs are on the same tab. Energy: 84.0 → 76.2 kWh a day in separate runs; picture 2 shows the kWh row already apart at 07:00. No ringgit figure, on purpose: none is sourced.
- **Presentation.** `ops/DEMO_SCRIPT.md` (timed against the run), `ops/JUDGE_QA.md` (ten questions plus the ones the outside judges asked), `ops/DECK_OUTLINE.md`, the film.

**Reading the three together.** 65, 66, 66 from three different readers, with two rounds of page fixes in between. Each new reader found a new list of small mismatches and the same three large ones: the result comes from rules while the forecast is called a stand-in; the link's own numbers would fit on 4G; no picture shows a real phone or a real café. More page fixes will not move this number. My 70 is four to five points above what outside readers give, so plan on 66.

Judge 3's verdict on the shortlist: "Yes, narrowly", ahead on the 35-point prototype criterion, "a bottom-of-the-ten pick that one stronger rival would displace".

**What would move the score most from here, in order.** None of it is code.
1. Done at 06:39: `main` is pushed and the live page plays the same run (82 s, 11 captions, 8 against 14).
2. A photo of a real phone showing the alert, and its measured answer time (Q2, Q16).
3. One sentence from someone who runs a café shift (Q16).
4. Decide the "stand-in" label (Q15).
