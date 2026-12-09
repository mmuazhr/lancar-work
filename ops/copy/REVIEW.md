# Copy review: Lancar demo page

Reviewed against the stop-slop skill in this repo and its three reference files. Fifteen surfaces: the 14 dumps in `ops/copy/` and `results/how-measured.md`.

How to read this file:

- Scores use the skill's five dimensions, 1 to 10 each. Below 35 means revise.
- "Trust" is scored the way the skill defines it: does the text respect the reader's intelligence (no hand-holding, softening, over-explaining). Facts a judge could challenge are in section 4 and do not move the score.
- UI labels are not scored for rhythm. A label is flagged only if it is vague, jargon, or a second name for something.
- Every `Current:` quote is the fixed part of a string, so it can be found with a plain-text search in `ops/copy/` or `results/`. Names and numbers around it vary run to run.
- Every `New:` line keeps the same facts and numbers as the line it replaces, and replaces exactly the quoted span unless it is marked "whole sentence" or "whole template". Where a fix needs a fact I do not have, it says "needs fact".
- Findings are numbered R1 to R52. The numbers are labels, not a ranking across files. That is 52 unique strings or templates, not 52 occurrences: a template that shows on five screens is written once and referenced. 50 carry replacement text; R8 and R23 need a fact from the team first.

Overall: the page reads as written by people who ran the thing. The honest parts (the costs list, "answered automatically, nobody tapped", "we set by hand") are the strongest copy on it and should not be touched. No surface scores under 35. The weak spots are a handful of single sentences, two names for the same thing across tabs, and three claims that the team's own method file contradicts.

## 1. Scores

| File | Directness | Rhythm | Trust | Authenticity | Density | Total /50 | Verdict |
|---|---|---|---|---|---|---|---|
| `01-top-intro-shop.txt` | 8 | 7 | 8 | 8 | 8 | 39 | Good. Two three-part sentences back to back in the intro. |
| `02-now-quiet.txt` | 8 | 8 | 8 | 7 | 8 | 39 | Good. Two slogan-shaped lines ("Lancar speaks", "One alert, to one person"). |
| `03-now-alert-waiting.txt` | 8 | 7 | 8 | 8 | 7 | 38 | Good. Alert reasons are specific; one jargon term and one pull-quote ending. |
| `04-now-after-alerts.txt` | 8 | 6 | 9 | 7 | 6 | 36 | Passes. The same at-capacity sentence three times makes the log read generated. |
| `05-feed-cut.txt` | 8 | 6 | 8 | 8 | 6 | 36 | Passes. The feed-lost line is clear; the rest is the 04 log again. |
| `06-sensor-blocked.txt` | 7 | 6 | 8 | 7 | 7 | 35 | Passes with no margin. The sensor-blocked entry (R11, R12) is what holds it at 35. |
| `1-tab-energy.txt` | 7 | 8 | 8 | 8 | 8 | 39 | Good prose, but one sentence is contradicted by the method file (R18). |
| `1-tab-net.txt` | 7 | 7 | 8 | 7 | 7 | 36 | Passes. Most deck-like tab; the five-question answers are the human part. |
| `1-tab-plan.txt` | 8 | 7 | 9 | 7 | 8 | 39 | Good. The accuracy paragraph is strong; the stand-in note is team shorthand. |
| `1-tab-proof.txt` | 9 | 8 | 9 | 8 | 8 | 42 | Best long surface. Keep the costs list as it is, fix terms only. |
| `1-tab-space.txt` | 7 | 8 | 8 | 8 | 9 | 40 | Fine. One unlabelled average, one second name. |
| `2-crew.txt` | 9 | 8 | 9 | 9 | 9 | 44 | Fine. No changes. |
| `2-door.txt` | 8 | 8 | 9 | 7 | 8 | 40 | Fine. "about 0 minutes" is the one line a person would not write. |
| `3-guided-run-captions.txt` | 8 | 7 | 8 | 7 | 7 | 37 | Passes. One sentence (R1) is the weakest on the whole page. |
| `results/how-measured.md` | 9 | 8 | 9 | 8 | 8 | 42 | Strong. A few passives and one superlative. |

## 2. Lines to change, file by file

Within each file the list runs from most to least noticeable to a judge.

### `3-guided-run-captions.txt` (37)

Judges read these first and at reading pace, so this file comes first.

**R1.** Current: `A small message every 2 seconds on the shop's own 5G lane is the part of this that shared mall Wi-Fi can not promise.`
Rule: convoluted "is the part of this that" build; Wi-Fi "promising" is an object doing a human verb (rule 3); pull-quote ending (rule 8); "can not" should be one word. It is also a 5G claim made while the 5G legs are simulated (see section 4).
New: `In this demo the 5G link is simulated. Our case for it is a link that belongs to the shop, while mall Wi-Fi is shared with shoppers.`
(Both facts are already on the page: "The 5G legs are simulated in this demo", "Mall Wi-Fi is shared with shoppers", and the method file's "a link that belongs to the shop".)

**R2.** Current: `Lancar marks each zone unknown, keeps the last numbers on screen and holds its alerts.`
Rule: three-item list (rule 6). All three are facts, so restructure and keep them. The log already says it in two beats.
New: `Lancar holds its alerts and keeps the last numbers on screen, with each zone marked unknown.`

**R3.** Current: `Lancar closed the zone and eased its air-conditioning.`
Rule: "eased" is vague (rule 4). The Energy tab shows a set temperature, so say the plain thing.
New: `Lancar closed the zone and turned its air-conditioning down.`

**R4.** Current: `Each alert gets a measured result`
Rule: "measured" on a simulated shop invites a challenge, and the 5G tab uses "not a measurement" for the same kind of number (see section 3).
New: `Each alert gets a result from the counts`

**R5.** Current: `The link to the shop drops`
Rule: second name. At this moment the log on screen says "Feed lost" and the button is "Cut the feed".
New: `The feed from the shop cuts out`

**R6.** Current: `The link is back`
Rule: same as R5.
New: `The feed is back`

**R7.** Current: `The table under the board counts the kWh against the same morning with all units on.`
Rule: a table "counting" is an object doing a human verb (rule 3). Low priority.
New: `The table under the board shows the kWh beside the same morning with all units on.`

**R8.** Current: `A lecture next door ends`
Rule: specificity (rule 4). The intro, the "Mall event" button and the 5G tab all place the shop in a mall. A lecture next door reads like a different shop.
New: needs fact. Say what in a mall sends a crowd at 08:22, or change the setting everywhere. Do not reuse "Mall event", which is a different scenario in the simulator.

Keep as they are: `Ben, the floater, clocks in at 08:20`, `Ben is the one spare pair of hands.`, `30 mornings, and what got worse`. They sound like a person.

### `01-top-intro-shop.txt` (39)

**R9.** Current: `Cups pile up on the tables, the queue reaches the mall walkway, and customers leave. Lancar reads four zone counts from the shop every 2 seconds, works out which zone will cost a customer first, and sends one crew member there with the reason.`
Rule: two three-part sentences in a row (rule 6). Every part is a fact, so none is dropped.
New: `Cups pile up on the tables and the queue reaches the mall walkway, so customers leave. Every 2 seconds Lancar reads four zone counts from the shop and works out which zone will cost a customer first. It sends one crew member there with the reason.`

**R10.** Current: `Lancar never gets the picture, only four counts.`
Rule: "never X, only Y" contrast (rule 2). Also "only four counts" is open to challenge, because the board shows dirty tables, drinks waiting and people standing (section 4).
New: `Lancar gets counts for the four zones and no picture.`

Labels:
- `Empty zone` sits under the group label `Make it busy`. An emptying zone is the opposite of busy. Move the button or rename the group (for example `Change the shop`).
- `07:30 rush`, `13:30 quiet`, `11:30 lunch` are out of clock order in the dump. Put 11:30 before 13:30 if the page shows them this way.
- `seed 40` is unexplained on this screen. Results explains it as "Each morning (a seed)". See section 3.

Keep as they are: the title, the one-line pitch, `About 80 seconds, the same morning every time. Or press the buttons under the shop yourself.`

### Now tab, shared strings (`02` to `06`)

These five dumps share most of their text. Each finding is written once here; the per-file lists below say which apply.

**R13.** Current: `so a second order point would only move the crowd to pickup`
Rule: jargon, and a second name. The alert itself is called "Take orders along the queue", and the log line two entries down says "take orders along the queue". The same sentence also renames the board's "drinks waiting" as "drinks ordered and not yet handed over".
New (whole template): `The bar has 4 drinks waiting, so taking orders along the queue would only move the crowd to pickup.`
("only" is kept from the current line because it carries the meaning. The board's "drinks waiting" and this sentence read the same field, `drinks_waiting`, in `web/js/dashboard.js` and `web/js/rules.js`, so one name is right.)

**R14.** Current: `Everyone stays where they are: the bar needs every hand it has.`
Rule: "Everyone" and "every" doing loose work (rule 4), and a colon reveal that reads like a pull-quote (rule 8).
New: `Lancar is moving no one, because the bar cannot spare a barista.`

**R15.** Current: `so a barista goes; drinks slow down while`
Rule: semicolon joining two facts; a supervisor would say two sentences (rule 6). On the phone card the label is "Why you:" but the sentence then talks about "Chong" by name to Chong (rule 5).
New (log): `so a barista goes. Drinks slow down while`
New (phone card, under "Why you:", whole clause through to the full stop): `so a barista goes. Drinks slow down while you are away.`
(Template level: the reason builder takes the person as either a name or "you".)

**R16.** Current: `One alert, to one person, with the reason.`
Rule: three-beat fragment, slogan shape (rules 6, 8). The intro already makes the point in a full sentence.
New: `Each alert goes to one person and gives the reason.`

**R17.** Current: `Nothing yet. Lancar speaks when a zone is about to cost a customer.`
Rule: "speaks" is a figure of speech for sending an alert (rule 4).
New: `Nothing yet. Lancar sends an alert when a zone is about to cost a customer.`

**R19.** Current: `on it in 12 s · answered automatically, nobody tapped`
Rule: two labels for one number on one screen. The phone card beside it says `answered in 12 s`. Also an adverb (rule 1). Keep the honesty of "nobody tapped".
New: `answered in 12 s · by the page, nobody tapped`
(Template level: `"answered in " + seconds + " · " + via`, with the automatic case reading "by the page, nobody tapped".)

**R20.** Current: `room for 8 inside`
Rule: vague label. With 8 people in the queue it still says "room for 8", which reads as eight free places. The Space tab calls the same limit "its 8 places".
New: `8 places inside`

**R21.** Current: `turned away by the queue`
Rule: a queue turns nobody away (rule 3). Results and the method file say what happens: the customer "does not join".
New: `did not join the queue`

**R22.** Current: `Sends the alert over the internet to a phone you scan in.`
Rule: specificity (rule 4). You scan a code with a phone; nobody scans a phone in. The crew page already says "Scan the QR code on the demo screen".
New: `Scan the QR code with a phone and the alert goes to it over the internet.`

**R23.** Current: `Answer times are real seconds. While an alert is waiting, the shop runs at real speed.`
Rule: assumes the reader knows the shop normally runs fast. Nothing in the dumps says so. Low priority.
New: needs fact. State the shop's normal speed in a clause. A code comment says 1x is one simulated minute a second; if the team confirms it, a line such as "The shop runs faster than real time, except while an alert is waiting" in front of the current text would do.

Keep as they are: `3 dirty tables, 1 person waiting for a seat.`, `Ben is the floater, so Dina stays on the bar.`, `Nobody is spare to take orders along the queue.`, `waiting 0 s · passes to the next person at 30 s`, `No reading from the shop for 30 s. Lancar holds its alerts and shows the last counts, marked unknown.`, and the "Without:" note. These are the lines that make the page sound run by people.

### `02-now-quiet.txt` (39)

Applies: R17, R16, R20, R21, R22, R23. Nothing else.

### `03-now-alert-waiting.txt` (38)

Applies: R14, R13, R15 (both forms), R16, R20, R21, R22, R23. Nothing else.

### `04-now-after-alerts.txt` (36)

Applies: R13, R15 (log form), R19, R16, R20, R21, R22, R23.

One more thing, with no rewrite proposed: `At capacity · Queue` appears three times in fourteen minutes with the same sentence each time. That repetition, more than any single word, is what makes this log look generated, and it is why Rhythm and Density sit at 6. Whether a repeat should be shortened or merged is a product decision.

### `05-feed-cut.txt` (36)

Applies: R13, R15 (log form), R19, R20, R21, R23. The `Feed lost` entry itself is good and needs nothing.

### `06-sensor-blocked.txt` (35)

R11 and R12 are the lines that pull this surface down: three passives in one entry, on the newest line of the log. Fix those two and it sits with 05.

**R11.** Current: `No alert is sent on it and its air-conditioning is left as it is.`
Rule: two passives, actor hidden (rule 3).
New: `Lancar sends no alert on it and leaves its air-conditioning as it is.`

**R12.** Current: `Kept from the camera: the counts only, never the picture.`
Rule: passive fragment with an "only X, never Y" contrast (rules 2, 3). The limit itself stays. The same point is also made under "The shop".
New: `Lancar keeps counts from the camera. It does not keep the picture.`

Also applies: R13, R15 (log form), R19, R20, R21, R23.

### `1-tab-energy.txt` (39)

**R18.** Current: `Ringgit and CO₂ are worked out in the benefit sheet from these kWh.`
Rule: passive (rule 3). More serious: the method file says not to quote any ringgit or CO₂ figure because there is no sourced tariff or grid factor yet, and `benefit/assumptions.csv`, the one data file in `benefit/`, holds a header row and nothing else.
New: `We have not put a ringgit or CO₂ figure on these kWh yet.`

**R24.** Current: `which is how the shop runs today`
Rule: specificity (rule 4). There is no real shop, so nothing "runs today". It also clashes with the label "As run today" two lines up, where "today" means the simulated day.
New (whole sentence): `Compared with every unit left on at 24 °C, the baseline in this simulation.`

**R25.** Current: `As run today:`
Rule: second name. The same baseline is "Without" on Now and "all units on" in the guided run and Results.
New: `All units on:`

Keep as it is: `Nothing yet. Seating B closes after it has been empty for 5 minutes and no rush is forecast.` Tags `STAND-IN RULES` and `SIMULATED SENSORS` are clear.

### `1-tab-net.txt` (36)

**R26.** Current: `What if the link is slow?`
Rule: "What if" is the skill's first example of a rhetorical setup (rule 2). As a heading over sliders it should name the action.
New: `Try a slower link`

**R27.** Current: `Our reading of this shop, not a measurement. The fourth question is the one that decides it.`
Rule: "X, not Y" fragment, then a short "is the one that" line built to be quoted (rules 2, 8). The limit must stay.
New: `This is our reading of this shop, with nothing measured, and the fourth question decides it.`

**R28.** Current: `The alert to the phone is real.`
Rule: specificity (rule 4). The path diagram says "real once a phone is linked", and by default the alert is answered on screen.
New: `The alert to a linked phone is real.`

**R29.** Current: `A sensor-class 5G link (RedCap) is enough; this is not a video stream.`
Rule: semicolon plus a negation tail (rule 2). The tab's first paragraph already says no video leaves the shop.
New: `A sensor-class 5G link (RedCap) is enough for that.`

**R30.** Current: `low power, many devices`
Rule: contradicts the table below it: `About ten sensors behind one gateway.`
New: `low power, about ten devices`

Format: `0 %` and `2 %` here, `0%`, `42%`, `9.3%` on every other tab. Drop the space.

Not flagged: RedCap, slice and private APN are jargon to a supervisor, but this tab is written for the 5G judging line and it glosses them as "own lane". The five questions are real questions with answers that sound spoken (`The crew phones do: across the floor and out to the walkway. The sensors do not.`). `These numbers are assumptions you can change, not measurements.` is a plain stated limit and should stay.

### `1-tab-plan.txt` (39)

**R31.** Current: `Stand-in until the forecast owner's model lands. Real model, real test, small feature set.`
Rule: a subjectless fragment, then a three-item staccato list (rules 2, 6). "Forecast owner" and "lands" are team shorthand a judge has to decode, and "Stand-in" next to "Real model" reads as a contradiction. The string lives in `web/data/forecast.json` (`note`), which a teammate owns.
New: `This forecast is a stand-in until the forecast owner's model is ready. It is a trained model with a small feature set, and its test is below.`

**R32.** Current: `That is why the roster keeps a spare hand in rush hours and live alerts cover the rest.`
Rule: "This is why" lecturer voice (structures list), on a closing line shaped to be quoted (rule 8).
New: `The roster keeps a spare hand in rush hours for that reason, and live alerts cover the rest.`

**R33.** Current: `Checked on 28 days the model never saw.`
Rule: passive with no actor (rule 3). "never saw" is a literal fact and stays.
New: `We checked it on 28 days the model never saw.`

**R34.** Current: `rush level`
Rule: vague label on the chart's threshold line. The guided run gives the number: "Above 35 an hour counts as a rush."
New: `rush: 35 orders an hour`

**R35.** Current: `19 hours over-rostered`
Rule: second name. The column beside it says "more than needed". Also, the no-change cell in the `Change` column is a lone em dash (the 06:00 row), which the brief rules out.
New (whole summary line): `3 part-timer hours to add, 19 crew hours more than needed.`
New (empty cell): `no change`

Keep as it is: the whole accuracy paragraph from `It flagged 55 of the 72 rush hours` to `against 45% for copying the same hour last week`. It gives its own baseline and its own miss rate, which is the opposite of generic.

### `1-tab-proof.txt` (42)

**R36.** Current: `What changed, measured`
Rule: sits beside a SIMULATED tag, and the method file opens with "No real shop ... was measured". "Measured" is the word a judge will pick at (section 3).
New: `With and without Lancar`

**R37.** Current: `Lancar does not reduce walk-outs for want of a seat`
Rule: "for want of" is not how a café supervisor talks, and it is a second name for the Now tab's "left with no seat".
New: `Lancar does not reduce the number who left with no seat`
Also in the same tab: `of its customers leave for want of a seat` becomes `of its customers leave with no seat`.

**R38.** Current: `With no Lancar, a crew that opens a second order point on its own serves`
Rule: second name (see R13), and the heading above says "by itself" where this says "on its own".
New: `Without Lancar, a crew that takes orders along the queue by itself serves`
New (heading): `A crew that takes orders along the queue by itself`

**R39.** Current: `(5.7 to 11.6%)`
Rule: a range with no label (rule 4). The code fills it from fields named `saved_pct_min` and `saved_pct_max`, so it is lowest and highest day.
New: `(lowest 5.7%, highest 11.6%)`

**R40.** Current: `People spend a median of 35 person-minutes a day in a zone above 26 °C`
Rule: "People spend ... person-minutes" says the unit twice.
New: `Between them, people spend a median of 35 minutes a day in a zone above 26 °C`

**R41.** Current: `the energy rules had more walk-outs than the all-units-on baseline`
Rule: rules do not have walk-outs (rule 3).
New: `more customers walked out under the energy rules than with all units on`

**R42.** Current: `The lost count leans on one assumption we set by hand`
Rule: a count "leaning" (rule 3). Low priority; "we set by hand" is the good part and stays.
New: `Customers lost depends on one assumption we set by hand`

Move, no rewording: `The median wait to reach the till goes from 4.55 to 3.75 minutes.` is an improvement, but it is listed under `What it costs, and what did not improve`. A sceptical reader will take it for a cost or for padding. Put it with the headline figures, or straight after the drink-wait line so the trade reads as one thought.

Labels: the chart legend says `with live alerts` and `more customers lost with Lancar` side by side. See section 3.

Keep as they are: the opening paragraph (`We chose the alert settings on mornings 1 to 30, then ran them once on mornings 61 to 90.`), `Drinks take longer with Lancar`, `until someone times it on a real phone`, and the heading `What it costs, and what did not improve`. A judge who has read many demo pages will stop on these, in a good way.

### `1-tab-space.txt` (40)

**R43.** Current: `Built from zone counts. Nobody is identified or followed.`
Rule: two passives (rule 3). The limit must stay.
New: `Lancar builds this from zone counts and does not identify or follow anyone.`

**R44.** Current: `avg 8.3 min`
Rule: vague label; average of what. The code divides average people in the zone by arrivals, which is time spent there.
New: `avg stay 8.3 min`

Label: `Standing with no table` is the board's `standing, no seat` under another name. Use `Standing, no seat`.

### `2-door.txt` (40)

**R45.** Current: `Order in about 0 minutes, drink about 2 minutes after`
Rule: "about 0 minutes" is a template showing through. Fix at template level: when the order wait rounds to 0, use a different opening.
New: `No wait to order, drink about 2 minutes after`

Low priority: `Running its own simulated shop.` has no subject. `This screen is running its own simulated shop.` is the full sentence. Not counted as a rewrite.

### `2-crew.txt` (44)

No findings. One instruction, in the order a person would do it.

### `results/how-measured.md` (42)

**R46.** Current: `It is the strongest baseline we could build.`
Rule: a quality claim with a superlative (rule 4), and a judge only needs one stronger baseline in mind to doubt it. The file already holds the fact that makes the point.
New: `A weaker baseline, a crew that leaves tables alone until the shop is empty, is in the file and we do not quote it.`

**R47.** Current: `Lancar's alerts choose between the queue, the bar and the tables minute by minute.`
Rule: alerts do not choose (rule 3); three-item list; "minute by minute" is a flourish on the last line of a paragraph (rule 8).
New: `Lancar sends nobody to the queue while the bar has 3 or more drinks on order.`
(Same fact as the Method bullet "only while the bar has fewer than 3 drinks on order".)

**R48.** Current: `# How the numbers were measured`
Rule: the next line says nothing was measured. Keep the file name; change the heading.
New: `# Method behind the simulated numbers`

**R49.** Current: `No real shop, crew or air-conditioning unit was measured.`
Rule: passive (rule 3). Three real items, so all three stay.
New: `We measured no real shop or crew, and no real air-conditioning unit.`

**R50.** Current: `Mornings 31 to 60 were looked at while earlier settings were chosen`
Rule: two passives (rule 3).
New: `We looked at mornings 31 to 60 while choosing earlier settings`

**R51.** Current: `The last barista at the bar is never sent anywhere.`
Rule: passive (rule 3).
New: `Lancar leaves the last barista at the bar.`

**R52.** Current: `One extra part-timer, with no alerts, loses 12.5 customers`
Rule: the part-timer is not the one losing customers (rule 3).
New: `With one extra part-timer and no alerts, the shop loses 12.5 customers`

Terms: `of those, turned away by the queue` and `Walk-outs for want of a seat do not improve.` take the same fixes as R21 and R37.

Keep as they are: `We chose that size by hand.`, `We assumed that figure and have not yet timed it on a real phone.`, `Trust the percentage more than the kWh.`, and the whole `What not to quote` section. This file is the best evidence on the page that people wrote it.

### Wh- headings, as one pattern

About a dozen headings and column heads open with What, Where, How or Why: `What Lancar did`, `What Lancar changed`, `What the counts say`, `What it costs, and what did not improve`, `What changed, measured`, `What if the link is slow?`, `Where 5G fits`, `How the data travels`, `What travels`, `What it needs`, `How often`, `Why you:`. The skill's rule is about sentences that use the Wh- word as a hook. These are labels, and most are plain. Only two are flagged above: R26 (a real "What if" setup) and R36 (because of "measured"). If the team wants fewer of them for looks, `What the counts say` could become `From the counts`, which also stops the counts "saying" things.

## 3. Inconsistent terms

| Concept | Named as | Where | Keep |
|---|---|---|---|
| The floater taking orders in the queue | "second order point" / "take orders along the queue" | 03 to 06 log, `1-tab-proof.txt`, `how-measured.md` / 03 log, `how-measured.md` | take orders along the queue |
| Customers who see the queue and go | "turned away by the queue" / "does not join" / "walk past the shop" | 02 to 06, proof, how-measured / proof, how-measured / guided run | did not join the queue |
| Customers who leave for lack of a seat | "left with no seat" / "walk-outs for want of a seat" / "walk-outs" | 02 to 06, proof medians / proof costs, how-measured / how-measured | left with no seat |
| A person holding a drink with nowhere to sit | "standing, no seat" / "has a drink, no seat" / "Standing with no table" / "waiting for a seat" | board / shop legend in 01 / `1-tab-space.txt` / alert reason | standing, no seat |
| The comparison run | "Without" / "without Lancar" / "As run today" / "all units on" / "the all-units-on baseline" | Now / proof / energy / guided run, proof / proof | without Lancar; "all units on" for energy alone |
| The Lancar run | "With Lancar" / "with live alerts" | Now, energy / proof legend, how-measured table | with Lancar. If "live alerts" is meant to exclude the roster plan, say so once in Results. |
| The counts stopping | "feed" ("Cut the feed 90 s", "Feed lost", "live feed") / "link" ("The link to the shop drops", "The link is back") / "No reading from the shop" | 01, 05, door / guided run / 05 log | feed on Now and in the guided run; link on the 5G tab |
| Tapping the button | "On it" / "on it in 12 s" / "answered in 12 s" / "Answer for me" | button, proof / log / phone card, 5G tab / checkbox | "answered" for the event, "On it" for the button name alone |
| Drinks the bar still owes | "drinks waiting" / "drinks ordered and not yet handed over" / "drinks on order" | board / alert reason / how-measured | drinks waiting |
| The queue's limit | "room for 8 inside" / "its 8 places" / "past the door" | board / space legend / alert reason | 8 places inside; "past the door" for the overflow |
| Simulator output | "measured" (`What changed, measured`, `Each alert gets a measured result`, `How the numbers were measured`) / "not a measurement", "not measurements" | proof, guided run, how-measured / 5G tab | keep "measured" for the real phone timing still to do; call simulator output "result" |
| Message to the supervisor that moves nobody | logged among alerts under "One alert, to one person" / "notes to the supervisor" | Now / how-measured | note to the supervisor |
| One simulated morning | "seed 40", "morning (seed)" / "mornings 61 to 90" | 01 footer, proof axis / proof, how-measured | morning, with "seed" explained once as Results does |
| A crew acting unprompted | "by itself" / "on its own" | proof heading / proof body | by itself |
| Too many crew on the roster | "more than needed" / "over-rostered" | roster column / roster summary | more than needed |
| Percent format | "0 %", "2 %" / "0%", "9.3%", "42%" | 5G tab / every other tab | no space |

## 4. Claims a judge could challenge

1. `Ringgit and CO₂ are worked out in the benefit sheet from these kWh.` (`1-tab-energy.txt`). The method file says not to quote any ringgit or CO₂ figure, and `benefit/assumptions.csv` holds a header row and no values. See R18.
2. `which is how the shop runs today` (`1-tab-energy.txt`). No real shop was measured. See R24.
3. `A small message every 2 seconds on the shop's own 5G lane is the part of this that shared mall Wi-Fi can not promise.` (`3-guided-run-captions.txt`). The 5G legs are simulated, and the method file itself says not to use the link what-if as a speed claim. See R1.
4. `Lancar never gets the picture, only four counts.` (`01-top-intro-shop.txt`), with `4 counts every 2 s` in every Now header. The board shows dirty tables, drinks waiting and people standing, and the 5G tab lists "people counts, dirty tables, temperature, air-conditioning power". Needs fact: say what "four counts" covers, or say "counts for four zones".
5. `The alert to the phone is real.` and the `REAL` tag under `Crew phone or watch` (`1-tab-net.txt`). True only once a phone is linked. "or watch" needs fact: has an alert been shown on a watch.
6. `We assume the crew taps On it 8 seconds after an alert` (`1-tab-proof.txt`) against `Answer for me after 12 s` and `on it in 12 s` (`02` to `06`). Two assumed answer times on two tabs, neither explained against the other.
7. `Once 14 people are queueing, newcomers walk past the shop.` (`3-guided-run-captions.txt`). Stated as how customers behave. Results admits it is "one assumption we set by hand". Add "we assume" or "in this simulation".
8. `(5.7 to 11.6%)` (`1-tab-proof.txt`). No label on the range. See R39.
9. `A sensor-class 5G link (RedCap) is enough` (`1-tab-net.txt`). Follows from 3.4 kbit/s but cites nothing for what RedCap carries. Needs fact or a "by our estimate".
10. `A SIM and a gateway work on the first day.` (`1-tab-net.txt`). No source. The note under the table covers it ("Our reading of this shop"), but the sentence itself is flat.
11. `low power, many devices` beside `About ten sensors behind one gateway.` (`1-tab-net.txt`). See R30.
12. `TRAINED ON PUBLIC SALES DATA` and `Single hours at one small shop are noisy` (`1-tab-plan.txt`). The page does not say which data. `web/data/forecast.json` names it (a single outlet of a public sample dataset, January to June 2023); put that source on the page.
13. `Seating A was 42% used in the last hour.` and `50% of drink buyers sat down` (`1-tab-space.txt`). This is the one tab with no SIMULATED tag in its dump.
14. `It is the strongest baseline we could build.` (`results/how-measured.md`). See R46.
15. `Nothing yet. Seating B closes after it has been empty for 5 minutes and no rush is forecast.` (`1-tab-energy.txt`). The stand-in rules also need Seating A to have room before B closes. Minor, but a judge who empties B while A is full will see the sentence fail.
16. `A lecture next door ends` (`3-guided-run-captions.txt`). Setting does not match the mall. See R8.

## 5. Things I could not review from the dumps

Not copy findings; listed so nobody assumes they were checked.

- In `05-feed-cut.txt` the header still reads `live · 4 counts every 2 s` and every row still reads `counted ...` with BUSY or OK, under a log entry that says the feed is lost and counts are "marked unknown". In `06-sensor-blocked.txt` the Seating B row reads BUSY and `counted 08:35:54` under `Sensor blocked · Seating B`. The source has strings for these states ("feed lost · last counts", "blocked since", "last at", an "unknown" pill, "late ... s old") that appear in no dump. Either the dumps were taken at the wrong moment or the board is not showing the state the log describes. Worth one look on the live page, because "marked unknown" is a promise the screen has to keep.
- In `04-now-after-alerts.txt` the board header and rows read 08:18:54 while the newest log entry is 08:24:06.
- `Door screen says` / `Waiting for the live feed` appears in `01` and `04` while the header says live.
- Strings in the source that no dump contains, so unreviewed: "no answer in 30 s, passed on", "no longer needed", "Nobody was free to go", "The shop keeps up by itself", "No zone came close to costing a customer, so Lancar sent nobody.", "5-minute trend: at the walkway in", "reading again after", the mall-event forecast note, and the Results replay messages.
- The first line of `3-guided-run-captions.txt` (`base: served=53 ...`) is debug output, not page text.
