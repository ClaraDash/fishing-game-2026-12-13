// spots-weather.js — four fishing spots, four times of day, four weathers.
// Spot + time + weather + cast depth + bait together decide the bite pool and odds.

export const SPOTS = [
  { id:'reed',    name:'Reed Shallows', cn:'芦苇浅滩', depthLabel:'Shallow · 0-2 m', note:'Carp, pike and moon koi hide in the reeds.', sky:0 },
  { id:'pier',    name:'Stone Pier',    cn:'石砌码头', depthLabel:'Mid · 2-5 m',     note:'Mackerel schools pass the lantern posts.', sky:1 },
  { id:'channel', name:'Deep Channel',  cn:'深水航道', depthLabel:'Deep · 5-12 m',   note:'Tuna and sturgeon run the shipping lane.', sky:2 },
  { id:'fogbay',  name:'Fog Bay',       cn:'雾湾',     depthLabel:'Mixed · 1-9 m',   note:'Something huge moves under the fog.', sky:3 },
];
export const spotById = (id) => SPOTS.find((s) => s.id === id);

export const TIMES = [
  { id:'dawn',  name:'Dawn',  cn:'黎明', icon:'◐', bite:1.25, rare:1.3 },
  { id:'noon',  name:'Noon',  cn:'正午', icon:'☀', bite:0.9,  rare:0.8 },
  { id:'dusk',  name:'Dusk',  cn:'黄昏', icon:'◑', bite:1.3,  rare:1.35 },
  { id:'night', name:'Night', cn:'夜晚', icon:'☾', bite:1.0,  rare:1.6 },
];
export const WEATHERS = [
  { id:'sun',    name:'Clear',  cn:'晴',   icon:'☀', bite:1.0,  rare:0.9 },
  { id:'breeze', name:'Breeze', cn:'微风', icon:'≋', bite:1.15, rare:1.0 },
  { id:'rain',   name:'Rain',   cn:'雨',   icon:'☂', bite:1.2,  rare:1.15 },
  { id:'fog',    name:'Fog',    cn:'雾',   icon:'☁', bite:0.95, rare:1.7 },
];
export const timeById = (id) => TIMES.find((t) => t.id === id);
export const weatherById = (id) => WEATHERS.find((w) => w.id === id);

// Sky / water palettes per time of day, used by the scene renderer.
export const PALETTES = {
  dawn:  { skyTop:'#3a4a7a', skyMid:'#c97a6a', skyLow:'#f2b879', sun:'#ffd9a0', sunY:0.34, waterTop:'#5a7a8e', waterLow:'#2e4a5e', hill:'#4a5570', hillFar:'#6a7494' },
  noon:  { skyTop:'#4a90c9', skyMid:'#8ec9e8', skyLow:'#d8f0f8', sun:'#fff3c4', sunY:0.14, waterTop:'#4e94b0', waterLow:'#25607e', hill:'#5a7a68', hillFar:'#8aa894' },
  dusk:  { skyTop:'#2e2a5e', skyMid:'#a84a6e', skyLow:'#f28a4a', sun:'#ffb35c', sunY:0.4,  waterTop:'#6e5a7e', waterLow:'#2a2e52', hill:'#3a3358', hillFar:'#5e5278' },
  night: { skyTop:'#0a1226', skyMid:'#16264a', skyLow:'#2a4066', sun:'#f4ecd8', sunY:0.16, waterTop:'#1e3a52', waterLow:'#0c1c2e', hill:'#141e30', hillFar:'#22304a' },
};

// Weather drifts every few casts; fog clings to Fog Bay, rain follows breeze.
export function nextWeather(cur, spotId, rnd) {
  const r = rnd();
  if (spotId === 'fogbay' && r < 0.45) return 'fog';
  if (cur === 'sun') return r < 0.55 ? 'sun' : r < 0.85 ? 'breeze' : 'fog';
  if (cur === 'breeze') return r < 0.4 ? 'breeze' : r < 0.65 ? 'sun' : r < 0.9 ? 'rain' : 'fog';
  if (cur === 'rain') return r < 0.45 ? 'rain' : r < 0.75 ? 'breeze' : 'fog';
  return r < 0.4 ? 'fog' : r < 0.7 ? 'breeze' : 'sun';
}
