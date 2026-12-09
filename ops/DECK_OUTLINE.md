# DECK OUTLINE: 9 slides, organisers' 8-section order

For Caleb. Headline plus at most 25 words a slide, one visual each. Every number is from `results/` and says "simulated" on the slide. Screenshots are in `ops/shots/submission/`.

| # | Section | Headline | Words on the slide (25 at most) | Visual |
|---|---|---|---|---|
| 1 | Team & Challenge | Lancar: where the spare pair of hands goes | Team 02. Challenge 01: Intelligent Visitor Flow and Space Utilisation. Muaz, Shaqilah, Lyn, Caleb. | `1-result.png`, cropped to the model of the shop |
| 2 | Problem & Users | 8:22. Two delayed trains, one café | Four crew. A third of orders come in on the app. Cups pile up, people stand with a drink and no seat, and leave. No one sees the whole floor. | The model mid-rush (left two-thirds of `3-everyone-helps.png`) |
| 3 | Solution & User Flow | Five cameras in, one alert out | Every 2 seconds: a count for the queue, pickup and two seating zones. One alert to whoever the shop can spare, with the reason. Then the result, from the same counts. | `2-alert.png`: the paused counter, the watch, the door sign |
| 4 | Meaningful AI | It predicts the rush and explains the move | Forecast flagged 55 of 72 rush hours on unseen days (29 false alarms); copying last week flags 40. Vision AI turns video into counts (simulated). Alerts are readable rules. | `8-forecast.png` beside `11-all-cameras.png`, and one WorkBuddy screenshot from `evidence/` |
| 5 | Purposeful 5G | A camera with a SIM. No server, no cabling in the shop | Video upstream over 5G to AI at the operator's edge. Frames dropped, counts kept. 30 seconds without counts holds every alert. Simulated here; phone alert real. | `7-why-5g.png` and `4-feed-lost.png` |
| 6 | Working Demo | Press play: one morning in about 85 seconds | Live: mmuazhr.github.io/lancar. Rush, the counter pauses, the same morning without Lancar, the feed cut, results. Click any camera. | QR code to the live page; `1-result.png` |
| 7 | Benefit | Customers lost per rush morning: 22 to 5, simulated | 30 unseen rush mornings with app orders, median. A stricter crew without Lancar: 7, with slower drinks. Cost: about a minute longer to order. | `5-results.png`, cropped to the plot and table |
| 8 | Sustainability | An empty zone idles at 26 °C, lights dimmed, never off | Simulated: 84.0 to 80.1 kWh of air-conditioning a day, 4.7% less. Reopened an hour before the forecast rush. The shop never looks shut. | `6-closed-zone.png` and `9-the-day.png` |
| 9 | Scale & Next Step | Next: a week in a real café with real cameras | Measure three assumptions: how well a detector counts tables, seconds to "On it", and how many customers order ahead on the app. Then food courts and clinics, neither tested yet. | A three-row timeline: this week, pilot week, after |

Notes for Caleb:
- Slides 7 and 8 split the organisers' "Benefit & Sustainability" section in two, which keeps the order and gives the benefit slide room.
- No ringgit and no CO₂ until `benefit/assumptions.csv` has a sourced row. If you add one, put the source link on the slide.
- The old pair "3 to 1" and "443 to 353" is retired.
- Do not use the news figures from the old pitch page unless you have the article open and can link it.
- The 5G story changed on Wed 9 Dec: cameras with SIMs send video to AI at the operator's edge. The old lines ("850 bytes", "one gateway", "no video leaves the shop") are retired. The only outside number is "2 to 4 Mbps upstream" (Ericsson on 3GPP Release 17 RedCap, https://arxiv.org/abs/2203.05634, Table I); put the link on slide 5 if you use it.
- The energy figure changed on Wed 9 Dec: 79.9 kWh and 4.9%, not 76.2 and 9.3%. The unit is no longer switched off, only set to 26 °C. Lights dim on the model but no lighting kWh is claimed.
- The rush story is now "two delayed trains reach the station next door" on the page, the form and the script. The old "lecture next door" line is retired.
- **Changed again Wed 9 Dec, afternoon: app orders are now in every simulated morning, and Lancar can move anyone.** Benefit numbers are now 22 (same crew, no Lancar), 7 (stricter crew, no Lancar) and 5 (Lancar), from `results/before-after-app.json`. The old "12.5 to 7" is the earlier walk-in-only study: keep it off the slides. Never show 22 and 5 without the 7 beside them.
- The cost on slide 7 is now "about a minute longer to order" (2.25 to 3.3 minutes). "Drinks take about 40 seconds longer" is retired.
- Energy moved a little with app orders in the full-day runs: 80.1 kWh and 4.7% (was 79.9 and 4.9%). Seating B is closed about 6.5 of 15 hours (was 6.8).
- "One order in three on the app" is 33%, the share of transactions Starbucks reports as mobile orders in its US company-operated stores (Q3 FY26). The link is in `results/how-measured.md`. Say "one chain, one country" if asked.
- Picture 3 is now `3-everyone-helps.png`. `3-outside-camera.png` is retired.
