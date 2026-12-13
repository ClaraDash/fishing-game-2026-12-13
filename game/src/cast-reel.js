// cast-reel.js — the moment-to-moment fishing: which fish can bite, reading the bobber,
// and the tension fight. Pure logic (no DOM), so the self-test can drive it directly.

import { SPECIES } from './data-species.js';
import { timeById, weatherById } from './spots-weather.js';
import { baitById, GEAR } from './economy-quests.js';

// Weight of one species in the bite pool for this exact cast.
// Spot is a hard gate; time, weather, depth and bait bend the odds.
export function speciesWeight(sp, ctx) {
  if (!sp.spots.includes(ctx.spot)) return 0;
  let w = [0, 100, 46, 18, 6, 1.6][sp.rarity];
  w *= sp.times.includes(ctx.time) ? 1.9 : 0.22;
  w *= sp.weather.includes(ctx.weather) ? 1.7 : 0.45;
  w *= 1 - Math.min(0.75, Math.abs(sp.depth - ctx.depth) * 0.38);
  const bait = baitById(ctx.bait);
  if (sp.rarity >= 3) w *= bait.rare;
  if (ctx.bait === 'corn' && (sp.id === 'carp' || sp.id === 'koi')) w *= 3.2;
  if (ctx.bait === 'glow' && (ctx.time === 'night' || sp.depth === 2)) w *= 1.9;
  if (ctx.bait === 'shrimp' && sp.depth >= 1) w *= 1.5;
  w *= timeById(ctx.time).rare ** (sp.rarity - 1) * weatherById(ctx.weather).rare ** (sp.rarity - 1);
  return w;
}

export function pickSpecies(ctx, rnd) {
  const pool = SPECIES.map((sp) => [sp, speciesWeight(sp, ctx)]).filter(([, w]) => w > 0);
  const total = pool.reduce((s, [, w]) => s + w, 0);
  let r = rnd() * total;
  for (const [sp, w] of pool) { r -= w; if (r <= 0) return sp; }
  return pool[pool.length - 1][0];
}

// Seconds until the real bite; better conditions bite sooner. Nibbles come before it.
export function biteDelay(ctx, rnd) {
  const rate = timeById(ctx.time).bite * weatherById(ctx.weather).bite * baitById(ctx.bait).bite;
  return Math.max(1.6, (3.2 + rnd() * 4.5) / rate);
}
export function nibbleCount(rnd) { return 1 + Math.floor(rnd() * 3); } // fake dips to read

// Judging the strike: 'early' scares it, 'perfect' tires the fish, 'late' loses it.
export function judgeStrike(phase, sinceBite) {
  if (phase !== 'bite') return 'early';
  if (sinceBite < 0.28) return 'perfect';
  if (sinceBite < 0.95) return 'good';
  return 'late';
}

// One tick of the fight. F: {dist 0..1, stamina 0..1, tension 0..1.15, dir -1|0|1, surge}
// Input: {reeling, steer -1|0|1}. Gear powers come from the player's tiers.
// Returns 'landed' | 'snapped' | 'escaped' | 'fighting'.
export function tensionStep(F, input, gear, sp, dt, rnd) {
  const reelPow = GEAR.reel.tiers[gear.reel].power;
  const linePow = GEAR.line.tiers[gear.line].power;
  // The fish picks a direction and surges; counter-steering calms it.
  F.surgeT -= dt;
  if (F.surgeT <= 0) {
    F.dir = rnd() < 0.42 ? 0 : (rnd() < 0.5 ? -1 : 1);
    F.surge = 0.35 + rnd() * 0.65;
    F.surgeT = 0.7 + rnd() * 1.1;
  }
  const countered = input.steer !== 0 && input.steer === -F.dir;
  const withFish = input.steer !== 0 && input.steer === F.dir && F.dir !== 0;
  const pull = sp.fight * F.surge * (countered ? 0.45 : withFish ? 1.5 : 1);
  if (input.reeling) {
    F.tension += dt * (0.55 + pull * 0.85) / linePow;
    F.dist -= dt * 0.16 * reelPow * (1.15 - F.tension);
    F.stamina -= dt * (0.05 + F.tension * 0.11) * (countered ? 1.5 : 1);
  } else {
    F.tension -= dt * 0.85;
    F.dist += dt * 0.05 * pull;             // it takes line back while you rest
    F.stamina -= dt * 0.012;
  }
  F.tension = Math.max(0, Math.min(1.15, F.tension));
  F.dist = Math.max(0, Math.min(1.05, F.dist));
  F.stamina = Math.max(0, F.stamina);
  if (F.tension >= 1.0) return 'snapped';
  if (F.dist >= 1.0) return 'escaped';
  if (F.dist <= 0.02 || F.stamina <= 0) return 'landed';
  return 'fighting';
}

// Cast depth from where the bobber lands: near bank shallow, far cast deep.
export function castDepth(landingX, rodTier) {
  const reach = 0.62 + rodTier * 0.11;           // better rods reach deeper water
  const t = Math.max(0, Math.min(1, landingX / reach));
  return t < 0.36 ? 0 : t < 0.72 ? 1 : 2;
}
