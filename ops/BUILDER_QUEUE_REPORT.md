# Queue rework: builder report

Status: all 7 changes are in. The tuning and the single hold-out run were finished before the stop message arrived. Nothing is half done. No git add or commit was made.

## The 7 changes

| # | Change | In? | Where |
|---|---|---|---|
| 1 | Baseline round back to tables only; the queue habit kept behind `create({ roundOrders: true })` and reported as a fifth arm, `crew_order_point` | In | sim.js stepCrew, runs.js ARMS |
| 2 | Order stint exit: after a minimum stay, the person goes back when the queue is 2 or fewer or the bar has 6 drinks not yet started; 20-minute cap; a customer already ordering is finished first | In | sim.js `ordersDone` (`ORDERS_MIN_S` 60, `ORDERS_BAR_BEHIND` 6) |
| 3 | `take_orders` only to a floater on shift, never a barista; otherwise the `at_capacity` notice (at most one every 5 min), with a `who_why` | In | rules.js pick, candidates, nobodySpare |
| 4 | Never empty the bar: `dispatch` refuses the last barista at the bar; rules do not offer a second barista while the first is plausibly away (open alert, or within 5 min of their ack) | In | sim.js dispatch, rules.js baristaAway |
| 5 | Queue re-alert gap after an answered queue alert: `QUEUE_GAP_S` = 180 s (tables keep 300 s) | In | rules.js ack |
| 6 | Notice wording says what the number is: "The bar has N drinks ordered and not yet handed over", or "Nobody is spare to take orders along the queue." | In | rules.js atCapacityWhy |
| 7 | `predictive` off by default | In | unchanged (hold-out 61 to 90: predictive lost 7.5 vs 7 threshold-only, so it stays off) |

## Tuning (seeds 1 to 30) and hold-out (seeds 61 to 90, run once)

- **Frozen rule** (scratch file `frozen-settings-v2.json`, written before the grid): lowest median `lost` with drink wait at most +1.0 min over `without_lancar` and served not below it.
- **Grid:** all 27 settings met both conditions. The chosen setting (`ORDERS_MIN_S` 60, `ORDERS_BAR_BEHIND` 6, `QUEUE_GAP_S` 180) won on tie-breaks.

alerts_only against without_lancar:

| Seeds | lost | drink wait | served | walk-outs |
|---|---|---|---|---|
| 1 to 30 (tuning) | 15.5 → 10 | 2.4 → 3.2 | 138 → 142 | 2 → 2 |
| 61 to 90 (hold-out) | 12.5 → 7 (better in 26 of 30) | 2.4 → 3.1 | 135.5 → 139 | 2 → 2 |

- **Where the gain comes from:** almost all of it is fewer people turned away at the door. Walk-outs do not improve.
- **Fallback, table alerts plus notice only (hold-out):** lost 11, drink 2.4, walk-outs 0.

## Do the results files match the current simulator?

Yes.
- **`results/before-after.json`:** regenerated after the last change to sim.js, rules.js and runs.js. check-proof.js confirms: "the current simulator reproduces results/before-after.json".
- **`results/energy-day.json`:** regenerated after the last sim change. It is byte-identical to the git HEAD version, because the default round is tables-only again.

## Check output (final run, after the stop message)

```
web/tests/check-energy.js exit 0: ALL CHECKS PASSED
web/tests/check-net.js exit 0: ALL CHECKS PASSED
web/tests/check-panels.js exit 0: ALL CHECKS PASSED
web/tests/check-proof.js exit 0: ALL CHECKS PASSED
web/tests/check-push.js exit 0: ALL CHECKS PASSED (32 checks)
web/tests/check-qr.js exit 0: ALL CHECKS PASSED (71 checks)
web/tests/check-rules.js exit 0: ALL CHECKS PASSED
web/tests/check-sim.js exit 0: ALL CHECKS PASSED
```

## Open points

- The Results pane in proof.js headlines walk-outs, which are now 2 → 2. It should quote lost and turned away instead.
- `results/how-measured.md` is stale.
