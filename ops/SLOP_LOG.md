# SLOP LOG: what was checked for machine-made look and wording, and what changed

Local file (not in git). Written Wed 9 Dec.

## 1. How it was checked

| Part | Method | Result file |
|---|---|---|
| Page wording | Every screen dumped to text (`node ops/tools/dump-text.js` → `ops/copy/*.txt`), then scored by a reviewer who had not seen the build, against the `stop-slop` skill: five dimensions, 1 to 10 each, under 35 of 50 means rewrite | `ops/copy/REVIEW.md` |
| Pitch wording | README, SUBMISSION, DEMO_SCRIPT, JUDGE_QA, DECK_OUTLINE scored the same way, plus a numbers check against `results/` | `ops/copy/REVIEW-PITCH.md` |
| Look | One direction ("station board", contract in `.impeccable/direction.md`), a design detector pass, then a finish review by a reviewer with only the contract and screenshots | section 4 below |
| Code | Scan of `web/` for console logs, TODOs, emoji, stock phrases, dead comments | section 5 below |

## 2. Page wording: scores before the rewrite

No screen scored under 35, so no screen had to be rewritten whole. The reviewer listed 52 single lines; 50 were changed, 2 needed a fact from us and got one.

| Screen | Before /50 | Lowest dimension | Lines changed |
|---|---|---|---|
| Top, intro, shop column | 39 | rhythm 7 | R9, R10, three labels |
| Now, quiet | 39 | authenticity 7 | R16, R17, R20, R21, R22, R23 |
| Now, alert waiting | 38 | rhythm 7, density 7 | R13, R14, R15 |
| Now, after alerts | 36 | rhythm 6, density 6 | R19, repeated note merged into one row |
| Now, feed cut | 36 | rhythm 6, density 6 | same as above |
| Now, sensor blocked | 35 | rhythm 6 | R11, R12 |
| Energy tab | 39 | directness 7 | R18, R24, R25 |
| 5G tab | 36 | directness 7 | R26 to R30, percent format |
| Plan ahead tab | 39 | rhythm 7, authenticity 7 | R31 to R35, data source added |
| Results tab | 42 | none under 8 | R36 to R42, one line moved |
| Space tab | 40 | directness 7 | R43, R44, heading and SIMULATED tag added |
| Crew phone page | 44 | none | none |
| Door screen | 40 | authenticity 7 | R45 |
| Guided-run captions | 37 | rhythm 7 | R1 to R8 |
| `results/how-measured.md` | 42 | none under 8 | R46 to R52 |

The page text was not scored a second time after the rewrite, so the table shows the before scores only. The pitch documents were (section 2b).

## 3. The rewrites that mattered most

| Where | Before | After | Why |
|---|---|---|---|
| Guided run, last feed caption | "A small message every 2 seconds on the shop's own 5G lane is the part of this that shared mall Wi-Fi can not promise." | "The 5G link is simulated in this demo. The case for it is a link that belongs to the shop, where mall Wi-Fi is shared with shoppers." | A 5G claim on a simulated link, in a sentence built to be quoted |
| Guided run, rush caption | "A lecture next door ends" | "Two delayed trains reach the station next door" | The shop is in a mall on every other screen. A delay is also something a forecast cannot know, which is why live counts are needed |
| Energy tab | "Ringgit and CO₂ are worked out in the benefit sheet from these kWh." | "We have not put a ringgit or CO₂ figure on these kWh yet." | The benefit sheet is empty. The old line was false |
| Energy tab | "which is how the shop runs today" | "the baseline in this simulation" | There is no real shop |
| At-capacity note | "…drinks ordered and not yet handed over, so a second order point would only move the crowd to pickup." | "The bar has 9 drinks waiting, so taking orders along the queue would only move the crowd to pickup." | Two names for one thing; the board says "drinks waiting" |
| At-capacity note | "Everyone stays where they are: the bar needs every hand it has." | "Lancar sends no one to the queue." | Pull-quote shape |
| Log | "on it in 12 s · answered automatically, nobody tapped" | "answered in 8 s · by the page, nobody tapped" | Two verbs for one event. The page's auto-answer now uses the same 8 seconds the 30-morning runs assume |
| Phone card | "Why you: … drinks slow down while Chong is away." (said to Chong) | "Why you: … Drinks slow down while you are away." | A person is reading it |
| Results heading | "What changed, measured" | "With and without Lancar" | Nothing was measured; it is simulated |
| Results, costs | "Lancar does not reduce walk-outs for want of a seat" | "Lancar does not reduce the number who left with no seat" | One name across tabs |
| Intro | "Lancar never gets the picture, only four counts." | "Lancar gets counts for the four zones and no picture." | The board shows more than four numbers |
| Plan tab | "Stand-in until the forecast owner's model lands. Real model, real test, small feature set." | "This forecast is a stand-in until the team's own model is ready. It is a trained model with a small feature set, and its test is below." | Team shorthand |
| 5G tab | "low power, many devices" | "low power, about ten devices" | The table under it says ten |
| Door screen | "Order in about 0 minutes" | "No wait to order" | A template showing through |

One name is now used for each thing on every screen: take orders along the queue; did not join the queue; left with no seat; standing, no seat; drinks waiting; 8 places inside; the feed (Now and guided run) and the link (5G tab); answered; with Lancar and without Lancar.

Mock and simulated data is labelled: SIMULATED tags on This shift so far, Results and Space; STAND-IN RULES and SIMULATED SENSORS on Energy; "simulated" tags on the first three boxes of the 5G path; the forecast names its public data source.

Numbers on the page come from `results/before-after.json`, `results/energy-day.json`, `web/data/forecast-report.json` or the live simulation. No testimonial, user count or money figure appears anywhere.

## 2b. Pitch wording: before and after

Scored by a second reviewer who had not seen the build. The "after" column is that reviewer's own re-read once the fixes were in.

| Document | Before /50 | After /50 | Main changes |
|---|---|---|---|
| `ops/SUBMISSION.md` | 40 | 42 | 5G paragraph reordered so the reason comes first; "counts from four zones"; energy figure says which runs it is from |
| `ops/DECK_OUTLINE.md` | 39 | 43 | Three "one, one, one" lines rewritten; "simulated" on the headline of the benefit slide; "about" on rounded figures |
| `README.md` | 38 | 42 | Announcing sentence cut; teammate how-to moved to `PLAN.md`; air-conditioning row labelled as a separate run |
| `ops/DEMO_SCRIPT.md` | 37 | 41 | The feed-cut row was 45 words for 14 seconds and is now 29; "five fewer customers" (in no source) replaced by "seven against twelve and a half" |
| `ops/JUDGE_QA.md` | 35 | 39 | Three answers now answer in the first sentence; two unsourced claims cut ("no new hardware", "under a second") |

Numbers check, all five documents: none contradicted `results/how-measured.md`. Two were rounded without "about" (40 seconds, 850 bytes) and three had no source ("five fewer customers", "under a second", "11 alerts across four people"). All five are fixed.

## 4. Look: one direction, then a finish review

Direction: "station board". Three columns (The shop, Lancar, Crew phone), rules instead of boxes, one blue for what Lancar does, red for "act now" and nothing else, yellow highlighter for "busy", hatching for "unknown", a condensed sign face for names and numbers, no cards, no shadows, no web fonts.

Before and after, same tool and window size (`node ops/tools/shots.js <dir>`, 1440 by 900 at 2x unless named):

| Screen | Before | After |
|---|---|---|
| First paint | `ops/shots/before/01-first-paint.png` | `ops/shots/after/01-first-paint.png` |
| Now tab | `before/02-tab-live.png` | `after/02-tab-live.png` |
| Alert waiting | `before/03-alert-waiting.png` | `after/03-alert-waiting.png` |
| Alert answered | `before/04-alert-answered.png` | `after/04-alert-answered.png` |
| Results tab | did not exist | `after/02-tab-proof.png` |
| Space tab | `before/02-tab-space.png` | `after/02-tab-space.png` |
| Energy tab | `before/02-tab-energy.png` | `after/02-tab-energy.png` |
| Plan ahead tab | `before/02-tab-plan.png` | `after/02-tab-plan.png` |
| 5G link tab | `before/02-tab-net.png` | `after/02-tab-net.png` |
| Door screen | `before/02-tab-door.png` (a tab) | now a strip under the shop on every screen; standalone `after/07-door-standalone.png` |
| Crew phone page | `before/08-crew-no-topic.png` | `after/08-crew-no-topic.png` |
| Phone width, full page | `before/09b-mobile-full.png` | `after/09b-mobile-full.png` |
| 1280-wide laptop | `before/10-laptop-1280-first-paint.png` | `after/10-laptop-1280-first-paint.png` |
| Feed cut, sensor blocked | did not exist | `ops/shots/wip/s3-feed-lost.png`, `s4-sensor-blocked.png` |

What the finish reviewer found and what was done:

| Finding | Fix |
|---|---|
| A crew member's name tag showed twice, at the station and at the zone | The station slot now shows a pale tag, "Ben · at Seating B", while the solid tag is at the zone |
| Board text wrapped inside a phrase at laptop widths | Each phrase between dots stays whole; columns resized (148 / 52 / 84 / rest / 140 px), checked at 1280, 1366 and 1440 |
| Green and red used outside their one meaning (done card, saved kWh, "feed lost", door headline) | All ink now. Red is left for "act now" and for the one morning that got worse in the Results plot |
| 5G path drawn as filled rounded boxes | A rule above each step, tags squared to match the page |
| Energy tab used a smaller heading and a bulleted list | Same heading and log style as the Now tab |
| Chart labels unreadable over bars; rush label cut off | Labels get a ground-colour outline; the rush label sits on the line and reads "rush: 35 orders an hour" |
| Card look on the phone column (shadow, rounded alert) | Shadow and inner border removed, corners squared |
| Phone width: tabs overflowed, "On it" was below the fold | Smaller tabs; the card with the button is fixed to the bottom of the screen |
| Crew page (opened from the QR code) had its own colours | Same ground, ink and blue as the main page; no green |
| Very wide screens stretched the columns | Content capped at 1680 px |

Checked after the fixes: no sideways scroll and no console error at 1440, 1366, 1280, 1920 and 390 wide, on every tab.

Left as it is, on purpose: the door estimate and the board's queue wait use different sums (the door predicts the wait for a new arrival, the board shows how long the people now queueing have waited), and at phone width the fixed card covers part of the shop drawing while an alert is waiting.

## 5. Code

Scan of `web/js`, `web/standin`, `web/*.html`, `web/css` and `web/tests` (generated bundle and the QR library left out) for `console.log`, TODO or FIXME, emoji, stock phrases (seamless, leverage, robust, unlock, empower) and em dashes in shown text: none in page code. `web/tests/check-proof.js` enforces the same list on the Results tab's text on every run. Comments were read once and the ones that described an older design were rewritten.

## 6. After the outside judge and the code reviewer (Wed 9 Dec, 04:15)

A reviewer who saw only the rubric, the README, the form text and the six pictures scored the entry 65 of 100. A second reviewer read the diff and tried to break the demo. What they caught and what changed:

| What they saw | Before | After |
|---|---|---|
| The cover picture contradicted itself | 08:26:28 note: taking orders "would only move the crowd". 08:26:38: Lancar sends Ben to take orders | A capacity note waits 20 seconds and is dropped if an alert for the same queue follows. The alert's reason now says "The bar has 2 drinks waiting and can take more orders" |
| Caption and table disagreed | Caption "7 with Lancar, 11 without", table beside it 8 and 12 | The caption quotes the numbers the table is showing, and moves with it |
| Cover showed "customers lost 0, 0" | Cover was the alert moment | Cover is the with/without moment: 0 against 2 |
| "wait 1.7 min" on the board, "Order in about 9 minutes" on the door screen | Two different quantities with one name | The board shows the door screen's own estimate: "about 9 min to order" |
| AI looked like a side feature | Forecast lived on its own tab | **Arrivals** row on the board: last 10 minutes against the forecast, "above · 2.3 times the forecast" |
| "Busiest: 08:00–10:00, about 89 orders" beside three highlighted bars | Sentence and chart disagreed | "Rush hours, at 35 orders or more: 08:00–11:00." |
| "one SIM" in one place, "about ten devices, RedCap devices" in another | Two device counts | Ten sensors on a short link to one gateway; one RedCap-class SIM; slice or private APN |
| Approve roster made the comparison unfair | Part-timer joined the Lancar shop only | He joins both |
| A phone linked earlier changed the guided run | Run waited 20 s per alert and ended on 9 against 14 | Run answers at 8 s either way and ends on 8 against 14 |
| Captions pointed below the fold on a 1366×768 laptop | Nothing scrolled | The page scrolls to what the caption points at |
| Two kWh figures for one morning | 13.16 on Energy, 13.1 on Now | One total feeds both |
| Till wait listed under "What it costs" though it improved | Heading "What it costs, and what did not improve" | "The trade-off, and what did not improve" |

Not changed, on purpose: the "stand-in rules" tag on Energy and the stand-in sentence in the forecast note stay (Muaz's rule; see `QUESTIONS.md` Q15). Table-minutes left dirty are higher with Lancar on the guided morning (78 against 74); the page shows it and `JUDGE_QA.md` has the answer.

### Second outside judge (about 04:15): 66 of 100, a different reader, a different list

| What it saw | Before | After |
|---|---|---|
| Cover headline "The same morning without Lancar" over a floor showing the shop with Lancar, and a gain of only 2 customers | Cover was the mid-rush comparison | Cover is the end of the run. The last caption is now the result: "Customers lost this morning: 8 with Lancar, 14 without" |
| Pictures out of time order (6/11, 5/11, 11/11, 9/11) | Order chosen by topic | Cover first, then 2/11, 5/11, 9/11, then the two whole-tab pictures |
| No picture behind the air-conditioning claim | Every zone read "AC on 24°C" | Picture 2 is the 07:00 caption: the forecast reopens the closed zone, kWh 3.5 against 3.8 |
| "about 9 min to order" at queue 9, "about 10" at queue 10 with Ben taking orders | The estimate ignored what Lancar had just done | The board no longer shows an order-time estimate |
| Roster says 5 crew needed at 08:00, the demo runs 4 | Unexplained | "The guided run plays its morning on the planned crew, before anyone approves the part-timer." |
| "Loss 0%" beside "dropped 1% of 4337 messages" | The drops were the guided run's own feed cut | "feed cuts included" |
| "Delay 0.05 s" beside "average delay 0.08 s" | Slider named the floor of the delay | Slider reads "Delay, at least" |
| Queue 14 on the frozen board, 13 in the table beside it | Looked like an error | Table note: both columns are the simulator's own tally and keep moving when the feed is cut |
| Thin lines through the forecast bars, yellow tables on the map: no legend | Unlabelled | "bar: orders expected · line: likely low to high"; "dirty table" in the map legend |
| Forecast for "Wed 9 Dec" from 2023 data | Unexplained | "The chart puts the model's next seven days under this week's dates." |
| Summary named neither AI nor 5G; tag named a model that was not built | "Computer vision (simulated)" | Summary names the 5G link and the trained forecast; tag is "Poisson regression" |
| README placeholder `evidence/<name>/` | Literal placeholder | Link to the folder |

Left for Muaz: the "stand-in" sentence on the forecast (both judges quoted it; Q15), a real-phone photo and a café worker's sentence (Q16).

### Third outside judge (04:30): 66 of 100, on the final pictures

Scores: prototype 26, problem fit 13, AI 8, 5G 9, benefit 7, presentation 3. Verdict on the shortlist: "Yes, narrowly". After two rounds of page fixes moved the outside score by one point, this round changed form text and notes only, and no outside reader has seen the changed form text. The page, the pictures and the film are as the judge saw them.

| What it saw | Before | After |
|---|---|---|
| Caption for picture 2 said kWh "3.7 against 4.0"; the picture shows 3.5 and 3.8 | The picture was retaken 2 s earlier and the caption was not | Caption says 3.5 against 3.8 |
| Summary had no result number | Summary described the loop only | "Over 30 unseen simulated rush mornings, the median morning lost 12.5 customers without Lancar and 7 with it." |
| "over its own 5G link" and "The alert reaches a real phone" read as fact | Only the shop was called simulated | "The shop and the link are simulated. The alert can reach a real phone." |
| Nothing says why 5G and not 4G; 3.4 kbit/s would fit on either | Not addressed | A spoken answer in `JUDGE_QA.md` ("Why not 4G?"). Not in the form: a written concession on a 15-point criterion is Muaz's call, and Q17 holds the sentence ready to paste |
| 'reads "above"... before the queue reaches the door' is not in any picture | Claimed in the form | Clause removed from the form |
| "A vision model in the shop would turn the camera picture into counts" reads as built | Simulated tag at the end of the sentence | "The counts would come from a camera model inside the shop (simulated here)" |
| Deck outline named pictures that no longer exist | `1-alert.png`, `2-without.png`, `3-results.png` | Current file names |

Answered in `JUDGE_QA.md` and not on the page: medians that do not sum (9.5 + 2 against 12.5), mornings 31 to 60, which 28 days the forecast was tested on, what the floater does without Lancar, who "the next person" is, 37 dropped messages against a 90-second button, and the roster's 4 crew at 07:00 against 3 on the floor.

Left as they are, and why:
- The stand-in sentence on the forecast: Muaz's rule (Q15). All three judges quoted it.
- The cover shows the end of the morning with a queue still past the door. Cropping it to the headline and the plot is a five-minute job for whoever uploads the pictures; the full picture is kept because the headline needs the shop beside it in the film.
- Picture 2 is an empty shop at 07:00. A photo of a real phone should take its place (Q16).
- The 07:00 roster row (4 planned, 3 on the floor), the phone still reading "Ben is on the way" after the job is logged done, and the feed-lost log line stamped with the time of the last reading and not the time Lancar noticed: all three are page changes, each would need the pictures and the film retaken, and none changes a number.

