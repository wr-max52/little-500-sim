// Yellow flag check: the field must roll round at the yellow pace and never grind to a stop.
// It forces a run of yellows in a headless race (one crash alone stays green, so it calls
// startYellow itself) and fails if any rider outside an exchange sits under 2 mph for 1.5 s, if the leader on the road goes faster than yellowV, or if a rider who
// exchanges under yellow comes out of it ahead of anyone who was in front of them going in.
//
//   npm i --no-save playwright three@0.170.0     (anywhere on NODE_PATH; Chromium must be installed)
//   node tools/check_yellow.js [path/to/index.html] [yellows=14]
//
// three.js is served from the local npm copy, so the check runs with no CDN access.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const html = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const YELLOWS = +process.argv[3] || 14;
const threeDir = path.resolve(path.dirname(require.resolve('three')), '..');   // three's main file is build/three.cjs

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/jsdelivr|unpkg/, (r) => r.fulfill({ body: fs.readFileSync(path.join(threeDir, new URL(r.request().url()).pathname.replace(/^\/(npm\/)?three@[^/]+\//, ''))), contentType: 'text/javascript' }));
  await page.goto('file://' + html);
  await page.waitForFunction(() => window.__l5, null, { timeout: 60000 });
  const res = await page.evaluate((YELLOWS) => {
    const L = window.__l5, g = L.game, stalls = [], name = (r) => (r.isPlayer ? 'YOU' : r.team.short);
    document.querySelector('#raceLen [data-v="200"]').click();   // the menu starts on Last 5: this check wants the whole race
    document.getElementById('go').click();
    // The crash replay and the exchange clip only move on real frames; everything else steps the sim alone.
    const step = () => { if (L.cine || g.exClip) L.run(1 / 30, 30); else L.simStep(L.STEP); };
    for (let i = 0; i < 60 * 400 && g.state !== 'race'; i++) L.simStep(L.STEP);
    for (let i = 0; i < 60 * 45; i++) step();
    const slow = new Map(), exch = new Map(), gains = [];
    let exchanges = 0, lost = 0;
    const aheadOf = (r) => new Set(L.riders.filter((o) => o !== r && o.active && o.d > r.d));
    let yellows = 0, steps = 0, lowest = 99, leadMax = 0, lastY = 0;
    for (let n = 0; n < 60 * 1800 && yellows < YELLOWS && !g.winner; n++) {
      step();
      if (!g.yellow) {
        exch.clear();
        if (g.t - lastY > 20 && !L.cine) { const c = L.order.filter((r) => !r.isPlayer && r.active && !r.armed); L.aiCrash(c[yellows % Math.min(6, c.length)]); L.startYellow(); yellows++; }
        continue;
      }
      lastY = g.t; steps++;
      const settled = g.t - g.yellow.t0 > 12;   // the field needs a few seconds to come down from race pace
      const exempt = (r) => (r.armed && L.exDist(r) < L.EX.swing + 5) || r.mountT > 0;
      // The leader's pace only counts while the race leader is on the track at the front: when they
      // are in the pit, the next rider is still closing up to them and may ride faster.
      const front = L.order[0];
      if (settled && front.active && !front.finished && !exempt(front) && !(front.freshT > 20)) leadMax = Math.max(leadMax, front.v);
      // Exchanges: who was ahead at the start of the run in to the pit, and who is 12 s after the handoff.
      for (const r of L.riders) {
        const e = exch.get(r);
        if (!r.active || r.crashed || r.finished) exch.delete(r);
        else if (!e) { if (settled && r.armed && L.exDist(r) < L.EX.burn && L.exDist(r) > L.EX.burn - 20) exch.set(r, { a: aheadOf(r), n: r.exCount }); }
        else if (e.t == null) { if (r.exCount > e.n) e.t = g.t; }
        else if (g.t - e.t > 12) {
          const b = aheadOf(r), up = [...e.a].filter((o) => o.active && !o.crashed && !o.armed && !(o.freshT > 0) && !b.has(o));   // a team that was in the pit too doesn't count
          exchanges++; lost += [...b].filter((o) => !e.a.has(o)).length; exch.delete(r);
          if (up.length) gains.push(`yellow ${yellows}: ${name(r)} exchanged and came out ahead of ${up.map(name).join(', ')}`);
        }
      }
      for (const r of L.riders) {
        if (!r.active || r.finished || exempt(r)) { slow.set(r, 0); continue; }
        if (settled) lowest = Math.min(lowest, r.v);
        const t = r.v < 0.9 ? (slow.get(r) || 0) + 1 : 0; slow.set(r, t);
        if (t === 90) stalls.push(`yellow ${yellows}, ${(g.t - g.yellow.t0).toFixed(0)}s in: ${name(r)} at ${(r.v * 2.23694).toFixed(1)} mph`);
      }
    }
    return { yellows, sec: steps / 60, lowest: lowest * 2.23694, leadMax: leadMax * 2.23694, pace: L.CFG.yellowV * 2.23694, stalls, exchanges, lost, gains };
  }, YELLOWS);
  await browser.close();
  console.log(`${res.yellows} yellows, ${res.sec.toFixed(0)} s under yellow`);
  console.log(`yellow pace ${res.pace.toFixed(1)} mph · leader's top speed ${res.leadMax.toFixed(1)} mph · slowest rider ${res.lowest.toFixed(1)} mph`);
  console.log(`${res.exchanges} exchanges under yellow · ${res.lost} places lost · ${res.gains.length} gained a place`);
  const fails = [...errors.map((e) => 'page error: ' + e), ...res.stalls.map((s) => 'stalled: ' + s), ...res.gains];
  if (res.leadMax > res.pace + 0.5) fails.push(`the leader went ${res.leadMax.toFixed(1)} mph under yellow`);
  if (fails.length) { console.log('FAIL'); for (const f of fails) console.log('  ' + f); process.exit(1); }
  console.log('PASS');
})();
