// selftest.js — ?test=1 runs the pure logic headlessly in the page and prints PASS/FAIL
// lines into the DOM, covering cast depth, bite pool, strike judging, the tension fight,
// shop, commissions, settlement and the codex data. No test, no play impact.

import { SPECIES, speciesById, rollWeight, catchValue } from './data-species.js';
import { SPOTS, TIMES, WEATHERS, nextWeather } from './spots-weather.js';
import { BAITS, buyItem, sellCreel, makeQuests, questProgress, settleDay } from './economy-quests.js';
import { speciesWeight, pickSpecies, biteDelay, judgeStrike, tensionStep, castDepth } from './cast-reel.js';

export function runSelfTests() {
  const out = [];
  const check = (name, cond) => out.push(`${cond ? 'PASS' : 'FAIL'}  ${name}`);
  let seed = 12345;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

  check('24 species, rarities 1-5', SPECIES.length === 24 && SPECIES.every((s) => s.rarity >= 1 && s.rarity <= 5));
  check('every spot/time/weather has fish', SPOTS.every((sp) => SPECIES.some((s) => s.spots.includes(sp.id))) &&
    TIMES.every((t) => SPECIES.some((s) => s.times.includes(t.id))) &&
    WEATHERS.every((w) => SPECIES.some((s) => s.weather.includes(w.id))));
  check('legendary only in fog', speciesWeight(speciesById('leviathan'),
    { spot: 'fogbay', time: 'night', weather: 'sun', depth: 2, bait: 'glow' }) <
    speciesWeight(speciesById('leviathan'), { spot: 'fogbay', time: 'night', weather: 'fog', depth: 2, bait: 'glow' }));
  check('wrong spot weighs zero', speciesWeight(speciesById('tuna'),
    { spot: 'reed', time: 'noon', weather: 'sun', depth: 2, bait: 'worm' }) === 0);
  const picks = new Set();
  for (let i = 0; i < 400; i++) picks.add(pickSpecies(
    { spot: 'channel', time: 'dusk', weather: 'rain', depth: 2, bait: 'shrimp' }, rnd).id);
  check('bite pool is varied', picks.size >= 5);
  check('bite delay sane', biteDelay({ time: 'dusk', weather: 'rain', bait: 'shrimp' }, rnd) >= 1.6);
  check('strike judging', judgeStrike('wait', 0) === 'early' && judgeStrike('bite', 0.1) === 'perfect' &&
    judgeStrike('bite', 0.6) === 'good' && judgeStrike('bite', 2) === 'late');
  check('cast depth by reach', castDepth(0.1, 0) === 0 && castDepth(0.95, 3) === 2 && castDepth(0.35, 0) === 1);
  check('weight/value scale', rollWeight(speciesById('carp'), () => 0.99) > rollWeight(speciesById('carp'), () => 0.01) &&
    catchValue(speciesById('carp'), 3) > catchValue(speciesById('carp'), 0.9));
  check('weather drifts validly', WEATHERS.some((w) => w.id === nextWeather('sun', 'fogbay', rnd)));

  // Fight simulation: patient reeling lands a perch; mashing snaps on a tuna.
  const fight = (sp, policy) => {
    const F = { dist: 0.75, stamina: 1, tension: 0.25, dir: 0, surge: 0.5, surgeT: 0.5 };
    for (let i = 0; i < 60 * 90; i++) {
      const r = tensionStep(F, policy(F), { rod: 1, reel: 1, line: 1 }, sp, 1 / 60, rnd);
      if (r !== 'fighting') return r;
    }
    return 'timeout';
  };
  check('patient fight lands fish', fight(speciesById('perch'),
    (F) => ({ reeling: F.tension < 0.72, steer: -F.dir })) === 'landed');
  check('mashing snaps the line', fight(speciesById('tuna'),
    () => ({ reeling: true, steer: 0 })) === 'snapped');
  check('never reeling loses fish', fight(speciesById('seabass'),
    () => ({ reeling: false, steer: 0 })) !== 'landed');

  // Economy: shop, sell, quests, settlement on a fake state.
  const G = { coins: 500, banked: 0, goal: 2400, day: 2, gear: { rod: 0, reel: 0, line: 0 },
    baits: { worm: 5 }, creel: [], dayLog: [], quests: makeQuests(2, rnd) };
  check('buy bait pack', buyItem(G, 'bait', 'shrimp').ok && G.baits.shrimp === 5 && G.coins === 455);
  check('buy gear tier', buyItem(G, 'rod').ok && G.gear.rod === 1);
  check('cannot overspend', !buyItem({ ...G, coins: 1 }, 'reel').ok);
  check('all baits priced', BAITS.every((b) => b.price > 0));
  const carp = speciesById('carp');
  G.creel.push({ sp: carp, kg: 2, value: 50 }); G.dayLog.push({ sp: carp, kg: 2, value: 50 });
  check('sell creel pays out', sellCreel(G) === 50 && G.creel.length === 0 && G.banked === 50);
  const before = G.coins;
  for (let i = 0; i < 8; i++) questProgress(G, carp);
  check('commissions pay rewards', G.coins > before && G.quests.some((q) => q.done));
  G.creel.push({ sp: carp, kg: 1, value: 30 });
  const s = settleDay(G);
  check('settlement ledger', s.caught === 1 && s.dayValue === 50 && s.sold === 30 && s.best.sp.id === 'carp');

  const failed = out.filter((l) => l.startsWith('FAIL')).length;
  out.push(failed ? `RESULT: ${failed} FAILED` : `RESULT: ALL ${out.length} TESTS PASS`);
  return out;
}
