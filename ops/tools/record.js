// Plays the guided run on a stepped clock and saves one picture per frame, so the film is the
// same every time and never drops a frame. Then: ffmpeg -framerate FPS -i dir/f%05d.png ...
// Usage: node ops/tools/record.js <outDir> [fps=30] [width=1440] [height=900] [seed]
const { chromium } = require("/Users/muazhusaini/Documents/Project/spm-sejarah-game/node_modules/playwright");
const fs = require("fs");
const out = process.argv[2], fps = +(process.argv[3] || 30), W = +(process.argv[4] || 1440), H = +(process.argv[5] || 900);
const seed = process.argv[6] ? "&seed=" + process.argv[6] : "";
const TICKS = 30 / fps; // the page is stepped at 30 a second whatever the film's rate
const HOLD_END_S = 6;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const p = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.env.DPR || 1) })).newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:8137/web/?tour=1&manual=1" + seed);
  await p.waitForFunction(() => window.LancarApp && LancarApp.tour);
  let n = 0, endAt = null, last = "";
  const marks = [];
  for (;;) {
    const st = await p.evaluate((k) => {
      for (let i = 0; i < k; i++) LancarApp.tick(1 / 30);
      return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => res({ run: LancarApp.tour.running(), title: document.querySelector('#tour [data-t="title"]').textContent }))));
    }, TICKS);
    await p.screenshot({ path: `${out}/f${String(n).padStart(5, "0")}.png` });
    if (st.title !== last) { last = st.title; marks.push([n, (n / fps).toFixed(1), st.title]); }
    n++;
    if (!st.run && endAt === null) endAt = n + HOLD_END_S * fps;
    if (endAt !== null && n >= endAt) break;
    if (n > fps * 400) break;
  }
  fs.writeFileSync(`${out}/marks.json`, JSON.stringify({ fps, frames: n, marks, errors }, null, 1));
  console.log(`${n} frames at ${fps} fps = ${(n / fps).toFixed(1)} s; page errors: ${errors.length}`);
  marks.forEach((m) => console.log(`  frame ${m[0]} (${m[1]} s) ${m[2]}`));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
