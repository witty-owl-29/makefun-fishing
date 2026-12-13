// fishing.js — the catch mechanics: which fish bites (spot, hour, weather,
// gear and event all move the odds), how the bite window works, and the
// tension fight where you read the fish instead of mashing.
import { SPECIES, RARITY_STYLE } from './fish-species.js';
import { dayPhase } from './gear-and-spots.js';
import { depthWeight, depthBiteScale } from './harbor-plus.js';

// Difficulty changes real numbers: bite window, fish strength, line limit.
export const DIFFICULTIES = {
  cozy: { id: 'cozy', name: 'Cozy', biteWindowMs: 1400, fightScale: 0.75, tensionLimit: 1.15, blurb: 'Gentle fish, forgiving line.' },
  angler: { id: 'angler', name: 'Angler', biteWindowMs: 950, fightScale: 1.0, tensionLimit: 1.0, blurb: 'The honest fight.' },
  legend: { id: 'legend', name: 'Legend Hunter', biteWindowMs: 620, fightScale: 1.35, tensionLimit: 0.88, blurb: 'Fast bites, furious fish, thin line.' },
};

export const MODES = {
  free: { id: 'free', name: 'Free Day', blurb: 'Fish the whole day, sell at the market.' },
  sprint: { id: 'sprint', name: 'Sprint 3:00', blurb: 'Most catches in three minutes wins.' },
  daily: { id: 'daily', name: 'Daily Challenge', blurb: 'Same seeded water for everyone today.' },
};

// Cast quality from where the power meter stopped: the sweet zone throws
// far into deep water where rare fish live; weak casts land in the shallows.
export function castQuality(power01) {
  if (power01 >= 0.78 && power01 <= 0.94) return { label: 'PERFECT CAST!', depth: 1.0, rareBonus: 12 };
  if (power01 > 0.94) return { label: 'Overcast!', depth: 0.8, rareBonus: 4 };
  if (power01 >= 0.55) return { label: 'Good cast', depth: 0.7, rareBonus: 5 };
  if (power01 >= 0.3) return { label: 'Short cast', depth: 0.4, rareBonus: 0 };
  return { label: 'Plop. Shallows.', depth: 0.15, rareBonus: -4 };
}

// Weighted species roll. Every input is a lever the player controls:
// spot pool, hour preference, weather, rod + bait rare bonus, cast depth,
// active event. Returns the species plus the weight roll for the card.
export function rollBitingFish({ spotId, hour, weather, rod, bait, cast, event, rng }) {
  const phase = dayPhase(hour);
  const pool = SPECIES.filter((s) => s.spots.includes(spotId));
  const rareShift = rod.rare + bait.rare + cast.rareBonus + weather.rareBonus + (event ? event.rareBonus : 0);
  const weighted = pool.map((s) => {
    let w = RARITY_STYLE[s.rarity].weight;
    if (s.rarity !== 'common') w *= 1 + rareShift / 55;
    if (s.rarity === 'legend') w *= 1 + rareShift / 40;
    if (s.hours.includes(phase)) w *= 2.1; else w *= 0.32;
    if (cast.depth < 0.45 && (s.rarity === 'epic' || s.rarity === 'legend')) w *= 0.25;
    w *= depthWeight(s); // chosen depth zone reshapes which species can bite
    return { species: s, w };
  });
  const total = weighted.reduce((sum, e) => sum + e.w, 0);
  let roll = rng() * total;
  let picked = weighted[weighted.length - 1].species;
  for (const entry of weighted) {
    roll -= entry.w;
    if (roll <= 0) { picked = entry.species; break; }
  }
  // weight: skewed toward the small end, events and depth push it up
  const skew = Math.pow(rng(), 1.7);
  let kg = picked.minKg + (picked.maxKg - picked.minKg) * skew;
  kg *= 0.85 + cast.depth * 0.35;
  if (event) kg *= 1 + event.weightBonus;
  kg = Math.round(kg * 100) / 100;
  return { species: picked, kg };
}

// Seconds until the bite: bait attraction, weather and spot activity.
export function biteDelaySeconds({ bait, weather, rng }) {
  const base = 2.2 + rng() * 3.6;
  return Math.max(0.9, (base / (bait.attract * weather.biteBonus)) * depthBiteScale());
}

// One step of the tension fight. The fish surges in readable waves: when it
// runs, holding the reel spikes tension toward a snap; when it tires,
// reeling gains line fast. Progress + tension both live in 0..~1.2.
export function stepFight(fight, dt, reeling, rod, difficulty) {
  const fish = fight.species;
  fight.time += dt;
  const surgeWave = Math.sin(fight.time * fight.surgeSpeed + fight.surgePhase);
  const surging = surgeWave > 0.35;
  fight.surging = surging;
  const strength = fish.fight * difficulty.fightScale * (0.55 + fight.kg / Math.max(2, fish.maxKg));
  const rodHelp = rod.power;
  if (reeling) {
    const gain = (surging ? 0.028 : 0.16) * rodHelp / (0.6 + strength);
    fight.progress += gain * dt * 2.2;
    fight.tension += (surging ? 0.62 : 0.16) * strength * dt / rodHelp;
  } else {
    fight.progress -= (surging ? 0.05 : 0.012) * strength * dt;
    fight.tension -= 0.55 * dt;
  }
  // a tired fish near the dock fights less
  if (fight.progress > 0.75) fight.tension -= 0.1 * dt;
  fight.progress = Math.max(0, Math.min(1.05, fight.progress));
  fight.tension = Math.max(0, fight.tension);
  if (fight.tension >= difficulty.tensionLimit) return 'snapped';
  if (fight.progress >= 1) return 'landed';
  if (fight.time > 45) return 'escaped';
  return 'fighting';
}

export function newFight(species, kg, rng) {
  return {
    species, kg, progress: 0.12, tension: 0.25, time: 0,
    surgeSpeed: 1.1 + species.fight * 1.5, surgePhase: rng() * Math.PI * 2, surging: false,
  };
}

// Sale value of one fish, with the night-market style event bonus applied.
export function fishValue(species, kg, event) {
  const base = species.price * (0.55 + kg * 0.75);
  const bonus = event ? 1 + event.priceBonus : 1;
  return Math.max(1, Math.round(base * bonus));
}

export function xpForCatch(species, kg, event, combo) {
  const comboBonus = 1 + Math.min(combo, 10) * 0.06;
  const eventBonus = event ? 1 + event.xpBonus : 1;
  return Math.round((species.xp + kg * 1.5) * comboBonus * eventBonus);
}

// Mulberry32 seeded RNG for the daily challenge and screenshot states.
export function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dailySeed(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
