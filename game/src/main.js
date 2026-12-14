// main.js — Mistharbour Ledger game state and flow: aim → charge → cast → read the
// bobber → strike → tension fight → creel → shop/settlement, across 7 days.
// Rendering lives in render-scene.js / render-panels.js; rules in cast-reel.js etc.

import { SPECIES, speciesById, rollWeight, catchValue } from './data-species.js';
import { SPOTS, TIMES, nextWeather } from './spots-weather.js';
import { BAITS, buyItem, sellCreel, makeQuests, questProgress, settleDay } from './economy-quests.js';
import { pickSpecies, biteDelay, nibbleCount, judgeStrike, tensionStep, castDepth } from './cast-reel.js';
import { GEO, drawScene } from './render-scene.js';
import { drawSidePanel, drawFightHud, drawToast, drawHint, drawOverlays, drawFeatureStrip, buttonRects } from './render-panels.js';
import { unlockAudio, setMuted, isMuted, sfx } from './audio-synth.js';
import { runSelfTests } from './selftest.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);

// Seeded RNG so ?seed= and the screenshot presets are reproducible.
let seed = (parseInt(params.get('seed') || '7', 10) || 7) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const G = {};
function resetGame() {
  Object.assign(G, {
    phase: 'aim', overlay: 'title', day: 1, timeIdx: 0, time: 'dawn', weather: 'breeze',
    spot: 'pier', aimX: 0.55, charge: 0, chargeDir: 1, castsThisPhase: 0,
    coins: 120, banked: 0, goal: 2400, stamina: 100, totalCaught: 0,
    baits: { worm: 12, shrimp: 3, glow: 0, corn: 2 }, bait: 'worm',
    gear: { rod: 0, reel: 0, line: 0 },
    creel: [], dayLog: [], codex: {}, quests: makeQuests(1, rnd),
    bobber: { x: 680, depthY: 30, dip: 0 }, castAnim: { x: 520, y: 240, t: 0, fromX: 520, fromY: 240, toX: 680, toY: 560 },
    wait: null, fight: null, settlement: null,
    toast: '', toastT: 0, particles: [], mouse: { x: 0, y: 0 }, keys: {},
    shadows: [], frozen: false,
  });
  for (let i = 0; i < 6; i++) {
    G.shadows.push({ sp: SPECIES[(rnd() * SPECIES.length) | 0], x: 430 + rnd() * 440,
      depth: rnd(), size: 56 + rnd() * 90, speed: 0.14 + rnd() * 0.2, ph: rnd() * 9 });
  }
}
resetGame();

function toast(msg, dur = 2.6) { G.toast = msg; G.toastT = dur; }
function burst(x, y, color, n = 22, speed = 190) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, v = speed * (0.3 + rnd() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120,
      r: 2 + rnd() * 4, life: 0.7 + rnd() * 0.6, color });
  }
}

// ---------- day / time flow ----------
function advanceClock(steps = 1) {
  G.castsThisPhase += steps;
  if (G.castsThisPhase < 4) return false;
  G.castsThisPhase = 0;
  G.timeIdx++;
  if (G.timeIdx >= TIMES.length) return true; // past night: day is over
  G.time = TIMES[G.timeIdx].id;
  G.weather = nextWeather(G.weather, G.spot, rnd);
  toast(`${TIMES[G.timeIdx].icon} ${TIMES[G.timeIdx].name} — weather turns ${G.weather}.`);
  if (G.weather === 'rain') sfx.thunder();
  return false;
}
function endDay() {
  G.settlement = settleDay(G);
  G.overlay = 'dayend'; G.phase = 'aim';
  sfx.coin();
}
function afterCastResolved() {
  if (G.stamina <= 0) { toast('⚡ Exhausted — back to harbour.'); endDay(); return; }
  if (advanceClock(1)) endDay();
}
function startNextDay() {
  if (G.day >= 7) { G.overlay = 'gameover'; return; }
  G.day++; G.dayLog = []; G.creel = []; G.stamina = 100;
  G.timeIdx = 0; G.time = 'dawn'; G.castsThisPhase = 0;
  G.weather = nextWeather(G.weather, G.spot, rnd);
  G.quests = makeQuests(G.day, rnd);
  G.overlay = null; G.phase = 'aim';
  toast(`🌅 Day ${G.day} — fund ${G.banked}/${G.goal}c. Tight lines!`, 3.4);
}

// ---------- casting ----------
function ensureBait() {
  if ((G.baits[G.bait] || 0) > 0) return true;
  const any = BAITS.find((b) => (G.baits[b.id] || 0) > 0);
  if (any) { G.bait = any.id; toast(`Out of that bait — switched to ${any.name}.`); return true; }
  if (G.coins >= 15) { toast('No bait! Open the shop [S] to restock.'); sfx.deny(); return false; }
  G.baits.worm += 5; G.bait = 'worm';
  toast('🧓 Old Marta slips you 5 worms. "Pay it forward."');
  return true;
}
function releaseCast() {
  const effAim = Math.min(1, G.aimX * (0.45 + 0.68 * G.charge));
  const depth = castDepth(effAim, G.gear.rod);
  const toX = 396 + effAim * 516, toY = GEO.WATER_Y + 96 + depth * 52 + rnd() * 22;
  G.castAnim = { x: 540, y: 226, t: 0, fromX: 540, fromY: 226, toX, toY, depth, effAim };
  G.phase = 'cast';
  G.baits[G.bait]--; G.stamina = Math.max(0, G.stamina - 4);
  sfx.cast();
  if (G.charge > 0.96) toast('💦 Overpowered cast — big splash!');
}
function landBobber() {
  const { toX, depth, effAim } = G.castAnim;
  G.bobber = { x: toX, depthY: depth * 52 + 10, dip: 0 };
  const cx = { spot: G.spot, time: G.time, weather: G.weather, depth, bait: G.bait };
  const sp = pickSpecies(cx, rnd);
  let delay = biteDelay(cx, rnd);
  if (G.charge > 0.96) delay += 1.6;                    // splash scares them off a while
  if (G.charge >= 0.78 && G.charge <= 0.94) delay *= 0.8; // gold-zone cast
  G.wait = { sp, depth, effAim, t: 0, biteAt: delay, nibbles: nibbleCount(rnd), nibbleIdx: 0, biteT: 0 };
  G.phase = 'wait';
  burst(toX, GEO.WATER_Y + 96 + depth * 52, 'rgba(240,250,255,0.9)', 16, 130);
  sfx.plop();
}
function strike() {
  const verdict = judgeStrike(G.phase, G.wait ? G.wait.biteT : 0);
  if (verdict === 'early') {
    toast('😖 Too early — you scared it off! Wait for the plunge.');
    sfx.escape(); G.phase = 'aim'; G.wait = null; afterCastResolved(); return;
  }
  if (verdict === 'late') return; // handled by the bite timer
  const sp = G.wait.sp, kg = rollWeight(sp, rnd);
  G.fight = {
    sp, kg, value: catchValue(sp, kg), perfect: verdict === 'perfect',
    dist: 0.55 + sp.fight * 0.35, stamina: verdict === 'perfect' ? 0.72 : 1,
    tension: 0.3, dir: 0, surge: 0.5, surgeT: 0.6,
    x: G.bobber.x, y: GEO.WATER_Y + 128 + G.bobber.depthY, depthY: G.bobber.depthY,
    size: Math.min(240, 84 + kg * 10 + sp.rarity * 9), angle: -0.2, newSpecies: !G.codex[sp.id],
  };
  G.phase = 'fight'; G.wait = null;
  burst(G.fight.x, G.fight.y, 'rgba(240,250,255,0.95)', 30, 230);
  sfx.hook();
  if (verdict === 'perfect') toast('✨ Perfect strike — it\'s already tired!');
}
function landFish() {
  const F = G.fight;
  G.totalCaught++;
  const entry = { sp: F.sp, kg: F.kg, value: F.value };
  G.creel.push(entry); G.dayLog.push(entry);
  const prev = G.codex[F.sp.id];
  G.codex[F.sp.id] = { count: (prev ? prev.count : 0) + 1, best: Math.max(prev ? prev.best : 0, F.kg) };
  const paid = questProgress(G, F.sp);
  if (paid) setTimeout(() => { toast(`📜 Commission complete! +${paid} coins`); sfx.quest(); }, 900);
  burst(300, 430, '#ffc94d', 26, 200);
  sfx.landed(F.sp.rarity);
  G.phase = 'caught';
}
function loseFish(kind) {
  toast(kind === 'snapped' ? '💥 The line snapped! Ease off in the red.'
                           : '🐟 It slipped the hook and vanished…');
  if (kind === 'snapped') sfx.snap(); else sfx.escape();
  burst(G.fight.x, G.fight.y, 'rgba(240,250,255,0.9)', 20, 170);
  G.fight = null; G.phase = 'aim';
  afterCastResolved();
}

// ---------- update ----------
let reelTick = 0;
function update(dt, t) {
  if (G.toastT > 0) G.toastT -= dt;
  for (const p of G.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt * 1.1; }
  G.particles = G.particles.filter((p) => p.life > 0);
  if (G.frozen || G.overlay === 'pause') return;

  if (G.phase === 'aim' && !G.overlay) {
    if (G.keys.ArrowLeft) G.aimX = Math.max(0, G.aimX - dt * 0.55);
    if (G.keys.ArrowRight) G.aimX = Math.min(1, G.aimX + dt * 0.55);
  }
  if (G.phase === 'charge') {
    G.charge += G.chargeDir * dt * 1.15;
    if (G.charge > 1) { G.charge = 1; G.chargeDir = -1; }
    if (G.charge < 0) { G.charge = 0; G.chargeDir = 1; }
  }
  if (G.phase === 'cast') {
    const a = G.castAnim; a.t += dt / 0.72;
    const k = Math.min(1, a.t);
    a.x = a.fromX + (a.toX - a.fromX) * k;
    a.y = a.fromY + (a.toY - a.fromY) * k - Math.sin(k * Math.PI) * 190;
    if (a.t >= 1) landBobber();
  }
  if (G.phase === 'wait' && G.wait) {
    const w = G.wait; w.t += dt;
    // Nibbles: brief dips spread before the real bite.
    const nibbleAt = (i) => w.biteAt * (0.3 + 0.55 * (i + 1) / (w.nibbles + 1));
    G.bobber.dip = 0;
    for (let i = 0; i < w.nibbles; i++) {
      const dtN = w.t - nibbleAt(i);
      if (dtN > 0 && dtN < 0.34) {
        G.bobber.dip = Math.sin(dtN / 0.34 * Math.PI) * 0.55;
        if (w.nibbleIdx === i) { w.nibbleIdx++; sfx.nibble(); }
      }
    }
    if (w.t >= w.biteAt) { G.phase = 'bite'; w.biteT = 0; sfx.bite(); }
  }
  if (G.phase === 'bite' && G.wait) {
    G.wait.biteT += dt;
    G.bobber.dip = 1;
    if (G.wait.biteT > 0.95) {
      toast('😖 Too late — it spat the hook. Strike on the plunge!');
      sfx.escape(); G.phase = 'aim'; G.wait = null; G.bobber.dip = 0; afterCastResolved();
    }
  }
  if (G.phase === 'fight' && G.fight) {
    const F = G.fight;
    const steer = (G.keys.KeyA || G.keys.ArrowLeft ? -1 : 0) + (G.keys.KeyD || G.keys.ArrowRight ? 1 : 0);
    const reeling = !!(G.keys.Space || G.mouseDown);
    const result = tensionStep(F, { reeling, steer }, G.gear, F.sp, dt, rnd);
    F.x = 428 + F.dist * 452 + F.dir * 34;
    F.y = GEO.WATER_Y + 92 + F.depthY * 0.35 - Math.max(0, Math.sin(t * 3.4)) * 20;
    F.angle = -0.24 + Math.sin(t * 5.2) * 0.16 + F.dir * 0.14;
    if (reeling && (reelTick += dt) > 0.09) { reelTick = 0; sfx.reel(); }
    if (result === 'landed') landFish();
    else if (result !== 'fighting') loseFish(result);
  }
}

// ---------- actions ----------
function changeSpot(id) {
  if (id === G.spot || G.phase !== 'aim' || G.overlay) return;
  G.spot = id; G.stamina = Math.max(0, G.stamina - 6);
  toast(`📍 ${SPOTS.find((s) => s.id === id).name} — ${SPOTS.find((s) => s.id === id).note}`, 3);
  sfx.ui();
  if (G.stamina <= 0) { endDay(); return; }
  if (advanceClock(1)) endDay();
}
function cycleBait() {
  const ids = BAITS.map((b) => b.id);
  let i = ids.indexOf(G.bait);
  for (let n = 0; n < ids.length; n++) {
    i = (i + 1) % ids.length;
    if ((G.baits[ids[i]] || 0) > 0) break;
  }
  G.bait = ids[i];
  toast(`🪱 Bait: ${BAITS[i].name} ×${G.baits[G.bait] || 0} — ${BAITS[i].note}`);
  sfx.ui();
}
function pressAction() { // Space / mouse press, context by phase
  unlockAudio();
  if (G.overlay || G.frozen) return;
  if (G.phase === 'aim') { if (ensureBait()) { G.phase = 'charge'; G.charge = 0; G.chargeDir = 1; } }
  else if (G.phase === 'wait' || G.phase === 'bite') strike();
  else if (G.phase === 'caught') confirmCaught();
}
function releaseAction() {
  if (G.phase === 'charge' && !G.overlay) releaseCast();
}
function confirmCaught() {
  G.fight = null; G.phase = 'aim';
  afterCastResolved();
}
function handleButton(id) {
  unlockAudio(); sfx.ui();
  if (id === 'start') { G.overlay = null; toast('🎯 Aim with mouse/←→, hold SPACE to charge your cast!', 3.6); }
  else if (id === 'help') G.overlay = 'help';
  else if (id === 'close') G.overlay = null;
  else if (id === 'shop') G.overlay = 'shop';
  else if (id === 'codex') G.overlay = 'codex';
  else if (id === 'bait') cycleBait();
  else if (id.startsWith('spot:')) changeSpot(id.slice(5));
  else if (id.startsWith('buy-bait:')) { const r = buyItem(G, 'bait', id.slice(9)); toast(r.msg); r.ok ? sfx.coin() : sfx.deny(); }
  else if (id.startsWith('buy-gear:')) { const r = buyItem(G, 'gear', id.slice(9)); toast(r.msg); r.ok ? sfx.quest() : sfx.deny(); }
  else if (id === 'sell') {
    const total = sellCreel(G);
    toast(total ? `🪙 Sold the creel for ${total} coins! Fund ${G.banked}/${G.goal}c.` : 'Creel is empty — go catch something!');
    if (total) sfx.coin();
  }
  else if (id === 'keep') confirmCaught();
  else if (id === 'nextday') startNextDay();
  else if (id === 'restart') { const keepFrozen = G.frozen; resetGame(); G.frozen = keepFrozen; G.overlay = null; toast('🌅 A new week in Mistharbour. Tight lines!'); }
}

// ---------- input ----------
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * GEO.W / r.width, y: (e.clientY - r.top) * GEO.H / r.height };
}
canvas.addEventListener('mousemove', (e) => {
  G.mouse = canvasPos(e);
  if (G.phase === 'aim' && !G.overlay && G.mouse.x < GEO.PANEL_X)
    G.aimX = Math.max(0, Math.min(1, (G.mouse.x - 396) / 516));
});
canvas.addEventListener('mousedown', (e) => {
  const p = canvasPos(e); G.mouse = p; G.mouseDown = true;
  const b = buttonRects(G).find((r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  if (b) { handleButton(b.id); return; }
  if (p.x < GEO.PANEL_X && p.y < 660) pressAction();
});
window.addEventListener('mouseup', () => { G.mouseDown = false; releaseAction(); });
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  G.keys[e.code] = true;
  unlockAudio();
  if (e.code === 'Space' || e.code === 'Enter') {
    if (G.overlay === 'title') handleButton('start');
    else if (G.overlay === 'dayend') handleButton('nextday');
    else if (G.overlay === 'gameover') handleButton('restart');
    else pressAction();
  }
  else if (e.code.startsWith('Digit')) { const s = SPOTS[+e.code.slice(5) - 1]; if (s) changeSpot(s.id); }
  else if (e.code === 'KeyB' && !G.overlay) cycleBait();
  else if (e.code === 'KeyS') G.overlay = G.overlay === 'shop' ? null : 'shop';
  else if (e.code === 'KeyC') G.overlay = G.overlay === 'codex' ? null : 'codex';
  else if (e.code === 'KeyH') G.overlay = G.overlay === 'help' ? null : 'help';
  else if (e.code === 'KeyP') G.overlay = G.overlay === 'pause' ? null : 'pause';
  else if (e.code === 'KeyM') { setMuted(!isMuted()); toast(isMuted() ? '🔇 Sound off' : '🔊 Sound on'); }
  else if (e.code === 'KeyR' && G.overlay === 'pause') handleButton('restart');
  else if (e.code === 'Escape') G.overlay = null;
});
window.addEventListener('keyup', (e) => {
  G.keys[e.code] = false;
  if (e.code === 'Space') releaseAction();
});

// ---------- screenshot presets (?shot=1..4): real game states, frozen logic ----------
function seedLedger(entries, codexIds) {
  G.dayLog = entries.map(([id, kg]) => ({ sp: speciesById(id), kg, value: catchValue(speciesById(id), kg) }));
  G.creel = G.dayLog.slice(0, Math.max(0, entries.length - 1));
  G.totalCaught = entries.length + 14;
  for (const id of codexIds) G.codex[id] = { count: 2, best: speciesById(id).kg[1] * 0.7 };
}
function applyShot(n) {
  G.frozen = true; G.overlay = null;
  if (n === 1) { // cover: dusk fight, fish on the line, full ledger
    Object.assign(G, { day: 3, time: 'dusk', timeIdx: 2, weather: 'breeze', spot: 'channel',
      coins: 486, banked: 1120, stamina: 62, bait: 'shrimp',
      baits: { worm: 8, shrimp: 6, glow: 2, corn: 3 }, gear: { rod: 1, reel: 1, line: 1 } });
    seedLedger([['mackerel', 0.8], ['seabass', 3.1], ['perch', 0.6], ['salmon', 4.2], ['bream', 1.7]],
      ['minnow', 'perch', 'carp', 'mackerel', 'trout', 'seabass', 'salmon', 'bream', 'dace', 'herring', 'goby', 'pike', 'crab', 'cod']);
    G.quests = [
      { kind: 'species', speciesId: 'salmon', need: 1, got: 1, reward: 210, done: true, label: 'Land an Ember Salmon' },
      { kind: 'count', need: 6, got: 5, reward: 148, done: false, label: 'Land 6 fish today' },
      { kind: 'rarity', rarity: 3, need: 1, got: 1, reward: 220, done: true, label: 'Rare★★★+ fish' },
    ];
    const sp = speciesById('marlin');
    G.phase = 'fight';
    G.fight = { sp, kg: 14.6, value: catchValue(sp, 14.6), perfect: false, dist: 0.46, stamina: 0.44,
      tension: 0.68, dir: -1, surge: 0.8, surgeT: 1, x: 648, y: GEO.WATER_Y + 66, depthY: 52,
      size: 264, angle: -0.38, newSpecies: true };
    toast('🎣 EPIC Aurora Marlin on! Counter the surge — tension in the green!', 99);
  } else if (n === 2) { // dawn fog, the bite moment in Fog Bay
    Object.assign(G, { day: 2, time: 'dawn', timeIdx: 0, weather: 'fog', spot: 'fogbay',
      coins: 264, banked: 430, stamina: 84, bait: 'glow',
      baits: { worm: 9, shrimp: 2, glow: 4, corn: 2 }, gear: { rod: 1, reel: 0, line: 1 } });
    seedLedger([['trout', 1.2], ['bream', 1.9]], ['minnow', 'perch', 'trout', 'carp', 'bream']);
    G.phase = 'bite';
    G.bobber = { x: 676, depthY: 42, dip: 1 };
    G.wait = { sp: speciesById('koi'), depth: 1, t: 5, biteAt: 5, nibbles: 2, nibbleIdx: 2, biteT: 0.12 };
    toast('Fog Bay at dawn — the bobber plunges!', 99);
  } else if (n === 3) { // noon shop + codex + commissions
    Object.assign(G, { day: 4, time: 'noon', timeIdx: 1, weather: 'sun', spot: 'pier',
      coins: 724, banked: 1580, stamina: 71, bait: 'corn',
      baits: { worm: 6, shrimp: 4, glow: 3, corn: 5 }, gear: { rod: 1, reel: 2, line: 1 } });
    seedLedger([['carp', 2.4], ['mackerel', 0.9], ['crab', 0.7], ['seabass', 2.8]],
      ['minnow', 'perch', 'carp', 'catfish', 'trout', 'mackerel', 'bream', 'pike', 'seabass', 'crab', 'dace', 'herring', 'goby', 'ray']);
    G.phase = 'aim'; G.overlay = 'shop';
  } else if (n === 4) { // night settlement, rare best catch
    Object.assign(G, { day: 5, time: 'night', timeIdx: 3, weather: 'fog', spot: 'fogbay',
      coins: 912, banked: 1020, stamina: 18, bait: 'glow',
      baits: { worm: 4, shrimp: 3, glow: 2, corn: 1 }, gear: { rod: 2, reel: 2, line: 2 } });
    seedLedger([['eel', 1.1], ['squid', 1.6], ['koi', 2.9], ['catfish', 3.4], ['trout', 1.4], ['angler', 4.6]],
      ['minnow', 'perch', 'carp', 'catfish', 'trout', 'mackerel', 'bream', 'pike', 'seabass', 'eel', 'koi', 'squid']);
    G.phase = 'aim';
    G.settlement = settleDay(G);
    G.overlay = 'dayend';
    toast('What the day was worth.', 99);
  }
}
const shot = parseInt(params.get('shot') || '0', 10);
if (shot >= 1 && shot <= 4) { document.body.classList.add('shot'); applyShot(shot); }

if (params.get('test') === '1') {
  const lines = runSelfTests();
  const pre = document.createElement('pre');
  pre.id = 'testlog'; pre.textContent = lines.join('\n');
  document.body.appendChild(pre);
  document.title = lines[lines.length - 1];
  console.log(lines.join('\n'));
}

// ---------- main loop ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const t = now / 1000;
  update(dt, t);
  drawScene(ctx, G, t);
  drawSidePanel(ctx, G, t);
  drawFeatureStrip(ctx, G);
  drawFightHud(ctx, G, t);
  drawHint(ctx, G);
  drawToast(ctx, G);
  drawOverlays(ctx, G, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
