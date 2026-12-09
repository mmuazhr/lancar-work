# REVIEW-PITCH: copy review of the five pitch documents

Reviewed 9 Dec against `.claude/skills/stop-slop/` (SKILL.md and its three reference files) and `results/how-measured.md`. I wrote this file and changed nothing else.

**Read this first.** Someone else edited the five documents while I reviewed them (README at 03:33, then all five at 03:34), and by 03:35 most of the rewrites below were already in the files. I did not make those edits. So:

- "Current" strings are the text as I first read it: the README at 03:33, the other four as saved at 03:14 to 03:15. Most of them can no longer be found, because the fix is in.
- "Status at 03:35" just below says what is still open. Start there.
- `results/how-measured.md` was reworded at 03:29. Its numbers did not change, and every figure in this review was checked against the reworded file.
- Where a fix needs a fact I do not have, it says "needs fact".

Short version: these five documents are mostly clean. No em dashes, no filler adverbs beyond a few uses of "only", no jargon, and the costs are stated beside the gains. All five clear the 35/50 line. The real problems are one script row that does not fit its seconds, a handful of rounded or unsourced figures, and the cross-document mismatches in section 0. That sentence describes the documents as first read.

## Status at 03:35 (second pass over the files as they now stand)

I re-read all five documents in full as saved at 03:34 and recounted the script, the deck, the answers and the form text. The files had not moved again by 03:39.

Fixed in the files: X1, X2 and X3 below; all ten rows of the Numbers check; every numbered finding except R6. The team's wording differs from mine in a few places (for example "a SIM and a gateway need none", and Q5 now ends "we have not yet run the table alerts by themselves"). I read those and they break no rule.

Still open:

1. **The fallback video (X4).** `ops/video/` holds only `test-10fps.mp4`. SUBMISSION (Links) and DEMO_SCRIPT (step 4) still name `lancar-guided-run.mp4`.
2. **SUBMISSION points at a command that is not there.** The Description heading now says "count it with the command at the end of this file". The file ends at the WorkBuddy screenshot line and holds no command. Add the command or restore the count.
3. **Script row 0:27–0:43 is 41 spoken words for a 40-word budget.** The applied line says "turned the air-con down", one word longer than the old "eased the air-con". If rehearsal runs over, say "45 orders for 8 o'clock" in place of "45 orders in the 8 o'clock hour", which brings the row to 39.
4. **Three script rows sit on the limit:** 0:00–0:20 (50 of 50), 0:48–0:54 (15 of 15) and 2:35–3:15 (95 of 100, with a tab click and three things to point at). They fit only with no pause. Time them with a stopwatch.
5. **JUDGE_QA 2 is 67 words, and its first sentence is 36.** It is the longest answer to say aloud. Everything else in the file is 51 words or fewer.
6. **The form description is 2,818 characters with the bold markers, 2,794 without.** That leaves 182 before the 3,000 limit. Paste it into the form and read the form's own counter before adding a word.
7. **R6**, the word "only" in the README's second list item. Low priority.
8. DECK slides 2 and 4 are at exactly 25 words. Nothing can be added to either.
9. The script's opening says "the crowd walks", and the README and the form say "both crowds walk". Harmless.

No em dashes, no banned words and no retired terms ("lecture", "second order point", "four counts", "under a second") remain in the five documents, apart from the note to Caleb that retires the lecture line.

## 0. Settle these four first (they cut across documents)

*As first read. X1 to X3 are fixed in the files as of 03:35; X4 is open.*

**X1. The story that starts the rush differs between documents.** The page caption (`web/js/tour.js`) and, since 03:33, the README say "Two delayed trains reach the station next door". SUBMISSION and DEMO_SCRIPT still say a lecture ends next door, and DECK slide 2 says the room next door empties. A judge who reads the form and then presses play meets two stories. Rewrites that carry the README's wording across: S7, D8, D9, K10.

**X2. "Four counts" means different things.** The README and the page now say "counts from four zones", which matches `contract/zone-state.json` (four zones, several fields each, plus sensor readings). SUBMISSION still lists six numbers under "four counts", the script says "four counts" twice, and JUDGE_QA 7 says `only four numbers leave it`. Rewrites: S2, D4, D3, J3. DECK slide 3's headline, "Four counts in, one alert out", can stay as shorthand if the team is ready to say what the four are.

**X3. "A second order point" has become "taking orders along the queue".** The README and `how-measured.md` changed to the second wording during this review. SUBMISSION and the script's 1:49 row still use the first. Rewrites: S5, D5.

**X4. The fallback video is not where two documents say it is.** SUBMISSION (Links) and DEMO_SCRIPT (step 4) name `ops/video/lancar-guided-run.mp4`. That folder holds only `test-10fps.mp4`. Not a copy fault, but the fallback row of the script depends on it.

One smaller drift: the page captions and the README now say the feed "cuts out" or "stops", and the button is "Cut the feed". The script, DECK slides 5 and 6 and the screenshot table in SUBMISSION say the link "drops". D1 uses the page's word.

## 1. Scores

The five dimension scores are for each document as I first read it. The last column but one is my total for the file as it stands at 03:35.

| Document | Directness | Rhythm | Trust | Authenticity | Density | Total /50 as first read | Total /50 at 03:35 | Verdict as first read |
|---|---|---|---|---|---|---|---|---|
| `ops/SUBMISSION.md` | 9 | 7 | 8 | 8 | 8 | 40 | 42 | Paste-ready after four small fixes. The 5G paragraph is the weak one. |
| `ops/DECK_OUTLINE.md` | 9 | 6 | 8 | 7 | 9 | 39 | 43 | Every slide is within 25 words. Two "one, one, one" lines and four loose figures. |
| `README.md` | 8 | 7 | 8 | 8 | 7 | 38 | 42 | Sound. One announcing sentence, one mislabelled table row, and a teammates' how-to that judges do not need. |
| `ops/DEMO_SCRIPT.md` (spoken) | 7 | 7 | 8 | 8 | 7 | 37 | 41 | Sounds like a person. One row is 10 words over its time, one is 3 over, two sit on the limit. |
| `ops/JUDGE_QA.md` | 7 | 6 | 8 | 7 | 7 | 35 | 39 | On the line. Three answers do not answer in the first sentence, and several reach "two sentences" with colons and semicolons. |

Nothing scored below 35 as first read, so nothing had to be rewritten wholesale. The 03:35 totals rise because the fixes are in; the Q&A stays lowest because Q2 is long and Q9, Q10 and two of the spare answers still join clauses with semicolons.

## 2. Findings per document, most noticeable first

### README.md (38)

**R1.** Current: `From those it does three things.`
Rule: announces the list instead of starting it (rhetorical setup, redundant preview). The sentence before it was fixed at 03:33 and now reads well.
New: (delete; the numbered list follows without it)

**R2.** Current: `Today's tools miss it. CCTV records the rush, and no one on shift has time to watch it. A queue-number screen tells customers how long, and tells the crew nothing. The roster was written last week.`
Rule: vague opener that names nothing (rule 4), then a three-beat list that ends on a short passive line shaped as a punchline (rules 3, 6, 8).
New: `CCTV records the rush, and no one on shift has time to watch it. A queue-number screen tells customers how long and tells the crew nothing, and the roster dates from last week.`

**R3.** Current: `Simulated: 30 rush mornings that the alert settings had never seen, each run twice, with and without Lancar. Medians.`
Rule: trust. The last row of the table under it (air-conditioning, 84.0 and 76.2 kWh) is not from those mornings. `how-measured.md` gives it as a median of 30 separate full days.
New: `Simulated: 30 rush mornings that the alert settings had never seen, each run twice, with and without Lancar. Medians. The air-conditioning row is from 30 separate full-day runs.`

**R4.** Current: `Around that loop: an hourly demand forecast that sets the roster and pre-cools a zone before a rush, air-conditioning that closes an empty zone, and a door screen that tells the next customer where there is a seat.`
Rule: a verbless fragment carrying a three-item list, with the forecast and the air-conditioning doing the acting (rule 3). Medium priority.
New: `Lancar also runs an hourly demand forecast and uses it to set the roster and pre-cool a zone before a rush. It closes an empty zone to save air-conditioning, and a door screen tells the next customer where there is a seat.`

**R5.** Current: `## For the team: how to add your work (no git needed)`
Rule: density. Judges open this file from the form, and its last section is fork-and-upload steps for teammates. Move the section to `PLAN.md` and leave one line that links to it. No rewrite of the text needed.
New: (move, do not rewrite)

**R6.** Current: `taking orders along the queue would only move the crowd to pickup`
Rule: "only" is on the adverb list. Low priority.
New: `taking orders along the queue would move the crowd to pickup`

**R7.** Current: `Plain HTML, CSS and JavaScript. One canvas for the shop floor. No framework and no server.`
Rule: three stacked fragments (staccato). Low priority; it sits in a bullet list.
New: `Plain HTML, CSS and JavaScript on one canvas, with no framework and no server.`

Left alone on purpose: the opening paragraph of "The problem" (specific, puts the reader in the shop, and now tells the same story as the page), the numbered list of what Lancar does, the quoted alert, the "simulated" paragraph, and the sentence that says drinks took longer on all 30. "Never seen" and "all 30" are literal counts here, so the lazy-extremes rule does not apply.

### ops/SUBMISSION.md (40)

**S1.** Current: `The link has to be the shop's own: when counts stop for 30 seconds, Lancar marks each zone unknown and holds its alerts, and the demo shows this when you press "Cut the feed". Mall Wi-Fi is shared with shoppers and a tenant cannot pull cable. A SIM and a gateway work on the first day.`
Rule: directness. The claim comes first, its evidence is a 30-word clause after a colon, and the two reasons trail behind. A reader on a two-minute clock has to reassemble it. This is the paragraph that carries 15 points.
New: `If counts stop for 30 seconds, Lancar marks each zone unknown and holds its alerts, so the shop needs a link of its own. Press "Cut the feed" in the demo to see it. Mall Wi-Fi is shared with shoppers and a tenant cannot pull cable, while a SIM and a gateway work on the first day.`

**S2.** Current: `It reads four counts every 2 seconds: the queue, drinks waiting at pickup, and clean and dirty tables in two seating zones.`
Rule: specificity. Six numbers under "four" (see X2).
New: `Every 2 seconds it reads counts from four zones: people in the queue, drinks waiting at pickup, and clean and dirty tables in two seating zones.`

**S3.** Current: `CCTV records it. The roster was written last week.`
Rule: two stacked short sentences closing the paragraph, the second passive and built as a punchline (rules 3, 6, 8).
New: `CCTV records the rush and the roster dates from last week.`

**S4.** Current: `Air-conditioning, by closing an empty zone: 84.0 to 76.2 kWh a day, 9.3% less.`
Rule: trust. The paragraph opens with "30 rush mornings", and this figure comes from 30 separate full-day runs (`how-measured.md`, energy section).
New: `Air-conditioning, from 30 separate full-day runs with an empty zone closed: 84.0 to 76.2 kWh a day, 9.3% less.`

**S5.** Current: `drinks take 0.7 of a minute longer, because a second order point feeds the bar faster than two baristas can pour`
Rule: one figure and one term across documents. The script, the Q&A and the deck all say 40 seconds; the form says 0.7 of a minute. The README and `how-measured.md` now say "taking orders along the queue" (X3).
New: `drinks take 0.7 of a minute (about 40 seconds) longer, because taking orders along the queue feeds the bar faster than two baristas can pour`

**S6.** Current: `The forecast sets the roster and reopens a closed seating zone an hour before a rush.`
Rule: the forecast does a person's job (rule 3). Low priority.
New: `Lancar uses the forecast to set the roster and to reopen a closed seating zone an hour before a rush.`

**S7.** Current: `A lecture ends next door and the room empties into a café with four crew.`
Rule: consistency (X1). The page and the README now tell a different story.
New: `Two delayed trains reach the station next door, and both crowds walk into a mall café with four crew.`

As the file stands at 03:35, with these fixes in, the description is 2,818 characters with the bold markers, under the 3,000 limit.

Left alone on purpose: the title (42 characters, checked), the summary, the quoted alert, "We tried a trend-based version, it did no better on unseen mornings, and we switched it off" (the most human sentence in the set), and "Try it". The Value paragraph is a run of "label: number" fragments. For a form that judges skim, that is the right shape, and it is why Rhythm is 7 and not lower.

### ops/DEMO_SCRIPT.md, spoken words (37)

**D1.** Current: `Now the link to the shop drops. After 30 seconds Lancar stops trusting its numbers: every zone is marked unknown and alerts are held. It will not send Ben somewhere on a stale count. That is why the link has to be the shop's own.`
Rule: time. 45 spoken words in 14 seconds is 193 words a minute, and this row is locked to the guided run's clock. Also two passives ("is marked", "are held") and a "That is why" lecturer line.
New: `The feed from the shop cuts out. After 30 seconds Lancar holds its alerts and marks every zone unknown. It will not send Ben on a stale count.`
Note: 28 words, and it now uses the caption's own words. The point about the shop's own link moves to the 5G row (D3), where it is said once.

**D2.** Current: `Each message is 850 bytes every two seconds. A sensor-class 5G link carries that. No video. Three reasons it is 5G: mall Wi-Fi is shared with shoppers, and you saw what a 30-second gap does. A tenant cannot pull cable. And the crew phone works out in the walkway.`
Rule: "Three reasons" announces a counted list; "No video." is a fragment for effect; "is 850 bytes every two seconds" runs size and rate together; the page shows 845, so say "about".
New: `Each message is about 850 bytes, one every two seconds, so a sensor-class 5G link carries it with no video. The link has to be the shop's own: mall Wi-Fi is shared with shoppers, and you saw what a 30-second gap does. A tenant cannot pull cable, and the crew phone works out in the walkway.`

**D3.** Current: `So: one café, four counts, one alert with a reason, and a number for what changed. Five fewer customers lost on a rush morning, at the price of a slower drink. Next step is one week in one real café: one camera, one gateway, the crew's own phones.`
Rule: "So" opener; a recap list built for cadence; "Five" is in no source (12.5 to 7 is a gap of 5.5, see Numbers check); "at the price of a slower drink" is a pull-quote; a second "one, one, one" run straight after.
New: `Customers lost on a simulated rush morning: seven with Lancar against twelve and a half without, and each drink takes about 40 seconds longer. Next step is a week in a real café with one camera and one gateway, on the crew's own phones.`

**D4.** Current: `Where is the AI. In the shop, a vision model turns the picture into four counts, so no picture leaves the shop.`
Rule: a Wh- opener used as a hook, and a question answered in the next breath.
New: `The AI starts in the shop: a vision model turns the picture into counts for four zones, so no picture leaves.`

**D5.** Current: `drinks take 40 seconds longer, on every morning, because a second order point feeds the bar faster than two baristas can pour.`
Rule: `how-measured.md` says 0.7 of a minute, which is 42 seconds, so the round figure needs "about". "Every" should be the count. The term changed in the README and the method file (X3).
New: `drinks take about 40 seconds longer, on all thirty mornings, because taking orders along the queue feeds the bar faster than two baristas can pour.`

**D6.** Current: `That is a rush, so it reopens the zone to cool it before anyone sits.`
Rule: time. The 0:27 row is 43 spoken words against a budget of 40.
New: `That is a rush, so it reopens the zone to cool it.`

**D7.** Current: `There. Lancar sends one person, Ben, to take orders down the queue,`
Rule: time. 33 words against 32.5, in the row where you also lift a phone and tap it.
New: `There. Lancar sends Ben to take orders down the queue,`

**D8.** Current: `A lecture ends next door and the room empties into a café with four crew. The supervisor is on the bar with her head down.`
Rule: consistency (X1), and time. The README's sentence is four words longer, so the row needs a cut to stay inside 20 seconds.
New: `Two delayed trains reach the station next door, and both crowds walk into a café with four crew. The supervisor is on the bar.`
Note: the row comes to 49 words.

**D9.** Current: `8:22. The lecture ends. Two and a half times the usual crowd.`
Rule: consistency (X1).
New: `8:22. The trains arrive. Two and a half times the usual crowd.`

Left alone on purpose: "One morning proves little, so here are thirty that the settings had not seen", "It is all simulated, and you can check it", "Ben is the floater. He clocks in at 8:20", and the last two sentences of the close. They sound spoken. The supervisor is "her" here and "their" in README, SUBMISSION and the page; harmless, but pick one. The opening row is exactly on its budget (50 words in 20 seconds).

### ops/JUDGE_QA.md (35)

All ten answers are two sentences by full stops. Q2 is 74 words and Q3, Q5 and Q6 are just over 50, which is long for "say the first one, stop". The spare answers on the café, the energy and WorkBuddy are one sentence each.

**J1 (Q6).** Current: `A median rush morning has 11 alerts across four people in three hours, each to one named person with the reason, and it passes to the next person after 30 seconds. We assumed an 8-second answer and have not yet timed real crew, which is the first thing the pilot measures.`
Rule: directness. The question is "will crew obey", and the true answer (not timed yet) is in the sentence you say only if they wait. "Across four people" is not in `how-measured.md`, and "it" has nothing to point at.
New: `We have not timed real crew: we assumed an 8-second answer, and the pilot measures that first. The load is a median of 11 alerts in a three-hour rush morning, each to one named person with the reason, and an unanswered alert passes to the next person after 30 seconds.`

**J2 (Q5).** Current: `It is a trade we show on the page: 5 more customers kept per rush morning for a drink that takes 40 seconds longer. Which side of that trade to take is the owner's call: the queue alert is one rule, and we can switch it off and leave the table alerts.`
Rule: "5" is in no source (see Numbers check); the second sentence opens with "Which"; "40 seconds" needs "about".
New: `In this simulation it is a trade, and the page shows both sides: median customers lost go from 12.5 to 7, and a drink takes about 40 seconds longer. The owner decides, because the queue alert is one rule and we can switch it off and leave the table alerts.`
Note: needs fact before you offer the switch-off. `how-measured.md` has no run with table alerts alone, and its own table puts the gain in the queue row (9.5 to 5) with no gain in the seat row (2 to 2). A judge may ask what is left.

**J3 (Q7).** Current: `The picture is counted inside the shop and only four numbers leave it, about 850 bytes with no image and no identity. When the camera is blocked the page says "unknown" and holds its alerts.`
Rule: passive opener; "only four numbers" does not match the contract (X2); the second sentence answers a question about blocked sensors, and the question was privacy. "No identity" also sits badly beside Q10, where the log says who went.
New: `A model in the shop turns the picture into counts, and the message that leaves holds counts and sensor readings, about 850 bytes, with no image and no customer identity. The alert and the log name the crew member who went.`
Note: needs fact for anything further (how long the picture stays on the device, who can read the log). Confirm the first sentence against `contract/zone-state.json`.

**J4 (Q2, second sentence).** Current: `The choice of who moves is rules on purpose: a barista will only walk off the bar for a reason they can read, and our trend-based version did no better on unseen mornings, so we switched it off.`
Rule: "a barista will only walk off the bar for a reason they can read" is a claim about crew that nobody has tested, said as fact. The script and the form say the supervisor reads the reason. At 74 words the answer is also too long to speak.
New: `The choice of who moves is rules on purpose, so the crew can read the reason; our trend-based version did no better on unseen mornings and we switched it off.`

**J5 (Q10).** Current: `a "done" tap on the phone fixes that and is the next change to the crew page`
Rule: trust. Present tense for a thing not built.
New: `a "done" tap on the phone would fix that, and it is the next change to the crew page`

**J6 (Q4).** Current: `A one-week pilot measures that number, and the simulator reruns in under a second with the real one.`
Rule: "under a second" has no source in `results/` (see Numbers check).
New: `A one-week pilot measures that number, and we rerun the simulator with the real one.`

**J7 (Q3).** Current: `The size is small; the need is a link that belongs to the shop, because a 30-second gap holds every alert and mall Wi-Fi is shared with shoppers.`
Rule: a contrast frame split by a semicolon. The judge is right about the bytes, so say so in plain words and go on.
New: `Wi-Fi would carry the bytes, and the shop still needs a link of its own, because a 30-second gap holds every alert and mall Wi-Fi is shared with shoppers.`

**J8 (spare, energy).** Current: `It comes from closing one empty zone, with no new hardware beyond the counts Lancar already has, and the page shows its cost: a median of 35 person-minutes in a warm zone per day.`
Rule: does not answer "worth it". "No new hardware" has no source: switching air-conditioning by zone needs something to switch it. Needs fact, or drop it.
New: `We cannot price it, because we have no sourced tariff. The simulated saving comes from closing one empty zone, and the page shows its cost: a median of 35 person-minutes a day in a zone above 26 °C.`

**J9 (spare, café).** Current: `the same four-counts-and-one-alert loop fits a food court, a clinic waiting room or a bank branch`
Rule: an untested claim said as fact, in a three-item list.
New: `we expect the same loop to fit a food court or a clinic waiting room, and have tested neither`

**J10 (spare, forecast).** Current: `That is why the roster keeps one spare person in a rush hour and live alerts cover the rest.`
Rule: "That is why" lecturer voice.
New: `The roster keeps one spare person in a rush hour for that reason, and live alerts cover the rest.`

Left alone on purpose: Q1, Q4's first sentence ("Yes: most of it rests on customers walking past a queue of 14, which we set by hand"), Q8 ("We have no sourced price yet, so we will not quote one") and Q9. These are the best answers in the file. Q9's contrast is the thing the judge asked for.

### ops/DECK_OUTLINE.md (39)

Word counts for the "Words on the slide" column: 14, 25, 18, 24, 22, 12, 17, 22, 20. All nine are within 25. Slide 2 is exactly 25.

**K1 (slide 3).** Current: `One person, one place, one reason. Then the result, measured.`
Rule: a three-beat list for cadence.
New: `One alert to one person, with the reason. Then the result, from the same counts.`
Note: the visual on this slide shows "3 dirty → 0 in 4 min 20 s". The outline's own rule says every number carries "simulated" on the slide; this one does not. Add the word under the third box.

**K2 (slide 9 headline).** Current: `One week, one café, one camera`
Rule: the same "one, one, one" cadence, third time in the pitch.
New: `Next: a week in a real café with one camera`

**K3 (slide 9 body).** Current: `Then food courts, clinics, bank branches.`
Rule: three-item list, and an untested claim.
New: `Then food courts and clinics, neither tested yet.`

**K4 (slide 7 headline).** Current: `12.5 customers lost becomes 7`
Rule: the headline carries the number and the "simulated" label sits in the body. On the slide a judge photographs, put both in one line.
New: `Customers lost per rush morning: 12.5 to 7, simulated`

**K5 (slide 7 body).** Current: `Cost: drinks take 40 seconds longer.`
Rule: 0.7 of a minute is 42 seconds.
New: `Cost: drinks take about 40 seconds longer.`

**K6 (slide 5 headline).** Current: `850 bytes every 2 seconds, on the shop's own lane`
Rule: the page measures 845 bytes.
New: `About 850 bytes every 2 seconds, on the shop's own lane`

**K7 (slide 6 headline).** Current: `Press play: one morning in 80 seconds`
Rule: the script says 82 seconds; the page and README say "about 80".
New: `Press play: one morning in about 80 seconds`

**K8 (slide 4).** Current: `last week's rule, 40`
Rule: telegraphic, and the other four documents say "copying last week".
New: `copying last week flags 40`
Note: with K8 the slide is exactly 25 words. Slide 4 is the "Meaningful AI" slide and does not mention the vision model, which the form and Q2 put first. That is a content decision for the team, not a copy fix.

**K9 (notes).** Current: `gives the money slide room`
Rule: there is no ringgit figure, by the team's own rule two lines below.
New: `gives the benefit slide room`

**K10 (slide 2 headline).** Current: `8:22. The room next door empties into the café`
Rule: consistency (X1).
New: `8:22. Two delayed trains empty into the café`

Left alone on purpose: the headlines of slides 1, 3 and 8, and the body of slides 2 and 6.

## 3. Numbers check

Source of truth: `results/how-measured.md`. Where it is silent I say so and name the file I checked instead. The table shows the documents as first read. All ten rows are fixed in the files as of 03:35.

| # | Figure as written | Where | What the source says | Status |
|---|---|---|---|---|
| 1 | "40 seconds longer" | DEMO_SCRIPT 1:49 row and its numbers table; JUDGE_QA 5; DECK slide 7 | 0.7 of a minute in the median (2.4 to 3.1), which is 42 seconds. SUBMISSION says "0.7 of a minute". | Rounded, not labelled. Say "about 40 seconds". |
| 2 | "Five fewer customers lost", "5 more customers kept" | DEMO_SCRIPT 4:20 row; JUDGE_QA 5 | 12.5 without, 7 with. The gap between those medians is 5.5. No "5" appears in `how-measured.md`. | In no source. Restate "12.5 to 7". See footnote. |
| 3 | "850 bytes" with no "about" | DEMO_SCRIPT 3:15 row; DECK slide 5 headline | `how-measured.md` is silent on message size. The page's 5G tab shows 845 bytes, and the script's own table says so. README, SUBMISSION and JUDGE_QA 7 say "about 850". | Rounded, not labelled in two places. |
| 4 | "in under a second" | DEMO_SCRIPT 1:49 "Do" column; JUDGE_QA 4 | Not in `how-measured.md` or the results files. | In no source. Time it on the demo laptop, or cut it. |
| 5 | Air-conditioning 84.0 and 76.2 kWh, under a "30 rush mornings" label | README results table; SUBMISSION Value paragraph | Values are right. They are a median of 30 full days, 06:00 to 21:00, a separate run from the rush mornings. | Mislabelled (R3, S4). |
| 6 | "four counts", "only four numbers leave it" | SUBMISSION; DEMO_SCRIPT 2:35 and 4:20 rows; JUDGE_QA 7; DECK slide 3 headline | `how-measured.md` is silent. `contract/zone-state.json` has four zones with several fields each. The README and the page say "counts from four zones". | Differs between documents (X2). |
| 7 | "80 seconds" | DECK slide 6 headline | DEMO_SCRIPT says 82 seconds; README, SUBMISSION and the page say "about 80". | Rounded, not labelled in one place (K7). |
| 8 | "11 alerts across four people in three hours" | JUDGE_QA 6 | 11 alerts in a median morning, 2 of them to the queue, plus 5 notes to the supervisor. The run is 07:30 to 10:30. "Across four people" is not there, and the last barista at the bar is not sent anywhere. | Part in no source (J1). |
| 9 | "3 dirty → 0 in 4 min 20 s" with no "simulated" | DECK slide 3 visual | A guided-run figure (seed 40), labelled simulated in DEMO_SCRIPT's table. | Label missing on the slide (K1 note). |
| 10 | "no new hardware beyond the counts" | JUDGE_QA spare, energy | Not in `how-measured.md`. | In no source (J8). |

Footnote to row 2. I worked the morning-by-morning differences out from `results/before-after.json` myself and the median came to 5.0 customers. That figure is not in `how-measured.md`, so do not quote it until Shaqilah adds it there. Until then "12.5 to 7" is the safe wording.

Checked and matching, no action: 12.5 and 7; lower on 26 of 30 and higher on 1; drinks served 135.5 and 139; dirty table-minutes 425 and 360; wait for a drink 2.4 and 3.1, longer on all 30; 84.0 to 76.2 kWh and 9.3% (the spoken "84 to 76, nine percent" is a fair rounding and says "in simulation"); queue of 14; the assumed 8 seconds; 35 person-minutes; the 30-second hold. From `web/data/forecast-report.json`: 28 test days, 55 of 72 rush hours, 40 for last week, 39% against 45%. From the guided run's captions: 45 orders in the 08:00 hour, 2.5 times the crowd, 7 against 11 in the queue, 4 min 20 s. The 20-second and 8-second tap windows match `web/js/tour.js`, and the page runs at real speed while an alert waits, so they are real seconds. No ringgit or CO₂ figure appears anywhere, as the team's rule requires.

## 4. Timing check, DEMO_SCRIPT.md

How I counted: words as spoken. "8:22" is three words, "45" is two, "850" is four, "5G" is two, and hyphenated terms count each part. Budget is seconds × 2.5 (150 words a minute). The rows from 0:27 to 1:49 follow the guided run's captions, so they cannot borrow time from a neighbour.

| Row | Seconds | Budget (words) | Count as first read | Count at 03:35 | Pace at 03:35 (wpm) | Verdict |
|---|---|---|---|---|---|---|
| 0:00–0:20 | 20 | 50 | 50 | 50 | 150 | On the limit, before and after. No room for a pause. |
| 0:20–0:27 | 7 | 17.5 | 17 | 17 | 146 | Fits, with the click. |
| 0:27–0:43 | 16 | 40 | 43 | 41 | 154 | **Was over by 3. Now over by 1.** See Status, item 3. |
| 0:43–0:48 | 5 | 12.5 | 10 | 10 | 120 | Fits. |
| 0:48–0:54 | 6 | 15 | 14 | 15 | 150 | On the limit after the trains line went in. |
| 0:54–1:07 | 13 | 32.5 | 33 | 31 | 143 | Was on the limit. Fits now, with a phone in your hand. |
| 1:07–1:18 | 11 | 27.5 | 18 | 18 | 98 | Fits. |
| 1:18–1:35 | 17 | 42.5 | 30 | 30 | 106 | Fits. |
| 1:35–1:49 | 14 | 35 | 45 | 29 | 124 | **Did not fit as first read: over by 10, at 193 words a minute.** Fits now. |
| 1:49–2:35 | 46 | 115 | 69 | 72 | 94 | Fits, with room to point and click. |
| 2:35–3:15 | 40 | 100 | 96 | 95 | 142 | Fits by count, but it also holds a tab click and three things to point at. Tight. |
| 3:15–3:55 | 40 | 100 | 71 | 77 | 116 | Fits. |
| 3:55–4:20 | 25 | 62.5 | 41 | 41 | 98 | Fits. |
| 4:20–5:00 | 40 | 100 | 77 | 73 | 110 | Fits. |
| Whole script | 300 | 750 | 614 | 599 | 120 | Fits overall. The trouble was local, in the guided-run rows. |

The script's own rule, "say simulated at least once in each of the benefit, 5G and energy parts", holds: 1:49 ("It is all simulated"), 3:15 ("simulated today"), 3:55 ("in simulation"). The close now says it as well.

## 5. As a judge with two minutes

I would remember the scene of one spare pair of hands, and the quoted alert that names Ben and gives the reason both baristas stay on the bar. I would remember 12.5 customers lost against 7, and that the team told me drinks got slower before I had to ask. I would remember that the summary and description say "simulated" four times and that the phone alert is the one real part.

The weakest paragraph is **5G**. It opens by saying the message is small enough for a sensor-class link, which a quick reader takes as a reason not to need 5G at all. The case for a link of the shop's own then arrives inside a 30-word clause, and the two reasons that are easiest to believe (a tenant cannot pull cable, a SIM works on the first day) come last. Fix S1 reorders it without adding a claim, and the reordered version is in the file as of 03:35. It reads cleanly now. It is still the paragraph I would press on, because its case is a reading of the shop and not a measurement. Be ready for the follow-up in person: `how-measured.md` says the shared-Wi-Fi run changed customers lost from 10 to 11, inside the spread between mornings, and the page calls the Wi-Fi point "our reading of this shop, not a measurement".

## Note on counts

- Proposed changes in this file: 43. README 7 (five rewrites, one deletion and one move), SUBMISSION 7, DEMO_SCRIPT 9, JUDGE_QA 10, DECK_OUTLINE 10. As of 03:35, 42 are in the files in my wording or the team's, and R6 is open.
- SUBMISSION description: 2,690 characters with the bold markers as first read (2,666 without). At 03:35: 2,818 with the markers, 2,794 without. Both are under 3,000.
- Five rewrites carry a figure that the old line did not: S4 (30 full-day runs), S5 and D3 (about 40 seconds), J2 (12.5 to 7) and J8 (above 26 °C). Each figure is already in `how-measured.md` or in the same document. No rewrite adds a figure from anywhere else.
- Every "New" line was checked by script for em dashes, "-ly" adverbs, the banned-word list, Wh- and "So" openers, and figures not in the old line.
