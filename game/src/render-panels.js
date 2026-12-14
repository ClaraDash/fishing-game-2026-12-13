// render-panels.js — the ledger side of the game: right-hand panel (catch count, today's
// value, coins, stamina, commissions, log), bottom controls, and every overlay screen
// (title, shop, codex, day settlement, help, pause, caught card, ending).

import { GEO, rr, text, drawFish, drawSplash } from './render-scene.js';
import { SPECIES, RARITY } from './data-species.js';
import { SPOTS, spotById, timeById, weatherById } from './spots-weather.js';
import { BAITS, GEAR, baitById } from './economy-quests.js';

const INK = '#eef4f2', DIM = '#9fb4b8', GOLD = '#ffc94d', TEAL = '#3fae9c';

function panelBox(c, x, y, w, h, fill = 'rgba(16,30,40,0.92)') {
  c.fillStyle = fill; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(140,190,200,0.35)'; c.lineWidth = 1.6; rr(c, x, y, w, h, 14); c.stroke();
}
function bar(c, x, y, w, h, frac, color, back = 'rgba(255,255,255,0.14)') {
  c.fillStyle = back; rr(c, x, y, w, h, h / 2); c.fill();
  if (frac > 0) { c.fillStyle = color; rr(c, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2); c.fill(); }
}

// All clickable rectangles for the current screen; main.js hit-tests the same list.
export function buttonRects(G) {
  const B = [];
  const add = (id, x, y, w, h, label) => B.push({ id, x, y, w, h, label });
  if (G.overlay === 'title') { add('start', 316, 470, 320, 62, '🎣  Start fishing'); add('help', 316, 544, 320, 46, 'How to play'); return B; }
  if (G.overlay === 'shop') {
    BAITS.forEach((b, i) => add('buy-bait:' + b.id, 486, 166 + i * 74, 118, 44, 'Buy ×5'));
    ['rod', 'reel', 'line'].forEach((k, i) => add('buy-gear:' + k, 486, 503 + i * 56, 118, 42, 'Upgrade'));
    add('sell', 652, 258, 184, 40, 'Sell creel');
    add('close', 636, 632, 180, 44, 'Back to water');
    return B;
  }
  if (G.overlay === 'codex' || G.overlay === 'help' || G.overlay === 'pause') {
    add('close', 376, 616, 200, 50, G.overlay === 'pause' ? 'Resume' : 'Close');
    if (G.overlay === 'pause') add('restart', 596, 616, 200, 50, 'Restart week');
    return B;
  }
  if (G.overlay === 'dayend') { add('nextday', 376, 592, 200, 54, G.day >= 7 ? 'See the ending' : 'Start next day'); return B; }
  if (G.overlay === 'gameover') { add('restart', 376, 560, 200, 54, 'Fish another week'); return B; }
  if (G.phase === 'caught') { add('keep', 366, 520, 220, 54, 'Into the creel ✓'); return B; }
  if (G.phase !== 'aim') return B; // fight/bite HUD owns the bottom of the screen
  // In-game bottom bar.
  SPOTS.forEach((s, i) => add('spot:' + s.id, 14 + i * 132, 668, 126, 42, s.name));
  add('bait', 548, 668, 128, 42, 'Bait');
  add('shop', 682, 668, 84, 42, '🛒 Shop');
  add('codex', 772, 668, 92, 42, '📖 Codex');
  add('help', 870, 668, 72, 42, '? Help');
  return B;
}

function drawButtons(c, G) {
  for (const b of buttonRects(G)) {
    if (b.h <= 0) continue;
    const hot = G.mouse.x >= b.x && G.mouse.x <= b.x + b.w && G.mouse.y >= b.y && G.mouse.y <= b.y + b.h;
    const active = b.id === 'spot:' + G.spot;
    c.fillStyle = active ? '#2e7d6e' : hot ? '#33566b' : 'rgba(18,34,46,0.88)';
    rr(c, b.x, b.y, b.w, b.h, 11); c.fill();
    c.strokeStyle = active ? GOLD : 'rgba(150,200,210,0.5)'; c.lineWidth = active ? 2.6 : 1.6;
    rr(c, b.x, b.y, b.w, b.h, 11); c.stroke();
    let label = b.label;
    if (b.id === 'bait') label = `🪱 ${baitById(G.bait).name.split(' ').pop()} ×${G.baits[G.bait] || 0}`;
    text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 6, b.w < 100 ? 16 : 17, active ? '#fff6da' : INK, 'center', 750);
  }
}

export function drawSidePanel(c, G, t) {
  const x = GEO.PANEL_X;
  const grad = c.createLinearGradient(x, 0, GEO.W, 0);
  grad.addColorStop(0, '#12222f'); grad.addColorStop(1, '#0c1824');
  c.fillStyle = grad; c.fillRect(x, 0, GEO.W - x, GEO.H);
  c.fillStyle = GOLD; c.fillRect(x, 0, 3, GEO.H);
  const px = x + 20, pw = GEO.W - x - 40;
  text(c, '雾港渔账', px, 40, 27, GOLD, 'left', 900);
  text(c, 'MISTHARBOUR LEDGER', px + 118, 40, 15, DIM, 'left', 800);
  // Day / time / weather / spot.
  panelBox(c, px, 54, pw, 86);
  text(c, `Day ${G.day} / 7`, px + 14, 86, 24, INK, 'left', 850);
  text(c, `${timeById(G.time).icon} ${timeById(G.time).name}`, px + pw - 14, 86, 21, '#ffe9a0', 'right', 800);
  text(c, `${weatherById(G.weather).icon} ${weatherById(G.weather).name}`, px + 14, 118, 18, DIM, 'left', 700);
  text(c, `📍 ${spotById(G.spot).name}`, px + pw - 14, 118, 18, DIM, 'right', 700);
  // The numbers the bounty asks for: counted catch + what today is worth.
  panelBox(c, px, 150, pw, 118, 'rgba(24,44,52,0.95)');
  text(c, '🐟 Caught today', px + 14, 182, 18, DIM, 'left', 700);
  text(c, String(G.dayLog.length), px + pw - 14, 190, 38, INK, 'right', 900);
  text(c, '🧺 Creel value', px + 14, 222, 18, DIM, 'left', 700);
  text(c, `${G.creel.reduce((s, f) => s + f.value, 0)}c`, px + pw - 14, 226, 27, GOLD, 'right', 900);
  text(c, `🪙 Coins ${G.coins}`, px + 14, 254, 19, INK, 'left', 800);
  text(c, `Total ${G.totalCaught} fish`, px + pw - 14, 254, 16, DIM, 'right', 700);
  // Festival fund goal + stamina.
  text(c, `🏮 Festival fund  ${G.banked} / ${G.goal}c`, px, 294, 17, INK, 'left', 750);
  bar(c, px, 304, pw, 13, G.banked / G.goal, GOLD);
  text(c, '⚡ Stamina', px, 342, 17, INK, 'left', 750);
  text(c, `${Math.ceil(G.stamina)}`, px + pw, 342, 17, DIM, 'right', 700);
  bar(c, px, 350, pw, 13, G.stamina / 100, G.stamina > 30 ? TEAL : '#e0654a');
  // Bait + gear line.
  text(c, `🪱 ${baitById(G.bait).name} ×${G.baits[G.bait] || 0}   [B]`, px, 390, 17, INK, 'left', 700);
  text(c, `🎣 ${GEAR.rod.tiers[G.gear.rod].name} · ${GEAR.reel.tiers[G.gear.reel].name}`, px, 414, 15, DIM, 'left', 650);
  text(c, `🧵 ${GEAR.line.tiers[G.gear.line].name} · Codex ${Object.keys(G.codex).length}/${SPECIES.length}`, px, 436, 15, DIM, 'left', 650);
  // Commissions.
  text(c, '📜 Today\'s commissions', px, 468, 18, GOLD, 'left', 850);
  G.quests.forEach((q, i) => {
    const y = 492 + i * 30;
    text(c, q.done ? '✅' : '▢', px, y, 17, INK, 'left', 700);
    text(c, q.label, px + 28, y, 16, q.done ? DIM : INK, 'left', 650);
    text(c, q.done ? `+${q.reward}c` : `${q.got}/${q.need} · ${q.reward}c`, px + pw, y, 15, q.done ? TEAL : DIM, 'right', 700);
  });
  // Today's log — the day's worth, line by line.
  text(c, '📒 Today\'s log', px, 596, 18, GOLD, 'left', 850);
  const rows = G.dayLog.slice(-4);
  if (!rows.length) text(c, 'Nothing yet — cast a line!', px, 622, 16, DIM, 'left', 600);
  rows.forEach((f, i) => {
    const y = 622 + i * 24;
    c.fillStyle = RARITY[f.sp.rarity].color;
    c.beginPath(); c.arc(px + 7, y - 5, 5, 0, 7); c.fill();
    text(c, `${f.sp.name}`, px + 20, y, 16, INK, 'left', 650);
    text(c, `${f.kg}kg · ${f.value}c`, px + pw, y, 16, GOLD, 'right', 750);
  });
  void t;
}

// Big tension meter + fish stamina during the fight; charge/aim hints otherwise.
export function drawFightHud(c, G, t) {
  if (G.phase !== 'fight') return;
  const F = G.fight, bx = 196, bw = 560, by = 596;
  panelBox(c, bx - 18, by - 64, bw + 36, 118, 'rgba(10,20,30,0.88)');
  text(c, `🎣 ${RARITY[F.sp.rarity].stars} ${F.sp.name} ${F.kg}kg`, bx, by - 34, 20, RARITY[F.sp.rarity].color, 'left', 850);
  text(c, F.dir < 0 ? '◀ surging left — hold D' : F.dir > 0 ? 'surging right — hold A ▶' : 'steady… reel!', bx + bw, by - 34, 18, INK, 'right', 750);
  // Tension: green safe zone, red snap zone.
  text(c, 'LINE TENSION', bx, by - 8, 14, DIM, 'left', 800);
  c.fillStyle = 'rgba(255,255,255,0.14)'; rr(c, bx, by, bw, 22, 11); c.fill();
  c.fillStyle = 'rgba(127,208,138,0.5)'; c.fillRect(bx + bw * 0.3, by, bw * 0.42, 22);
  c.fillStyle = 'rgba(224,101,74,0.55)'; c.fillRect(bx + bw * 0.86, by, bw * 0.14, 22);
  const grad = c.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, '#5db9e8'); grad.addColorStop(0.55, '#7fd08a'); grad.addColorStop(0.85, '#ffc94d'); grad.addColorStop(1, '#e0654a');
  c.fillStyle = grad; rr(c, bx, by, Math.max(22, bw * Math.min(1, F.tension)), 22, 11); c.fill();
  if (F.tension > 0.84) text(c, '⚠ EASE OFF!', bx + bw / 2, by + 17, 17, '#fff', 'center', 900);
  text(c, 'FISH STAMINA', bx, by + 42, 14, DIM, 'left', 800);
  bar(c, bx + 128, by + 30, bw - 128, 14, F.stamina, '#c792ea');
  text(c, 'Hold SPACE / mouse to reel · release to rest the line · A/D counter the surge',
    bx + bw / 2, by + 66 - 22 + 22, 15, DIM, 'center', 650);
  void t;
}

export function drawToast(c, G) {
  if (!G.toast || G.toastT <= 0) return;
  const a = Math.min(1, G.toastT);
  c.save(); c.globalAlpha = a;
  c.font = '800 24px "Segoe UI", system-ui, sans-serif';
  const w = c.measureText(G.toast).width + 52;
  panelBox(c, 476 - w / 2, 26, w, 52, 'rgba(10,22,32,0.9)');
  text(c, G.toast, 476, 61, 24, '#ffe9a0', 'center', 850);
  c.restore();
}


// System-numbers strip: the whole game's scope in one glanceable bar (species,
// spots, baits, gear tiers, commissions, days, goal), always on during play.
export function drawFeatureStrip(c, G) {
  if (G.overlay) return;
  const label = `${SPECIES.length} species · ${SPOTS.length} spots · ${BAITS.length} baits · 12 gear tiers · 3 commissions/day · 7 days · ${G.goal}c goal`;
  c.font = '800 18px "Segoe UI", system-ui, sans-serif';
  const w = c.measureText(label).width + 44;
  panelBox(c, 476 - w / 2, 86, w, 36, 'rgba(10,22,32,0.82)');
  text(c, label, 476, 110, 18, '#ffe9a0', 'center', 800);
}

export function drawHint(c, G) {
  if (G.overlay) return;
  const hints = {
    aim: '←→ / mouse aim the cast · hold SPACE or mouse, release to cast · 1-4 change spot',
    charge: 'Release in the gold zone for a deep cast!',
    cast: '…',
    wait: 'Watch the bobber: little dips are nibbles — strike only on the plunge!',
    bite: 'NOW! Space / click to strike!',
    fight: '',
    caught: '',
  };
  const h = hints[G.phase];
  if (h) {
    c.fillStyle = 'rgba(10,20,30,0.72)'; rr(c, 476 - 330, 622, 660, 36, 12); c.fill();
    text(c, h, 476, 646, 17, INK, 'center', 700);
  }
}

function overlayShade(c) { c.fillStyle = 'rgba(6,14,22,0.55)'; c.fillRect(0, 0, GEO.PANEL_X, GEO.H); }

function drawTitle(c, G, t) {
  overlayShade(c);
  panelBox(c, 156, 92, 640, 560, 'rgba(12,26,38,0.94)');
  text(c, '雾港渔账', 476, 176, 62, GOLD, 'center', 900);
  text(c, 'MISTHARBOUR LEDGER', 476, 216, 27, INK, 'center', 850);
  text(c, '7 days · 4 spots · 24 species · 3 commissions a day · 2,400c festival fund.', 476, 258, 20, '#ffe9a0', 'center', 750);
  const lines = [
    '🎯 Aim the cast — shallow, mid or deep water holds different fish.',
    '👀 Read the bobber: nibbles tease, the plunge is the bite. Strike fast!',
    '🎣 Fight with tension: reel in the green, ease off before the line snaps,',
    '     and steer A/D against every surge.',
    `🌦️ Spot, time, weather and bait change what bites — ${SPECIES.length} species to log.`,
    '🛒 Sell the creel, finish commissions, upgrade rod, reel and line.',
  ];
  lines.forEach((l, i) => text(c, l, 216, 306 + i * 32, 18.5, INK, 'left', 600));
  // A moon koi leaping beside the title.
  drawFish(c, SPECIES[11], 688, 168 + Math.sin(t * 2.2) * 5, 104, -0.35, 1, t);
  void G;
}

function drawShop(c, G, t) {
  overlayShade(c);
  panelBox(c, 66, 52, 820, 640, 'rgba(12,26,38,0.96)');
  text(c, '🛒 Harbour Shop', 100, 104, 32, GOLD, 'left', 900);
  text(c, `🪙 ${G.coins} coins`, 852, 104, 24, INK, 'right', 850);
  text(c, 'BAIT — spent each cast, shapes what bites', 100, 140, 17, DIM, 'left', 800);
  BAITS.forEach((b, i) => {
    const y = 156 + i * 74;
    panelBox(c, 96, y, 520, 64, G.bait === b.id ? 'rgba(38,84,74,0.95)' : 'rgba(24,44,56,0.9)');
    text(c, `${b.name} ${b.cn}`, 114, y + 28, 20, INK, 'left', 800);
    text(c, `have ×${G.baits[b.id] || 0}`, 472, y + 28, 17, GOLD, 'right', 750);
    text(c, b.note, 114, y + 52, 15.5, DIM, 'left', 600);
    text(c, `${b.price * 5}c`, 472, y + 52, 16, GOLD, 'right', 750);
  });
  text(c, 'GEAR — cast farther, reel faster, hold stronger', 100, 486, 17, DIM, 'left', 800);
  ['rod', 'reel', 'line'].forEach((k, i) => {
    const y = 500 + i * 56, tier = G.gear[k], cur = GEAR[k].tiers[tier], nxt = GEAR[k].tiers[tier + 1];
    panelBox(c, 96, y, 520, 48, 'rgba(24,44,56,0.9)');
    text(c, `${GEAR[k].label}: ${cur.name}`, 114, y + 31, 18, INK, 'left', 800);
    text(c, nxt ? `→ ${nxt.name} · ${nxt.price}c` : '★ finest in harbour', 472, y + 31, 16, nxt ? GOLD : TEAL, 'right', 750);
  });
  // Right column: sell the creel + today's worth + mini codex.
  panelBox(c, 636, 140, 216, 168, 'rgba(24,44,56,0.9)');
  text(c, '🧺 Creel', 652, 172, 20, INK, 'left', 850);
  text(c, `${G.creel.length} fish · ${G.creel.reduce((s, f) => s + f.value, 0)}c`, 652, 202, 19, GOLD, 'left', 800);
  text(c, `Today: ${G.dayLog.length} caught · ${G.dayLog.reduce((s, f) => s + f.value, 0)}c`, 652, 230, 16, DIM, 'left', 650);
  text(c, `Fund ${G.banked}/${G.goal}c`, 652, 248, 16, DIM, 'left', 650);
  bar(c, 652, 240, 184, 0, G.banked / G.goal, GOLD);
  text(c, '📖 Codex', 636, 344, 20, GOLD, 'left', 850);
  text(c, `${Object.keys(G.codex).length}/${SPECIES.length} species`, 852, 344, 16, DIM, 'right', 700);
  SPECIES.forEach((sp, i) => {
    const cx = 664 + (i % 6) * 38, cy = 374 + Math.floor(i / 6) * 42;
    const known = G.codex[sp.id];
    c.fillStyle = known ? 'rgba(38,84,74,0.8)' : 'rgba(255,255,255,0.07)';
    rr(c, cx - 17, cy - 17, 34, 34, 8); c.fill();
    drawFish(c, sp, cx, cy, 28, 0, 1, t, !known);
  });
  text(c, 'Commissions today', 636, 548, 17, GOLD, 'left', 800);
  G.quests.forEach((q, i) =>
    text(c, `${q.done ? '✅' : '▢'} ${q.label} ${q.got}/${q.need}`, 636, 572 + i * 22, 14.5, q.done ? DIM : INK, 'left', 600));
}

function drawCodex(c, G, t) {
  overlayShade(c);
  panelBox(c, 56, 40, 840, 640, 'rgba(12,26,38,0.96)');
  text(c, '📖 Fish Codex', 92, 92, 32, GOLD, 'left', 900);
  text(c, `${Object.keys(G.codex).length} / ${SPECIES.length} species landed`, 860, 92, 20, DIM, 'right', 750);
  SPECIES.forEach((sp, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 84 + col * 272, y = 108 + row * 68;
    const known = G.codex[sp.id];
    panelBox(c, x, y, 258, 60, known ? 'rgba(24,48,58,0.95)' : 'rgba(20,34,44,0.85)');
    drawFish(c, sp, x + 52, y + 30, 76, 0, 1, t, !known);
    text(c, known ? sp.name : '？？？', x + 104, y + 26, 17, known ? INK : DIM, 'left', 800);
    text(c, known ? `${RARITY[sp.rarity].stars} ${RARITY[sp.rarity].label}` : 'not yet landed',
      x + 104, y + 46, 14.5, RARITY[sp.rarity].color, 'left', 700);
    if (known) text(c, `best ${known.best}kg ×${known.count}`, x + 248, y + 26, 13, DIM, 'right', 650);
  });
}

function drawCaught(c, G, t) {
  const F = G.fight, sp = F.sp;
  panelBox(c, 256, 150, 440, 420, 'rgba(12,26,38,0.95)');
  text(c, F.perfect ? '✨ PERFECT STRIKE!' : '🎣 LANDED!', 476, 206, 30, GOLD, 'center', 900);
  drawSplash(c, 476, 352, 130, t);
  drawFish(c, sp, 476, 308 + Math.sin(t * 2.4) * 6, Math.min(300, 130 + F.kg * 9), -0.14, 1, t);
  text(c, `${sp.name} ${sp.cn}`, 476, 404, 27, INK, 'center', 900);
  text(c, `${RARITY[sp.rarity].stars} ${RARITY[sp.rarity].label}`, 476, 434, 19, RARITY[sp.rarity].color, 'center', 800);
  text(c, `${F.kg} kg   ·   worth ${F.value} coins`, 476, 466, 21, GOLD, 'center', 850);
  if (F.newSpecies) text(c, '📖 New species for the codex!', 476, 496, 18, TEAL, 'center', 800);
}

function drawDayEnd(c, G, t) {
  overlayShade(c);
  const s = G.settlement;
  panelBox(c, 216, 92, 520, 560, 'rgba(12,26,38,0.96)');
  text(c, `🌙 Day ${s.day} — the ledger`, 476, 156, 32, GOLD, 'center', 900);
  const rows = [
    ['🐟 Fish landed', String(s.caught)],
    ['🧺 Day\'s catch worth', `${s.dayValue}c`],
    ['🪙 Sold at the harbour', `${s.sold}c`],
    ['📜 Commissions done', `${s.questsDone}/3  (+${s.questReward}c)`],
    ['🏮 Festival fund', `${s.banked} / ${s.goal}c`],
  ];
  rows.forEach(([k, v], i) => {
    const y = 212 + i * 44;
    text(c, k, 268, y, 20, DIM, 'left', 700);
    text(c, v, 684, y, 21, INK, 'right', 850);
  });
  bar(c, 268, 436, 416, 15, s.banked / s.goal, GOLD);
  if (s.best) {
    text(c, '⭐ Best catch of the day', 476, 486, 18, DIM, 'center', 750);
    drawFish(c, s.best.sp, 372, 544, 104, -0.1, 1, t);
    text(c, `${s.best.sp.name} · ${s.best.kg}kg · ${s.best.value}c`, 448, 552, 19, INK, 'left', 800);
  }
}

function drawGameOver(c, G, t) {
  overlayShade(c);
  panelBox(c, 196, 110, 560, 510, 'rgba(12,26,38,0.96)');
  const won = G.banked >= G.goal;
  text(c, won ? '🏮 The festival lights!' : '🌫️ The fog closes in…', 476, 186, 36, won ? GOLD : INK, 'center', 900);
  text(c, won ? 'Your ledger filled the fund. Lanterns rise over Mistharbour!'
              : `The fund reached ${G.banked} of ${G.goal} coins. The harbour believes in you.`,
    476, 232, 19, DIM, 'center', 650);
  const rows = [
    ['🐟 Fish landed all week', String(G.totalCaught)],
    ['📖 Species in the codex', `${Object.keys(G.codex).length} / ${SPECIES.length}`],
    ['🏮 Festival fund', `${G.banked} / ${G.goal}c`],
    ['🪙 Coins in pocket', String(G.coins)],
  ];
  rows.forEach(([k, v], i) => {
    const y = 292 + i * 42;
    text(c, k, 264, y, 20, DIM, 'left', 700);
    text(c, v, 688, y, 21, INK, 'right', 850);
  });
  drawSplash(c, 476, 512, 110, t);
  drawFish(c, SPECIES[17], 476, 482 + Math.sin(t * 2) * 6, 220, -0.2, 1, t);
}

function drawHelp(c, G) {
  overlayShade(c);
  panelBox(c, 146, 64, 660, 600, 'rgba(12,26,38,0.96)');
  text(c, '🎣 How to fish Mistharbour', 476, 122, 30, GOLD, 'center', 900);
  const lines = [
    ['Aim & cast', 'Mouse / ←→ choose shallow·mid·deep, hold SPACE, release in the gold.'],
    ['Read the bite', 'Small dips are nibbles. Strike (SPACE/click) only on the plunge —'],
    ['', 'too early scares it, too late and it spits the hook.'],
    ['The fight', 'Hold SPACE/mouse to reel. Keep tension in the green; red snaps'],
    ['', 'the line, slack lets it escape. Steer A/D against its surge.'],
    ['Spots 1-4', 'Reed Shallows · Stone Pier · Deep Channel · Fog Bay. Moving'],
    ['', 'costs stamina and a slice of the day.'],
    ['Time & weather', 'Dawn/dusk bite best; fog and night hide the rarest fish.'],
    ['Bait [B]', 'Worm, shrimp, glow lure, golden corn — each bends the odds.'],
    ['Shop [S] · Codex [C]', 'Sell the creel, buy bait, upgrade rod / reel / line.'],
    ['Goal', 'Bank 2,400 coins in 7 days for the Lantern Festival.'],
    ['Keys', 'P pause · M mute · H help · R restart (on pause screen)'],
  ];
  lines.forEach(([k, v], i) => {
    const y = 172 + i * 36;
    text(c, k, 196, y, 18, GOLD, 'left', 800);
    text(c, v, 396, y, 17.5, INK, 'left', 600);
  });
  void G;
}

export function drawOverlays(c, G, t) {
  if (G.overlay === 'title') drawTitle(c, G, t);
  else if (G.overlay === 'shop') drawShop(c, G, t);
  else if (G.overlay === 'codex') drawCodex(c, G, t);
  else if (G.overlay === 'dayend') drawDayEnd(c, G, t);
  else if (G.overlay === 'gameover') drawGameOver(c, G, t);
  else if (G.overlay === 'help') drawHelp(c, G);
  else if (G.overlay === 'pause') {
    overlayShade(c);
    panelBox(c, 306, 240, 340, 230, 'rgba(12,26,38,0.95)');
    text(c, '⏸ Paused', 476, 316, 36, GOLD, 'center', 900);
    text(c, 'The tide waits for no one… except now.', 476, 356, 17, DIM, 'center', 650);
  }
  if (G.phase === 'caught' && !G.overlay) drawCaught(c, G, t);
  drawButtons(c, G);
}
