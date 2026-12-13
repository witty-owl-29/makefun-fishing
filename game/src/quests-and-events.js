// quests-and-events.js — 20 quests with real progress tracking and the 6
// special events that rotate through Tidewhistle Bay, each changing the
// actual odds, prices or rewards while its banner is up.

// kind: catch | weight | rare | species | gold | sell | combo | spot | legend
export const QUESTS = [
  { id: 'q-first-splash', name: 'First Splash', kind: 'catch', target: 5, rewardGold: 60, rewardXp: 20, blurb: 'Catch 5 fish today.' },
  { id: 'q-bucket-brigade', name: 'Bucket Brigade', kind: 'catch', target: 25, rewardGold: 220, rewardXp: 60, blurb: 'Catch 25 fish in total.' },
  { id: 'q-heavy-bucket', name: 'Heavy Bucket', kind: 'weight', target: 40, rewardGold: 300, rewardXp: 80, blurb: 'Land 40 kg of fish in total.' },
  { id: 'q-rare-sight', name: 'Rare Sight', kind: 'rare', target: 3, rewardGold: 260, rewardXp: 70, blurb: 'Catch 3 rare-or-better fish.' },
  { id: 'q-epic-tale', name: 'An Epic Tale', kind: 'rare', target: 10, rewardGold: 800, rewardXp: 180, blurb: 'Catch 10 rare-or-better fish.' },
  { id: 'q-perch-patrol', name: 'Perch Patrol', kind: 'species', speciesId: 'sunperch', target: 8, rewardGold: 180, rewardXp: 45, blurb: 'Catch 8 Sunperch.' },
  { id: 'q-koi-dream', name: 'Koi Dream', kind: 'species', speciesId: 'lantern-koi', target: 1, rewardGold: 500, rewardXp: 120, blurb: 'Catch a Lantern Koi.' },
  { id: 'q-market-day', name: 'Market Day', kind: 'sell', target: 500, rewardGold: 200, rewardXp: 55, blurb: 'Earn 500 gold selling fish.' },
  { id: 'q-gold-rush', name: 'Gold Rush', kind: 'gold', target: 2000, rewardGold: 400, rewardXp: 90, blurb: 'Hold 2,000 gold at once.' },
  { id: 'q-hot-streak', name: 'Hot Streak', kind: 'combo', target: 6, rewardGold: 320, rewardXp: 85, blurb: 'Reach a 6-catch combo streak.' },
  { id: 'q-spot-hopper', name: 'Spot Hopper', kind: 'spot', target: 4, rewardGold: 350, rewardXp: 95, blurb: 'Catch fish at 4 different spots.' },
  { id: 'q-night-owl', name: 'Night Owl', kind: 'species', speciesId: 'moonfin-tetra', target: 3, rewardGold: 420, rewardXp: 100, blurb: 'Catch 3 Moonfin Tetra.' },
  { id: 'q-legend-hunter', name: 'Legend Hunter', kind: 'legend', target: 1, rewardGold: 1500, rewardXp: 300, blurb: 'Catch a legendary fish.' },
  { id: 'q-century-club', name: 'Century Club', kind: 'catch', target: 100, rewardGold: 2000, rewardXp: 400, blurb: 'Catch 100 fish in total.' },
  { id: 'q-dawn-patrol', name: 'Dawn Patrol', kind: 'species', speciesId: 'speckled-trout', target: 6, rewardGold: 240, rewardXp: 60, blurb: 'Catch 6 Speckled Trout.' },
  { id: 'q-big-haul', name: 'Big Haul', kind: 'weight', target: 150, rewardGold: 900, rewardXp: 200, blurb: 'Land 150 kg of fish in total.' },
  { id: 'q-market-magnate', name: 'Market Magnate', kind: 'sell', target: 3000, rewardGold: 700, rewardXp: 160, blurb: 'Earn 3,000 gold selling fish.' },
  { id: 'q-bay-explorer', name: 'Bay Explorer', kind: 'spot', target: 6, rewardGold: 800, rewardXp: 190, blurb: 'Catch fish at 6 different spots.' },
  { id: 'q-unstoppable', name: 'Unstoppable', kind: 'combo', target: 10, rewardGold: 650, rewardXp: 150, blurb: 'Reach a 10-catch combo streak.' },
  { id: 'q-crown-chaser', name: 'Crown Chaser', kind: 'species', speciesId: 'crown-koi', target: 1, rewardGold: 2500, rewardXp: 450, blurb: 'Catch the legendary Crown Koi.' },
];

// Every event is a real modifier read by the spawn, price and XP code.
export const EVENTS = [
  { id: 'golden-hour', name: 'Golden Hour', icon: '☀', color: '#ffb821', minutes: 4,
    rareBonus: 18, priceBonus: 0, xpBonus: 0, weightBonus: 0.1,
    blurb: 'Rare fish rise to the golden light: +18% rare odds.' },
  { id: 'lantern-festival', name: 'Lantern Festival', icon: '✦', color: '#ff8a5c', minutes: 5,
    rareBonus: 8, priceBonus: 0, xpBonus: 1.0, weightBonus: 0,
    blurb: 'Lanterns on the water: double XP, koi are curious.' },
  { id: 'giant-surge', name: 'Giant Surge', icon: '≈', color: '#4db2ff', minutes: 4,
    rareBonus: 5, priceBonus: 0, xpBonus: 0, weightBonus: 0.65,
    blurb: 'A surge pushes giants inshore: fish weigh +65%.' },
  { id: 'night-market', name: 'Night Market', icon: '●', color: '#c46aff', minutes: 5,
    rareBonus: 0, priceBonus: 0.5, xpBonus: 0, weightBonus: 0,
    blurb: 'Market stalls pay +50% for every fish tonight.' },
  { id: 'biggest-tournament', name: 'Biggest Catch Tournament', icon: '★', color: '#7ae08a', minutes: 6,
    rareBonus: 6, priceBonus: 0.25, xpBonus: 0.5, weightBonus: 0.25,
    blurb: 'Heaviest fish wins the board. Beat the rival anglers!' },
  { id: 'aurora-night', name: 'Aurora Night', icon: '✧', color: '#4dd6c9', minutes: 5,
    rareBonus: 25, priceBonus: 0, xpBonus: 0.5, weightBonus: 0.1,
    blurb: 'Green fire overhead: legendary odds surge, XP +50%.' },
];

export function eventById(id) { return EVENTS.find((e) => e.id === id) || null; }

// Rival anglers on the tournament board; their best weights creep up while
// the tournament runs, so the lead is never safe.
export const TOURNAMENT_RIVALS = [
  { name: 'Mara the Patient', bestKg: 6.4 },
  { name: 'Old Bram', bestKg: 8.9 },
  { name: 'Pip Quickcast', bestKg: 4.7 },
  { name: 'Sister Wren', bestKg: 11.2 },
];

export function questProgress(quest, stats) {
  switch (quest.kind) {
    case 'catch': return stats.totalCatches;
    case 'weight': return Math.floor(stats.totalWeightKg);
    case 'rare': return stats.rareCatches;
    case 'legend': return stats.legendCatches;
    case 'species': return (stats.bySpecies[quest.speciesId] || {}).count || 0;
    case 'sell': return stats.goldEarnedSelling;
    case 'gold': return stats.peakGold;
    case 'combo': return stats.bestCombo;
    case 'spot': return Object.keys(stats.spotsCaughtAt).length;
    default: return 0;
  }
}
