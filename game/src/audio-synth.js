// audio-synth.js — every sound is synthesized with WebAudio: water, cast, bite, reel, coin.
// The context is created on the first user gesture, so the console stays warning-free.

let ctx = null, master = null, muted = false, ambienceOn = false;

export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    startAmbience();
  } catch { ctx = null; }
}
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, filterFreq, delay = 0, type = 'lowpass') {
  if (!ctx || muted) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, (ctx.sampleRate * dur) | 0);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = filterFreq;
  const g = ctx.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master); src.start(t);
}

// Gentle looping water: filtered noise breathing on a slow LFO.
function startAmbience() {
  if (!ctx || ambienceOn) return; ambienceOn = true;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 480;
  const g = ctx.createGain(); g.gain.value = 0.1;
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 0.14; lg.gain.value = 0.045;
  lfo.connect(lg); lg.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  cast()    { noise(0.45, 0.12, 1800, 0, 'bandpass'); tone(620, 0.4, 'sine', 0.05, 240); },
  plop()    { tone(320, 0.18, 'sine', 0.22, 90); noise(0.2, 0.1, 900); },
  nibble()  { tone(880, 0.07, 'triangle', 0.1); },
  bite()    { tone(1180, 0.12, 'square', 0.12); tone(1560, 0.16, 'square', 0.12, null, 0.1); noise(0.3, 0.16, 1200); },
  hook()    { tone(440, 0.2, 'triangle', 0.2, 880); noise(0.35, 0.18, 1000); },
  reel()    { tone(1400 + Math.random() * 300, 0.04, 'square', 0.035); },
  splash()  { noise(0.4, 0.2, 800); },
  landed(rarity = 1) {
    const base = [523, 587, 659, 784, 880, 1046];
    const n = 3 + rarity;
    for (let i = 0; i < n; i++) tone(base[i % base.length] * (i >= base.length ? 2 : 1), 0.34, 'triangle', 0.18, null, i * 0.11);
    noise(0.5, 0.14, 700);
  },
  snap()    { noise(0.12, 0.3, 3200, 0, 'highpass'); tone(220, 0.4, 'sawtooth', 0.1, 70, 0.05); },
  escape()  { tone(500, 0.5, 'sine', 0.14, 160); noise(0.4, 0.12, 600, 0.1); },
  coin()    { tone(1320, 0.09, 'square', 0.1); tone(1760, 0.22, 'square', 0.1, null, 0.08); },
  quest()   { [784, 988, 1175].forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, null, i * 0.12)); },
  ui()      { tone(700, 0.06, 'triangle', 0.08); },
  deny()    { tone(200, 0.18, 'square', 0.09, 150); },
  thunder() { noise(1.1, 0.16, 220); },
};
