# SUBMISSION: paste-ready text for the form

Form locks Thu 10 Dec 12:00. Only the Draft Owner can edit (see `QUESTIONS.md` Q3). Every number below is from `results/` and is simulated.

## Title (3 to 50 characters)

`Lancar: where the spare pair of hands goes` (42)

## Summary

In a rush, a café has one spare pair of hands. Cameras with 5G SIMs send video to AI at the network edge, which gives Lancar a count for each zone every 2 seconds. Lancar picks who the shop can spare, the floater, a barista or the till person, and sends them to the zone about to cost a customer, with the reason. Over 30 unseen simulated rush mornings with app orders, the median morning lost 22 customers with the same crew and no Lancar, 7 with a stricter crew, and 5 with Lancar. The shop, cameras and link are simulated. The alert can reach a real phone.

(559 characters. I do not know the form's limit for this box. If it is cut short, drop the first sentence, then the last two.)

## Description (limit 3,000 characters; this is 2,995 with the bold markers and a blank line between paragraphs, 2,971 without the markers)

**Problem.** Two delayed trains reach the station next door, and both crowds walk into a mall café with four crew. A third of them ordered on the app, so the bar is full before the queue is. Cups pile up on the tables, customers stand holding a drink with nowhere to sit, and they leave. Someone could move, but nobody free can see the whole floor.

**What Lancar does.** Four cameras count four zones every 2 seconds: the queue, pickup and two seating zones; a fifth outside the door counts who walks on. When a zone is about to cost a customer, one crew member's watch buzzes with the reason: "3 dirty tables, 1 clean table left. Aina is on the till and only 1 is queueing, so the counter pauses and Chong, Dina and Ben stay on the bar." Lancar picks whoever the shop can spare: the floater, the till person while the queue is short, or one barista, never the last. Each alert ends with its result: "3 dirty → 0 in 3 min 20 s".

**AI.** Two kinds. Vision AI at the network edge would turn camera video into counts; that part is simulated, and labelled. A Poisson regression trained on public coffee-shop sales forecasts orders per hour. On 28 days it had not seen, it flagged 55 of 72 rush hours with 29 false alarms; copying last week flagged 40 with 25. The forecast sets the roster and reopens a closed seating zone an hour before a rush. It cannot know about two late trains, so Lancar compares the last 10 minutes of arrivals with it. The choice of who moves is a set of rules a supervisor can read.

**5G.** Each camera has a SIM and sends video upstream over 5G to AI at the operator's edge. A rented shop unit needs no server and no cable run, and mall Wi-Fi shared with every shopper is not in the path. A fixed camera sending 2 to 4 Mbps upstream is a use 5G RedCap was specified for (Ericsson on 3GPP Release 17). Frames are analysed and dropped; only counts are kept. A late count is a late alert: after 30 seconds with none, Lancar marks each zone unknown, holds its alerts, and the door sign stops sending customers to tables (press "Cut the feed 90 s"). The cameras, the link and the edge are simulated. The alert to a linked phone is real.

**Value, in simulation.** 30 rush mornings the rules had not seen, one order in three on the app (Starbucks' reported US share), each morning run three ways. Median customers lost: 22 for the same crew without Lancar, 7 for a stricter crew that walks the tables every 10 minutes, 5 with Lancar. Fewer than the same crew on all 30. Order to drink: 4.0, 5.2 and 4.1 minutes. The cost: ordering takes about a minute longer, because the counter pauses while the till person clears tables. Energy, over 30 full-day runs: an empty zone's air-conditioning goes from 24 °C to 26 °C and its lights dim; nothing switches off. 84.0 to 80.1 kWh a day, 4.7% less. More → Results plots all 30 mornings and marks what got worse.

**Try it.** Open the live link and press "Play the guided run": about 85 seconds. Click any camera to see what it counts.

## Links

- Live URL: https://mmuazhr.github.io/lancar/
- GitHub: https://github.com/mmuazhr/lancar
- Demo video: Muaz uploads `ops/video/lancar-guided-run.mp4` (YouTube unlisted or Drive "anyone with the link") and pastes the link (Q5)

## Tech tags (up to 5)

`5G IoT` · `Demand forecasting` · `Poisson regression` · `Simulation` · `JavaScript`

## Screenshots (up to 6; the first is the cover)

Files are in `ops/shots/submission/`.

| # | File | What it shows |
|---|---|---|
| 1 (cover) | `1-result.png` | The end of the guided run. Headline: customers lost this morning, 1 with Lancar, 6 without, and the price: 0.9 minutes longer to order. The model with its five cameras, the door sign, the watch and the owner's phone |
| 2 | `2-alert.png` | 08:27: Aina has answered the alert and is on her way to Seating B; the reason is in the caption. The till reads "Counter paused" and the door sign says the counter is back in a moment. Green figures ordered on the app |
| 3 | `3-everyone-helps.png` | 08:41: Ben is already clearing tables, so Chong takes the next alert. The owner's phone lists who went and what it did |
| 4 | `4-feed-lost.png` | 08:44: the feed cuts out. Every camera reads "Feed lost", zones go grey, alerts are held, the door sign stops sending customers to tables |
| 5 | `5-results.png` | More → Results: 30 unseen mornings, each one plotted; 22, 7 and 5 for the three crews; the rows that got worse |
| 6 | `7-why-5g.png` | More → Why 5G: camera with a SIM → 5G → AI at the edge → counts → door sign, watch, phone |

The pictures after the cover are in time order, then the two sheets. Also in the folder, for the deck: `6-closed-zone.png` (06:51, Seating B closed: 26 °C eco, lights dimmed, the other zone at 24 °C), `8-forecast.png`, `9-the-day.png` (hour-by-hour grid and the kWh line), `10-how-it-works.png` (real and simulated, side by side) and `11-all-cameras.png` (all five camera pictures at once). The pictures of the first version of the page are in `ops/shots/submission-first-page/`. Retake with `node ops/tools/submission-shots.js`.

No picture shows a real phone. A photo of your phone showing the alert (Q16) is the best addition; put it in place of picture 6 and say in its caption that it is a real phone.

## WorkBuddy or CodeBuddy screenshots (1 to 3)

From `evidence/muaz/`: `01-workbuddy-prompt-simulator.jpg`, `02-workbuddy-self-test-finds-bug.jpg`, `06-workbuddy-result-crew-alert-qr-push.jpg`.
