# JUDGE Q&A: the hardest questions

Two sentences each. Say the first one, stop, and add the second only if they wait. Every number is simulated unless marked.

**1. Everything is simulated. What here is real?**
The decision logic, the forecast and its test, the phone alert over mobile data, and every number's method are real and in the repo. The shop, the cameras, the 5G leg and the vision AI are simulated and labelled: the camera pictures on the page are drawn from the simulator, with no real video and no real detector. The next step is one week with real cameras in one café.

**2. Where is the AI? Your alerts look like if-then rules.**
The forecast is the trained part: on unseen days it flagged 55 of 72 rush hours, against 40 for copying last week, and it sets the roster, pre-cools a zone, and is the yardstick Lancar holds live arrivals against. Who moves is rules on purpose, so the crew can read the reason; alerting on a trend did no better on unseen mornings, so it raises no alert. The vision AI that turns camera video into counts is simulated here, and the page says so.

**3. Why 5G and not the mall's Wi-Fi or a cable?**
Five fixed cameras send video upstream all day, and mall Wi-Fi is shared with every shopper while a tenant in a rented unit cannot pull cable. A fixed camera at 2 to 4 Mbps upstream is a use 5G RedCap was specified for (Ericsson's Release 17 overview), and with the AI at the operator's edge the shop needs no server.

**4. Your gain depends on assumptions you chose.**
Yes. Two matter most: a customer leaves after 8 minutes standing with no seat, which we set by hand, and a third of orders come in on the app, which is Starbucks' US figure. The method note shows the result at 20% and 50% app orders and with every app customer taking away; a one-week pilot measures both.

**5. Ordering got slower. Is that a win?**
It is a trade and the page shows both sides: against the same crew, customers lost go from 22 to 5 and ordering takes about a minute longer, because the counter pauses while the till person clears tables. The owner can switch that off: with the till person fixed at the till Lancar still lost 5, and the drink took a minute and a half longer instead.

**6. Will crew obey a phone in a rush? What about alert fatigue?**
We have not timed real crew: we assumed an 8-second answer, and the pilot measures that first. The load is a median of 9 alerts in a three-hour rush morning, each to one named person with the reason, and an unanswered alert passes to the next person after 30 seconds.

**7. Cameras on customers and staff, and now video leaves the shop. Privacy?**
Video goes over the operator's network to the edge, is turned into counts and dropped; only counts are stored, and nobody is identified. A real shop still needs a notice at the door and a privacy review before the pilot, and we have done neither.

**8. What does it cost, and who pays?**
We have no sourced price yet, so we will not quote one. The kit is five cameras with SIMs, a door sign and the crew's own phones or watches, with no server in the shop, and the case to the owner is customers kept on a rush morning.

**9. How is this different from a queue display or a people counter?**
Those tell you a number; Lancar picks one person, tells them where to go and why, and then checks the result from the same counts. It also says when nobody should move, which a counter cannot.

**10. Lancar sometimes asks for Ben when Ben is busy. What then?**
The next person who can go takes it, and the log says who went: in the guided run Ben is already clearing tables, so Chong takes it. The rules cannot yet see the floater's own table round; a "busy" state from the crew phone would fix that, and it is the next change to the crew page.

**11. Your crew without Lancar leaves tables dirty. Is that a fair baseline?**
That crew helps on the bar whenever it is behind, which with app orders is most of the rush, so we also ran a stricter crew that walks the tables every ten minutes whatever the bar is doing. It loses 7 customers against Lancar's 5, its drinks take 5.2 minutes against 4.1, and both crews are on the Results sheet.

## Spare, if asked

- **Why a café and not a mall or an airport?** One shop is small enough to prove the loop end to end; we expect the same loop to fit a food court or a clinic waiting room, and have tested neither.
- **Customers have to order through the POS. What is the "second till"?** A handheld POS carried to the back of the queue; customers order and pay on it as they would at the counter, and the watch says "Open till 2". With app orders in the shop the queue is rarely the problem: that alert went out 4 times in the 30 mornings.
- **Ben stands around a lot. Why not give him a station?** He has one. With no alert, the simulator puts him on the bar as the third pair of hands, and the model shows it ("Ben · on the bar"). Lancar pulls him off only when the queue or the tables will cost a customer and the bar can spare him.
- **Who can Lancar move?** Whoever the shop can best spare that minute. The floater while the bar has room. The till person while 4 or fewer are queueing and the bar is loaded: the counter pauses. Otherwise one barista; they take turns and the last one never leaves the bar.
- **How are app orders modelled?** One order in three, in every simulated morning; 33% is what Starbucks reports for its US stores, one chain in one country. An app order lands on the bar 3 to 8 minutes before its customer walks in and skips the queue. That lead time, and half of app customers sitting in, are our assumptions.
- **Pausing the counter loses sales.** Only while 4 or fewer are queueing, and app orders keep coming. Over 30 mornings the median drinks served went from 147.5 to 146.5, and a newcomer walked past a long queue on 7 mornings against 2. Both are inside the customers-lost figure, which still fell from 22 to 5.
- **Is 5% energy worth it?** We cannot price it, because we have no sourced tariff. The simulated saving is 4.7%, from one empty zone idling at 26 °C instead of 24 °C for about 6.5 of 15 hours. In those runs nobody sat in a zone above 26 °C, and on no day did the closed zone cost a customer.
- **Why not switch the unit off? It saves more.** It did: 9.3% in an earlier run, against 4.7% now. But the zone was warm when it reopened, a median of 35 person-minutes a day above 26 °C, and a dark, warm zone makes the shop look shut. So Lancar raises the set temperature and dims the lights and never switches either off.
- **Do the lights save energy too?** We claim nothing for them. The simulator has no lighting power, so the dimming is drawn on the model and the kWh figure is air-conditioning only.
- **Are the camera pictures real?** No. They are drawn from the simulator, and each one says so. There is no real video and no detector in this prototype, so we quote no accuracy or frame rate. The organisers' guide says to label simulations, and we do.
- **Why send video to the edge? Count on the camera and send numbers.** You could. A camera with its own chip costs more per camera and each one has to be updated. With the AI at the edge the camera stays a plain camera, the model is updated in one place, and the shop needs no server. We have priced neither.
- **What is camera 5 for?** It stands outside the door and counts who comes in and who walks on. No alert reads it. It is how a real shop would measure customers who walk past a long queue. With app orders the queue is rarely that long, so most customers lost are the ones with no seat, and the pick-up camera counts those.
- **How much uplink does one shop need?** Five cameras at 2 to 4 Mbps each is 10 to 20 Mbps upstream. That range is from Ericsson's RedCap overview; we have measured nothing on a live network.
- **How accurate is the forecast?** Hour by hour it is off by 39% of orders, against 45% for copying last week, because single hours at one small shop are noisy. The roster keeps one spare person in a rush hour for that reason, and live alerts cover the rest.
- **The forecast had 29 false alarms. Is that good?** It flags 84 hours to catch 55 of the 72 real rushes; copying last week flags 65 to catch 40. A false alarm costs one spare person for an hour, and a missed rush costs customers, so we lean that way and say so.
- **The run answers its own alerts. Would crew?** The run taps for the visitor after 8 seconds so every showing is the same. With a phone linked, a real tap inside those seconds is what the log shows, and real answer times are the first thing the pilot measures.
- **The crew can see dirty tables. Why do they need a phone?** From the till or the bar you cannot see three dirty tables at the back, and nobody on the floor knows whether the bar can spare a hand or the counter can pause. Lancar's call is who can leave, and sometimes the answer is nobody.
- **The roster says 08:00 needs 5 crew and the demo runs 4.** Yes. The forecast recommends a part-timer for 08:00 to 11:00, and the guided run plays the morning on the planned crew of four, before anyone approves him. Press Approve roster and he joins the floor in both shops.
- **You wait 30 seconds before reacting to a lost feed. Why does the link matter?** The 30 seconds is when Lancar gives up and stops alerting. Before that, every late count is a late alert, and the shop loses customers in minutes.
- **How do the till and card machine connect today?** We have not asked a mall tenant, so we do not know. It is one of the pilot's first questions.
- **The forecast is trained on 2023 data from another shop. Why should it fit this one?** It should not, and the page says so: the chart puts the model's next seven days under this week's dates. The method carries over; the outlet's own sales replace the data.
- **Why trains? Is the shop real?** The shop and the morning are simulated. The delayed trains are our story for a crowd the forecast could not know about, which is the case live counts exist for.
- **Why not 4G?** One camera would fit on 4G. Five cameras sending video upstream all day, in every shop of a mall, is an uplink load, and fixed video cameras are a use RedCap was specified for in 5G. The edge site that runs the AI is also the operator's. We have measured neither network.
- **5 lost, but 4.5 left with no seat and 0 walked past the queue.** Each figure is the median of 30 mornings, taken separately, and medians do not add up. On any one morning the two parts do sum to the total.
- **Rules chosen on mornings 1 to 30, tested on 91 to 120. What about 31 to 90?** Mornings 61 to 90 tested the earlier walk-in-only rules, and 31 to 60 were looked at before that, so we count both as seen and used neither to choose the new rules. The guided run is morning 53, a demo morning picked because the counter pauses in it; it is not part of the quoted result.
- **Which 28 days was the forecast tested on?** The last 28 days of the data, 3 to 30 June 2023 (the dates are in `web/data/forecast-report.json`). The model was fitted only on the days before them.
- **What does the floater do without Lancar?** He helps on the bar while 3 or more drinks are waiting and walks the tables every 10 minutes otherwise. The stricter crew walks them whatever the bar is doing. Same customers, same app orders, no alerts.
- **"Passes to the next person at 30 s." Who is next?** For tables, the till person if the queue is short, else a barista: a slower drink is better than a customer walking out. For the queue there is nobody else, because a barista taking orders only moves the crowd to pickup, so the alert goes back to the floater.
- **The roster plans 4 crew at 07:00 and the floor shows 3 until 08:20.** The roster's planned column is the full-time crew, four from 07:00. The simulator starts the floater at 08:20, so the floor has three until then. The two should match and do not.
- **What did the team use WorkBuddy for?** First drafts of the modules from written specs in `prompts/`, each checked by the scripts in `web/tests/`; screenshots are in `evidence/`.

- **What if nobody orders on the app?** That is the earlier study, still in the repo: every order at the counter, customers lost 12.5 without Lancar and 7 with it, and there the second till does the work. `results/before-after.json`.