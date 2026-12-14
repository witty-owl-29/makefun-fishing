// trophy-tide.js — v3 layer for Tidewhistle Bay: the water takes the frame.
// Adds Trophy Tide Cove, six vivid hero species, champion gear, four quests,
// the Trophy Tide + Comet Rain events, a Sonar Wager you stake gold on, and
// a Trophy Wall that medals your biggest fish of every rarity.
import { SPECIES } from './fish-species.js';
import { RODS, BAITS, SPOTS } from './gear-and-spots.js';
import { QUESTS, EVENTS } from './quests-and-events.js';

// ---------- new spot (11 total): bright open water, built for big leaps ----------
SPOTS.push(
  { id: 'trophy-tide-cove', name: 'Trophy Tide Cove', unlockLevel: 5, weatherLean: 'sunny', props: 'lagoon',
    sky: ['#4db8e8', '#e8fbff'], water: 0x14a8c8, deep: 0x0b6e96, sand: 0xf2e2b0, grass: 0x3f9a5e, fog: 0xcfeef8,
    blurb: 'Wide bright water where trophy fish leap clear of the surface.' });

// ---------- six vivid hero species (54 total), colours that read at 300px ----------
const HERO_FISH = [
  ['gilded-sunfish', 'Gilded Sunfish', 'epic', 0xff8a1e, 0xfff0c8, 0xd93a6a, 'spots', 2.2, 8.6, 210, 0.92, 66, 'mid', ['trophy-tide-cove', 'kelp-harbor'], ['day', 'dusk']],
  ['scarlet-arowana', 'Scarlet Arowana', 'epic', 0xe8262e, 0xffd8c8, 0xffb821, 'band', 1.8, 7.2, 240, 0.98, 72, 'mid', ['trophy-tide-cove', 'ember-falls'], ['dawn', 'day']],
  ['emerald-gar', 'Emerald Gar', 'rare', 0x0e9a5a, 0xd8ffd8, 0x0b5e3a, 'stripes', 1.4, 6.4, 96, 0.82, 34, 'deep', ['trophy-tide-cove', 'misty-marsh'], ['day']],
  ['violet-stingray', 'Violet Stingray', 'epic', 0x7a2ee8, 0xe8d8ff, 0xffd23a, 'spots', 3.2, 13.5, 280, 1.05, 84, 'deep', ['trophy-tide-cove', 'starfall-reef'], ['dusk', 'night']],
  ['rainbow-betta', 'Rainbow Betta', 'rare', 0x1e7ae8, 0xc8f2ff, 0xe83a9a, 'glow', 0.3, 1.9, 88, 0.5, 36, 'shallow', ['trophy-tide-cove', 'sunny-cove'], ['dawn', 'day']],
  ['aurora-leviathan', 'Aurora Leviathan', 'legend', 0x14c8a8, 0xe8fff8, 0x7a2ee8, 'glow', 6.0, 24.0, 900, 1.45, 240, 'deep', ['trophy-tide-cove', 'aurora-fjord'], ['night']],
];
for (const [id, name, rarity, body, belly, fin, pattern, minKg, maxKg, price, fight, xp, depth, spots, hours] of HERO_FISH) {
  SPECIES.push({ id, name, rarity, body, belly, fin, pattern,
    shape: [1.85, 1.05, 0.6], minKg, maxKg, price, fight, xp, spots, hours, depth });
}

// ---------- champion gear (14 rods, 14 baits) ----------
RODS.splice(6, 0,
  { id: 'trophy-tide-rod', name: 'Trophy Tide Rod', power: 2.6, cast: 36, rare: 14, price: 2400, color: '#ff8a1e', blurb: 'Built to lift leaping trophies clear.' },
  { id: 'champion-rod', name: 'Champion Rod', power: 3.0, cast: 42, rare: 18, price: 4200, color: '#ffd23a', blurb: 'The festival champion\'s own rod.' });
BAITS.splice(6, 0,
  { id: 'sun-shrimp', name: 'Sun Shrimp', attract: 1.85, rare: 14, price: 210, color: '#ff8a1e', blurb: 'Golden shrimp, trophy magnet.' },
  { id: 'trophy-roe', name: 'Trophy Roe', attract: 2.0, rare: 18, price: 320, color: '#e83a6a', blurb: 'Roe the giants cannot refuse.' });

// ---------- four quests (28) and two events (10) ----------
QUESTS.push(
  { id: 'q-trophy-hunter', name: 'Trophy Hunter', kind: 'species', speciesId: 'gilded-sunfish', target: 2, rewardGold: 900, rewardXp: 120, blurb: 'Land 2 Gilded Sunfish at Trophy Tide Cove.' },
  { id: 'q-sonar-sharp', name: 'Sonar Sharp', kind: 'rare', target: 45, rewardGold: 1400, rewardXp: 160, blurb: 'Catch 45 rare-or-better fish reading the sonar.' },
  { id: 'q-cove-master', name: 'Cove Master', kind: 'spot', target: 9, rewardGold: 1600, rewardXp: 190, blurb: 'Catch fish at 9 different spots.' },
  { id: 'q-leviathan-legend', name: 'Leviathan Legend', kind: 'legend', target: 5, rewardGold: 3000, rewardXp: 320, blurb: 'Land 5 legendary fish.' });
EVENTS.push(
  { id: 'trophy-tide', name: 'TROPHY TIDE', icon: '★', color: '#ff8a1e', minutes: 6,
    rareBonus: 20, priceBonus: 0.3, xpBonus: 0.4, weightBonus: 0.25,
    blurb: 'The trophy tide rolls in: rare +20%, weight +25%, prices +30%.' },
  { id: 'comet-rain', name: 'Comet Rain', icon: '✦', color: '#7ae8ff', minutes: 5,
    rareBonus: 14, priceBonus: 0.1, xpBonus: 0.9, weightBonus: 0.1,
    blurb: 'Comets streak the sky: rare +14%, XP +90% while they burn.' });

// ---------- Sonar Wager: stake gold that your next catch is rare-or-better
// from the depth zone you call. Rare pays x3, epic x6, legend x12. ----------
const wager = { zone: 'mid', stake: 50, active: false, wins: 0, losses: 0, bestWin: 0 };
export function wagerSnapshot() { return { ...wager }; }
export function placeWager(state, zone, stake) {
  if (wager.active || state.gold < stake || stake <= 0) return false;
  state.gold -= stake;
  wager.zone = zone; wager.stake = stake; wager.active = true;
  paintWager(state);
  return true;
}
export function settleWager(state, species) {
  if (!wager.active) return null;
  wager.active = false;
  const mult = species.rarity === 'legend' ? 12 : species.rarity === 'epic' ? 6
    : species.rarity === 'rare' ? 3 : 0;
  const hit = mult > 0 && species.depth === wager.zone;
  let note;
  if (hit) {
    const payout = wager.stake * mult;
    state.gold += payout;
    wager.wins += 1; wager.bestWin = Math.max(wager.bestWin, payout);
    note = `Sonar Wager WON: ${species.name} from ${wager.zone} paid ${payout} gold (x${mult})!`;
  } else {
    wager.losses += 1;
    note = `Sonar Wager lost: ${species.name} was not a rare ${wager.zone} catch.`;
  }
  paintWager(state);
  return note;
}
export function onCatchTrophy(state, species, kg) {
  const note = settleWager(state, species);
  paintWager(state);
  return note ? [note] : [];
}

// ---------- Trophy Wall: your biggest fish of every rarity, medalled ----------
export function trophyWallRows(state) {
  const best = {};
  for (const s of SPECIES) {
    const rec = state.stats.bySpecies[s.id];
    if (!rec) continue;
    if (!best[s.rarity] || rec.bestKg > best[s.rarity].kg) {
      best[s.rarity] = { rarity: s.rarity, name: s.name, kg: rec.bestKg, count: rec.count };
    }
  }
  return ['legend', 'epic', 'rare', 'common'].map((r) => best[r]
    || { rarity: r, name: '— not caught yet —', kg: 0, count: 0 });
}
export function openTrophyWall(state) {
  const backdrop = document.getElementById('modal-backdrop');
  const modal = document.getElementById('modal');
  const medals = { legend: '♛', epic: '★', rare: '◆', common: '●' };
  const rows = trophyWallRows(state).map((r) =>
    `<div class="board-row"><span>${medals[r.rarity]} ${r.rarity.toUpperCase()} — ${r.name}</span>` +
    `<span>${r.kg ? r.kg.toFixed(2) + ' kg · ×' + r.count : 'empty hook'}</span></div>`).join('');
  modal.innerHTML = `<h2>★ Trophy Wall</h2>` +
    `<div class="modal-sub">Biggest fish of every rarity · Sonar Wager ${wager.wins}W / ${wager.losses}L · best win ${wager.bestWin} gold</div>` +
    rows +
    `<div class="modal-sub" style="margin-top:10px">Press Y to stake 50 gold: next catch rare-or-better from your called depth pays x3 / x6 / x12.</div>`;
  backdrop.style.display = 'flex';
}

// ---------- DOM: one compact wager chip, low and out of the water ----------
let wagerEl = null;
function paintWager(state) {
  if (!wagerEl) return;
  wagerEl.innerHTML = wager.active
    ? `◎ SONAR WAGER <b>${wager.stake}g</b> on <b>${wager.zone.toUpperCase()}</b> rare+ · pays x3/x6/x12`
    : `◎ SONAR WAGER <b>Y</b> stake 50g on your depth · <b>T</b> trophy wall · ${wager.wins}W/${wager.losses}L`;
}
export function mountTrophyTide(state, hooks) {
  const style = document.createElement('style');
  style.textContent = [
    '#tt-wager{position:fixed;z-index:6;left:50%;bottom:104px;transform:translateX(-50%);',
    'background:rgba(8,34,52,.9);border:2px solid #ffb821;border-radius:999px;color:#eaf6fb;',
    'font-weight:800;font-size:14px;padding:5px 18px;white-space:nowrap;box-shadow:0 4px 14px rgba(0,20,40,.4)}',
    '#tt-wager b{color:#ffe98a}',
    '#hp-orders{left:10px;top:auto;bottom:104px;width:198px;font-size:11px;padding:6px 10px}',
    '#hp-depth{top:auto;bottom:140px;padding:4px 10px}',
    '#hp-sonar{font-size:12px;font-weight:800}',
  ].join('');
  document.head.appendChild(style);
  wagerEl = document.createElement('div');
  wagerEl.id = 'tt-wager';
  wagerEl.addEventListener('click', () => hooks && hooks.wager && hooks.wager());
  document.body.appendChild(wagerEl);
  paintWager(state);
  return wagerEl;
}
export function seedWagerDemo(state) {
  wager.zone = 'mid'; wager.stake = 50; wager.active = true;
  wager.wins = 4; wager.losses = 2; wager.bestWin = 600;
  paintWager(state);
}
