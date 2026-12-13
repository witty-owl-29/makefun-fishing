// save.js — progress persistence in localStorage: gold, level, gear owned,
// collection records, quest claims and lifetime stats survive a reload.
const SAVE_KEY = 'tidewhistle-bay-save-v1';

export function defaultStats() {
  return {
    totalCatches: 0, totalWeightKg: 0, rareCatches: 0, legendCatches: 0,
    goldEarnedSelling: 0, peakGold: 0, bestCombo: 0, spotsCaughtAt: {},
    bySpecies: {}, biggestKg: 0, biggestName: '',
  };
}

export function freshSave() {
  return {
    gold: 150, xp: 0, level: 1, day: 1,
    rodId: 'twig-rod', baitId: 'bread-crumb',
    ownedRods: ['twig-rod'],
    baitStock: { 'bread-crumb': 30, 'garden-worm': 10 },
    spotId: 'sunny-cove', difficulty: 'cozy', mode: 'free',
    claimedQuests: [], stats: defaultStats(), muted: false,
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw);
    const base = freshSave();
    return { ...base, ...parsed, stats: { ...defaultStats(), ...(parsed.stats || {}) } };
  } catch (e) {
    return freshSave();
  }
}

export function storeSave(state) {
  try {
    const { gold, xp, level, day, rodId, baitId, ownedRods, baitStock, spotId, difficulty, mode, claimedQuests, stats, muted } = state;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ gold, xp, level, day, rodId, baitId, ownedRods, baitStock, spotId, difficulty, mode, claimedQuests, stats, muted }));
  } catch (e) { /* storage unavailable: play on without saving */ }
}

export function wipeSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
}

// XP needed to go from level n to n+1; level gates spots and gear pride.
export function xpForNextLevel(level) {
  return 60 + (level - 1) * 45;
}
