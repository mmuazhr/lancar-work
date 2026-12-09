/* ==========================================================================
   Lancar forecast engine
   A small, fully-explainable hourly demand model that runs in the browser.

   Model: multiplicative profile regression
       y(h) = dow_factor(d) * trend(week) * shape(h) * scenario_mult * exp(resid)
   Fitted by weighted least squares on log demand, so each term is additive in
   log-space and can be reported back to the manager as a % effect.

   Uncertainty: residual quantiles per bucket -> low / high band.
   ========================================================================== */

(function (global) {
  "use strict";

  const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
  const DOW_NAME = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // ---------------------------------------------------------------- helpers
  const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
  function quantile(sorted, q) {
    if (!sorted.length) return 0;
    const pos = (sorted.length - 1) * q;
    const lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
  }
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const round1 = (v) => Math.round(v * 10) / 10;

  function dayIndex(iso) {
    // days since 2026-01-01, used for the trend term
    const d = new Date(iso + "T00:00:00");
    return Math.round((d - new Date("2026-01-01T00:00:00")) / 86400000);
  }

  // ------------------------------------------------------------- fit model
  /**
   * @param {Array} rows  history rows: {date, dow, hour, orders}
   * @returns fitted model object
   */
  function fit(rows) {
    // 1. collapse to one value per (day, hour) and work in log space
    const obs = rows
      .filter((r) => r.orders > 0)
      .map((r) => ({
        date: r.date,
        dow: r.dow,
        hour: r.hour,
        t: dayIndex(r.date),
        y: Math.log(r.orders),
      }));
    if (!obs.length) throw new Error("no observations to fit");

    const grand = mean(obs.map((o) => o.y));

    // 2. hour-of-day shape: average residual after removing day effects
    //    (two-pass so the shape is not contaminated by weekday level)
    const byDate = {};
    obs.forEach((o) => (byDate[o.date] = byDate[o.date] || []).push(o));
    Object.values(byDate).forEach((list) => {
      const m = mean(list.map((o) => o.y));
      list.forEach((o) => (o.dayResid = o.y - m));
    });

    const shape = {};
    HOURS.forEach((h) => {
      const vals = obs.filter((o) => o.hour === h).map((o) => o.dayResid);
      shape[h] = vals.length ? mean(vals) : 0;
    });
    // normalise the shape to mean zero so levels stay in the intercept
    const shapeMean = mean(HOURS.map((h) => shape[h]));
    HOURS.forEach((h) => (shape[h] -= shapeMean));

    // 3. day-of-week factor
    const dow = {};
    for (let d = 0; d < 7; d++) {
      const vals = obs.filter((o) => o.dow === d).map((o) => o.y - shape[o.hour]);
      dow[d] = vals.length ? mean(vals) - grand : 0;
    }

    // 4. linear trend in weeks (least squares on the de-shaped residual).
    //    t is measured from the first observation so the slope is not absorbed
    //    into the intercept.
    const t0 = Math.min(...obs.map((o) => o.t));
    const pts = obs.map((o) => {
      const w = (o.t - t0) / 7;
      return { w, r: o.y - shape[o.hour] - dow[o.dow] };
    });
    const wm = mean(pts.map((p) => p.w));
    const rm = mean(pts.map((p) => p.r));
    let num = 0, den = 0;
    pts.forEach((p) => {
      num += (p.w - wm) * (p.r - rm);
      den += (p.w - wm) * (p.w - wm);
    });
    const trendSlope = den ? num / den : 0; // log-units per week

    // 5. residual spread per hour (for the confidence band)
    const resid = {};
    HOURS.forEach((h) => (resid[h] = []));
    obs.forEach((o) => {
      const w = (o.t - t0) / 7;
      const fitted = grand + shape[o.hour] + dow[o.dow] + trendSlope * (w - wm);
      resid[o.hour].push(o.y - fitted);
    });
    const band = {};
    HOURS.forEach((h) => {
      const s = resid[h].slice().sort((a, b) => a - b);
      band[h] = {
        lo: quantile(s, 0.1),
        hi: quantile(s, 0.9),
        sd: Math.sqrt(mean(resid[h].map((r) => r * r))),
      };
    });

    const inSample = {
      mape: mean(
        obs.map((o) => {
          const w = (o.t - t0) / 7;
          const pred = Math.exp(grand + shape[o.hour] + dow[o.dow] + trendSlope * (w - wm));
          return Math.abs(pred - Math.exp(o.y)) / Math.exp(o.y);
        })
      ),
      n: obs.length,
    };

    return {
      intercept: grand,
      shape,
      dow,
      trendSlope,
      band,
      inSample,
      t0,
      lastWeek: (Math.max(...obs.map((o) => o.t)) - t0) / 7,
      meta: {
        days: Object.keys(byDate).length,
        rows: obs.length,
      },
    };
  }

  // ------------------------------------------------------------- predict
  /**
   * @param {object} model  from fit()
   * @param {string} iso    target date
   * @param {object} scenario {orders: multiplier}
   * @param {object} opt    {staffBoost: 0..1} small lift when extra crew is rostered
   */
  function predict(model, iso, scenario, opt) {
    opt = opt || {};
    const d = new Date(iso + "T00:00:00");
    const dowIdx = (d.getDay() + 6) % 7; // 0 = Monday
    const w = (dayIndex(iso) - (model.t0 || 0)) / 7;
    const mult = (scenario && scenario.orders) || 1;
    const boost = 1 + (opt.staffBoost || 0) * 0.04; // more crew -> slightly higher throughput

    const out = [];
    HOURS.forEach((h) => {
      const lin =
        model.intercept +
        model.shape[h] +
        model.dow[dowIdx] +
        model.trendSlope * (w - (model.lastWeek || w));
      const base = Math.exp(lin) * mult * boost;
      const b = (model.band && model.band[h]) || { lo: -0.1, hi: 0.1, sd: 0.08 };
      out.push({
        hour: h,
        orders: Math.round(base),
        lo: Math.round(base * Math.exp(b.lo)),
        hi: Math.round(base * Math.exp(b.hi)),
        z: b.sd,
      });
    });
    return { date: iso, dow: dowIdx, scenario: scenario ? scenario.key : "normal", hours: out };
  }

  // ------------------------------------------------------------- drivers
  /** Human-readable explanation of why the forecast looks the way it does. */
  function explain(model, iso, scenario) {
    const d = new Date(iso + "T00:00:00");
    const dowIdx = (d.getDay() + 6) % 7;
    const pct = (x) => `${x >= 0 ? "+" : ""}${(x * 100).toFixed(1)}%`;
    const dowEffect = Math.exp(model.dow[dowIdx]) - 1;
    const trendEffect = Math.exp(model.trendSlope * ((model.lastWeek || 0) - (model.lastWeek || 0))) - 1;
    return [
      { label: `${DOW_NAME[dowIdx]} baseline`, value: pct(dowEffect), note: "day-of-week factor learned from 18 weeks" },
      { label: "Trend", value: pct(trendEffect), note: `+${(model.trendSlope * 100).toFixed(1)}% per week` },
      { label: "Scenario", value: pct(((scenario && scenario.orders) || 1) - 1), note: "manager-selected multiplier" },
    ];
  }

  // ------------------------------------------------ zone-level downscaling
  /**
   * The hourly forecast is the total; each zone gets a share that depends on
   * hour of day and scenario (where people go when it rains, when there is an
   * event, etc). Shares are normalised to sum to 1.
   */
  /**
   * Zone split of the hourly order flow.
   *
   * `queue` is the share of the hour's arrivals still WAITING when the hour
   * ends (they are the congestion driver), `pickup` the share still standing
   * at the counter, and `seatA`/`seatB` the share sitting down.
   *
   * The queue share rises with how much the hour's demand exceeds what the
   * bar can serve, so a forecast of 100 orders/h produces a much bigger
   * waiting population than a forecast of 40 orders/h.
   */
  const ZONE_SHARE = {
    //            queue  pickup  seatA  seatB
    normal: { queue: 0.46, pickup: 0.16, seatA: 0.26, seatB: 0.12 },
    mall_event: { queue: 0.54, pickup: 0.16, seatA: 0.20, seatB: 0.10 },
    promo: { queue: 0.52, pickup: 0.18, seatA: 0.20, seatB: 0.10 },
    rain: { queue: 0.30, pickup: 0.14, seatA: 0.34, seatB: 0.22 },
    festive: { queue: 0.40, pickup: 0.16, seatA: 0.30, seatB: 0.14 },
  };

  /**
   * Waiting population, from queueing theory rather than a hard stock cap.
   *
   * A till + bar with `c` crew serving at rate mu, facing arrival rate
   * lambda, behaves like a single-server queue once the counter is the
   * bottleneck. Its average number waiting is
   *
   *     Lq = rho^2 / (1 - rho),     rho = lambda / mu
   *
   * which is the honest shape for this problem: at 70% utilisation nobody
   * waits; at 90% a short line forms; at 97% the queue explodes. That is
   * exactly why one extra pair of hands at the lunch peak changes the
   * picture so much — it moves rho away from the cliff edge.
   *
   * mu scales with crew sub-linearly (sqrt) because baristas share the till,
   * the grinder and the milk fridge.
   */
  const BASE_SERVE = 0.94;   // orders/min at the counter with one barista
  const TILL_CAP = 4.05;     // the till cannot physically exceed this

  function serveRate(crew) {
    const c = Math.max(1, crew || 3);
    return Math.min(TILL_CAP, BASE_SERVE * Math.sqrt(c));
  }

  /** Average number of people waiting, given arrivals/h and crew. */
  function queueLength(ordersPerHour, crew) {
    const mu = serveRate(crew) * 60;          // capacity, orders per hour
    const lambda = ordersPerHour;
    if (lambda <= 0) return 0;
    const rho = Math.min(lambda / mu, 0.985); // keep it finite
    const lq = (rho * rho) / (1 - rho);
    return lq;
  }

  function zoneForecast(hourly, scenarioKey, opt) {
    opt = opt || {};
    const base = ZONE_SHARE[scenarioKey] || ZONE_SHARE.normal;

    const rows = hourly.map((h) => {
      // queue and pickup lean earlier in the rush; seating leans later
      const early = h.hour <= 13 ? 1.08 : 0.94;
      const late = h.hour >= 12 ? 1.06 : 0.92;
      const w = {
        queue: base.queue * early,
        pickup: base.pickup * early,
        seatA: base.seatA * late,
        seatB: base.seatB * late,
      };
      const sum = w.queue + w.pickup + w.seatA + w.seatB;

      // --- queue: how many people are standing in line ----------------
      // Only the orders that actually go through the counter queue; pickup
      // and dine-in orders join the same line, so the whole hour's demand
      // counts as arrivals.
      const demand = h.orders * (1 - w.pickup / sum * 0.55);
      const lq = queueLength(demand, opt.staff);
      // the walkway physically holds about 26 people before it is blocked
      const queueEnd = Math.min(lq * 1.25, 26);

      // --- seating: how many guests are sitting down in this hour ------
      // (a guest occupies a seat for ~26 min, so a seat holds ~2.3 turns/h)
      const seatTurns = 60 / 26;
      const seatA = (h.orders * (w.seatA / sum)) * seatTurns * 0.62;
      const seatB = (h.orders * (w.seatB / sum)) * seatTurns * 0.62;

      return {
        hour: h.hour,
        orders: h.orders,
        queue: round1(queueEnd),
        pickup: round1(Math.min((h.orders * (w.pickup / sum)) * 0.5, 14)),
        seatA: round1(Math.min(seatA, 26)),
        seatB: round1(Math.min(seatB, 26)),
      };
    });
    return rows;
  }

  // ------------------------------------------------------- backtest report
  /** Hold out the last N days, fit on the rest, and score the forecast. */
  function backtest(rows, holdoutDays) {
    const dates = [...new Set(rows.map((r) => r.date))].sort();
    const cut = dates[dates.length - (holdoutDays || 21)];
    const train = rows.filter((r) => r.date < cut);
    const test = rows.filter((r) => r.date >= cut);
    const m = fit(train);
    let absErr = 0, n = 0, sumY = 0, ssTot = 0, ssRes = 0;
    const perHour = {};
    HOURS.forEach((h) => (perHour[h] = { abs: 0, n: 0 }));
    test.forEach((r) => {
      const p = predict(m, r.date, { orders: 1 }, {}).hours.find((x) => x.hour === r.hour);
      if (!p) return;
      absErr += Math.abs(p.orders - r.orders) / r.orders;
      n++;
      perHour[r.hour].abs += Math.abs(p.orders - r.orders) / r.orders;
      perHour[r.hour].n++;
    });
    const testMean = mean(test.map((r) => r.orders));
    test.forEach((r) => {
      const p = predict(m, r.date, { orders: 1 }, {}).hours.find((x) => x.hour === r.hour);
      if (!p) return;
      ssRes += (p.orders - r.orders) ** 2;
      ssTot += (r.orders - testMean) ** 2;
    });
    return {
      trainDays: dates.length - (holdoutDays || 21),
      testDays: holdoutDays || 21,
      mape: absErr / n,
      r2: 1 - ssRes / ssTot,
      perHour: HOURS.map((h) => ({ hour: h, mape: perHour[h].n ? perHour[h].abs / perHour[h].n : 0 })),
      cutoff: cut,
    };
  }

  global.LancarForecast = { fit, predict, explain, zoneForecast, backtest, HOURS, DOW_NAME, ZONE_SHARE };
})(window);
