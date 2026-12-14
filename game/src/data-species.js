// data-species.js — the 24 fish of Mistharbour, their rarity, value, habitat and looks.
// Every species names the spots, times of day and weather it favours, so where and when
// you cast (and which bait you spend) genuinely changes what can bite.

export const RARITY = [
  null,
  { label: 'Common',    color: '#b8c4c9', stars: '★' },
  { label: 'Uncommon',  color: '#7fd08a', stars: '★★' },
  { label: 'Rare',      color: '#5db9e8', stars: '★★★' },
  { label: 'Epic',      color: '#c792ea', stars: '★★★★' },
  { label: 'Legendary', color: '#ffc94d', stars: '★★★★★' },
];

// depth: 0 shallow bank, 1 mid water, 2 deep channel. fight: how hard it pulls (0..1).
// body/belly/fin drive the drawn fish; pattern: 'plain' | 'stripes' | 'spots' | 'glow'.
export const SPECIES = [
  { id:'minnow',   name:'Silver Minnow',   cn:'银鲦',   rarity:1, value:6,   kg:[0.05,0.3],  spots:['reed','pier'],          times:['dawn','noon','dusk'], weather:['sun','breeze','rain','fog'], depth:0, fight:0.08, body:'#cfd8dc', belly:'#f4f7f8', fin:'#90a4ae', pattern:'plain' },
  { id:'perch',    name:'Reed Perch',      cn:'芦鲈',   rarity:1, value:14,  kg:[0.2,0.9],   spots:['reed','pier'],          times:['dawn','noon','dusk'], weather:['sun','breeze'],             depth:0, fight:0.18, body:'#8fae5a', belly:'#e8e4b8', fin:'#c96f2e', pattern:'stripes' },
  { id:'carp',     name:'Golden Carp',     cn:'金鲤',   rarity:2, value:38,  kg:[0.8,3.2],   spots:['reed','fogbay'],        times:['noon','dusk'],        weather:['sun','breeze','rain'],      depth:1, fight:0.34, body:'#e0a83c', belly:'#f7dd9a', fin:'#b97a1e', pattern:'spots' },
  { id:'catfish',  name:'Mud Catfish',     cn:'泥鲶',   rarity:2, value:44,  kg:[1.0,4.5],   spots:['reed','channel'],       times:['dusk','night'],       weather:['rain','fog'],               depth:2, fight:0.42, body:'#5d6b73', belly:'#c9cfc4', fin:'#3e4a50', pattern:'plain', whiskers:true },
  { id:'trout',    name:'Mist Trout',      cn:'雾鳟',   rarity:2, value:52,  kg:[0.5,2.0],   spots:['pier','fogbay'],        times:['dawn','dusk'],        weather:['fog','breeze'],             depth:1, fight:0.38, body:'#7fa8b8', belly:'#f2e3d5', fin:'#d98a68', pattern:'spots' },
  { id:'mackerel', name:'Harbour Mackerel',cn:'港鲭',   rarity:1, value:18,  kg:[0.3,1.1],   spots:['pier','channel'],       times:['dawn','noon'],        weather:['sun','breeze'],             depth:1, fight:0.24, body:'#4e7d96', belly:'#e6eef2', fin:'#2e5468', pattern:'stripes' },
  { id:'bream',    name:'Lantern Bream',   cn:'灯鲷',   rarity:2, value:48,  kg:[0.6,2.4],   spots:['pier','fogbay'],        times:['dusk','night'],       weather:['fog','sun'],                depth:1, fight:0.3,  body:'#c9a24b', belly:'#f4e2ae', fin:'#8a6a24', pattern:'plain', glow:true },
  { id:'pike',     name:'Reed Pike',       cn:'芦梭',   rarity:3, value:95,  kg:[1.5,5.5],   spots:['reed','fogbay'],        times:['dawn','dusk'],        weather:['breeze','fog'],             depth:1, fight:0.55, body:'#6b8f4e', belly:'#e3e8c8', fin:'#47632f', pattern:'spots', long:true },
  { id:'seabass',  name:'Stone Seabass',   cn:'石鲈',   rarity:3, value:110, kg:[1.2,4.8],   spots:['pier','channel'],       times:['dawn','noon','dusk'], weather:['breeze','rain'],            depth:2, fight:0.58, body:'#8b9aa5', belly:'#eef2f4', fin:'#5a6a74', pattern:'stripes' },
  { id:'eel',      name:'Glass Eel',       cn:'玻璃鳗', rarity:3, value:130, kg:[0.4,1.6],   spots:['channel','fogbay'],     times:['night'],              weather:['fog','rain'],               depth:2, fight:0.5,  body:'#a8c8c0', belly:'#e8f4ee', fin:'#6f9a8e', pattern:'glow', long:true },
  { id:'sturgeon', name:'Old Sturgeon',    cn:'老鲟',   rarity:4, value:260, kg:[6,18],      spots:['channel'],              times:['noon','dusk','night'],weather:['rain','breeze'],            depth:2, fight:0.78, body:'#6e6257', belly:'#d8cbb4', fin:'#4a4038', pattern:'spots', long:true },
  { id:'koi',      name:'Moon Koi',        cn:'月锦鲤', rarity:4, value:320, kg:[1.0,3.5],   spots:['reed','fogbay'],        times:['night','dawn'],       weather:['fog','sun'],                depth:0, fight:0.62, body:'#f2ede2', belly:'#ffffff', fin:'#e0654a', pattern:'spots', glow:true },
  { id:'tuna',     name:'Channel Tuna',    cn:'航道金枪',rarity:4, value:340, kg:[8,26],      spots:['channel'],              times:['noon','dawn'],        weather:['sun','breeze'],             depth:2, fight:0.85, body:'#33566e', belly:'#dfe9ee', fin:'#c9a227', pattern:'stripes' },
  { id:'angler',   name:'Lantern Angler',  cn:'提灯鱼', rarity:4, value:380, kg:[2,7],       spots:['channel','fogbay'],     times:['night'],              weather:['fog'],                      depth:2, fight:0.7,  body:'#4a4458', belly:'#8a8296', fin:'#322e40', pattern:'glow', lure:true },
  { id:'salmon',   name:'Ember Salmon',    cn:'余烬鲑', rarity:3, value:150, kg:[2,6],       spots:['pier','channel'],       times:['dawn','dusk'],        weather:['rain','breeze'],            depth:1, fight:0.66, body:'#c96a4a', belly:'#f4d9c4', fin:'#8a3e26', pattern:'spots' },
  { id:'crab',     name:'Tide Crab',       cn:'潮蟹',   rarity:2, value:40,  kg:[0.3,1.2],   spots:['pier','reed'],          times:['noon','dusk','night'],weather:['sun','rain'],               depth:0, fight:0.22, body:'#c2543a', belly:'#e8a888', fin:'#8a3424', pattern:'plain', crab:true },
  { id:'squid',    name:'Ink Squid',       cn:'墨乌贼', rarity:3, value:120, kg:[0.5,2.2],   spots:['channel','pier'],       times:['night','dusk'],       weather:['fog','rain'],               depth:2, fight:0.48, body:'#9a7ab8', belly:'#e2d4f2', fin:'#6a4e8a', pattern:'spots', squid:true },
  { id:'leviathan',name:'Mist Leviathan',  cn:'雾海巨兽',rarity:5, value:1500,kg:[20,48],     spots:['fogbay','channel'],     times:['night','dawn'],       weather:['fog'],                      depth:2, fight:0.97, body:'#3d5a6e', belly:'#b8d4de', fin:'#ffc94d', pattern:'glow', long:true },
  { id:'dace',     name:'Dawn Dace',       cn:'晨鲦',   rarity:1, value:10,  kg:[0.1,0.6],   spots:['reed','fogbay'],         times:['dawn','dusk'],        weather:['sun','fog','breeze'],       depth:0, fight:0.12, body:'#e8b04b', belly:'#fdf3d8', fin:'#c97e2e', pattern:'plain' },
  { id:'herring',  name:'Brine Herring',   cn:'盐鲱',   rarity:1, value:16,  kg:[0.2,0.8],   spots:['pier','channel'],        times:['noon','dusk','night'],weather:['breeze','rain'],            depth:1, fight:0.2,  body:'#7fb3c8', belly:'#eef6f8', fin:'#4e7d96', pattern:'stripes' },
  { id:'goby',     name:'Coral Goby',      cn:'珊瑚虾虎',rarity:2, value:58,  kg:[0.3,1.4],   spots:['pier','reed'],           times:['noon','dusk'],        weather:['sun','breeze'],             depth:0, fight:0.3,  body:'#e0654a', belly:'#f9dcc8', fin:'#a83e26', pattern:'spots' },
  { id:'ray',      name:'Storm Ray',       cn:'风暴鳐', rarity:3, value:165, kg:[3,11],      spots:['channel','fogbay'],      times:['dusk','night','dawn'],weather:['rain','breeze'],            depth:2, fight:0.72, body:'#5a6e8a', belly:'#d4dee8', fin:'#ffc94d', pattern:'spots', long:true },
  { id:'cod',      name:'Velvet Cod',      cn:'丝绒鳕', rarity:3, value:140, kg:[1.8,7],     spots:['channel','pier'],        times:['night','dawn','noon'],weather:['fog','rain','breeze'],      depth:2, fight:0.6,  body:'#8a5a7a', belly:'#e8d4e2', fin:'#5e3a52', pattern:'spots' },
  { id:'marlin',   name:'Aurora Marlin',   cn:'极光旗鱼',rarity:4, value:420, kg:[9,30],      spots:['channel','fogbay'],      times:['dawn','dusk'],        weather:['breeze','sun','fog'],       depth:2, fight:0.9,  body:'#2e8a9a', belly:'#e2f2ee', fin:'#e0654a', pattern:'stripes', long:true, glow:true },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

// Weight inside the species range, skewed small; value scales with weight and rarity.
export function rollWeight(sp, rnd) {
  const t = Math.pow(rnd(), 1.6);
  return +(sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t).toFixed(2);
}
export function catchValue(sp, kg) {
  const mid = (sp.kg[0] + sp.kg[1]) / 2;
  return Math.max(2, Math.round(sp.value * (0.55 + 0.75 * (kg / mid))));
}
