// economy-quests.js — baits, gear tiers, the shop, daily commissions and day settlement.
// Coins come from selling the creel; gear changes cast reach, reel speed and line strength.

import { SPECIES, speciesById } from './data-species.js';

export const BAITS = [
  { id:'worm',    name:'Earthworm',    cn:'蚯蚓',     price:3,  bite:1.0,  rare:1.0,  note:'Reliable. Everything nibbles.' },
  { id:'shrimp',  name:'Harbour Shrimp',cn:'港虾',    price:9,  bite:1.25, rare:1.15, note:'Faster bites, better fish.' },
  { id:'glow',    name:'Glow Lure',    cn:'夜光拟饵', price:16, bite:1.1,  rare:1.8,  note:'Shines for night & deep rarities.' },
  { id:'corn',    name:'Golden Corn',  cn:'金玉米',   price:12, bite:1.35, rare:1.3,  note:'Carp and koi cannot resist.' },
];
export const baitById = (id) => BAITS.find((b) => b.id === id);

export const GEAR = {
  rod:  { label:'Rod',  cn:'鱼竿', tiers:[
    { name:'Bamboo Rod',   price:0,    power:1.0,  note:'Grandfather\'s bamboo.' },
    { name:'Cedar Rod',    price:180,  power:1.25, note:'Longer casts, deeper water.' },
    { name:'Carbon Rod',   price:520,  power:1.55, note:'Feather-light, far reach.' },
    { name:'Mistwood Rod', price:1200, power:1.9,  note:'Carved for the Leviathan.' } ] },
  reel: { label:'Reel', cn:'渔轮', tiers:[
    { name:'Wooden Reel',  price:0,    power:1.0,  note:'Creaks, but works.' },
    { name:'Brass Reel',   price:160,  power:1.3,  note:'Reels in 30% faster.' },
    { name:'Harbour Reel', price:480,  power:1.65, note:'Smooth under heavy load.' },
    { name:'Tide Reel',    price:1100, power:2.05, note:'Wins fights on its own. Almost.' } ] },
  line: { label:'Line', cn:'鱼线', tiers:[
    { name:'Hemp Line',    price:0,    power:1.0,  note:'Snaps if you bully it.' },
    { name:'Silk Line',    price:140,  power:1.35, note:'Forgiving tension ceiling.' },
    { name:'Steel Line',   price:440,  power:1.75, note:'Tuna-grade strength.' },
    { name:'Moonthread',   price:1000, power:2.2,  note:'Woven for legends.' } ] },
};

// Buy one bait pack (x5) or the next gear tier. Returns {ok, msg}; mutates state.
export function buyItem(G, kind, id) {
  if (kind === 'bait') {
    const b = baitById(id), cost = b.price * 5;
    if (G.coins < cost) return { ok:false, msg:`Need ${cost} coins for 5× ${b.name}.` };
    G.coins -= cost; G.baits[id] = (G.baits[id] || 0) + 5;
    return { ok:true, msg:`Bought 5× ${b.name} for ${cost} coins.` };
  }
  const tier = G.gear[kind] + 1, item = GEAR[kind].tiers[tier];
  if (!item) return { ok:false, msg:'Already the finest gear in the harbour.' };
  if (G.coins < item.price) return { ok:false, msg:`Need ${item.price} coins for ${item.name}.` };
  G.coins -= item.price; G.gear[kind] = tier;
  return { ok:true, msg:`Upgraded to ${item.name}!` };
}

// Sell everything in today's creel. Returns coins earned.
export function sellCreel(G) {
  const total = G.creel.reduce((s, c) => s + c.value, 0);
  G.coins += total; G.banked += total; G.creel = [];
  return total;
}

// Three commissions a day: a species, a count, a rarity. Rewards scale with the ask.
export function makeQuests(day, rnd) {
  const pool = SPECIES.filter((s) => s.rarity <= 3);
  const sp = pool[Math.floor(rnd() * pool.length)];
  const count = 3 + Math.floor(rnd() * 3) + Math.min(3, day - 1);
  const rar = day >= 4 ? 3 : 2;
  return [
    { kind:'species', speciesId:sp.id, need:1, got:0, reward:60 + sp.value, done:false,
      label:`Land a ${sp.name}` },
    { kind:'count', need:count, got:0, reward:40 + count * 18, done:false,
      label:`Land ${count} fish today` },
    { kind:'rarity', rarity:rar, need:1, got:0, reward:rar === 3 ? 220 : 110, done:false,
      label:`${rar === 3 ? 'Rare★★★' : 'Uncommon★★'}+ fish` },
  ];
}

// Feed one landed catch into the commissions; returns rewards paid out.
export function questProgress(G, sp) {
  let paid = 0;
  for (const q of G.quests) {
    if (q.done) continue;
    const hit = q.kind === 'count' || (q.kind === 'species' && q.speciesId === sp.id) ||
                (q.kind === 'rarity' && sp.rarity >= q.rarity);
    if (hit) { q.got++; if (q.got >= q.need) { q.done = true; paid += q.reward; } }
  }
  if (paid) { G.coins += paid; G.banked += paid; }
  return paid;
}

// End-of-day ledger: what the day was worth, best catch, commissions, festival fund.
export function settleDay(G) {
  const sold = sellCreel(G);
  const best = G.dayLog.reduce((a, c) => (!a || c.value > a.value ? c : a), null);
  return {
    day: G.day, caught: G.dayLog.length,
    dayValue: G.dayLog.reduce((s, c) => s + c.value, 0),
    sold, best, questsDone: G.quests.filter((q) => q.done).length,
    questReward: G.quests.filter((q) => q.done).reduce((s, q) => s + q.reward, 0),
    banked: G.banked, goal: G.goal,
  };
}
export { speciesById };
