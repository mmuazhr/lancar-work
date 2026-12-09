# QUESTIONS for Muaz

None of these blocks me. I carry on with whatever does not depend on the answer. Newest at the bottom.

## Open

**Q2. Ten minutes with your iPhone on mobile data (Wi-Fi off).**
This is the only real leg of the 5G story, and the 30-seed runs still assume the crew answers in 8 seconds. Steps: open the live page on the laptop, press **Use a real phone**, scan the code, press **Sudden rush**, and tap **On it** on the phone for five alerts in a row. The alert log then shows "Reached phone" and "Answer" in real seconds. Send me a screenshot of the log, or the five pairs of numbers, and I will put the measured figure into the runs and the page.

**Q3. Who is the Draft Owner for the submission form?**
Only the person who creates the draft can edit or submit it, and a draft cannot be deleted. Create it early with "Save as draft"; it freezes at Thursday noon either way. I am writing the title, summary, description and tech tags into `ops/SUBMISSION.md` so they can be pasted in.

**Q4. Cut or demote the extra pillars?**
The rubric asks for "one specific problem". I am keeping all four pillars (your decision, and energy is Lyn's) but making one loop the hero: see a zone, predict, alert the crew, prove it recovered. Plan ahead, Energy, Door screen and Network become supporting tabs. If you would rather cut one, tell me which.

**Q5. The backup video needs your account.**
I will record the full demo run to a local video file. Uploading it (YouTube unlisted, or Drive with "anyone with the link") has to be you. The form takes any link.

**Q6. The news figures in the idea brief are unverified.**
The "40 min for one coffee", "300+ people at UTC Kuantan", "4 hours at a bank in Bangi" and "25,000 restaurant workers short" lines came from the earlier pitch page. I have not opened those articles in this session, so I am not using them in the script or the README. If you have the links, send them and I will check each one.

**Q7. The headline numbers changed. Your teammates may be quoting the old pair.**
Old: "walk-outs 3 to 1, dirty table-minutes 443 to 353". New (simulated, 30 unseen rush mornings, median): customers lost 12.5 without Lancar and 7 with it, lower on 26 of 30 mornings; drinks served 135.5 to 139; dirty table-minutes 425 to 360; and a cost, the wait for a drink goes from 2.4 to 3.1 minutes. The reason and the full table are at the top of `ops/HANDOFF.md`. Please relay section 1 of that file to Caleb and Shaqilah before they build slides.

**Q8. I added things next to the frozen data contract, without changing it.**
The zone-state message is untouched (the contract test still passes). Added beside it: two optional fields on an alert (`who_why`, `basis`), one new alert type (`take_orders`), a supervisor note (`at_capacity`), and two new bus topics (`sensor-health`, `feed-health`). Details are in `ops/HANDOFF.md`. Say if you want any of it rolled back or written into `contract/`.

**Q9. The stand-in roster rule changed.**
`web/standin/forecast_standin.py` now staffs by station (till, baristas, floor) plus one spare pair of hands in a rush hour, and reports how many rush hours the model flags on unseen days (55 of 72, against 40 for "same as last week"). Shaqilah's real forecast still replaces the stand-in by dropping in `forecast/forecast.json`; nothing in `forecast/` was touched.

**Q10. The design skill asked two things I answered for you.**
It wanted a short interview about users and brand before designing; you asked me to work unattended, so I wrote the product context from the repo and the briefing instead (`PRODUCT.md`, local only). It also reports a newer version (4.13.2; `npx impeccable update`). I did not run the update. Do it yourself if you want it.

**Q11. Seating B's sensor is the one the "Block a sensor" button covers.**
It is a demo choice, not a claim about the hardware. Say if another zone tells the story better.

**Q12. I changed the story that starts the rush. You say this line aloud, so it is yours to veto.**
Old: "a lecture ends next door". New: "two delayed trains reach the station next door". Reason: every other screen places the shop in a mall, and a train delay is a crowd the forecast could not know about, which is the case for live counts. It is in the guided-run caption, the README, `SUBMISSION.md`, `DEMO_SCRIPT.md` and `DECK_OUTLINE.md`. To go back, change one string in `web/js/tour.js` (search "delayed trains") and the same phrase in those four files.

**Q13. The page's own "Answer for me" now waits 8 seconds, not 12.**
The 30-morning runs assume the crew answers in 8 seconds, and the Results tab says so. The page said 12, and a judge would have seen two different numbers. Your phone test (Q2) replaces both.

**Q14. One answer in `JUDGE_QA.md` admits a gap: we have not run the table alerts by themselves.**
If a judge asks "drinks got slower, can I switch the queue alert off?", the honest answer today is that we have not run that case. It is about an hour of work to add the run to `web/tests/run-before-after.js`. I left it out because it adds a number late; say if you want it.

**Q15. Three outside judges scored the entry 65, 66 and 66 of 100. All three quoted the "stand-in" sentence as the biggest AI weakness. I changed the page because of them, and one decision is yours: the "stand-in" label on the forecast.**
They quoted this sentence from the Plan ahead tab as the biggest AI weakness: "It is a stand-in with a small feature set until the team's fuller model replaces it." I kept it because you said stand-ins stay labelled. If Shaqilah's model will not land before the freeze, the forecast on the page is the team's model, and the sentence can go (one string in `web/data/forecast.json` and `web/standin/forecast_standin.py`, then `node web/tests/build-bundle.js`). The Energy tab's "stand-in rules" tag is the same question (`web/js/energy-ui.js`). My recommendation: drop both labels at the freeze if the teammates' versions are not in, and keep the sentence in `results/how-measured.md`.

I gave a fresh reviewer only the rubric, the README, the form text and the six pictures. Its three biggest complaints: the cover picture contradicted itself, the AI looked like a side feature, and nothing said why 5G and not Wi-Fi. What I changed:
- The board has a new **Arrivals** row: people who joined the queue in the last 10 minutes beside the forecast for that hour. In the guided run it turns to "above" two minutes after the trains arrive. This is the forecast doing a job on the live screen.
- The forecast note on Plan ahead now leads with what the model is (a Poisson regression, tested on 28 unseen days) and still says it is a stand-in until the team's fuller model replaces it. The old note opened with "This forecast is a stand-in". The Energy tab still carries its "stand-in rules" tag, untouched. If you want either label stronger or gone, say so; it is one string each (`web/data/forecast.json` and `web/standin/forecast_standin.py`; `web/js/energy-ui.js`).
- The 5G tab and the form text now say one RedCap-class SIM in one gateway, on a slice or private APN apart from public traffic. Before, the page said "one SIM" in one place and "about ten devices, RedCap devices" in another.
- The guided run always answers its alerts after 8 seconds, with or without a phone linked (it used to wait 20 with a phone). The numbers you say aloud now hold either way. A real tap inside the 8 seconds still shows as "answered on a real phone".

**Q16. Two things only you can get, and the judge asked for both.**
- A photo of your phone showing the Lancar alert on its lock screen (part of Q2). It is the one real leg of the system, and no picture in the form shows it. It should replace picture 2 (the third judge called picture 2 a slot spent on an empty shop).
- Ten minutes with someone who runs a café shift: "what happens when a crowd walks in and one person is spare?" One quoted sentence in the form and on slide 2 is worth more for problem fit than anything I can write. I have not invented one.

**Q17. Should the form say that one shop would fit on 4G? It does not now.**
- All three outside judges said the link's own numbers (850 bytes every 2 s) would fit on 4G, and none found an answer in the form.
- A spoken answer is ready in `ops/JUDGE_QA.md` under "Why not 4G?".
- Optional sentence for the form, to go in the 5G paragraph after "a tenant cannot pull cable.": "One shop would fit on 4G too. 5G is for a mall of them: RedCap is its sensor-class radio, and a slice keeps tenants' counts apart from shoppers' phones." It is 153 characters and the description has about 160 to spare.
- For: a telco judge already knows the numbers are small, so saying it first and moving the case to scale reads as understanding. Against: it is a concession in writing on a 15-point criterion, it sits oddly beside "what the shop needs from 5G" two sentences earlier, the third judge said to drop "slice" unless we can defend it, and nothing we built shows a mall of shops.
- Recommended: leave it out of the form, ask the mentor at 09:30, and keep the spoken answer either way.
- Also new in the form: the summary carries the result (12.5 without, 7 with) and says the link is simulated.

### Q26. New engine: online orders in every morning, and anyone can be moved (Wed 9 Dec, 15:15)
You asked for both at 14:50. It is a new simulator and new rules, so every number, picture, the film and the form text change. I am building it on the branch `feat/online-orders` in a second folder (`../repo-v2`). The live page stays on today's entry until the new one passes.
- **Fallback, locked at 15:15:** `main` at `3a9d1f4`, live, with its own pictures, film and notes. A copy of these notes is in `ops-fallback-0912-1515/`.
- **Cut-off 1, 18:30 Wed (headless go/no-go):** with app orders in the simulator, does Lancar still lose fewer customers than no Lancar on tuning mornings 1 to 30? If not, I stop and keep the fallback.
- **Cut-off 2, 01:00 Thu (merge or fallback):** page, guided run, results on a fresh hold-out, pictures, film and form text all done and checked. If not, the fallback ships and the branch stays as "next version".
- **What I assume unless you say otherwise:** the handheld till stays (you did not say remove it); Lancar may also send Dina, and may pause the counter to send Aina to tables or the bar, but only arrangements that win on mornings 1 to 30 are kept; app orders are a share of the forecast's orders, not extra orders; the share is from a source I can open, or else set by hand and labelled.
- **Tell your team:** Caleb's and Lyn's numbers will move again if the new engine ships. I will put the new ones in HANDOFF section 00.
- **Cut-off 1: passed, go (Wed 9 Dec, about 15:10).** With one order in three on the app, on 30 mornings never run before: customers lost 22 for the same crew without Lancar, 7 for a stricter crew, 5 with Lancar. Your idea (the counter stops a bit and Aina clears tables) is in. It did not cut customers lost further (5 either way); it is kept because drinks come out about a minute and a half faster than when a barista or Ben has to leave the bar. It costs about a minute at the counter.
- **Way back after the push, no force needed:** `git revert --no-edit 3a9d1f4..HEAD && git push origin main` puts the live page back on the walk-in-only entry; its pictures, film and notes are in `ops-fallback-0912-1515/`.
- **Three things I decided that you can overrule:** (1) the page compares with the *same crew* (22 against 5) and the Results sheet shows the stricter crew (7) beside it, so nobody can say the comparison is rigged; (2) the handheld second till is still in the rules but almost never opens once app orders are in (4 times in 30 mornings), so the guided run no longer shows it; (3) `classic.html`, the first page, stays as it was, with walk-in orders only.

### Q27. A trained decision for who moves and when (Wed 9 Dec, 15:55)
You said the table shows customer experience got worse, and that the AI should decide better: sometimes a table should stay dirty two more minutes while Ben keeps working the bar.
- **Measured first:** in the rush nobody is idle. Till: 1 idle minute of 35. Bar: 0 of 95 hand-minutes. So no arrangement of the same four people makes ordering and drinks faster while also clearing tables; timing can only make the price smaller.
- **Fixed already, live:** the Results table no longer tags 4.0 → 4.1 as "worse". Each row now says on how many of the 30 mornings Lancar was better or worse, and there is a row for minutes standing with a drink and no seat (191 → 82).
- **Building:** a decision tree fitted to simulated what-if mornings. At each moment a zone has dirty tables it chooses: wait, Ben, Aina (counter pauses) or a barista. Trained on new mornings, tuned on 1 to 30, judged once on fresh mornings 121 to 150.
- **Go/no-go 1 (ceiling):** an unbeatable version that sees the future is run on mornings 1 to 30 first. If even that cannot bring order-plus-drink clearly under 7.4 minutes with customers lost near 5, I stop and say so.
- **Go/no-go 2 (the tree):** it ships only if, on mornings 1 to 30, it beats today's rules and a single hand threshold, with no more alerts per morning than now (median 9).
- **Merge or fallback, 03:00 Thu:** if page, film, pictures and notes are not all checked by then, the live version stays (`main` at this fix, on top of `6566cfa`; copy of film, pictures and notes in `ops-fallback-0912-1550-app-orders/`).

### Q28. Shaqilah's look-ahead as an input to the trained decision (Wed 9 Dec, 16:10)
You asked whether her forecast ("from the current situation, what the next few minutes look like") can sit beside ours ("current situation, then act") and be called by the trained decision. Yes: the decision reads her numbers before it chooses wait, Ben, Aina or a barista.
- **I have not seen her work.** `forecast/` in the repo holds only its README and nothing of hers is on this Mac. Everything I say about it is from your description.
- **I need:** her files in `forecast/` (she pushes, or you send them), what it takes in, what it gives out, and how many minutes ahead.
- **Until then:** the decision is trained with a look-ahead slot fed by my own 5-minute trend, labelled a stand-in.
- **Limit, measured on mornings 1 to 30:** a decision that knows the true future loses 4 customers (today's rules: 5), cuts standing-with-no-seat by about a third and total waiting by about 9%. Ordering stays about a minute slower. A look-ahead cannot do better than that.

### Q23. The energy saving is smaller now: 4.9%, not 9.3%. OK? (Wed 9 Dec, afternoon)
You said never switch the air-conditioning off, only raise the temperature. The old 9.3% came from switching Seating B's unit off after 30 empty minutes, so I removed that rule and reran the 30 days: 84.0 to 79.9 kWh, 4.9% less. (It read 5.1% for an hour; a review then found that a zone closed minutes before a rush could stay closed through it. Fixed in the energy rules, and the days where the energy rules cost walk-outs went from 3 of 30 to none.) Customers lost did not change (12.5 to 7). The new rule also has no warm-zone cost (it was 35 person-minutes a day). Every page, file and note now says 4.9%. Say if you would rather keep "off" and the 9.3%; it is one commit to put back (`git revert de1bd9b`).

### Q24. "Switching on and off spikes the bill": not on the page
You read this; I have not opened a source for it, so the page does not say it. The page says what Lancar does (26 °C, lights dimmed, nothing switched off) and one reason we can show: the shop never looks shut, and in the simulation nobody sits in a warm zone. If a judge asks, the answer in `ops/JUDGE_QA.md` uses only those.

### Q25. Camera 5 outside the door: what it does and does not do
It counts who comes in and who walks on (the red figures). No alert reads it, and I did not add it to the counts Lancar acts on, because that would change the tested rules. It is shown as how a real shop would measure customers lost. Passers-by are still scenery with no number. Say if you want it to do more.

### Q18. Swap the new page in? (Wed 9 Dec, 11:26)
**Answered: yes ("finish everything off then swap"). Done at commit `3affdb7`; the old page is `web/classic.html`. Way back: `git revert 3affdb7`.**

The new page is live at `/lancar/web/next/` with the four pages behind More. The current page is untouched. On "swap": the new page replaces the current one, then about 2 hours to redo the six pictures, film, form text, README, demo script, Q&A and deck outline. Until then I keep working on anything that stays inside `web/next/`.

### Q19. Break-even box: build it or leave it out?
It would sit on Results, empty until the visitor types an average spend. It puts ringgit on the page, which we had decided against. Not built.

### Q20. The forecast's "recent weeks" input uses Saturdays for every weekday
A flaw in `web/standin/forecast_standin.py` (see PROGRESS, 9 Dec). Measured: fixing it changes 26 of 105 hourly numbers, by 4 orders at most, and no hour crosses the rush level. But any change to the forecast changes arrivals, so every result would need re-running. My advice: leave it, and do not show a "recent average" beside the forecast. Tell me if you want it fixed after the swap.

### Q21. Time-to-spill tag: keep or drop?
The tag "Queue at the door in about N min" is Lancar's own 5-minute trend, shown on the model. Lancar does not act on it: the alert goes out once the queue is past the door. A judge may ask why it waits. The answer is in `results/before-after.json` (`predictive_check`): alerting early on the trend was tried on the 30 hold-out mornings and lost 7.5 against 7, with more alerts (13 against 11). My advice: keep it, with that answer ready. Dropping it is one line in `web/next/js/twin.js`.

### Q22. Camera pictures: anything else to change? (Wed 9 Dec, 12:43)
Done as you said: one box per camera, small beside the camera, click to enlarge, camera 3 at the pick-up counter. Two things I chose: (a) passers-by are scenery, they never turn into customers, because the simulator has no such step; (b) the boxes mark people the simulator counts in that zone, so they equal the count sent to Lancar. Say if you want either changed.

## Answered

**Q1. May I push `main` to GitHub once the demo passes locally?**
A push updates the public live demo at mmuazhr.github.io/lancar. Until you say yes, all my work stays on this Mac and the live page stays as it was at 23:35 on Tuesday, which is safe for the 09:30 mentor slot. I will never force-push.

**Answer (Muaz, Wed 9 Dec 06:38): "Yes, push main".** Pushed at 06:39 as a plain fast-forward to `0ea034e`. The live page shows the new build and plays the guided run with the same numbers. Later pushes need a new yes.
