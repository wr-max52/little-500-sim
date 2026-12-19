// Rider stats check: a rider of all 75s must be exactly the stock rider, and each build must be better
// at the thing its top stat names. It runs short headless rides and fails if
//   - an all-75 rider's numbers differ from CFG (sprint, critical power, refill, risk, handoff window),
//   - a team does not have one of each build (each adding up to 375), or does not start on its Lap Eater,
//   - Sprint: the Sprinter is not quicker than the Lap Eater over 200 m from tempo,
//   - Endurance: the Lap Eater does not have more bar left after 5 laps alone in the wind, or the two
//     ride tempo laps more than half a second apart,
//   - Recovery: the Workhorse does not get clearly more bar back than the Wild Ace in 10 minutes in the pit
//     (20% of the bar or more), or more on a wheel,
//   - Handles: the same bump does not wobble the Wild Ace less than the Workhorse, or the Wild Ace's odds
//     on the loose cinders and in the pit lane are not lower,
//   - Exchange: a 12.3 mph handoff is not inside the Wild Ace's window and outside the Workhorse's, or
//     the Wild Ace is not quicker onto the pedals,
//   - a 5 lap race with the whole field throws a page error or leaves a rider with a broken number.
// Math.random is seeded for each ride, so a pair of builds is compared on the same race.
//
// With --batch N it also runs N full races in calm air four ways (men's and women's, with the builds and with
// every stat at 75) and fails if
//   - the men's winner is not inside 2:10 to 2:15 on average, or the women's inside 1:08 to 1:13,
//   - wrecks a race differ from the all-75 field by more than 20%, beyond what chance alone gives (there are
//     only a few wrecks a race, so two batches of the same field differ by about 20% on their own; the check
//     allows two standard errors on top). Yellows are too rare for a percentage: within half a yellow a race,
//   - time in a draft differs from the all-75 field by more than 10%,
//   - a build's average speed on the bike is more than 2% off another's,
//   - teams finish on their Sprinter less than three times in four,
//   - the Wild Ace does not have the best handoffs, or goes down clearly more often than the other three.
// 12 is a good N (about 3 minutes). The lower crash odds that Handles gives are checked exactly above; a batch
// this size cannot show a 15% difference in wrecks, so it only catches the Wild Ace being clearly worse.
//
//   npm i --no-save playwright three@0.170.0     (anywhere on NODE_PATH; Chromium must be installed)
//   node tools/check_stats.js [path/to/index.html] [--batch N]
//
// three.js is served from the local npm copy, so the check runs with no CDN access.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), bi = args.indexOf('--batch'), BATCH = bi < 0 ? 0 : +args.splice(bi, 2)[1] || 12;
const html = path.resolve(args[0] || path.join(__dirname, '..', 'index.html'));
const threeDir = path.resolve(path.dirname(require.resolve('three')), '..');   // three's main file is build/three.cjs

// Runs in the page. Returns { fails: [...], lines: [...] }.
function checks() {
  const L = window.__l5, g = L.game, C = L.CFG, fails = [], lines = [];
  const need = (ok, msg) => { if (!ok) fails.push(msg); };
  const realRandom = Math.random;
  const seed = (n) => { let s = n >>> 0; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const step = () => { if (L.cine || g.exClip) L.run(1 / 30, 30); else L.simStep(L.STEP); };
  // A fresh race at the green flag, in still air.
  const start = (n) => { seed(n); L.startRace(); for (let i = 0; i < 60 * 400 && g.state !== 'race'; i++) L.simStep(L.STEP); L.wind.base = 0; return L.player; };
  const idx = (r, build) => r.roster.findIndex((m) => m.build === build);
  const put = (r, build) => { r.cur = idx(r, build); r.energy = C.wPrime; r.gassed = false; r.sprint = false; r.wobble = 0; r.nextLock = true; };
  const alone = (p, keep = null) => { for (const o of L.riders) if (o !== p && o !== keep) o.active = false; };
  const bar = (r) => (100 * r.energy) / C.wPrime, mph = (v) => v * 2.23694;

  // --- The builds: one of each per team, 375 points each, and the Lap Eater starts.
  let p = start(1);
  const names = Object.keys(L.BUILDS).sort().join();
  for (const r of L.riders) {
    need(r.roster.map((m) => m.build).sort().join() === names, `${r.team.short}: the four riders are not one of each build`);
    need(r.roster.every((m) => Object.values(m.stats).reduce((a, b) => a + b, 0) === 375), `${r.team.short}: a rider's stats do not add up to 375`);
    need(r.roster[r.cur].build === 'Lap Eater', `${r.team.short}: ${r.roster[r.cur].build} starts, not the Lap Eater`);
  }

  // --- All 75s: exactly the stock rider.
  const saved = p.roster.map((m) => ({ ...m.stats }));
  for (const m of p.roster) for (const k in m.stats) m.stats[k] = 75;
  const flat = { sprK: L.sprK(p), cp: L.cpOf(p) / L.CP, risk: L.risk(p), run: L.excRun(p), handHi: L.handHi(p) / C.handHi, rec: [0, 1, 2, 3].map((i) => L.statK(p, 'rec', C.STAT.rec, i)), pit: [0, 1, 2, 3].map((i) => L.statK(p, 'rec', C.STAT.recPit, i)), mount: L.statK(p, 'exc', C.STAT.excMount, p.nextUp) };
  need([flat.sprK, flat.cp, flat.risk, flat.run, flat.handHi, flat.mount, ...flat.rec, ...flat.pit].every((v) => v === 1), `an all-75 rider is not the stock rider: ${JSON.stringify(flat)}`);
  p.roster.forEach((m, i) => Object.assign(m.stats, saved[i]));
  lines.push('all 75s: every multiplier is exactly 1');

  // --- Sprint and Endurance: 5 laps alone at tempo, then 200 m flat out from the start of a straight.
  const ride = (build) => {
    p = start(2); alone(p); put(p, build);
    const lap0 = L.raceLaps(p.d);
    for (let i = 0; i < 60 * 600 && L.raceLaps(p.d) < lap0 + 5; i++) step();
    const x = p.lapCross, lapT = (x.at(-1) - x.at(-4)) / 3, left = bar(p);
    let was = true;
    for (let i = 0; i < 60 * 120; i++) { step(); const c = !!p.f.curve; if (was && !c) break; was = c; }   // out of the turn, onto a straight
    p.energy = C.wPrime; p.gassed = false; p.sprint = true;
    const d0 = p.d, t0 = g.t; let top = 0;
    for (let i = 0; i < 60 * 60 && p.d - d0 < 200; i++) { step(); p.sprint = !p.gassed; top = Math.max(top, p.v); }
    return { lapT, left, t200: g.t - t0, top, down: p.wrecks };
  };
  const spr = ride('Sprinter'), eat = ride('Lap Eater');
  lines.push(`sprint, 200 m from tempo: Sprinter ${spr.t200.toFixed(2)} s (top ${mph(spr.top).toFixed(1)} mph) · Lap Eater ${eat.t200.toFixed(2)} s (top ${mph(eat.top).toFixed(1)} mph)`);
  lines.push(`endurance, 5 laps in the wind: Lap Eater ${eat.left.toFixed(0)}% of the bar left · Sprinter ${spr.left.toFixed(0)}% · tempo laps ${eat.lapT.toFixed(2)} s and ${spr.lapT.toFixed(2)} s`);
  need(spr.down + eat.down === 0, 'a rider went down riding alone');
  need(spr.t200 < eat.t200, `Sprint: the Sprinter took ${spr.t200.toFixed(2)} s over 200 m, the Lap Eater ${eat.t200.toFixed(2)} s`);
  need(eat.left > spr.left + 5, `Endurance: after 5 laps the Lap Eater has ${eat.left.toFixed(0)}% left, the Sprinter ${spr.left.toFixed(0)}%`);
  need(Math.abs(eat.lapT - spr.lapT) < 0.5, `Endurance: tempo laps differ by ${Math.abs(eat.lapT - spr.lapT).toFixed(2)} s`);

  // --- Recovery in the pit: the Lap Eater rides for 10 minutes while the other three rest from empty.
  // A rider with Recovery 75 must get 600 / restS of the bar back, and the Workhorse clearly more than the Wild Ace.
  p = start(3); alone(p); put(p, 'Lap Eater');
  for (let i = 0; i < 4; i++) if (i !== p.cur) p.legs[i] = 0;
  for (let i = 0; i < 60 * 600; i++) step();
  const pit = Object.fromEntries(p.roster.map((m, i) => [m.build, (100 * p.legs[i]) / C.wPrime]));
  lines.push(`recovery, 10 minutes in the pit from empty: Workhorse ${pit.Workhorse.toFixed(0)}% · Sprinter ${pit.Sprinter.toFixed(0)}% · Wild Ace ${pit['Wild Ace'].toFixed(0)}%`);
  need(pit.Workhorse > pit['Wild Ace'] + 20, `Recovery: in the pit the Workhorse got ${pit.Workhorse.toFixed(0)}% back, the Wild Ace ${pit['Wild Ace'].toFixed(0)}%`);

  // --- Recovery on a wheel: 40 s tucked in behind a rider held 0.5 m ahead, from 30% of the bar.
  const wheel = (build) => {
    p = start(4); const lead = L.riders.find((o) => o !== p); alone(p, lead); put(p, build);
    for (let i = 0; i < 60 * 20; i++) step();
    p.energy = 0.3 * C.wPrime; p.gassed = false;
    let draft = 0, n = 0;
    for (let i = 0; i < 60 * 40; i++) { lead.active = true; lead.crashed = false; lead.d = p.d + C.bikeLen + 0.5; lead.u = p.u; lead.v = p.v; step(); draft += p.draft; n++; }
    return { gain: bar(p) - 30, draft: draft / n };
  };
  const wh = wheel('Workhorse'), wa = wheel('Wild Ace');
  lines.push(`recovery, 40 s on a wheel (draft ${(100 * wh.draft).toFixed(0)}%): Workhorse +${wh.gain.toFixed(1)}% · Wild Ace +${wa.gain.toFixed(1)}%`);
  need(wh.draft > 0.12, `the wheel test never got a draft (${(100 * wh.draft).toFixed(0)}%)`);
  need(wh.gain > wa.gain && wa.gain > 0, `Recovery: on a wheel the Workhorse gained ${wh.gain.toFixed(1)}%, the Wild Ace ${wa.gain.toFixed(1)}%`);

  // --- Handles: the same bump, the same sprinted turn late in the race, the same hot run through the pit lane.
  const handle = (build) => {
    p = start(5); const o = L.riders.find((q) => q !== p); alone(p, o); put(p, build);
    for (let i = 0; i < 60 * 15; i++) step();
    o.active = true; o.d = p.d; o.u = p.u + C.width; p.safeT = 0; p.wobble = 0; p.bumps = { side: { t: -9, with: null }, rear: { t: -9, with: null } };
    L.bump(p, o, 'side', 1, L.STEP);
    const wobble = p.wobble, lead = g.leadLap, d = p.d, v = p.v;
    // Late in the race, sprinting at 31 mph: the worst spot on the lap (it is in Turns 3-4).
    g.leadLap = Math.round(g.totalLaps * 0.9); p.sprint = true; p.v = 14;
    let slip = 0; for (let x = 0; x < L.S; x += 2) { p.d = d + x; slip = Math.max(slip, L.slipChance(p)); }
    g.leadLap = lead; p.sprint = false; p.d = d; p.v = v;
    return { wobble, slip, pit: L.pitCrashChance(9) * L.risk(p) };
  };
  const ace = handle('Wild Ace'), work = handle('Workhorse');
  lines.push(`handles: a bump wobbles the Wild Ace ${ace.wobble.toFixed(3)} and the Workhorse ${work.wobble.toFixed(3)} · washing out in Turns 3-4 ${(100 * ace.slip).toFixed(2)}% and ${(100 * work.slip).toFixed(2)}% · down in the pit lane at 20 mph ${(100 * ace.pit).toFixed(1)}% and ${(100 * work.pit).toFixed(1)}%`);
  need(ace.wobble > 0 && ace.wobble < work.wobble, `Handles: the bump wobbled the Wild Ace ${ace.wobble.toFixed(3)}, the Workhorse ${work.wobble.toFixed(3)}`);
  need(ace.slip > 0 && ace.slip < work.slip, `Handles: washing out is ${ace.slip} for the Wild Ace, ${work.slip} for the Workhorse`);
  need(ace.pit > 0 && ace.pit < work.pit, `Handles: the pit lane is ${ace.pit} for the Wild Ace, ${work.pit} for the Workhorse`);

  // --- Exchange: who is waiting sets how hot a bike can come in, and how soon they are pedalling.
  p = start(6); put(p, 'Lap Eater');
  const taking = (build) => { p.nextUp = idx(p, build); return { hi: L.handHi(p), mount: 2 - L.statK(p, 'exc', C.STAT.excMount, p.nextUp) }; };
  const xa = taking('Wild Ace'), xw = taking('Workhorse'), hot = 12.3 / 2.23694;
  lines.push(`exchange: the Wild Ace takes the bike at up to ${mph(xa.hi).toFixed(1)} mph and mounts in ${(100 * xa.mount).toFixed(0)}% of the time · the Workhorse ${mph(xw.hi).toFixed(1)} mph and ${(100 * xw.mount).toFixed(0)}%`);
  need(xa.hi > hot && xw.hi < hot, `Exchange: 12.3 mph should be a running exchange to the Wild Ace (${mph(xa.hi).toFixed(1)}) and a blow through to the Workhorse (${mph(xw.hi).toFixed(1)})`);
  need(xa.mount < 1 && xw.mount > 1, `Exchange: mount times are ${xa.mount} and ${xw.mount} of the stock time`);

  // --- The whole field for 5 laps.
  p = start(7);
  for (let i = 0; i < 60 * 600 && g.leadLap < 5; i++) step();
  const bad = L.riders.filter((r) => ![r.v, r.d, r.u, r.energy, ...r.legs].every(Number.isFinite));
  lines.push(`5 laps with the whole field: lap ${g.leadLap} in ${(g.t - g.greenT).toFixed(0)} s`);
  need(g.leadLap >= 5, `the field only got to lap ${g.leadLap}`);
  need(!bad.length, `broken numbers on ${bad.map((r) => r.team.short).join(', ')}`);
  Math.random = realRandom;
  return { fails, lines };
}

// Runs in the page: one full race in calm air, the rivals only (nobody is steering the player's bike).
// o: { laps: 200 | 100, flat: every stat at 75, seed }.
function race(o) {
  const L = window.__l5, g = L.game, C = L.CFG;
  let s = o.seed >>> 0; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  document.querySelector(`#raceLen [data-v="${o.laps}"]`).click();
  document.querySelector('#windSel [data-v="calm"]').click();
  L.startRace();
  if (o.flat) for (const r of L.riders) for (const m of r.roster) for (const k in m.stats) m.stats[k] = 75;
  const step = () => { if (L.cine || g.exClip) L.run(1 / 30, 30); else L.simStep(L.STEP); };
  for (let i = 0; i < 60 * 400 && g.state !== 'race'; i++) L.simStep(L.STEP);
  const B = {}; for (const k of Object.keys(L.BUILDS)) B[k] = { t: 0, d: 0, wrecks: 0, sets: 0, good: 0 };
  const rivals = L.riders.filter((r) => !r.isPlayer), was = new Map(rivals.map((r) => [r, { d: r.d, w: r.wrecks, ex: r.exCount }]));
  let inDraft = 0, n = 0;
  for (let i = 1; !g.winner && i < 60 * 3600 * 4; i++) {
    step();
    if (i % 6) continue;   // every tenth of a second
    for (const r of rivals) {
      const q = was.get(r), b = B[r.roster[r.cur].build];
      if (r.exCount > q.ex) { q.ex = r.exCount; b.sets++; if (r.handoff && (r.handoff.grade === 'perfect' || r.handoff.grade === 'great')) b.good++; }   // the rider who just took the bike
      if (r.wrecks > q.w) { b.wrecks += r.wrecks - q.w; q.w = r.wrecks; }
      if (r.active && !r.crashed && !(r.mountT > 0) && !g.yellow) { b.t += 0.1; b.d += r.d - q.d; n++; if (r.draft > 0.12) inDraft++; }
      q.d = r.d;
    }
  }
  const w = g.winner, bad = L.riders.filter((r) => ![r.v, r.d, r.u, r.energy, ...r.legs].every(Number.isFinite)).length;
  return { winT: w ? w.finishT - g.greenT : null, yellows: g.yellows, wrecks: rivals.reduce((a, r) => a + r.wrecks, 0), draft: inDraft / n, onSprinter: rivals.filter((r) => r.roster[r.cur].build === 'Sprinter').length / rivals.length, bad, B };
}

const LAUNCH = { args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] };
async function open(browser, errors) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route(/jsdelivr|unpkg/, (r) => r.fulfill({ body: fs.readFileSync(path.join(threeDir, new URL(r.request().url()).pathname.replace(/^\/(npm\/)?three@[^/]+\//, ''))), contentType: 'text/javascript' }));
  await page.goto('file://' + html);
  await page.waitForFunction(() => window.__l5, null, { timeout: 60000 });
  return page;
}

// N races each of men's and women's, with the builds and with every stat at 75. Eight at a time, each race in a browser
// of its own (pages in the background of one browser are throttled, and a page that has run one race runs the next slowly).
async function batch(errors, fails) {
  const jobs = [];
  for (const laps of [200, 100]) for (const flat of [false, true]) for (let seed = 1; seed <= BATCH; seed++) jobs.push({ laps, flat, seed });
  const out = [], todo = [...jobs];
  await Promise.all(Array.from({ length: Math.min(8, jobs.length) }, async () => {
    for (let j; (j = todo.shift());) { const browser = await chromium.launch(LAUNCH), page = await open(browser, errors); out.push({ ...j, ...(await page.evaluate(race, j)) }); await browser.close(); }
  }));
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, clock = (s) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const builds = Object.keys(out[0].B);
  console.log(`\n${BATCH} races each, calm air:`);
  for (const [laps, name, lo, hi] of [[200, "men's", 2 * 3600 + 600, 2 * 3600 + 900], [100, "women's", 3600 + 480, 3600 + 780]]) {
    const of = (flat) => { const R = out.filter((r) => r.laps === laps && r.flat === flat && r.winT); return { n: R.length, win: mean(R.map((r) => r.winT)), wrecks: mean(R.map((r) => r.wrecks)), yellows: mean(R.map((r) => r.yellows)), draft: mean(R.map((r) => r.draft)), spr: mean(R.map((r) => r.onSprinter)), bad: R.reduce((a, r) => a + r.bad, 0),
      B: Object.fromEntries(builds.map((b) => { const t = R.reduce((a, r) => a + r.B[b].t, 0), sets = R.reduce((a, r) => a + r.B[b].sets, 0); return [b, { mph: (R.reduce((a, r) => a + r.B[b].d, 0) / t) * 2.23694, good: R.reduce((a, r) => a + r.B[b].good, 0) / sets, wrecks: (R.reduce((a, r) => a + r.B[b].wrecks, 0) / t) * 3600, k: R.reduce((a, r) => a + r.B[b].wrecks, 0), h: t / 3600 }]; })) }; };
    const b = of(false), f = of(true);
    console.log(`${name}: winner ${clock(b.win)} (all 75s ${clock(f.win)}) · wrecks ${b.wrecks.toFixed(1)} a race (${f.wrecks.toFixed(1)}) · yellows ${b.yellows.toFixed(2)} (${f.yellows.toFixed(2)}) · in a draft ${(100 * b.draft).toFixed(0)}% (${(100 * f.draft).toFixed(0)}%) · finish on the Sprinter ${(100 * b.spr).toFixed(0)}%`);
    for (const k of builds) console.log(`  ${k.padEnd(9)} ${b.B[k].mph.toFixed(2)} mph · handoffs great or better ${(100 * b.B[k].good).toFixed(0)}% · ${b.B[k].wrecks.toFixed(2)} wrecks an hour`);
    const need = (ok, msg) => { if (!ok) fails.push(`${name}: ${msg}`); };
    need(b.n === BATCH && f.n === BATCH, `only ${b.n} and ${f.n} of ${BATCH} races finished`);
    need(!b.bad && !f.bad, 'a rider ended a race with a broken number');
    need(b.win >= lo && b.win <= hi, `the winner took ${clock(b.win)}, outside ${clock(lo)} to ${clock(hi)}`);
    need(Math.abs(b.wrecks - f.wrecks) <= 0.2 * f.wrecks + 2 * Math.sqrt((b.wrecks + f.wrecks) / BATCH), `wrecks ${b.wrecks.toFixed(1)} a race against ${f.wrecks.toFixed(1)} for all 75s`);
    need(Math.abs(b.yellows - f.yellows) <= 0.5, `yellows ${b.yellows.toFixed(2)} a race against ${f.yellows.toFixed(2)} for all 75s`);
    need(Math.abs(b.draft - f.draft) <= 0.1 * f.draft, `time in a draft ${(100 * b.draft).toFixed(0)}% against ${(100 * f.draft).toFixed(0)}% for all 75s`);
    const mphs = builds.map((k) => b.B[k].mph);
    need(Math.max(...mphs) / Math.min(...mphs) <= 1.02, `the builds' speeds are ${mphs.map((v) => v.toFixed(2)).join(', ')} mph, more than 2% apart`);
    need(b.spr >= 0.75, `teams finish on their Sprinter ${(100 * b.spr).toFixed(0)}% of the time`);
    need(builds.every((k) => k === 'Wild Ace' || b.B['Wild Ace'].good > b.B[k].good), 'the Wild Ace does not have the best handoffs');
    const ace = b.B['Wild Ace'], rest = builds.filter((k) => k !== 'Wild Ace'), others = rest.reduce((a, k) => a + b.B[k].k, 0) / rest.reduce((a, k) => a + b.B[k].h, 0);
    need(ace.wrecks <= others + (2 * Math.sqrt(ace.k)) / ace.h, `the Wild Ace goes down ${ace.wrecks.toFixed(2)} times an hour, the other three ${others.toFixed(2)}`);
  }
}

if (require.main === module) (async () => {
  const browser = await chromium.launch(LAUNCH);
  const errors = [];
  const page = await open(browser, errors);
  const res = await page.evaluate(checks);
  await page.close();
  for (const l of res.lines) console.log(l);
  const fails = [...res.fails];
  await browser.close();
  if (BATCH) await batch(errors, fails);
  fails.unshift(...errors.map((e) => 'page error: ' + e));
  if (fails.length) { console.log('FAIL'); for (const f of fails) console.log('  ' + f); process.exit(1); }
  console.log('PASS');
})();
