/* ==========================================================================
   Lancar — simulation app
   ========================================================================== */

(function () {
  "use strict";

  const F = window.LancarForecast;
  const HOURS = F.HOURS;

  // ------------------------------------------------------------------ state
  const S = {
    data: null,
    model: null,
    backtest: null,
    scenario: "normal",
    minute: 300,           // minutes since 08:00 -> 13:00
    playing: false,
    speed: 1,              // sim-minutes per tick (60 ticks/s at speed 1 -> 1 min/tick)
    seatBOpen: true,
    staff: 3,
    extraStaff: 0,         // part-timer added by the roster
    barBoost: 0,           // extra hands pulled from the floor onto the bar
    crew: [
      { id: "a", name: "Aisyah", role: "Bar", zone: "bar", busy: null, done: 0 },
      { id: "b", name: "Bala", role: "Bar", zone: "bar", busy: null, done: 0 },
      { id: "c", name: "Chen", role: "Floor", zone: "floor", busy: null, done: 0 },
    ],
    alerts: [],
    actions: [],           // action feed entries
    lastAlertMin: {},
    acLog: {},
    energy: { kwhBase: 0, kwhLancar: 0 },
    tickHandle: null,
    view: "plan",
    hoverHour: null,
  };

  const ZONES = ["queue", "pickup", "seatA", "seatB"];
  const ZONE_META = {
    queue: { label: "Queue", short: "Q", cap: 18, color: "#c0392b" },
    pickup: { label: "Pickup counter", short: "P", cap: 12, color: "#c47f17" },
    seatA: { label: "Seating A", short: "A", cap: 24, color: "#1f5f4b" },
    seatB: { label: "Seating B", short: "B", cap: 24, color: "#2f6f9f" },
  };

  // -------------------------------------------------------------- utilities
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const fmtMin = (m) => {
    const t = 8 * 60 + m;
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // tooltip helper
  const tip = document.createElement("div");
  tip.className = "tooltip";
  document.body.appendChild(tip);
  function showTip(evt, html) {
    tip.innerHTML = html;
    tip.classList.add("show");
    const r = tip.getBoundingClientRect();
    let x = evt.clientX + 14;
    let y = evt.clientY - r.height - 12;
    if (x + r.width > window.innerWidth - 12) x = evt.clientX - r.width - 14;
    if (y < 8) y = evt.clientY + 18;
    tip.style.left = x + "px";
    tip.style.top = y + "px";
  }
  function hideTip() { tip.classList.remove("show"); }
  function bindTip(el, htmlFn) {
    el.addEventListener("mousemove", (e) => showTip(e, htmlFn()));
    el.addEventListener("mouseleave", hideTip);
  }

  // ------------------------------------------------------------- data load
  async function loadData() {
    if (window.LANCAR_DATA) return window.LANCAR_DATA;
    const res = await fetch("data/lancar_data.json");
    if (!res.ok) throw new Error("could not load data/lancar_data.json");
    return res.json();
  }

  // --------------------------------------------------------- sim accessors
  function traceAt(zone, minute) {
    const live = S.data.live[S.scenario];
    const arr = live.zones[zone];
    return arr[clamp(Math.round(minute), 0, arr.length - 1)];
  }
  function dirtyAt(zone, minute) {
    const live = S.data.live[S.scenario];
    const arr = (live.dirty || {})[zone] || [];
    return arr.length ? arr[clamp(Math.round(minute), 0, arr.length - 1)] : 0;
  }
  function currentHourIdx() { return clamp(Math.floor(S.minute / 60), 0, HOURS.length - 1); }

  /** Live occupancy adjusted for decisions made in the sim (staff, closed zone). */
  function liveZones() {
    const staffBoost = (S.staff + S.extraStaff + S.barBoost - 3) / 3; // -0.33 .. +0.67
    const q = traceAt("queue", S.minute) * clamp(1 - staffBoost * 0.42, 0.25, 1.6);
    const p = traceAt("pickup", S.minute);
    const a = traceAt("seatA", S.minute);
    const bRaw = traceAt("seatB", S.minute);
    // if B is closed, the people that would have sat there are turned away
    const b = S.seatBOpen ? bRaw : 0;
    const aAdj = S.seatBOpen ? a : Math.min(ZONE_META.seatA.cap, a + bRaw * 0.45);
    return { queue: q, pickup: p, seatA: aAdj, seatB: b };
  }

  // -------------------------------------------------------- decision logic
  /**
   * Time-to-spill: minutes until the queue reaches the walkway line.
   *
   * The zone forecast already returns the expected waiting population for
   * every hour, computed from queueing theory at the CURRENT crew level. So
   * all this function has to do is walk the forecast curve forward and find
   * the first minute it crosses the walkway threshold, interpolating between
   * hourly values so the answer is not rounded to the hour.
   *
   * Because the curve itself depends on crew, adding a part-timer moves the
   * whole curve down and the spill time moves later — automatically.
   */
  const WALKWAY_LINE = 12; // queue length at which guests block the walkway

  function timeToSpill() {
    const fc = zoneForecastFor(S.scenario);
    const at = (minute) => {
      const hf = clamp(minute / 60, 0, HOURS.length - 1);
      const i = Math.floor(hf), j = Math.min(i + 1, fc.length - 1);
      const f = hf - i;
      return fc[i].queue * (1 - f) + fc[j].queue * f;
    };

    // already over the line
    if (traceAt("queue", S.minute) >= WALKWAY_LINE) return 0;

    for (let step = 1; step <= 180; step++) {
      const m = S.minute + step;
      if (m >= 840) break;
      if (at(m) >= WALKWAY_LINE) return step;
    }
    return null;
  }

  let _zoneFcCache = {};
  function zoneForecastFor(scenarioKey) {
    const key = scenarioKey + "|" + S.extraStaff + "|" + S.barBoost;
    if (_zoneFcCache[key]) return _zoneFcCache[key];
    const pred = F.predict(S.model, S.data.meta.demo_day, S.data.scenarios[scenarioKey], {
      staffBoost: S.extraStaff / 3,
    });
    const z = F.zoneForecast(pred.hours, scenarioKey, {
      staff: S.staff + S.extraStaff + S.barBoost,
    });
    _zoneFcCache[key] = z;
    return z;
  }

  function seatsFree() {
    const z = liveZones();
    return Math.round(
      (S.seatBOpen ? 0 : 0) +
      (ZONE_META.seatA.cap - z.seatA) +
      (S.seatBOpen ? ZONE_META.seatB.cap - z.seatB : 0)
    );
  }

  function queueRisk() {
    const q = traceAt("queue", S.minute);
    const spill = timeToSpill();
    if (q >= WALKWAY_LINE || spill === 0) return "hot";
    if (q >= WALKWAY_LINE * 0.58 || (spill !== null && spill < 25)) return "warm";
    return "ok";
  }

  // ------------------------------------------------------------ the "AI"
  /**
   * Every simulated minute we re-run the decision layer. It reads the live
   * zone state + the forecast and emits at most one new action per rule.
   */
  function evaluate(force) {
    const minute = S.minute;
    const now = fmtMin(minute);
    const push = (rule, sev, title, body, btns) => {
      const last = S.lastAlertMin[rule];
      if (!force && last !== undefined && minute - last < 25) return;
      S.lastAlertMin[rule] = minute;
      S.actions.unshift({ rule, sev, time: now, title, body, btns, id: Math.random().toString(36).slice(2) });
      if (S.actions.length > 26) S.actions.length = 26;
      renderFeed();
    };

    const z = liveZones();
    const spill = timeToSpill();

    // 1. queue spill forecast
    // The lead time matters: a warning 12 minutes before the walkway blocks is
    // useless if nobody can be called in that time. Staff need roughly 30-45
    // minutes to arrive, so we raise the alarm at 45 minutes out.
    const LEAD_MIN = 45;
    if (z.queue >= WALKWAY_LINE || (spill !== null && spill <= LEAD_MIN)) {
      const idle = S.crew.find((c) => !c.busy && c.role === "Floor");
      const idleBar = S.crew.find((c) => !c.busy && c.role === "Bar");
      push(
        "spill",
        "hot",
        spill !== null && spill > 0 ? `Queue reaches walkway in ~${spill} min` : "Queue is blocking the walkway",
        `${ZONE_META.queue.label} at <b>${z.queue.toFixed(0)} people</b>. ` +
          `Forecast says the line reaches ${WALKWAY_LINE} people in <b>${spill === null ? "—" : spill} min</b>. ` +
          (idleBar ? `Suggested: move <b>${idleBar.name}</b> from floor to the bar for 20 min.` : "All bar crew are busy."),
        // both levers are offered: free an existing pair of hands, or call in
        // the part-timer (which the roster caps at one extra person)
        [
          idleBar ? { label: "Move to bar", act: "helpQueue", crew: idleBar.id } : null,
          { label: "Call part-timer", act: "addStaff" },
        ].filter(Boolean)
      );
    }

    // 2. dirty tables in a full seating zone
    const dA = dirtyAt("seatA", minute);
    const dAct = S.seatBOpen ? dirtyAt("seatB", minute) : 0;
    const sevA = z.seatA / ZONE_META.seatA.cap;
    if ((dA >= 5 && sevA > 0.7) || (S.seatBOpen && dAct >= 5 && z.seatB / ZONE_META.seatB.cap > 0.7)) {
      const zone = dA >= 5 ? "Seating A" : "Seating B";
      const idleFloor = S.crew.find((c) => !c.busy && c.role === "Floor");
      push(
        "dirty",
        "warm",
        `${zone}: ${Math.round(dA >= 5 ? dA : dAct)} tables dirty while seats are short`,
        `Guests are walking past empty-looking seats. Clearing 3 tables frees <b>~6 seats</b>.`,
        idleFloor ? [{ label: `Send ${idleFloor.name}`, act: "clearTables", crew: idleFloor.id, zone }] : [{ label: "Queue a clear task", act: "clearTables" }]
      );
    }

    // 3. close a quiet zone (energy)
    const bQuiet = S.seatBOpen && z.seatB < 3 && z.seatA < 16;
    if (bQuiet && minute > 60) {
      push(
        "closeB",
        "cool",
        "Seating B is empty — closing it saves 1.4 kW",
        `All ${Math.round(z.seatA + z.seatB)} guests fit in Seating A. New guests can be seated in A. AC in B drops to eco, then off after 30 min.`,
        [{ label: "Close Seating B", act: "closeB" }]
      );
    }

    // 4. reopen before a predicted rush
    if (!S.seatBOpen) {
      const fc = zoneForecastFor(S.scenario);
      const peak = fc.reduce((best, r) => (r.seatA > best.seatA ? r : best), fc[0]);
      const minsToPeak = peak.hour * 60 - minute;
      if (minsToPeak > 0 && minsToPeak <= 45 && peak.seatA > 20) {
        push(
          "openB",
          "warm",
          `Rush in ${minsToPeak} min — pre-cool Seating B now`,
          `Forecast: <b>${Math.round(peak.orders)} orders</b> at ${peak.hour}:00. Seating A alone will not hold them. B needs ~15 min to reach 24 °C.`,
          [{ label: "Reopen + pre-cool B", act: "openB" }]
        );
      }
    }

    // 5. CO2
    const co2 = co2At(minute, z);
    if (co2 > 1000) {
      push("co2", "warm", `CO₂ at ${co2} ppm — ventilate`, `Above the 1,000 ppm comfort line. Boost fresh-air intake for 10 min.`, [{ label: "Boost ventilation", act: "vent" }]);
    }

    // 6. calm state
    if (!S.actions.length || (z.queue < 4 && minute > 120 && minute % 90 === 0)) {
      push("calm", "ok", "Flow is comfortable", `Queue ${z.queue.toFixed(0)}, ${seatsFree()} seats free. No action needed.`, []);
    }
  }

  function co2At(minute, z) {
    const occupancy = (z.seatA + z.seatB + z.queue + z.pickup) / 60;
    const ventilation = S.acLog.vent ? 1 : 0;
    return Math.round(430 + occupancy * 720 - ventilation * 180 + Math.sin(minute / 30) * 25);
  }

  // ------------------------------------------------------------ zone down
  function zoneForecastPrediction() {
    const sc = S.data.scenarios[S.scenario];
    return F.predict(S.model, S.data.meta.demo_day, sc, { staffBoost: S.extraStaff / 3 });
  }

  // =====================================================================
  // RENDER: HOW IT WORKS
  // =====================================================================
  function renderHow() {
    const steps = [
      {
        t: "Sense",
        c: "#2f6f9f",
        d: "Camera + mmWave count people per zone. Temp/CO₂/kW from sensors. One reading every 15 s, over 5G.",
        out: "zone state",
      },
      {
        t: "Forecast",
        c: "#1f5f4b",
        d: "Hourly model trained on 18 weeks of POS history returns expected orders + 80% band for the day, per scenario.",
        out: "orders / hour",
      },
      {
        t: "Compare",
        c: "#c47f17",
        d: "Live state is checked against the forecast: will the queue reach the walkway? Will Seating A run out?",
        out: "time-to-spill",
      },
      {
        t: "Decide",
        c: "#c0392b",
        d: "Rules turn the gap into one action: move a crew member, add a part-timer, open + pre-cool B, close B.",
        out: "one action",
      },
      {
        t: "Act",
        c: "#1f5f4b",
        d: "Manager approves; crew taps “On it” on the phone. The system checks whether the zone actually cleared.",
        out: "verified",
      },
    ];

    const W = 640, H = 96, bw = 108, gap = 20;
    let x = 4;
    let svg = `<svg viewBox="0 0 ${W} ${H + 26}">`;
    steps.forEach((s, i) => {
      const cx = x + bw / 2;
      svg += `<rect x="${x}" y="6" width="${bw}" height="${H - 22}" rx="10" fill="${s.c}" opacity="0.10"/>
        <rect x="${x}" y="6" width="${bw}" height="${H - 22}" rx="10" fill="none" stroke="${s.c}" stroke-width="1.4"/>
        <circle cx="${cx}" cy="26" r="11" fill="${s.c}"/>
        <text x="${cx}" y="26" text-anchor="middle" font-size="11" fill="#fff" font-weight="700" font-family="SF Mono, monospace">${i + 1}</text>
        <text x="${cx}" y="49" text-anchor="middle" font-size="12" font-weight="700" fill="#14161a">${s.t}</text>
        <text x="${cx}" y="63" text-anchor="middle" font-size="9" fill="#6d727a" font-family="SF Mono, monospace">${s.out}</text>`;
      if (i < steps.length - 1) {
        const ax = x + bw + 3;
        svg += `<path d="M${ax} 26 L${ax + gap - 8} 26" stroke="#c9c5bc" stroke-width="1.6" marker-end="url(#ar)"/>`;
      }
      x += bw + gap;
    });
    svg += `<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#c9c5bc"/></marker></defs>`;
    // feedback loop
    svg += `<path d="M${W - 4} ${H - 12} L${W - 4} ${H + 8} L${4} ${H + 8} L${4} 34" fill="none" stroke="#1f5f4b" stroke-width="1.4" stroke-dasharray="4 4" marker-end="url(#ar2)"/>
      <defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#1f5f4b"/></marker></defs>
      <text x="${W / 2}" y="${H + 22}" text-anchor="middle" font-size="9.5" fill="#1f5f4b" font-weight="600">verified outcome feeds back into the next forecast</text>`;
    svg += `</svg>`;

    $("#howLoop").innerHTML = svg + `
      <div class="stack" style="gap:9px;margin-top:14px">
        ${steps
          .map(
            (s) => `<div class="act" style="border-left-color:${s.c}">
              <div class="h">${s.t}</div>
              <div class="b">${s.d}</div>
            </div>`
          )
          .join("")}
      </div>`;
  }

  // =====================================================================
  // RENDER: PLAN VIEW
  // =====================================================================
  function renderPlan() {
    renderKpis();
    renderForecastChart();
    renderHeatmap();
    renderDrivers();
    renderRoster();
    renderBacktest();
  }

  function renderKpis() {
    const pred = zoneForecastPrediction();
    const peak = pred.hours.reduce((a, b) => (b.orders > a.orders ? b : a), pred.hours[0]);
    const total = pred.hours.reduce((s, h) => s + h.orders, 0);
    const sc = S.data.scenarios[S.scenario];
    const reqStaff = Math.ceil(peak.orders / 34) + 1;
    $("#kpiRow").innerHTML = `
      <div class="kpi">
        <div class="k">Forecast peak</div>
        <div class="v">${peak.orders}<small>orders/h</small></div>
        <div class="d">at ${String(peak.hour).padStart(2, "0")}:00 · band ${peak.lo}–${peak.hi}</div>
      </div>
      <div class="kpi">
        <div class="k">Day total</div>
        <div class="v">${total.toLocaleString()}<small>orders</small></div>
        <div class="d">${sc.label} · ${(sc.orders * 100 - 100).toFixed(0)}% vs normal</div>
      </div>
      <div class="kpi">
        <div class="k">Crew needed at peak</div>
        <div class="v">${reqStaff}<small>people</small></div>
        <div class="d">${reqStaff > S.staff ? `+${reqStaff - S.staff} vs base roster` : "base roster covers it"}</div>
      </div>
      <div class="kpi good">
        <div class="k">Forecast error</div>
        <div class="v">${(S.model.inSample.mape * 100).toFixed(1)}<small>% MAPE</small></div>
        <div class="d">in-sample · ${(S.backtest.mape * 100).toFixed(1)}% on held-out 21 days</div>
      </div>`;
  }

  // --- forecast line chart with confidence band
  function renderForecastChart() {
    const pred = zoneForecastPrediction();
    const W = 720, H = 260, P = { l: 40, r: 14, t: 14, b: 26 };
    const iw = W - P.l - P.r, ih = H - P.t - P.b;
    const maxY = Math.max(...pred.hours.map((h) => h.hi)) * 1.08;
    const x = (i) => P.l + (i / (pred.hours.length - 1)) * iw;
    const y = (v) => P.t + ih - (v / maxY) * ih;

    const line = (key) => pred.hours.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(h[key]).toFixed(1)}`).join(" ");
    const bandPath =
      pred.hours.map((h, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(h.hi).toFixed(1)}`).join(" ") +
      " " +
      pred.hours.slice().reverse().map((h, i) => `L${x(pred.hours.length - 1 - i).toFixed(1)},${y(h.lo).toFixed(1)}`).join(" ") +
      " Z";

    // y ticks
    const step = maxY > 120 ? 40 : 20;
    let grid = "";
    for (let v = 0; v <= maxY; v += step) {
      grid += `<line class="gridline${v === 0 ? " strong" : ""}" x1="${P.l}" y1="${y(v)}" x2="${W - P.r}" y2="${y(v)}"/>`;
      grid += `<text x="${P.l - 8}" y="${y(v) + 3}" text-anchor="end">${v}</text>`;
    }

    // now marker
    const nowIdx = S.minute / 60;
    const nowX = P.l + clamp(nowIdx / (pred.hours.length - 1), 0, 1) * iw;
    const nowPred = pred.hours[currentHourIdx()];

    // dots with tooltips
    let dots = "";
    pred.hours.forEach((h, i) => {
      const hot = h.orders >= maxY * 0.78;
      dots += `<circle cx="${x(i).toFixed(1)}" cy="${y(h.orders).toFixed(1)}" r="3.6"
        fill="${hot ? "#c0392b" : "#1f5f4b"}" stroke="#fff" stroke-width="1.6"
        data-hour="${h.hour}" data-o="${h.orders}" data-lo="${h.lo}" data-hi="${h.hi}" class="fdot"/>`;
    });

    const xlabels = pred.hours
      .map((h, i) => (i % 2 === 0 ? `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${String(h.hour).padStart(2, "0")}</text>` : ""))
      .join("");

    $("#fcChart").innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Hourly demand forecast">
        <defs>
          <linearGradient id="bandG" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1f5f4b" stop-opacity="0.20"/>
            <stop offset="100%" stop-color="#1f5f4b" stop-opacity="0.05"/>
          </linearGradient>
        </defs>
        <g class="axis">${grid}${xlabels}
          <text x="${P.l - 8}" y="${P.t - 2}" text-anchor="end" font-size="9">orders</text>
        </g>
        <path d="${bandPath}" fill="url(#bandG)"/>
        <line x1="${nowX}" y1="${P.t}" x2="${nowX}" y2="${P.t + ih}" stroke="#c47f17" stroke-width="1.5" stroke-dasharray="3 3"/>
        <text x="${nowX + 4}" y="${P.t + 10}" font-size="9.5" fill="#8f5c0c" font-family="SF Mono, monospace">now ${fmtMin(S.minute)}</text>
        <path d="${line("orders")}" fill="none" stroke="#1f5f4b" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
        ${dots}
      </svg>`;

    $$(".fdot", $("#fcChart")).forEach((c) => {
      bindTip(c, () => {
        const hh = c.dataset.hour, o = c.dataset.o, lo = c.dataset.lo, hi = c.dataset.hi;
        return `<b>${String(hh).padStart(2, "0")}:00</b><br/><span class="k">forecast</span> ${o} orders<br/><span class="k">80% band</span> ${lo}–${hi}`;
      });
    });

    // forecast summary line
    const peak = pred.hours.reduce((a, b) => (b.orders > a.orders ? b : a), pred.hours[0]);
    const second = pred.hours
      .filter((h) => h !== peak)
      .reduce((a, b) => (b.orders > a.orders ? b : a), pred.hours[1]);
    $("#fcSummary").innerHTML = `
      <span class="badge ok">peak ${String(peak.hour).padStart(2, "0")}:00 — ${peak.orders}/h</span>
      <span class="badge warm">second ${String(second.hour).padStart(2, "0")}:00 — ${second.orders}/h</span>
      <span class="badge">now ${String(nowPred.hour).padStart(2, "0")}:00 — ${nowPred.orders}/h</span>`;
  }

  // --- zone x hour heatmap
  function renderHeatmap() {
    const zf = zoneForecastFor(S.scenario);
    const rows = [
      { key: "queue", label: "Queue" },
      { key: "pickup", label: "Pickup" },
      { key: "seatA", label: "Seating A" },
      { key: "seatB", label: "Seating B" },
    ];
    const cap = { queue: 18, pickup: 12, seatA: 24, seatB: 24 };
    let html = "<table class='heat'><thead><tr><th></th>";
    zf.forEach((r) => (html += `<th>${String(r.hour).padStart(2, "0")}</th>`));
    html += "</tr></thead><tbody>";
    const nowIdx = currentHourIdx();
    rows.forEach((row) => {
      html += `<tr><td class="lbl">${row.label}</td>`;
      zf.forEach((r, i) => {
        const v = r[row.key];
        const ratio = clamp(v / (cap[row.key] * 1.15), 0, 1);
        // sequential: pale -> hot
        const bg = heatColor(ratio);
        const dark = ratio > 0.55;
        html += `<td class="cell${i === nowIdx ? " now" : ""}" data-k="${row.key}" data-h="${r.hour}" data-v="${v.toFixed(0)}"
          style="background:${bg};color:${dark ? "#fff" : "#3b3f45"}">${v.toFixed(0)}</td>`;
      });
      html += "</tr>";
    });
    html += "</tbody></table>";
    $("#heatmap").innerHTML = html;
    $$("#heatmap td.cell").forEach((c) =>
      bindTip(c, () => `<b>${String(c.dataset.h).padStart(2, "0")}:00 · ${ZONE_META[c.dataset.k].label}</b><br/>forecast <b>${c.dataset.v}</b> people<br/><span class="k">capacity</span> ${ZONE_META[c.dataset.k].cap}`)
    );
  }

  function heatColor(t) {
    // pale sand -> amber -> deep red
    const stops = [
      [0.0, [250, 246, 238]],
      [0.35, [246, 224, 190]],
      [0.6, [226, 160, 96]],
      [0.8, [196, 96, 62]],
      [1.0, [150, 44, 30]],
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const [a, ca] = stops[i], [b, cb] = stops[i + 1];
      if (t <= b) {
        const f = (t - a) / (b - a);
        const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * f));
        return `rgb(${c[0]},${c[1]},${c[2]})`;
      }
    }
    return "rgb(150,44,30)";
  }

  // --- why this forecast (drivers)
  function renderDrivers() {
    const sc = S.data.scenarios[S.scenario];
    const drivers = F.explain(S.model, S.data.meta.demo_day, sc);
    const rows = drivers
      .map(
        (d) => `<div class="stat-line"><span>${d.label}<br/><span class="small muted">${d.note}</span></span><span>${d.value}</span></div>`
      )
      .join("");
    $("#drivers").innerHTML = rows;

    // learned weekly profile
    const m = S.model;
    const prof = F.HOURS.map((h) => ({ h, v: Math.exp(m.shape[h]) }))
      .map((p) => ({ ...p, share: (p.v / F.HOURS.reduce((s, x) => s + Math.exp(m.shape[x]), 0)) * 100 }));
    const maxShare = Math.max(...prof.map((p) => p.share));
    $("#profile").innerHTML = prof
      .map(
        (p) => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <span class="mono small muted" style="width:26px">${String(p.h).padStart(2, "0")}</span>
          <div class="bar-track" style="flex:1"><div class="bar-fill" style="width:${(p.share / maxShare) * 100}%;background:${p.share > maxShare * 0.8 ? "#c0392b" : "#1f5f4b"}"></div></div>
          <span class="mono small" style="width:34px;text-align:right">${p.share.toFixed(1)}%</span>
        </div>`
      )
      .join("");
  }

  // --- roster suggestion
  function renderRoster() {
    const pred = zoneForecastPrediction();
    const base = 3;
    const cap = 5; // daily staff cap from the brief
    const rows = pred.hours.map((h) => {
      const need = Math.max(2, Math.min(cap, Math.ceil(h.orders / 34) + 1));
      return { hour: h.hour, orders: h.orders, need, extra: need - base };
    });
    const peakHours = rows.filter((r) => r.extra > 0);
    const partTimer = peakHours.length
      ? `${String(peakHours[0].hour).padStart(2, "0")}:00–${String(peakHours[peakHours.length - 1].hour + 1).padStart(2, "0")}:00`
      : "not needed";

    $("#roster").innerHTML = rows
      .map((r) => {
        const cls = r.extra > 0 ? "hot" : "";
        const dots = Array.from({ length: cap }, (_, i) => {
          const on = i < r.need;
          const isExtra = i >= base && on;
          return `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:2px;background:${on ? (isExtra ? "#c47f17" : "#1f5f4b") : "#e8e5de"}"></span>`;
        }).join("");
        return `<tr class="${cls}">
          <td class="num">${String(r.hour).padStart(2, "0")}:00</td>
          <td class="num">${r.orders}</td>
          <td>${dots}</td>
          <td class="num" style="text-align:right">${r.need}</td>
          <td class="num" style="text-align:right;color:${r.extra > 0 ? "#8f5c0c" : "#868c95"}">${r.extra > 0 ? "+" + r.extra : "—"}</td>
        </tr>`;
      })
      .join("");

    $("#rosterNote").innerHTML = `Part-timer needed <b>${partTimer}</b> · within the ${cap}-person daily cap · scenario <b>${S.data.scenarios[S.scenario].label}</b>`;
  }

  // --- backtest panel
  function renderBacktest() {
    const bt = S.backtest;
    const W = 320, H = 90, P = { l: 4, r: 4, t: 8, b: 16 };
    const maxV = Math.max(...bt.perHour.map((p) => p.mape)) * 1.25;
    const bw = (W - P.l - P.r) / bt.perHour.length;
    const bars = bt.perHour
      .map((p, i) => {
        const h = ((p.mape / maxV) * (H - P.t - P.b));
        return `<rect x="${P.l + i * bw + 2}" y="${H - P.b - h}" width="${bw - 4}" height="${h}" rx="2"
          fill="${p.mape > 0.09 ? "#c47f17" : "#1f5f4b"}" data-h="${p.hour}" data-v="${(p.mape * 100).toFixed(1)}"/>
          <text x="${P.l + i * bw + bw / 2}" y="${H - 4}" text-anchor="middle">${String(p.hour).padStart(2, "0")}</text>`;
      })
      .join("");
    $("#btChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="axis">${bars}</svg>`;
    $$("#btChart rect").forEach((r) =>
      bindTip(r, () => `<b>${String(r.dataset.h).padStart(2, "0")}:00</b><br/>MAPE <b>${r.dataset.v}%</b> on held-out days`)
    );
    $("#btStats").innerHTML = `
      <div class="stat-line"><span>Held-out MAPE</span><span>${(bt.mape * 100).toFixed(1)}%</span></div>
      <div class="stat-line"><span>R² (held-out)</span><span>${bt.r2.toFixed(3)}</span></div>
      <div class="stat-line"><span>Train / test days</span><span>${bt.trainDays} / ${bt.testDays}</span></div>
      <div class="stat-line"><span>Training rows</span><span>${S.model.inSample.n.toLocaleString()}</span></div>`;
  }

  // =====================================================================
  // RENDER: LIVE VIEW
  // =====================================================================
  function renderLive() {
    const z = liveZones();
    const spill = timeToSpill();
    const risk = queueRisk();
    const co2 = co2At(S.minute, z);
    const temp = S.acLog.ecoB ? 26 : 24;
    const kwh = energyNow();

    // KPI strip
    const spillText = spill === null ? "Clear" : spill <= 0 ? "NOW" : String(spill);
    const spillUnit = spill === null ? "" : spill <= 0 ? "" : "<small>min</small>";
    const spillNote =
      spill === null
        ? `no queue at the ${WALKWAY_LINE}-person line for the rest of today`
        : `queue reaches walkway at ${WALKWAY_LINE} people`;
    $("#liveKpis").innerHTML = `
      <div class="kpi ${risk === "hot" ? "alert" : risk === "warm" ? "" : "good"}">
        <div class="k">Time to spill</div>
        <div class="v">${spillText}${spillUnit}</div>
        <div class="d">${spillNote}</div>
      </div>
      <div class="kpi">
        <div class="k">In store now</div>
        <div class="v">${Math.round(z.seatA + z.seatB)}<small>/ ${S.seatBOpen ? 48 : 24} seats</small></div>
        <div class="d">${seatsFree()} free · ${Math.round(z.queue)} in queue</div>
      </div>
      <div class="kpi">
        <div class="k">Indoor climate</div>
        <div class="v">${temp}<small>°C</small></div>
        <div class="d">CO₂ ${co2} ppm · ${co2 > 1000 ? "ventilate" : "good"}</div>
      </div>
      <div class="kpi good">
        <div class="k">Power right now</div>
        <div class="v">${kwh.toFixed(1)}<small>kW</small></div>
        <div class="d">${S.seatBOpen ? "4 zones conditioned" : "Seating B eco/off"}</div>
      </div>`;

    renderStoreMap(z);
    renderLiveChart();
    renderCrew(z);
    renderDoorScreen(z, spill);
    updateScrubber();
  }

  // --- store map with people dots
  function renderStoreMap(z) {
    const W = 520, H = 330;
    const zones = {
      queue: { x: 24, y: 200, w: 150, h: 100, label: "QUEUE", cap: 18 },
      pickup: { x: 186, y: 200, w: 168, h: 100, label: "PICKUP", cap: 12 },
      seatA: { x: 24, y: 40, w: 190, h: 140, label: "SEATING A", cap: 24 },
      seatB: { x: 300, y: 40, w: 196, h: 260, label: "SEATING B", cap: 24 },
    };
    const ratio = (k) => clamp(z[k] / ZONE_META[k].cap, 0, 1);
    const fill = (k) => {
      if (k === "seatB" && !S.seatBOpen) return "#d8d5ce";
      const t = ratio(k);
      return heatColor(t * 0.92);
    };

    let svg = `<svg viewBox="0 0 ${W} ${H}">
      <rect x="0" y="0" width="${W}" height="${H}" fill="#f7f5f1"/>`;
    // walls
    svg += `<rect x="8" y="8" width="${W - 16}" height="${H - 16}" rx="6" fill="none" stroke="#d9d5cc" stroke-width="2"/>`;

    // seating tables
    const tables = [];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) tables.push({ x: 44 + c * 58, y: 76 + r * 50, z: "seatA" });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) tables.push({ x: 334 + c * 72, y: 72 + r * 60, z: "seatB" });

    Object.entries(zones).forEach(([k, g]) => {
      const meta = ZONE_META[k];
      svg += `<rect class="zone-fill" data-zone="${k}" x="${g.x}" y="${g.y}" width="${g.w}" height="${g.h}" rx="8"
        fill="${fill(k)}" opacity="0.9"/>`;
      const dark = ratio(k) > 0.45 || (k === "seatB" && !S.seatBOpen);
      const over = z[k] > meta.cap;
      const subFill = over ? "#ffd9d2" : dark ? "rgba(255,255,255,0.92)" : "#3a3f46";
      svg += `<text class="map-label" x="${g.x + 12}" y="${g.y + 19}" style="fill:${dark ? "#fff" : "#2b2f35"}">${g.label}</text>`;
      // on pale zones the count needs a backing plate to stay legible
      if (!dark) {
        svg += `<rect x="${g.x + g.w - 58}" y="${g.y + 8}" width="46" height="15" rx="7.5" fill="rgba(255,255,255,0.72)"/>`;
      }
      svg += `<text class="map-sub" x="${g.x + g.w - 12}" y="${g.y + 19}" text-anchor="end" style="fill:${subFill}">${Math.round(z[k])} / ${meta.cap}</text>`;
      if (k === "seatB" && !S.seatBOpen) {
        svg += `<text x="${g.x + g.w / 2}" y="${g.y + g.h / 2 + 16}" text-anchor="middle" font-size="10" fill="#7a7f86" font-family="SF Mono, monospace">CLOSED · ECO 26°C</text>`;
      }
    });

    // tables (dirty / clean)
    tables.forEach((t) => {
      const d = t.z === "seatA" ? dirtyAt("seatA", S.minute) : S.seatBOpen ? dirtyAt("seatB", S.minute) : 0;
      const dirtyShare = clamp(d / 8, 0, 1);
      const dirty = Math.random() < dirtyShare * 0.35;
      const col = !S.seatBOpen && t.z === "seatB" ? "#cfcbc2" : dirty ? "#b0705e" : "rgba(255,255,255,0.55)";
      svg += `<rect class="table-dirty" x="${t.x}" y="${t.y}" width="26" height="20" rx="4" fill="${col}" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>`;
    });

    // people dots
    const people = [];
    // seated guests: place them around the tables of their zone
    const seatAround = (k, n, g) => {
      const ts = tables.filter((t) => t.z === k);
      if (!ts.length) return;
      const perTable = 2; // 2 seats per table
      const total = Math.max(n, 1);
      // spread guests evenly over the tables so no table looks unnaturally full
      const spread = Math.max(1, Math.ceil(total / perTable));
      for (let i = 0; i < n; i++) {
        const ti = Math.min(ts.length - 1, Math.floor((i * spread) / total));
        const t = ts[ti];
        const slot = i % perTable;
        people.push({
          k,
          x: t.x + (slot === 0 ? 5 : 21),
          y: t.y + (slot === 0 ? -5 : 25),
        });
      }
    };
    // standing guests: simple grid inside the zone box
    const standIn = (k, n, g, cols, bottomPad) => {
      cols = cols || 5;
      const rows = Math.max(1, Math.ceil(n / cols));
      for (let i = 0; i < n; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        const cw = (g.w - 28) / cols;
        const top = g.y + 40;
        const usable = g.h - 40 - (bottomPad || 0);
        const ch = usable / rows;
        people.push({ k, x: g.x + 14 + c * cw + cw / 2, y: top + r * ch + ch / 2 });
      }
    };
    const nA = Math.min(Math.round(z.seatA), zones.seatA.cap);
    const nB = Math.min(Math.round(z.seatB), zones.seatB.cap);
    const overflow = Math.max(0, Math.round(z.queue) - zones.queue.cap);
    seatAround("seatA", nA, zones.seatA);
    seatAround("seatB", nB, zones.seatB);
    // the queue uses 6 columns so 18 people fit in 3 rows, leaving the foot
    // of the zone free for the overflow band
    standIn("queue", Math.min(Math.round(z.queue), zones.queue.cap), zones.queue, 6, overflow > 0 ? 30 : 0);
    standIn("pickup", Math.min(Math.round(z.pickup), zones.pickup.cap), zones.pickup, 5, 0);

    // When the queue is longer than the marked walkway space, show the
    // overflow spilling back towards the entrance — the visual signature of
    // a queue that has become a space-utilisation problem. The band is drawn
    // inside the queue zone (its foot) so it never collides with the
    // walkway strip below.
    const overflowBand = overflow > 0
      ? (() => {
          const g = zones.queue;
          const by = g.y + g.h - 15;
          let s = `<rect x="${g.x + 6}" y="${by - 8}" width="${g.w - 12}" height="26" rx="5"
            fill="#6d2118" opacity="0.55" stroke="#f2c8c1" stroke-width="0.9" stroke-dasharray="3 2"/>`;
          for (let i = 0; i < Math.min(overflow, 9); i++) {
            const c = i % 9;
            s += `<circle class="person" cx="${(g.x + 18 + c * 14).toFixed(1)}" cy="${(by + 5).toFixed(1)}" r="3.3"
              fill="#3d120c" stroke="rgba(255,255,255,0.95)" stroke-width="1"/>`;
          }
          s += `<text x="${g.x + 12}" y="${by - 12}" font-size="8" fill="#ffe4de" font-family="SF Mono, monospace" font-weight="700">+${overflow} BLOCKED AT ENTRANCE</text>`;
          return s;
        })()
      : "";
    // bar staff positions
    svg += `<rect x="190" y="176" width="130" height="14" rx="4" fill="#3b3f45" opacity="0.85"/>
      <text x="255" y="171" text-anchor="middle" font-size="8.5" fill="#6d727a" font-family="SF Mono, monospace">BAR · ${S.staff + S.extraStaff + S.barBoost} crew</text>`;

    people.forEach((p) => {
      const seated = p.k === "seatA" || p.k === "seatB";
      const fill = p.k === "queue" ? "#8c2f22" : p.k === "pickup" ? "#8f5c0c" : seated ? "#2b2f35" : "#3b3f45";
      svg += `<circle class="person" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${seated ? 4.2 : 3.6}"
        fill="${fill}" stroke="rgba(255,255,255,0.9)" stroke-width="1.2"/>`;
    });

    // the overflow band goes on top of the standing queue so it reads as a
    // distinct block of people jammed against the entrance
    svg += overflowBand;

    // walkway
    svg += `<rect x="8" y="${H - 26}" width="${W - 16}" height="18" fill="#ece9e2"/>
      <text x="${W / 2}" y="${H - 13}" text-anchor="middle" font-size="8.5" fill="#9a9fa7" font-family="SF Mono, monospace" letter-spacing="2">MALL WALKWAY</text>`;

    $("#storeMap").innerHTML = svg;
  }

  // --- live occupancy line chart (last 3h + next 1h forecast)
  function renderLiveChart() {
    const W = 620, H = 190, P = { l: 34, r: 10, t: 12, b: 20 };
    const iw = W - P.l - P.r, ih = H - P.t - P.b;
    const start = clamp(S.minute - 180, 0, 840 - 240);
    const end = Math.min(start + 240, 840);
    const capMax = 30;
    const x = (m) => P.l + ((m - start) / (end - start)) * iw;
    const y = (v) => P.t + ih - (clamp(v, 0, capMax) / capMax) * ih;

    const series = [
      { k: "queue", color: "#c0392b", label: "Queue" },
      { k: "seatA", color: "#1f5f4b", label: "Seating A" },
      { k: "seatB", color: "#2f6f9f", label: "Seating B" },
    ];
    let paths = "";
    series.forEach((s) => {
      let d = "";
      for (let m = start; m <= end; m += 3) {
        if (m > S.minute) break;
        const v = s.k === "queue" ? traceAt("queue", m) : traceAt(s.k, m);
        d += `${d ? "L" : "M"}${x(m).toFixed(1)},${y(v).toFixed(1)}`;
      }
      paths += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" opacity="${s.k === "queue" ? 1 : 0.85}"/>`;
    });

    // walkway threshold
    let grid = "";
    for (let v = 0; v <= capMax; v += 10) {
      grid += `<line class="gridline" x1="${P.l}" y1="${y(v)}" x2="${W - P.r}" y2="${y(v)}"/>
        <text x="${P.l - 6}" y="${y(v) + 3}" text-anchor="end">${v}</text>`;
    }
    grid += `<line x1="${P.l}" y1="${y(12)}" x2="${W - P.r}" y2="${y(12)}" stroke="#c0392b" stroke-width="1" stroke-dasharray="4 4" opacity="0.6"/>
      <text x="${W - P.r}" y="${y(12) - 4}" text-anchor="end" font-size="8.5" fill="#c0392b" font-family="SF Mono, monospace">walkway line</text>`;

    // hour ticks
    for (let m = Math.ceil(start / 60) * 60; m <= end; m += 60) {
      grid += `<text x="${x(m)}" y="${H - 6}" text-anchor="middle">${fmtMin(m).slice(0, 2)}</text>`;
    }

    const nowX = x(S.minute);
    $("#liveChart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" class="axis">
      ${grid}
      ${paths}
      <line x1="${nowX}" y1="${P.t}" x2="${nowX}" y2="${P.t + ih}" stroke="#14161a" stroke-width="1.2" opacity="0.5"/>
      <circle cx="${nowX}" cy="${y(traceAt("queue", S.minute))}" r="3.5" fill="#c0392b" stroke="#fff" stroke-width="1.5"/>
    </svg>
    <div class="legend">
      ${series.map((s) => `<span><i style="background:${s.color}"></i>${s.label}</span>`).join("")}
      <span class="muted">last 3 h of sensor readings · 5G feed, 1 reading / 15 s</span>
    </div>`;
  }

  // --- crew list + assignment
  function renderCrew(z) {
    const rows = S.crew.map((c) => {
      const state = c.busy ? `<span class="badge warm">${esc(c.busy)}</span>` : `<span class="badge ok">free</span>`;
      // someone pulled onto the bar is physically at the counter, not on the floor
      const onBar = c.role === "Bar" || c.busy === "helping queue";
      return `<tr>
        <td><b>${esc(c.name)}</b><div class="small muted">${c.role} · ${onBar ? "on bar" : "on floor"}</div></td>
        <td>${state}</td>
        <td class="num" style="text-align:right">${c.done}</td>
      </tr>`;
    });
    if (S.extraStaff > 0) {
      rows.push(`<tr><td><b>Part-timer</b><div class="small muted">Bar · 12:00–15:00</div></td><td><span class="badge cool">on shift</span></td><td class="num" style="text-align:right">0</td></tr>`);
    }
    $("#crewList").innerHTML = `<table class="data"><thead><tr><th>Crew</th><th>Status</th><th style="text-align:right">Done</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;
  }

  // --- door screen
  function renderDoorScreen(z, spill) {
    const free = seatsFree();
    const wait = Math.max(1, Math.round((z.queue / Math.max(1, S.staff + S.extraStaff + S.barBoost)) * 0.9));
    $("#doorScreen").innerHTML = `
      <div style="background:#14161a;border-radius:11px;padding:16px 18px;color:#fff">
        <div style="font-size:10px;letter-spacing:2px;color:#8b9099;font-family:SF Mono, monospace">LANCAR · DOOR SCREEN</div>
        <div style="display:flex;gap:18px;margin-top:12px;align-items:flex-end">
          <div>
            <div style="font-size:9.5px;color:#8b9099;letter-spacing:1px">SEATS FREE</div>
            <div style="font-size:30px;font-weight:650;line-height:1.1;color:${free > 6 ? "#5fd6a8" : free > 0 ? "#f0b64d" : "#ef7a63"}">${free}</div>
          </div>
          <div>
            <div style="font-size:9.5px;color:#8b9099;letter-spacing:1px">DRINK READY IN</div>
            <div style="font-size:30px;font-weight:650;line-height:1.1;color:#fff">~${wait}<span style="font-size:14px;color:#8b9099"> min</span></div>
          </div>
          <div style="margin-left:auto;text-align:right">
            <div style="font-size:9.5px;color:#8b9099;letter-spacing:1px">SEATING B</div>
            <div style="font-size:13px;font-weight:600;color:${S.seatBOpen ? "#5fd6a8" : "#f0b64d"}">${S.seatBOpen ? "OPEN" : "CLOSED"}</div>
          </div>
        </div>
      </div>`;
  }

  // --- action feed
  function renderFeed() {
    const el = $("#feed");
    if (!el) return;
    if (!S.actions.length) {
      el.innerHTML = `<div class="note">No actions yet. Press <b>Play</b> or jump to a rush to see the decision layer react.</div>`;
      return;
    }
    el.innerHTML = S.actions
      .map((a) => {
        const btns = (a.btns || [])
          .map((b) => `<button class="btn sm ${b.act === "closeB" ? "" : ""}" data-act="${b.act}" data-crew="${b.crew || ""}" data-zone="${b.zone || ""}">${b.label}</button>`)
          .join("");
        return `<div class="act ${a.sev}" data-id="${a.id}">
          <div class="t">${a.time}</div>
          <div class="h">${a.title}</div>
          <div class="b">${a.body}</div>
          ${btns ? `<div class="btns">${btns}</div>` : ""}
        </div>`;
      })
      .join("");
    $$("#feed .btn[data-act]").forEach((b) => b.addEventListener("click", () => doAction(b.dataset)));
  }

  // --- energy
  function energyNow() {
    const z = liveZones();
    const occupiedZones = 2 + (z.seatA > 0 ? 1 : 0) + (S.seatBOpen && z.seatB > 0 ? 1 : 0);
    let base = 4 * 1.4; // all 4 units at 24C
    let lancar = occupiedZones * 1.4;
    if (!S.seatBOpen) lancar -= S.acLog.ecoB ? 1.4 : 0.6;
    if (S.acLog.offB) lancar -= 1.4;
    return Math.max(1.2, lancar);
  }

  // =====================================================================
  // ACTIONS
  // =====================================================================
  function doAction(ds) {
    const act = ds.act;
    if (act === "helpQueue" || act === "clearTables") {
      const c = S.crew.find((x) => x.id === ds.crew);
      if (c) {
        c.busy = act === "helpQueue" ? "helping queue" : "clearing tables";
        c.done += 1;
        // pulling someone off the floor onto the bar adds barista capacity,
        // so the forecast (and therefore the spill time) must be recomputed
        if (act === "helpQueue") S.barBoost = 1;
        _zoneFcCache = {};
        if (S.view === "live") renderLive();
        setTimeout(() => {
          c.busy = null;
          renderCrew(liveZones());
          toast(act === "helpQueue" ? `${c.name} is on the bar — queue draining` : `${c.name} cleared 3 tables — 6 seats free`);
        }, 4200);
      }
    }
    if (act === "addStaff") {
      S.extraStaff = 1;
      _zoneFcCache = {};
      toast("Part-timer called · on shift 12:00–15:00");
      renderLive();
    }
    if (act === "closeB") {
      S.seatBOpen = false;
      S.acLog.ecoB = true;
      toast("Seating B closed · AC → eco 26 °C · saves 1.4 kW");
      renderLive();
    }
    if (act === "openB") {
      S.seatBOpen = true;
      S.acLog.ecoB = false;
      S.acLog.offB = false;
      toast("Seating B reopened · pre-cooling to 24 °C");
      renderLive();
    }
    if (act === "vent") {
      S.acLog.vent = true;
      setTimeout(() => (S.acLog.vent = false), 12000);
      toast("Fresh-air intake boosted for 10 min");
    }
    renderPlan();
  }

  let toastTimer = null;
  function toast(msg) {
    let el = $("#toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.style.cssText =
        "position:fixed;bottom:26px;left:50%;transform:translateX(-50%) translateY(8px);background:#14161a;color:#fff;" +
        "padding:11px 18px;border-radius:10px;font-size:12.5px;z-index:120;opacity:0;transition:all .25s;box-shadow:0 10px 30px rgba(0,0,0,.28);max-width:420px";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    requestAnimationFrame(() => {
      el.style.opacity = "1";
      el.style.transform = "translateX(-50%) translateY(0)";
    });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateX(-50%) translateY(8px)";
    }, 3200);
  }

  // =====================================================================
  // CLOCK
  // =====================================================================
  function tick() {
    S.minute += 1;
    if (S.minute >= 840) {
      S.minute = 840;
      S.playing = false;
      updatePlayBtn();
    }
    // stage the roster part-timer: arrives at 12:00
    const h = 8 * 60 + S.minute;
    if (S.extraStaff && S.minute >= 240 && S.minute < 241) toast("Part-timer started shift");

    evaluate(false);
    if (S.view === "live") renderLive();
    else updateScrubber();
    if (!S.playing) return;
  }

  function startClock() {
    stopClock();
    S.tickHandle = setInterval(tick, 90);
  }
  function stopClock() {
    if (S.tickHandle) clearInterval(S.tickHandle);
    S.tickHandle = null;
  }

  function updatePlayBtn() {
    const b = $("#btnPlay");
    if (!b) return;
    b.innerHTML = S.playing ? "❚❚ Pause" : "▶ Play";
    b.classList.toggle("primary", !S.playing);
  }

  function updateScrubber() {
    const r = $("#scrub");
    if (r) {
      r.value = S.minute;
      r.style.background = `linear-gradient(90deg, #1f5f4b ${(S.minute / 840) * 100}%, #e3e0d9 ${(S.minute / 840) * 100}%)`;
    }
    const c = $("#clock");
    if (c) c.textContent = fmtMin(S.minute);
    const d = $("#dayLabel");
    if (d) d.textContent = S.data.scenarios[S.scenario].label;
  }

  // =====================================================================
  // EVENTS
  // =====================================================================
  function wire() {
    // tabs
    $$(".tab").forEach((t) =>
      t.addEventListener("click", () => {
        $$(".tab").forEach((x) => x.classList.remove("active"));
        t.classList.add("active");
        S.view = t.dataset.view;
        $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + S.view));
        if (S.view === "live") renderLive();
        if (S.view === "plan") renderPlan();
        if (S.view === "how") renderHow();
      })
    );

    // scenario chips
    $$(".chip").forEach((c) =>
      c.addEventListener("click", () => {
        $$(".chip").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        S.scenario = c.dataset.scenario;
        _zoneFcCache = {};
        S.lastAlertMin = {};
        S.actions = [];
        renderFeed();
        renderPlan();
        if (S.view === "live") renderLive();
        toast(`Scenario: ${S.data.scenarios[S.scenario].label}`);
      })
    );

    // play / pause
    $("#btnPlay").addEventListener("click", () => {
      S.playing = !S.playing;
      if (S.playing) {
        if (S.minute >= 840) S.minute = 0;
        startClock();
      } else stopClock();
      updatePlayBtn();
    });

    // jump buttons
    $$("[data-jump]").forEach((b) =>
      b.addEventListener("click", () => {
        S.minute = Number(b.dataset.jump);
        _zoneFcCache = {};
        S.lastAlertMin = {};
        evaluate(true);
        if (S.view === "live") renderLive();
        updateScrubber();
      })
    );

    // scrubber
    $("#scrub").addEventListener("input", (e) => {
      S.minute = Number(e.target.value);
      evaluate(false);
      if (S.view === "live") renderLive();
      updateScrubber();
    });

    // reset
    $("#btnReset").addEventListener("click", () => {
      S.playing = false;
      stopClock();
      S.minute = 300;
      S.seatBOpen = true;
      S.extraStaff = 0;
      S.barBoost = 0;
      S.acLog = {};
      S.actions = [];
      S.lastAlertMin = {};
      S.crew.forEach((c) => { c.busy = null; c.done = 0; });
      _zoneFcCache = {};
      renderFeed();
      renderPlan();
      renderLive();
      updatePlayBtn();
      updateScrubber();
      toast("Simulation reset");
    });
  }

  // =====================================================================
  // BOOT
  // =====================================================================
  async function boot() {
    try {
      S.data = await loadData();
    } catch (err) {
      $("#app").innerHTML = `<div class="card"><div class="card-bd"><b>Could not load the dataset.</b><br/>
        Run <code>python3 data/generate_data.py</code> first, then serve the folder:
        <code>python3 -m http.server 8000</code>.</div></div>`;
      return;
    }
    S.model = F.fit(S.data.history);
    S.backtest = F.backtest(S.data.history, 21);

    wire();
    renderPlan();
    renderLive();
    renderHow();
    renderFeed();
    updateScrubber();
    updatePlayBtn();

    // open on the plan view, pre-warmed with the lunch-rush alert
    S.minute = 300;
    evaluate(true);
    renderLive();
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
