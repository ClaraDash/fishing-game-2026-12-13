// render-scene.js — draws the harbour itself: sky, lighthouse, water, dock, angler,
// bent rod, line, bobber and the fish on the end of it. Canvas only, no image assets.

import { PALETTES } from './spots-weather.js';

export const GEO = { W: 1280, H: 720, PANEL_X: 952, WATER_Y: 428, ANGLER_X: 246, DOCK_Y: 512 };

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function text(c, s, x, y, size = 16, color = '#fff', align = 'left', weight = 600) {
  c.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = color;
  c.fillText(s, x, y);
}
// Deterministic scatter so reeds/stars/sparkles sit still between frames.
const hash = (i, salt = 0) => { const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); };

export function drawFish(c, sp, x, y, size, angle = 0, flip = 1, t = 0, silhouette = false) {
  c.save(); c.translate(x, y); c.rotate(angle); c.scale(flip, 1);
  const L = size, Hh = size * (sp.long ? 0.3 : sp.crab ? 0.55 : sp.squid ? 0.42 : 0.42);
  const wig = Math.sin(t * 9 + x * 0.02) * size * 0.06;
  if (sp.crab) {
    c.fillStyle = silhouette ? '#22303a' : sp.body;
    c.beginPath(); c.ellipse(0, 0, L * 0.42, Hh * 0.5, 0, 0, 7); c.fill();
    for (const s of [-1, 1]) {
      c.beginPath(); c.ellipse(s * L * 0.52, -Hh * 0.42 + wig * s, L * 0.17, Hh * 0.24, s * 0.6, 0, 7); c.fill();
      c.strokeStyle = silhouette ? '#22303a' : sp.fin; c.lineWidth = Math.max(2, size * 0.045);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(s * L * 0.3, Hh * 0.3); c.lineTo(s * L * (0.55 + i * 0.1), Hh * (0.55 + i * 0.12)); c.stroke(); }
    }
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * L * 0.13, -Hh * 0.52, size * 0.05, 0, 7); c.fill(); }
    c.fillStyle = '#1a242c'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * L * 0.13, -Hh * 0.52, size * 0.025, 0, 7); c.fill(); }
    c.restore(); return;
  }
  if (sp.squid) {
    c.fillStyle = silhouette ? '#22303a' : sp.body;
    c.beginPath(); c.moveTo(L * 0.5, 0); c.quadraticCurveTo(L * 0.1, -Hh * 0.75, -L * 0.28, -Hh * 0.3);
    c.quadraticCurveTo(-L * 0.42, 0, -L * 0.28, Hh * 0.3); c.quadraticCurveTo(L * 0.1, Hh * 0.75, L * 0.5, 0); c.fill();
    c.strokeStyle = silhouette ? '#22303a' : sp.fin; c.lineWidth = Math.max(2, size * 0.05); c.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const yy = -Hh * 0.3 + i * Hh * 0.15;
      c.beginPath(); c.moveTo(-L * 0.3, yy); c.quadraticCurveTo(-L * 0.55, yy + wig, -L * 0.72, yy * 1.7 + wig * 2); c.stroke(); }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.16, -Hh * 0.12, size * 0.07, 0, 7); c.fill();
    c.fillStyle = '#1a242c'; c.beginPath(); c.arc(L * 0.18, -Hh * 0.12, size * 0.035, 0, 7); c.fill();
    c.restore(); return;
  }
  // Tail fin, wagging.
  c.fillStyle = silhouette ? '#22303a' : sp.fin;
  c.beginPath(); c.moveTo(-L * 0.38, 0);
  c.quadraticCurveTo(-L * 0.62, -Hh * 0.62 + wig, -L * 0.66, -Hh * 0.55 + wig);
  c.quadraticCurveTo(-L * 0.56, 0, -L * 0.66, Hh * 0.55 + wig);
  c.quadraticCurveTo(-L * 0.62, Hh * 0.62 + wig, -L * 0.38, 0); c.fill();
  // Body.
  const grad = c.createLinearGradient(0, -Hh / 2, 0, Hh / 2);
  grad.addColorStop(0, silhouette ? '#22303a' : sp.body);
  grad.addColorStop(0.62, silhouette ? '#22303a' : sp.body);
  grad.addColorStop(1, silhouette ? '#1a2832' : sp.belly);
  c.fillStyle = grad;
  c.beginPath();
  c.moveTo(L * 0.52, 0);
  c.quadraticCurveTo(L * 0.28, -Hh * 0.58, -L * 0.12, -Hh * 0.46);
  c.quadraticCurveTo(-L * 0.42, -Hh * 0.3, -L * 0.44, 0);
  c.quadraticCurveTo(-L * 0.42, Hh * 0.3, -L * 0.12, Hh * 0.46);
  c.quadraticCurveTo(L * 0.28, Hh * 0.58, L * 0.52, 0);
  c.fill();
  if (!silhouette && sp.pattern === 'stripes') {
    c.save(); c.clip(); c.fillStyle = 'rgba(20,40,50,0.35)';
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(L * (0.26 - i * 0.17), 0, L * 0.045, Hh * 0.55, 0.25, 0, 7); c.fill(); }
    c.restore();
  }
  if (!silhouette && sp.pattern === 'spots') {
    c.save(); c.clip();
    for (let i = 0; i < 14; i++) {
      c.fillStyle = i % 3 ? 'rgba(30,45,40,0.4)' : 'rgba(255,255,255,0.5)';
      c.beginPath(); c.arc(L * (0.4 - hash(i, 3) * 0.8), (hash(i, 7) - 0.5) * Hh * 0.8, size * (0.02 + hash(i, 5) * 0.028), 0, 7); c.fill();
    }
    c.restore();
  }
  if (!silhouette && sp.pattern === 'glow') {
    c.save(); c.shadowColor = sp.fin; c.shadowBlur = size * 0.22;
    c.fillStyle = 'rgba(255,230,160,0.85)';
    for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(L * (0.34 - i * 0.14), Math.sin(i * 1.4) * Hh * 0.16, size * 0.03, 0, 7); c.fill(); }
    c.restore();
  }
  // Dorsal + pectoral fins.
  c.fillStyle = silhouette ? '#22303a' : sp.fin;
  c.beginPath(); c.moveTo(L * 0.12, -Hh * 0.44); c.quadraticCurveTo(-L * 0.05, -Hh * 0.95, -L * 0.3, -Hh * 0.4); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(L * 0.18, Hh * 0.18); c.quadraticCurveTo(L * 0.02, Hh * 0.62, -L * 0.1, Hh * 0.34); c.closePath(); c.fill();
  // Gill curve, eye, mouth.
  c.strokeStyle = 'rgba(15,30,38,0.45)'; c.lineWidth = Math.max(1.5, size * 0.022);
  c.beginPath(); c.arc(L * 0.3, 0, Hh * 0.4, -1.1, 1.1); c.stroke();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * 0.38, -Hh * 0.14, size * 0.04, 0, 7); c.fill();
  c.fillStyle = '#12202a'; c.beginPath(); c.arc(L * 0.4, -Hh * 0.14, size * 0.021, 0, 7); c.fill();
  c.strokeStyle = 'rgba(15,30,38,0.6)'; c.beginPath(); c.arc(L * 0.5, Hh * 0.06, size * 0.045, 0.4, 2.2); c.stroke();
  if (sp.whiskers && !silhouette) {
    c.strokeStyle = sp.belly; c.lineWidth = Math.max(1.5, size * 0.02);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(L * 0.48, s * Hh * 0.1);
      c.quadraticCurveTo(L * 0.68, s * Hh * 0.3, L * 0.8, s * Hh * 0.16 + wig); c.stroke(); }
  }
  if (sp.lure && !silhouette) {
    c.strokeStyle = sp.fin; c.lineWidth = Math.max(2, size * 0.03);
    c.beginPath(); c.moveTo(L * 0.3, -Hh * 0.42); c.quadraticCurveTo(L * 0.55, -Hh * 1.05, L * 0.72, -Hh * 0.8); c.stroke();
    c.save(); c.shadowColor = '#ffe9a0'; c.shadowBlur = size * 0.35; c.fillStyle = '#ffedb0';
    c.beginPath(); c.arc(L * 0.72, -Hh * 0.8, size * 0.07, 0, 7); c.fill(); c.restore();
  }
  c.restore();
}

function drawSky(c, G, t) {
  const p = PALETTES[G.time], W = GEO.PANEL_X;
  const g = c.createLinearGradient(0, 0, 0, GEO.WATER_Y);
  g.addColorStop(0, p.skyTop); g.addColorStop(0.55, p.skyMid); g.addColorStop(1, p.skyLow);
  c.fillStyle = g; c.fillRect(0, 0, W, GEO.WATER_Y + 2);
  if (G.time === 'night') {
    for (let i = 0; i < 90; i++) {
      c.fillStyle = `rgba(255,250,230,${0.35 + 0.6 * hash(i, 11) * (0.6 + 0.4 * Math.sin(t * 2 + i))})`;
      c.beginPath(); c.arc(hash(i, 12) * W, hash(i, 13) * 300, 0.8 + hash(i, 14) * 1.6, 0, 7); c.fill();
    }
  }
  // Sun or moon with halo.
  const sx = G.time === 'dawn' ? 700 : G.time === 'noon' ? 560 : G.time === 'dusk' ? 660 : 720;
  const sy = 60 + p.sunY * 560, sr = G.time === 'night' ? 30 : 42;
  const halo = c.createRadialGradient(sx, sy, sr * 0.4, sx, sy, sr * 4.2);
  halo.addColorStop(0, G.time === 'night' ? 'rgba(220,230,255,0.35)' : 'rgba(255,190,110,0.5)');
  halo.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = halo; c.fillRect(sx - sr * 4.2, sy - sr * 4.2, sr * 8.4, sr * 8.4);
  c.fillStyle = p.sun; c.beginPath(); c.arc(sx, sy, sr, 0, 7); c.fill();
  if (G.time === 'night') { c.fillStyle = 'rgba(180,190,205,0.5)';
    for (const [dx, dy, r] of [[-9, -6, 7], [10, 8, 5], [4, -14, 4]]) { c.beginPath(); c.arc(sx + dx, sy + dy, r, 0, 7); c.fill(); } }
  // Clouds drift; rain clouds darken.
  const cloudCol = G.weather === 'rain' ? 'rgba(70,80,95,0.85)' : G.time === 'night' ? 'rgba(30,42,66,0.8)' : 'rgba(255,244,230,0.82)';
  c.fillStyle = cloudCol;
  for (let i = 0; i < 7; i++) {
    const cx = ((hash(i, 21) * 1100 + t * (6 + i * 2)) % 1150) - 100, cy = 42 + hash(i, 22) * 130, s = 0.7 + hash(i, 23);
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 24]]) {
      c.beginPath(); c.ellipse(cx + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.55, 0, 0, 7); c.fill();
    }
  }
  // Birds at dawn/dusk.
  if (G.time === 'dawn' || G.time === 'dusk') {
    c.strokeStyle = 'rgba(30,34,52,0.75)'; c.lineWidth = 2.4; c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 170 + t * 26) % 1100) - 60, by = 90 + hash(i, 31) * 90 + Math.sin(t * 2 + i) * 6;
      const flap = Math.sin(t * 7 + i * 1.7) * 6;
      c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx - 4, by - 5, bx, by);
      c.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap); c.stroke();
    }
  }
  // Far + near hills, pine silhouettes.
  const ridge = (base, amp, col, salt) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(0, GEO.WATER_Y);
    for (let x = 0; x <= W; x += 24) c.lineTo(x, base - Math.abs(Math.sin(x * 0.004 + salt)) * amp - hash(x, salt) * 14);
    c.lineTo(W, GEO.WATER_Y); c.closePath(); c.fill();
  };
  ridge(GEO.WATER_Y - 46, 120, p.hillFar, 2);
  ridge(GEO.WATER_Y - 8, 74, p.hill, 5);
  c.fillStyle = p.hill;
  for (let i = 0; i < 26; i++) {
    const x = hash(i, 41) * W, y = GEO.WATER_Y - 30 - hash(i, 42) * 66, s = 12 + hash(i, 43) * 18;
    c.beginPath(); c.moveTo(x, y - s * 1.7); c.lineTo(x - s * 0.42, y); c.lineTo(x + s * 0.42, y); c.closePath(); c.fill();
  }
  drawLighthouse(c, G, t, p);
}

function drawLighthouse(c, G, t, p) {
  const x = 862, base = GEO.WATER_Y + 6;
  c.fillStyle = '#2c3440';
  c.beginPath(); c.moveTo(x - 62, base + 26); c.lineTo(x - 30, base - 16); c.lineTo(x + 34, base - 20); c.lineTo(x + 66, base + 26); c.closePath(); c.fill();
  // Tower with red bands.
  for (let i = 0; i < 5; i++) {
    c.fillStyle = i % 2 ? '#c94f42' : '#f2ead8';
    const y0 = base - 18 - i * 34, w0 = 30 - i * 2.2;
    c.beginPath(); c.moveTo(x - w0, y0); c.lineTo(x + w0, y0); c.lineTo(x + w0 - 2.2, y0 - 34); c.lineTo(x - w0 + 2.2, y0 - 34); c.closePath(); c.fill();
  }
  const topY = base - 18 - 5 * 34;
  c.fillStyle = '#26303c'; c.fillRect(x - 17, topY - 26, 34, 26);
  c.beginPath(); c.moveTo(x - 22, topY - 26); c.lineTo(x, topY - 46); c.lineTo(x + 22, topY - 26); c.closePath(); c.fill();
  const lit = G.time === 'night' || G.time === 'dusk' || G.weather === 'fog';
  c.save();
  if (lit) { c.shadowColor = '#ffe9a0'; c.shadowBlur = 34; }
  c.fillStyle = lit ? '#ffedb0' : '#b8c8d0';
  c.beginPath(); c.arc(x, topY - 13, 9, 0, 7); c.fill(); c.restore();
  if (lit) { // rotating beam
    const a = Math.sin(t * 0.55) * 0.5 + 2.75;
    const grad = c.createLinearGradient(x, topY - 13, x + Math.cos(a) * 430, topY - 13 + Math.sin(a) * 430);
    grad.addColorStop(0, 'rgba(255,236,170,0.4)'); grad.addColorStop(1, 'rgba(255,236,170,0)');
    c.fillStyle = grad; c.beginPath(); c.moveTo(x, topY - 13);
    c.lineTo(x + Math.cos(a - 0.09) * 430, topY - 13 + Math.sin(a - 0.09) * 430);
    c.lineTo(x + Math.cos(a + 0.09) * 430, topY - 13 + Math.sin(a + 0.09) * 430); c.closePath(); c.fill();
  }
  c.fillStyle = 'rgba(20,28,36,0.55)'; c.fillRect(x - 5, base - 66, 10, 20); // door
  void p;
}

function drawWater(c, G, t) {
  const p = PALETTES[G.time], W = GEO.PANEL_X, wy = GEO.WATER_Y;
  const g = c.createLinearGradient(0, wy, 0, GEO.H);
  g.addColorStop(0, p.waterTop); g.addColorStop(1, p.waterLow);
  c.fillStyle = g; c.fillRect(0, wy, W, GEO.H - wy);
  // Sun/moon glitter path.
  const sx = G.time === 'dawn' ? 700 : G.time === 'noon' ? 560 : G.time === 'dusk' ? 660 : 720;
  for (let i = 0; i < 70; i++) {
    const yy = wy + 8 + hash(i, 51) * (GEO.H - wy - 30);
    const spread = 26 + (yy - wy) * 0.55;
    const xx = sx + (hash(i, 52) - 0.5) * spread * 2 + Math.sin(t * 2.4 + i * 1.3) * 7;
    c.fillStyle = G.time === 'night' ? 'rgba(220,232,255,0.5)' : 'rgba(255,214,150,0.55)';
    c.beginPath(); c.ellipse(xx, yy, 5 + hash(i, 53) * 15 * ((yy - wy) / 280 + 0.3), 1.8, 0, 0, 7); c.fill();
  }
  // Wave strokes.
  c.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const yy = wy + 14 + hash(i, 61) * (GEO.H - wy - 44);
    const xx = ((hash(i, 62) * 1050 + t * (10 + hash(i, 63) * 16)) % 1060) - 50;
    const len = 22 + hash(i, 64) * 46;
    c.strokeStyle = `rgba(255,255,255,${0.1 + hash(i, 65) * 0.16})`;
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(xx, yy);
    c.quadraticCurveTo(xx + len / 2, yy - 3.5, xx + len, yy); c.stroke();
  }
  // Fish shadows cruising under the surface.
  for (const s of G.shadows) {
    const x = s.x + Math.sin(t * s.speed + s.ph) * 90;
    const y = wy + 46 + s.depth * 150 + Math.sin(t * 0.9 + s.ph) * 9;
    c.save(); c.globalAlpha = 0.22;
    drawFish(c, s.sp, x, y, s.size, Math.cos(t * s.speed + s.ph) * 0.12,
      Math.cos(t * s.speed + s.ph) >= 0 ? 1 : -1, t, true);
    c.restore();
  }
  // Rain rings / weather on the water.
  if (G.weather === 'rain') {
    c.strokeStyle = 'rgba(230,242,250,0.5)'; c.lineWidth = 1.6;
    for (let i = 0; i < 26; i++) {
      const x = hash(i, 71) * W, y = wy + 16 + hash(i, 72) * 240;
      const r = 3 + ((t * 26 + i * 7) % 15);
      c.globalAlpha = Math.max(0, 0.55 - r / 30);
      c.beginPath(); c.ellipse(x, y, r, r * 0.32, 0, 0, 7); c.stroke();
    }
    c.globalAlpha = 1;
  }
}

function drawReeds(c, G, t) {
  const wy = GEO.WATER_Y;
  const clusters = G.spot === 'reed' ? [8, 60, 118, 880, 918] : G.spot === 'fogbay' ? [14, 896, 930] : [10, 922];
  for (const cx of clusters) {
    for (let i = 0; i < 13; i++) {
      const x = cx + (hash(i, cx) - 0.5) * 56;
      const h = 74 + hash(i, cx + 1) * 92;
      const sway = Math.sin(t * 1.5 + i * 0.8 + cx) * (G.weather === 'breeze' || G.weather === 'rain' ? 9 : 4);
      c.strokeStyle = i % 3 ? '#4a6e42' : '#6a8a4e'; c.lineWidth = 3.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, wy + 66);
      c.quadraticCurveTo(x + sway * 0.4, wy + 66 - h * 0.6, x + sway, wy + 66 - h); c.stroke();
      if (i % 4 === 0) { c.fillStyle = '#7a5230';
        c.beginPath(); c.ellipse(x + sway, wy + 60 - h, 4.5, 13, sway * 0.02, 0, 7); c.fill(); }
    }
  }
  // Lily pads with one lotus in the shallows.
  if (G.spot === 'reed' || G.spot === 'fogbay') {
    for (let i = 0; i < 7; i++) {
      const x = 420 + hash(i, 81) * 430, y = wy + 120 + hash(i, 82) * 130;
      c.fillStyle = 'rgba(72,122,74,0.9)';
      c.beginPath(); c.ellipse(x, y, 20 + hash(i, 83) * 14, 7, 0.2, 0.5, 6.6); c.fill();
      if (i === 2) { c.fillStyle = '#f2a8c0';
        for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(x + k * 6, y - 8 - (2 - Math.abs(k)) * 3, 5, 9, k * 0.4, 0, 7); c.fill(); } }
    }
  }
}

function drawDockAndBoat(c, G, t) {
  const dy = GEO.DOCK_Y;
  // Small boat bobbing right of the dock.
  const bx = 806, by = GEO.WATER_Y + 104 + Math.sin(t * 1.3) * 4, tilt = Math.sin(t * 1.3 + 1) * 0.03;
  c.save(); c.translate(bx, by); c.rotate(tilt);
  c.fillStyle = '#7a4a2e';
  c.beginPath(); c.moveTo(-78, 0); c.lineTo(84, 0); c.lineTo(58, 34); c.lineTo(-52, 34); c.closePath(); c.fill();
  c.fillStyle = '#96603a'; c.fillRect(-82, -9, 170, 11);
  c.fillStyle = '#5e3a22'; c.fillRect(-40, 2, 74, 7);
  c.strokeStyle = '#4a2e1a'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(6, -6); c.lineTo(6, -74); c.stroke();
  c.fillStyle = 'rgba(246,238,220,0.92)';
  c.beginPath(); c.moveTo(10, -72); c.lineTo(10, -12); c.lineTo(52, -12); c.closePath(); c.fill();
  c.fillStyle = '#c94f42'; c.beginPath(); c.moveTo(6, -74); c.lineTo(34, -68); c.lineTo(6, -60); c.closePath(); c.fill();
  c.restore();
  // Dock planks + posts.
  c.fillStyle = '#6e4a2f';
  for (let i = 0; i < 9; i++) c.fillRect(0, dy + i * 0, 372, 0); // (kept simple below)
  const plank = c.createLinearGradient(0, dy, 0, dy + 26);
  plank.addColorStop(0, '#96683f'); plank.addColorStop(1, '#6e4a2f');
  c.fillStyle = plank; c.fillRect(0, dy, 378, 24);
  c.strokeStyle = 'rgba(46,28,14,0.65)'; c.lineWidth = 2;
  for (let x = 8; x < 378; x += 34) { c.beginPath(); c.moveTo(x, dy + 2); c.lineTo(x, dy + 22); c.stroke(); }
  c.beginPath(); c.moveTo(0, dy + 3); c.lineTo(378, dy + 3); c.stroke();
  c.fillStyle = '#54371f';
  for (const x of [26, 150, 268, 352]) { c.fillRect(x, dy + 20, 17, 118); }
  c.fillStyle = 'rgba(255,255,255,0.16)';
  for (const x of [26, 150, 268, 352]) c.fillRect(x, dy + 96, 17, 5);
  // Lantern post at the dock end.
  const lx = 356;
  c.fillStyle = '#3a2c20'; c.fillRect(lx, dy - 118, 8, 118);
  c.fillRect(lx - 4, dy - 128, 30, 7);
  const lit = G.time !== 'noon' || G.weather === 'fog';
  if (lit) {
    const halo = c.createRadialGradient(lx + 12, dy - 104, 4, lx + 12, dy - 104, 74);
    halo.addColorStop(0, 'rgba(255,214,140,0.55)'); halo.addColorStop(1, 'rgba(255,214,140,0)');
    c.fillStyle = halo; c.fillRect(lx - 62, dy - 178, 148, 148);
  }
  c.fillStyle = lit ? '#ffd98a' : '#c8d4da'; rr(c, lx + 2, dy - 118, 20, 27, 4); c.fill();
  c.strokeStyle = '#3a2c20'; c.lineWidth = 3; rr(c, lx + 2, dy - 118, 20, 27, 4); c.stroke();
  // Crate, bucket of caught fish, coiled rope.
  c.fillStyle = '#8a5f36'; c.fillRect(58, dy - 42, 56, 42);
  c.strokeStyle = '#5e3f22'; c.lineWidth = 3; c.strokeRect(58, dy - 42, 56, 42);
  c.beginPath(); c.moveTo(58, dy - 42); c.lineTo(114, dy); c.moveTo(114, dy - 42); c.lineTo(58, dy); c.stroke();
  c.fillStyle = '#7d8b94';
  c.beginPath(); c.moveTo(128, dy - 34); c.lineTo(168, dy - 34); c.lineTo(162, dy); c.lineTo(134, dy); c.closePath(); c.fill();
  c.fillStyle = '#5d6b73'; c.fillRect(126, dy - 38, 44, 7);
  if (G.creel.length) {
    const sp = G.creel[G.creel.length - 1].sp;
    drawFish(c, sp, 148, dy - 46, 52, -0.7, 1, t);
    if (G.creel.length > 1) drawFish(c, G.creel[0].sp, 138, dy - 42, 42, -1.9, -1, t);
  }
  c.strokeStyle = '#c9b088'; c.lineWidth = 5;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(306, dy - 4 - i * 4, 26 - i * 5, 7, 0, 0, 7); c.stroke(); }
}

// The angler + rod. Returns the rod tip; bend grows with line tension.
function drawAngler(c, G, t) {
  const x = GEO.ANGLER_X, feet = GEO.DOCK_Y;
  const fight = G.phase === 'fight';
  const tension = fight ? G.fight.tension : G.phase === 'bite' ? 0.45 : 0.08;
  const lean = fight ? tension * 16 : Math.sin(t * 1.1) * 2;
  const hipY = feet - 74, shY = feet - 128;
  c.save();
  // Legs + boots.
  c.strokeStyle = '#3c4a56'; c.lineWidth = 15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 4, hipY); c.lineTo(x - 16, feet - 8); c.stroke();
  c.beginPath(); c.moveTo(x + 8, hipY); c.lineTo(x + 26, feet - 8); c.stroke();
  c.fillStyle = '#2c2118';
  rr(c, x - 30, feet - 11, 30, 11, 4); c.fill(); rr(c, x + 14, feet - 11, 32, 11, 4); c.fill();
  // Coat (mustard raincoat) with belt and pocket.
  const coat = c.createLinearGradient(x, shY, x, hipY + 26);
  coat.addColorStop(0, '#e8a83c'); coat.addColorStop(1, '#c97e24');
  c.fillStyle = coat;
  c.beginPath();
  c.moveTo(x - 24 + lean * 0.4, shY);
  c.quadraticCurveTo(x + 26 + lean, shY + 6, x + 24 + lean * 0.5, hipY + 24);
  c.lineTo(x - 26, hipY + 24);
  c.quadraticCurveTo(x - 30, shY + 30, x - 24 + lean * 0.4, shY);
  c.fill();
  c.fillStyle = '#8a5a18'; c.fillRect(x - 25, hipY + 2, 50, 8);
  c.fillStyle = 'rgba(120,72,16,0.8)'; rr(c, x + 4, hipY + 14, 17, 14, 3); c.fill();
  // Scarf fluttering.
  c.strokeStyle = '#c94f42'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(x + 2 + lean * 0.6, shY + 8);
  c.quadraticCurveTo(x - 26, shY + 14 + Math.sin(t * 5) * 4, x - 44, shY + 30 + Math.sin(t * 5 + 1) * 7); c.stroke();
  // Head, hat, face.
  const hx = x + 4 + lean * 0.7, hy = shY - 24;
  c.fillStyle = '#f0c49a'; c.beginPath(); c.arc(hx, hy, 19, 0, 7); c.fill();
  c.fillStyle = '#5e4630'; c.beginPath(); c.arc(hx - 3, hy - 8, 18, Math.PI * 0.95, Math.PI * 1.95); c.fill(); // hair
  c.fillStyle = '#3f6e5e';
  c.beginPath(); c.ellipse(hx + 2, hy - 15, 30, 8, -0.08, 0, 7); c.fill();       // hat brim
  c.beginPath(); c.arc(hx + 2, hy - 16, 17, Math.PI, 0); c.fill();               // hat crown
  c.fillStyle = '#c94f42'; c.fillRect(hx - 15, hy - 20, 34, 5);
  c.fillStyle = '#26303c'; c.beginPath(); c.arc(hx + 10, hy - 1, 2.6, 0, 7); c.fill(); // eye
  c.strokeStyle = '#a86a44'; c.lineWidth = 2.4;
  c.beginPath(); c.arc(hx + 9, hy + 6, 6, 0.15, fight ? 2.6 : 1.7); c.stroke();  // mouth
  c.fillStyle = 'rgba(240,140,110,0.55)'; c.beginPath(); c.arc(hx + 14, hy + 5, 5, 0, 7); c.fill();
  // Arms to the rod grip.
  const gripX = x + 52 + lean, gripY = shY + 44;
  c.strokeStyle = '#d9962e'; c.lineWidth = 13;
  c.beginPath(); c.moveTo(x + 16 + lean * 0.6, shY + 16); c.quadraticCurveTo(x + 44, shY + 34, gripX, gripY); c.stroke();
  c.beginPath(); c.moveTo(x + 8 + lean * 0.6, shY + 24); c.quadraticCurveTo(x + 30, shY + 52, gripX - 14, gripY + 12); c.stroke();
  c.fillStyle = '#f0c49a';
  c.beginPath(); c.arc(gripX, gripY, 8, 0, 7); c.fill();
  c.beginPath(); c.arc(gripX - 14, gripY + 12, 8, 0, 7); c.fill();
  // Rod: quadratic curve bending toward the fish as tension rises.
  const rodLen = 300 + G.gear.rod * 26;
  const baseAngle = G.phase === 'charge' ? -0.95 - G.charge * 0.35
    : G.phase === 'aim' || G.phase === 'title' ? -0.72 : -0.62;
  const tipX = gripX + Math.cos(baseAngle) * rodLen - tension * 92;
  const tipY = gripY + Math.sin(baseAngle) * rodLen + tension * 118;
  const midX = gripX + Math.cos(baseAngle) * rodLen * 0.55;
  const midY = gripY + Math.sin(baseAngle) * rodLen * 0.55 + tension * 26;
  c.strokeStyle = '#5e4630'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(gripX - 26, gripY + 20); c.quadraticCurveTo(midX, midY, tipX, tipY); c.stroke();
  c.strokeStyle = '#8a6a44'; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(gripX, gripY); c.quadraticCurveTo(midX, midY, tipX, tipY); c.stroke();
  // Reel drum.
  c.fillStyle = '#b8a888'; c.beginPath(); c.arc(gripX - 8, gripY + 16, 11, 0, 7); c.fill();
  c.strokeStyle = '#6e5a3a'; c.lineWidth = 3; c.beginPath(); c.arc(gripX - 8, gripY + 16, 11, 0, 7); c.stroke();
  c.restore();
  return { x: tipX, y: tipY };
}

function drawLineAndBobber(c, G, t, tip) {
  const wy = GEO.WATER_Y;
  if (G.phase === 'aim' || G.phase === 'title' || G.phase === 'charge') {
    // Short dangling line with bait while aiming/charging.
    const sway = Math.sin(t * 2.2) * 8;
    c.strokeStyle = 'rgba(240,248,252,0.85)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo(tip.x + 14 + sway, tip.y + 52, tip.x + 6 + sway, tip.y + 96); c.stroke();
    drawBobber(c, tip.x + 6 + sway, tip.y + 100, 0);
    return;
  }
  if (G.phase === 'cast') { // bobber flying along its arc
    const b = G.castAnim;
    c.strokeStyle = 'rgba(240,248,252,0.8)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, b.y) - 60, b.x, b.y); c.stroke();
    drawBobber(c, b.x, b.y, 0);
    return;
  }
  if (G.phase === 'wait' || G.phase === 'bite') {
    const b = G.bobber;
    const bobY = wy + 118 + b.depthY + Math.sin(t * 2.6) * 3 + b.dip * 16;
    c.strokeStyle = 'rgba(240,248,252,0.9)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + b.x) / 2, Math.min(tip.y, bobY) + 46, b.x, bobY - 8); c.stroke();
    // Ripple rings; tight fast rings mean a real bite.
    const rings = G.phase === 'bite' ? 4 : 2;
    for (let i = 0; i < rings; i++) {
      const r = 10 + ((t * (G.phase === 'bite' ? 90 : 34) + i * 22) % 64);
      c.strokeStyle = G.phase === 'bite' ? 'rgba(255,220,140,0.85)' : 'rgba(255,255,255,0.45)';
      c.lineWidth = G.phase === 'bite' ? 3 : 2;
      c.globalAlpha = Math.max(0, 1 - r / 78);
      c.beginPath(); c.ellipse(b.x, bobY + 6, r, r * 0.3, 0, 0, 7); c.stroke();
    }
    c.globalAlpha = 1;
    drawBobber(c, b.x, bobY, b.dip);
    if (G.phase === 'bite') {
      const pop = 1 + Math.sin(t * 16) * 0.12;
      c.save(); c.translate(b.x + 30, bobY - 62); c.scale(pop, pop); c.rotate(0.16);
      c.fillStyle = '#ffc94d'; c.strokeStyle = '#7a4a10'; c.lineWidth = 3;
      rr(c, -17, -30, 34, 44, 9); c.fill(); c.stroke();
      text(c, '!', 0, 6, 38, '#5e3608', 'center', 900);
      c.restore();
      text(c, 'STRIKE!  Space / Click', b.x, bobY - 92, 25, '#ffe9a0', 'center', 900);
    } else if (b.dip > 0.25) {
      text(c, '…a nibble. Wait for the plunge.', b.x, bobY - 58, 19, 'rgba(255,255,255,0.92)', 'center', 700);
    }
    return;
  }
  if (G.phase === 'fight' || G.phase === 'caught') {
    const F = G.fight;
    const fx = F.x, fy = F.y;
    // Taut line, vibrating with tension.
    const vib = Math.sin(t * 46) * F.tension * 3;
    c.strokeStyle = F.tension > 0.82 ? 'rgba(255,120,100,0.95)' : 'rgba(245,250,252,0.95)';
    c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + fx) / 2, (tip.y + fy) / 2 - 18 + vib, fx, fy - F.size * 0.18); c.stroke();
    // Splash crown where the fish breaks the surface.
    drawSplash(c, fx, GEO.WATER_Y + 116 + F.depthY * 0.35, F.size * 0.9, t);
    const leap = Math.max(0, Math.sin(t * 3.4)) * 26;
    drawFish(c, F.sp, fx, fy - leap, F.size, F.angle, F.dir >= 0 ? 1 : -1, t);
    if (G.phase === 'fight' && F.dir !== 0) {
      const ax = fx + F.dir * (F.size * 0.72 + 26), ay = fy - leap - 8;
      c.fillStyle = '#ffc94d';
      c.beginPath();
      c.moveTo(ax + F.dir * 22, ay); c.lineTo(ax - F.dir * 8, ay - 15); c.lineTo(ax - F.dir * 8, ay + 15);
      c.closePath(); c.fill();
      text(c, F.dir < 0 ? 'D →' : '← A', ax, ay - 26, 20, '#ffe9a0', 'center', 900);
    }
  }
}

function drawBobber(c, x, y, dip) {
  c.save(); c.translate(x, y); c.rotate(dip * 0.5);
  c.fillStyle = '#f4f0e6'; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.fill();
  c.fillStyle = '#d94f3a'; c.beginPath(); c.arc(0, -2, 11, Math.PI, 0); c.fill();
  c.fillRect(-11, -4, 22, 4);
  c.strokeStyle = '#8a2e1e'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 11, 0, 7); c.stroke();
  c.strokeStyle = '#3a3a3a'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(0, -11); c.lineTo(0, -24); c.stroke();
  c.fillStyle = '#ffc94d'; c.beginPath(); c.arc(0, -27, 4.5, 0, 7); c.fill();
  c.restore();
}

export function drawSplash(c, x, y, scale, t) {
  c.save();
  for (let i = 0; i < 22; i++) {
    const ph = (t * 1.9 + hash(i, 91)) % 1;
    const ang = -Math.PI / 2 + (hash(i, 92) - 0.5) * 2.1;
    const dist = ph * scale * (0.5 + hash(i, 93) * 0.7);
    const px = x + Math.cos(ang) * dist;
    const py = y + Math.sin(ang) * dist * 0.72 + ph * ph * scale * 0.55;
    c.fillStyle = `rgba(240,250,255,${0.9 * (1 - ph)})`;
    c.beginPath(); c.arc(px, py, 2.4 + hash(i, 94) * 4.2 * (1 - ph * 0.5), 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const r = scale * 0.34 + ((t * 70 + i * 30) % (scale * 0.75));
    c.globalAlpha = Math.max(0, 0.8 - r / (scale * 1.25));
    c.beginPath(); c.ellipse(x, y + 8, r, r * 0.28, 0, 0, 7); c.stroke();
  }
  c.globalAlpha = 1; c.restore();
}

function drawWeatherFx(c, G, t) {
  if (G.weather === 'rain') {
    c.strokeStyle = 'rgba(205,228,245,0.55)'; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = (hash(i, 101) * 1050 + t * 190) % 1000 - 24;
      const y = (hash(i, 102) * 760 + t * 640) % 760 - 20;
      c.moveTo(x, y); c.lineTo(x - 7, y + 21);
    }
    c.stroke();
  }
  if (G.weather === 'fog' || G.spot === 'fogbay') {
    const strength = G.weather === 'fog' ? 0.5 : 0.24;
    for (let i = 0; i < 6; i++) {
      const y = 240 + i * 66 + Math.sin(t * 0.4 + i) * 10;
      const x = ((t * (9 + i * 4) + i * 260) % 1300) - 220;
      const grad = c.createRadialGradient(x, y, 10, x, y, 330);
      grad.addColorStop(0, `rgba(226,236,240,${strength})`);
      grad.addColorStop(1, 'rgba(226,236,240,0)');
      c.fillStyle = grad;
      c.save(); c.translate(x, y); c.scale(1, 0.24); c.translate(-x, -y);
      c.beginPath(); c.arc(x, y, 330, 0, 7); c.fill(); c.restore();
    }
  }
  if (G.weather === 'breeze') { // drifting leaves / petals
    for (let i = 0; i < 16; i++) {
      const x = (hash(i, 111) * 1000 + t * (46 + hash(i, 112) * 40)) % 1020 - 30;
      const y = 120 + hash(i, 113) * 380 + Math.sin(t * 2.6 + i * 2) * 17;
      c.save(); c.translate(x, y); c.rotate(t * 3 + i);
      c.fillStyle = i % 3 ? 'rgba(150,190,110,0.85)' : 'rgba(246,200,210,0.9)';
      c.beginPath(); c.ellipse(0, 0, 7, 3.6, 0, 0, 7); c.fill(); c.restore();
    }
  }
}

// Aim reticle + depth zones, and the charge meter while casting.
function drawAim(c, G, t) {
  if ((G.phase !== 'aim' && G.phase !== 'charge') || G.overlay) return;
  const wy = GEO.WATER_Y;
  const zones = [
    { x0: 396, x1: 548, label: 'SHALLOW', col: 'rgba(140,220,170,0.2)' },
    { x0: 548, x1: 726, label: 'MID', col: 'rgba(120,200,240,0.2)' },
    { x0: 726, x1: 918, label: 'DEEP', col: 'rgba(190,150,255,0.22)' },
  ];
  for (const z of zones) {
    c.fillStyle = z.col; rr(c, z.x0, wy + 84, z.x1 - z.x0 - 6, 128, 14); c.fill();
    text(c, z.label, (z.x0 + z.x1) / 2, wy + 112, 17, 'rgba(255,255,255,0.95)', 'center', 800);
  }
  const ax = 396 + G.aimX * 516, ay = wy + 150 + Math.sin(t * 3) * 4;
  c.strokeStyle = '#ffc94d'; c.lineWidth = 3.4;
  c.beginPath(); c.ellipse(ax, ay, 44, 15, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(ax, ay, 20 + Math.sin(t * 5) * 4, 8, 0, 0, 7); c.stroke();
  c.beginPath(); c.moveTo(ax - 58, ay); c.lineTo(ax - 30, ay); c.moveTo(ax + 30, ay); c.lineTo(ax + 58, ay); c.stroke();
  if (G.phase === 'charge') {
    const bx = 330, by = 250, bw = 330;
    c.fillStyle = 'rgba(12,22,32,0.82)'; rr(c, bx - 14, by - 42, bw + 28, 86, 14); c.fill();
    text(c, 'CAST POWER — release in the gold!', bx + bw / 2, by - 14, 19, '#ffe9a0', 'center', 800);
    c.fillStyle = '#2c3e4c'; rr(c, bx, by, bw, 24, 12); c.fill();
    const grad = c.createLinearGradient(bx, 0, bx + bw, 0);
    grad.addColorStop(0, '#5db9e8'); grad.addColorStop(0.62, '#7fd08a'); grad.addColorStop(0.85, '#ffc94d'); grad.addColorStop(1, '#e0654a');
    c.fillStyle = grad; rr(c, bx, by, bw * G.charge, 24, 12); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.fillRect(bx + bw * 0.78, by - 4, 3, 32); c.fillRect(bx + bw * 0.94, by - 4, 3, 32);
  }
}


// Festival lantern strings over the harbour: two sagging lines of glowing
// lanterns, lit brightest at dusk and night — the fund the ledger fills.
function drawLanternStrings(c, G, t) {
  const lit = G.time === 'dusk' || G.time === 'night' ? 1 : G.time === 'dawn' ? 0.55 : 0.3;
  const cols = ['#e0654a', '#ffc94d', '#3fae9c', '#e88ab0', '#5db9e8'];
  for (const [y0, sag, n, r] of [[118, 46, 9, 13], [168, 38, 7, 10]]) {
    c.strokeStyle = 'rgba(20,26,34,0.55)'; c.lineWidth = 2;
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, x = 24 + u * (GEO.PANEL_X - 48);
      const y = y0 + Math.sin(u * Math.PI) * sag;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, x = 24 + u * (GEO.PANEL_X - 48);
      const y = y0 + Math.sin(u * Math.PI) * sag + r + 4 + Math.sin(t * 1.6 + i * 1.7) * 2;
      const col = cols[i % cols.length];
      c.save();
      c.globalAlpha = 0.35 + 0.65 * lit;
      c.shadowColor = col; c.shadowBlur = 22 * lit;
      c.fillStyle = col;
      c.beginPath(); c.ellipse(x, y, r * 0.82, r, 0, 0, 7); c.fill();
      c.shadowBlur = 0;
      c.fillStyle = 'rgba(255,246,218,0.85)';
      c.beginPath(); c.ellipse(x, y, r * 0.34, r * 0.55, 0, 0, 7); c.fill();
      c.fillStyle = '#3a2c20'; c.fillRect(x - r * 0.4, y - r - 3, r * 0.8, 4);
      c.fillRect(x - 1, y + r, 2, 7);
      c.restore();
    }
  }
}

export function drawScene(c, G, t) {
  drawSky(c, G, t);
  drawLanternStrings(c, G, t);
  drawWater(c, G, t);
  drawAim(c, G, t);
  drawDockAndBoat(c, G, t);
  drawReeds(c, G, t);
  const tip = drawAngler(c, G, t);
  drawLineAndBobber(c, G, t, tip);
  // Particles (splash bursts, coin sparkles).
  for (const p of G.particles) {
    c.globalAlpha = Math.max(0, Math.min(1, p.life));
    c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  drawWeatherFx(c, G, t);
  // Soft vignette over the scene only.
  const v = c.createRadialGradient(476, 360, 330, 476, 360, 760);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,12,20,0.32)');
  c.fillStyle = v; c.fillRect(0, 0, GEO.PANEL_X, GEO.H);
}
