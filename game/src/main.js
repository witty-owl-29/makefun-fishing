// main.js — Tidewhistle Bay game glue: state, input, the cast → bite →
// tension-fight loop, day clock, weather, rotating festival events, modes,
// and the deterministic screenshot states used for the entry images.
import * as THREE from '../vendor/three.min.js';
import { createWorld, updateWorld, resizeWorld, applySpotTheme, setWeatherFx, setLineCurve, hideLine, spawnSplash, spawnRipple } from './world.js';
import { buildFishMesh, fishScaleForWeight, speciesById, SPECIES, RARITY_STYLE } from './fish-species.js';
import { RODS, BAITS, SPOTS, rodById, baitById, spotById, weatherById, dayPhase } from './gear-and-spots.js';
import { QUESTS, EVENTS, TOURNAMENT_RIVALS, questProgress } from './quests-and-events.js';
import { DIFFICULTIES, castQuality, rollBitingFish, biteDelaySeconds, stepFight, newFight, fishValue, xpForCatch, seededRng, dailySeed } from './fishing.js';
import { loadSave, storeSave, xpForNextLevel } from './save.js';
import * as hud from './hud.js';
import { sfx, startAmbient, setMuted } from './audio.js';
import { mountHarborPlus, onCatchPlus, perfectHookGrade, setDepthZone, getDepthZone, showHookGrade } from './harbor-plus.js';
import { mountTrophyTide, onCatchTrophy, placeWager, wagerSnapshot, openTrophyWall, trophyWallRows, seedWagerDemo } from './trophy-tide.js';
import { drawBay } from './bayview.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const saved = loadSave();

const S = {
  ...saved,
  hour: 9.4, weather: 'sunny',
  catchesToday: 0, weightToday: 0, valueToday: 0,
  log: [], basket: [], combo: 0,
  phase: 'idle', power: 0, powerDir: 1, reeling: false,
  castTarget: new THREE.Vector3(7, 0, 1), castFrom: new THREE.Vector3(),
  castAnim: 0, biteIn: 0, biteDeadline: 0, fight: null, currentCast: null,
  landedTimer: 0, landedFish: null,
  event: null, eventLeft: 0, nextEventIn: 2, eventIndex: -1,
  tournamentRivals: TOURNAMENT_RIVALS.map((r) => ({ ...r })), tournamentBest: 0,
  sprintLeft: 0, sprintCatches: 0, paused: false,
  weatherTimer: 80, gullTimer: 14, splashTimer: 0,
  rng: Math.random,
};
S.stats.peakGold = Math.max(S.stats.peakGold, S.gold);
setMuted(S.muted);

const canvas = document.getElementById('scene');
const bayCanvas = document.getElementById('bay');
const W = createWorld(canvas);

function fitCanvas() {
  resizeWorld(W, window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function skyGradient() {
  const spot = spotById(S.spotId);
  const phase = dayPhase(S.hour);
  let top = spot.sky[0], bottom = spot.sky[1];
  if (phase === 'night') { top = '#141f4d'; bottom = '#3d4f8f'; }
  if (phase === 'dusk') { top = '#5a6bb5'; bottom = '#ffb84d'; }
  if (phase === 'dawn') { top = '#7a9fd4'; bottom = '#ffd9ae'; }
  document.body.style.background = `linear-gradient(${top}, ${bottom} 55%, ${bottom})`;
}

function refreshTheme() {
  const spot = spotById(S.spotId);
  const festival = S.event && S.event.id === 'lantern-festival';
  applySpotTheme(W, spot, dayPhase(S.hour), festival);
  setWeatherFx(W, S.weather);
  skyGradient();
}

function refreshHud() {
  hud.renderTopBar(S);
  hud.renderEventBanner(S);
  hud.renderCatchPanel(S);
  hud.renderRightPanel(S);
  hud.renderGearChips(S);
}
hud.renderFooterCounts();

// ---------- events ----------
function startEvent(event) {
  S.event = event;
  S.eventLeft = event.minutes * 45; // festival minutes run at game pace
  if (event.id === 'biggest-tournament') {
    S.tournamentRivals = TOURNAMENT_RIVALS.map((r) => ({ ...r }));
    S.tournamentBest = 0;
  }
  sfx.eventStart();
  hud.showToast(`${event.icon} ${event.name} has begun! ${hud.eventBonusText(event)}`, 4200);
  refreshTheme();
  refreshHud();
}

function endEvent() {
  if (S.event && S.event.id === 'biggest-tournament') {
    const bestRival = Math.max(...S.tournamentRivals.map((r) => r.bestKg));
    if (S.tournamentBest > bestRival) {
      S.gold += 600;
      hud.showToast(`★ Tournament won! Your ${S.tournamentBest.toFixed(2)} kg fish takes 600 gold!`, 5200);
      sfx.questDone();
    } else {
      hud.showToast(`Tournament over — best rival ${bestRival.toFixed(2)} kg, yours ${S.tournamentBest.toFixed(2)} kg.`, 4600);
    }
  }
  S.event = null;
  S.nextEventIn = 40;
  refreshTheme();
  refreshHud();
}

function ringFestivalBell() {
  S.eventIndex = (S.eventIndex + 1) % EVENTS.length;
  startEvent(EVENTS[S.eventIndex]);
}

// ---------- fishing loop ----------
const rodTipWorld = new THREE.Vector3();
function currentRodTip() {
  W.character.rod.tip.getWorldPosition(rodTipWorld);
  return rodTipWorld;
}

function startCast() {
  if (S.phase !== 'idle' || hud.modalOpen() || S.paused) return false;
  if ((S.baitStock[S.baitId] || 0) <= 0) {
    hud.showToast(`Out of ${baitById(S.baitId).name}! Buy more in the shop (B).`);
    return false;
  }
  S.phase = 'power';
  S.power = 0;
  S.powerDir = 1;
  hud.hideCatchCard();
  hud.showPrompt('Stop the meter in the <span class="accent">green</span> for a perfect cast!');
  return true;
}

function releaseCast(powerOverride = null) {
  if (S.phase !== 'power') return false;
  const power = powerOverride === null ? S.power : powerOverride;
  S.currentCast = castQuality(power);
  S.baitStock[S.baitId] -= 1;
  const rod = rodById(S.rodId);
  const reach = 5 + S.currentCast.depth * (rod.cast * 0.42);
  S.castTarget.set(-8.2 + reach, 0, 6.4 - S.currentCast.depth * 6.5 + (S.rng() - 0.5) * 2.4);
  S.castFrom.copy(currentRodTip());
  S.castAnim = 0;
  S.phase = 'casting';
  sfx.cast();
  hud.showPrompt(`<span class="accent">${S.currentCast.label}</span>`);
  hud.showMeter(null);
  refreshHud();
  return true;
}

function bobberLands() {
  S.phase = 'waiting';
  W.bobber.visible = true;
  W.bobber.position.copy(S.castTarget).setY(0.12);
  spawnSplash(W, S.castTarget.clone().setY(0.2), 12, 0.6);
  sfx.splash();
  S.biteIn = biteDelaySeconds({ bait: baitById(S.baitId), weather: weatherById(S.weather), rng: S.rng });
  hud.showPrompt('Watch the bobber… <span class="accent">strike when it dives!</span>');
}

function triggerBite() {
  S.phase = 'bite';
  S.biteDeadline = performance.now() + DIFFICULTIES[S.difficulty].biteWindowMs;
  spawnSplash(W, S.castTarget.clone().setY(0.25), 20, 0.9);
  sfx.bite();
  hud.showPrompt('<span class="accent">BITE!</span> Press SPACE to hook it!');
}

function hookSet() {
  if (S.phase !== 'bite') return false;
  const rolled = rollBitingFish({
    spotId: S.spotId, hour: S.hour, weather: weatherById(S.weather),
    rod: rodById(S.rodId), bait: baitById(S.baitId),
    cast: S.currentCast, event: S.event, rng: S.rng,
  });
  S.fight = newFight(rolled.species, rolled.kg, S.rng);
  const hook = perfectHookGrade(S);
  if (hook.perfect) { S.fight.progress = Math.min(0.45, S.fight.progress + 0.22); S.combo += 1; }
  S.phase = 'fight';
  W.bobber.visible = false;
  setHookFish(rolled.species, rolled.kg);
  sfx.hookSet();
  spawnSplash(W, S.castTarget.clone().setY(0.3), 26, 1.1);
  hud.showPrompt(`Hooked a <span class="accent">${rolled.species.name}</span>! Hold SPACE to reel.`);
  return true;
}

function setHookFish(species, kg) {
  while (W.hookFish.children.length) W.hookFish.remove(W.hookFish.children[0]);
  const mesh = buildFishMesh(species, fishScaleForWeight(species, kg) * 2.65); // v3 hero fish: leaps big, reads at 300px
  W.hookFish.add(mesh);
  W.hookFish.visible = true;
}

function landFish() {
  const { species, kg } = S.fight;
  const value = fishValue(species, kg, S.event);
  const xp = xpForCatch(species, kg, S.event, S.combo);
  S.combo += 1;
  S.stats.bestCombo = Math.max(S.stats.bestCombo, S.combo);
  S.catchesToday += 1;
  S.weightToday += kg;
  S.valueToday += value;
  if (S.mode === 'sprint') S.sprintCatches += 1;
  S.log.push({ species, kg, value });
  S.basket.push({ species, kg });
  const st = S.stats;
  st.totalCatches += 1;
  st.totalWeightKg += kg;
  if (species.rarity !== 'common') st.rareCatches += 1;
  if (species.rarity === 'legend') st.legendCatches += 1;
  st.spotsCaughtAt[S.spotId] = true;
  const rec = st.bySpecies[species.id] || { count: 0, bestKg: 0 };
  rec.count += 1;
  rec.bestKg = Math.max(rec.bestKg, kg);
  st.bySpecies[species.id] = rec;
  if (kg > st.biggestKg) { st.biggestKg = kg; st.biggestName = species.name; }
  if (S.event && S.event.id === 'biggest-tournament') {
    S.tournamentBest = Math.max(S.tournamentBest, kg);
  }
  const orderNotes = onCatchPlus(S, species, kg);
  const trophyNotes = onCatchTrophy(S, species, kg);
  if (trophyNotes.length) setTimeout(() => hud.showToast(trophyNotes[0], 4600), 900);
  else if (orderNotes.length) setTimeout(() => hud.showToast(orderNotes[0]), 900);
  gainXp(xp);
  S.phase = 'landed';
  S.landedTimer = 0;
  S.landedFish = { species, kg };
  S.fight = null;
  hud.showMeter(null);
  hud.showPrompt('');
  hud.showCatchCard(species, kg, value, xp);
  sfx.caught(species.rarity);
  checkQuestsReady();
  storeSave(S);
  refreshHud();
}

function loseFish(reason) {
  S.phase = 'idle';
  S.fight = null;
  S.combo = 0;
  W.hookFish.visible = false;
  W.bobber.visible = false;
  hideLine(W);
  hud.showMeter(null);
  hud.showPrompt(reason);
  if (reason.includes('snapped')) sfx.lineSnap(); else sfx.splash();
  setTimeout(() => { if (S.phase === 'idle') hud.showPrompt(''); }, 2600);
  refreshHud();
}

function gainXp(amount) {
  S.xp += amount;
  let need = xpForNextLevel(S.level);
  while (S.xp >= need) {
    S.xp -= need;
    S.level += 1;
    need = xpForNextLevel(S.level);
    sfx.levelUp();
    const unlocked = SPOTS.filter((s) => s.unlockLevel === S.level).map((s) => s.name);
    hud.showToast(`★ Level ${S.level} Angler!${unlocked.length ? ' New spot unlocked: ' + unlocked.join(', ') + '!' : ''}`, 4600);
  }
}

function checkQuestsReady() {
  for (const q of QUESTS) {
    if (!S.claimedQuests.includes(q.id) && questProgress(q, S.stats) >= q.target) {
      hud.showToast(`Quest complete: ${q.name} — claim ${q.rewardGold} gold (Q)`, 4200);
      sfx.questDone();
      break;
    }
  }
}

// ---------- shop / travel / meta actions ----------
const actions = {
  buyRod(id) {
    const rod = rodById(id);
    if (S.gold < rod.price || S.ownedRods.includes(id)) return;
    S.gold -= rod.price;
    S.ownedRods.push(id);
    S.rodId = id;
    sfx.buy();
    hud.showToast(`Bought and equipped the ${rod.name}!`);
    storeSave(S); refreshHud(); hud.openShop(S, actions);
  },
  equipRod(id) {
    S.rodId = id;
    sfx.buy();
    storeSave(S); refreshHud(); hud.openShop(S, actions);
  },
  buyBait(id) {
    const bait = baitById(id);
    if (S.gold < bait.price) return;
    S.gold -= bait.price;
    S.baitStock[id] = (S.baitStock[id] || 0) + 10;
    sfx.buy();
    hud.showToast(`+10 ${bait.name} (now ×${S.baitStock[id]})`);
    storeSave(S); refreshHud(); hud.openShop(S, actions);
  },
  equipBait(id) {
    if (!(S.baitStock[id] > 0)) return;
    S.baitId = id;
    sfx.buy();
    storeSave(S); refreshHud(); hud.openShop(S, actions);
  },
  sellAll() {
    if (!S.basket.length) return;
    const total = S.basket.reduce((sum, e) => sum + fishValue(e.species, e.kg, S.event), 0);
    const count = S.basket.length;
    S.gold += total;
    S.stats.goldEarnedSelling += total;
    S.stats.peakGold = Math.max(S.stats.peakGold, S.gold);
    S.basket = [];
    sfx.coin();
    hud.showToast(`Sold ${count} fish for ${hud.fmt(total)} gold!${S.event && S.event.priceBonus ? ' (event bonus applied)' : ''}`, 4200);
    checkQuestsReady();
    storeSave(S); refreshHud(); hud.openShop(S, actions);
  },
  travelTo(spotId) {
    const spot = spotById(spotId);
    if (S.level < spot.unlockLevel) {
      hud.showToast(`${spot.name} unlocks at Level ${spot.unlockLevel}. Keep fishing!`);
      return;
    }
    S.spotId = spotId;
    S.weather = spot.weatherLean;
    if (dayPhase(S.hour) === 'night' && spotId === 'moonlit-lagoon') S.weather = 'clear-night';
    S.phase = 'idle';
    S.fight = null;
    W.hookFish.visible = false;
    W.bobber.visible = false;
    hideLine(W);
    hud.showMeter(null);
    hud.showPrompt('');
    hud.closeModal();
    hud.showToast(`Welcome to ${spot.name}. ${spot.blurb}`, 4200);
    refreshTheme(); refreshHud(); storeSave(S);
  },
  claimQuest(id) {
    const quest = QUESTS.find((q) => q.id === id);
    if (!quest || S.claimedQuests.includes(id)) return;
    if (questProgress(quest, S.stats) < quest.target) return;
    S.claimedQuests.push(id);
    S.gold += quest.rewardGold;
    S.stats.peakGold = Math.max(S.stats.peakGold, S.gold);
    gainXp(quest.rewardXp);
    sfx.questDone();
    hud.showToast(`Quest claimed: ${quest.name} +${quest.rewardGold} gold, +${quest.rewardXp} XP`, 4200);
    storeSave(S); refreshHud(); hud.openQuests(S, actions);
  },
  setMode(mode) {
    S.mode = mode;
    if (mode === 'sprint') { S.sprintLeft = 180; S.sprintCatches = 0; hud.showToast('Sprint started: most catches in 3:00!'); }
    if (mode === 'daily') {
      S.rng = seededRng(dailySeed());
      hud.showToast('Daily Challenge: today\'s seeded water. Same fish for everyone!');
    }
    if (mode === 'free') { S.rng = Math.random; S.sprintLeft = 0; }
    storeSave(S); refreshHud(); hud.openPause(S, actions);
  },
  setDifficulty(difficulty) {
    S.difficulty = difficulty;
    const d = DIFFICULTIES[difficulty];
    hud.showToast(`${d.name}: bite window ${(d.biteWindowMs / 1000).toFixed(2)}s, fish strength ×${d.fightScale}.`);
    storeSave(S); refreshHud(); hud.openPause(S, actions);
  },
  resume() { S.paused = false; hud.closeModal(); },
  toggleSound() {
    S.muted = !S.muted;
    setMuted(S.muted);
    if (!S.muted) startAmbient();
    storeSave(S); hud.openPause(S, actions);
  },
};

// ---------- input ----------
function pressAction() {
  startAmbient();
  if (hud.modalOpen() || S.paused) return;
  if (S.phase === 'idle') startCast();
  else if (S.phase === 'power') releaseCast();
  else if (S.phase === 'bite') hookSet();
  else if (S.phase === 'fight') S.reeling = true;
}
function releaseAction() { S.reeling = false; }

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) pressAction(); return; }
  const key = e.key.toLowerCase();
  if (key === 'escape') { hud.closeModal(); S.paused = false; return; }
  if (key === 'b') hud.modalOpen() ? hud.closeModal() : hud.openShop(S, actions);
  else if (key === 'l') hud.modalOpen() ? hud.closeModal() : hud.openLog(S);
  else if (key === 'm') hud.modalOpen() ? hud.closeModal() : hud.openMap(S, actions);
  else if (key === 'q') hud.modalOpen() ? hud.closeModal() : hud.openQuests(S, actions);
  else if (key === 'e') hud.modalOpen() ? hud.closeModal() : hud.openEvents(S, actions);
  else if (key === 'p') {
    if (hud.modalOpen()) { hud.closeModal(); S.paused = false; }
    else { S.paused = true; hud.openPause(S, actions); }
  }
  else if (key === 't') hud.modalOpen() ? hud.closeModal() : openTrophyWall(S);
  else if (key === 'y') {
    if (placeWager(S, getDepthZone().id, 50)) { hud.showToast(`Sonar Wager: 50 gold on a rare ${getDepthZone().label} catch — pays x3/x6/x12!`); refreshHud(); }
    else hud.showToast(wagerSnapshot().active ? 'A Sonar Wager is already riding on your next catch.' : 'Not enough gold for a 50g Sonar Wager.');
  }
  else if (key === 'n') ringFestivalBell();
  else if (key === 's') actions.toggleSound();
  else if (key >= '1' && key <= '8') actions.travelTo(SPOTS[Number(key) - 1].id);
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') releaseAction(); });
canvas.addEventListener('mousedown', pressAction);
window.addEventListener('mouseup', releaseAction);
document.getElementById('cast-btn').addEventListener('click', () => {
  if (S.phase === 'idle') startCast();
  else if (S.phase === 'power') releaseCast();
  else if (S.phase === 'bite') hookSet();
});
document.getElementById('shop-btn').onclick = () => hud.openShop(S, actions);
document.getElementById('log-btn').onclick = () => hud.openLog(S);
document.getElementById('map-btn').onclick = () => hud.openMap(S, actions);
document.getElementById('quest-btn').onclick = () => hud.openQuests(S, actions);
document.getElementById('event-btn').onclick = () => hud.openEvents(S, actions);
document.getElementById('modal-backdrop').addEventListener('click', (e) => {
  if (e.target.id === 'modal-backdrop') { hud.closeModal(); S.paused = false; }
});

// ---------- per-frame update ----------
const fishPos = new THREE.Vector3();
const dockEdge = new THREE.Vector3(-5.6, 0.7, 6.3);
let hudTimer = 0;
let lastPhaseShown = '';

function update(dt) {
  if (S.paused) return;
  // day clock: one game hour every 45 real seconds
  const prevPhase = dayPhase(S.hour);
  S.hour += dt / 45;
  if (S.hour >= 24) { S.hour -= 24; S.day += 1; S.catchesToday = 0; S.weightToday = 0; S.valueToday = 0; S.log = []; }
  if (dayPhase(S.hour) !== prevPhase) refreshTheme();
  // weather drift
  S.weatherTimer -= dt;
  if (S.weatherTimer <= 0) {
    S.weatherTimer = 70 + S.rng() * 60;
    const lean = spotById(S.spotId).weatherLean;
    const options = [lean, lean, 'sunny', 'breezy', 'rainy'];
    S.weather = dayPhase(S.hour) === 'night' && S.spotId === 'moonlit-lagoon' ? 'clear-night' : options[Math.floor(S.rng() * options.length)];
    setWeatherFx(W, S.weather);
  }
  // events rotate on their own; the bell (N) skips ahead
  if (S.event) {
    S.eventLeft -= dt;
    if (S.event.id === 'biggest-tournament' && S.rng() < dt * 0.02) {
      const rival = S.tournamentRivals[Math.floor(S.rng() * S.tournamentRivals.length)];
      rival.bestKg = Math.round((rival.bestKg + 0.3 + S.rng() * 1.4) * 100) / 100;
    }
    if (S.eventLeft <= 0) endEvent();
  } else {
    S.nextEventIn -= dt;
    if (S.nextEventIn <= 0) ringFestivalBell();
  }
  if (S.mode === 'sprint' && S.sprintLeft > 0) {
    S.sprintLeft -= dt;
    if (S.sprintLeft <= 0) {
      const bonus = S.sprintCatches * 25;
      S.gold += bonus;
      hud.showToast(`Sprint over: ${S.sprintCatches} catches! Bonus ${bonus} gold.`, 5200);
      sfx.questDone();
      S.mode = 'free';
      storeSave(S);
    }
  }
  S.gullTimer -= dt;
  if (S.gullTimer <= 0) { S.gullTimer = 12 + S.rng() * 16; if (dayPhase(S.hour) !== 'night') sfx.gull(); }

  updateWorld(W, dt);
  updateFishing(dt);

  hudTimer -= dt;
  if (hudTimer <= 0) { hudTimer = 0.5; refreshHud(); }
  const castBtn = document.getElementById('cast-btn');
  const btnLabel = { idle: 'CAST!', power: 'THROW!', waiting: 'WAITING…', bite: 'HOOK IT!', fight: 'REEL!', casting: '…', landed: 'NICE!' }[S.phase];
  if (btnLabel !== lastPhaseShown) { castBtn.textContent = btnLabel; lastPhaseShown = btnLabel; }
}

function updateFishing(dt) {
  const arm = W.character.armR;
  const tip = currentRodTip();
  if (S.phase === 'idle') {
    arm.rotation.x += (-0.55 + Math.sin(W.time * 1.3) * 0.04 - arm.rotation.x) * Math.min(1, dt * 6);
    hideLine(W);
  } else if (S.phase === 'power') {
    S.power += S.powerDir * dt * 1.35;
    if (S.power > 1) { S.power = 1; S.powerDir = -1; }
    if (S.power < 0) { S.power = 0; S.powerDir = 1; }
    arm.rotation.x += (0.55 - arm.rotation.x) * Math.min(1, dt * 8); // wind back
    hud.showMeter('CAST POWER — STOP IN THE GREEN', S.power, [0.78, 0.94], 0.94);
    setLineCurve(W, tip, tip.clone().add(new THREE.Vector3(0.4, -1.6, 0.3)), 0.25, 0);
  } else if (S.phase === 'casting') {
    S.castAnim += dt / 0.75;
    arm.rotation.x += (-1.55 - arm.rotation.x) * Math.min(1, dt * 14); // swing through
    const t = Math.min(1, S.castAnim);
    fishPos.lerpVectors(S.castFrom, S.castTarget, t);
    fishPos.y += Math.sin(t * Math.PI) * 4.2;
    W.bobber.visible = true;
    W.bobber.position.copy(fishPos);
    setLineCurve(W, tip, fishPos, 0.7, 0.25);
    if (S.castAnim >= 1) bobberLands();
  } else if (S.phase === 'waiting') {
    arm.rotation.x += (-0.95 - arm.rotation.x) * Math.min(1, dt * 6);
    W.bobber.position.y = 0.12 + Math.sin(W.time * 2.2) * 0.09;
    if (S.rng() < dt * 0.5) spawnRipple(W, S.castTarget.x, S.castTarget.z, 1.1);
    setLineCurve(W, tip, W.bobber.position.clone().setY(0.55), 1.5, 0.08);
    S.biteIn -= dt;
    if (S.biteIn <= 0) triggerBite();
  } else if (S.phase === 'bite') {
    W.bobber.position.y = -0.25 + Math.sin(W.time * 14) * 0.08;
    setLineCurve(W, tip, W.bobber.position.clone().setY(0.2), 0.5, 0.5);
    if (performance.now() > S.biteDeadline) {
      loseFish('It slipped the hook… strike faster next time!');
    }
  } else if (S.phase === 'fight' && S.fight) {
    const result = stepFight(S.fight, dt, S.reeling, rodById(S.rodId), DIFFICULTIES[S.difficulty]);
    const f = S.fight;
    arm.rotation.x = -1.2 + Math.sin(W.time * 9) * 0.05 * f.tension;
    if (S.reeling && Math.random() < dt * 14) sfx.reelClick();
    if (f.tension > 0.78 && Math.random() < dt * 3) sfx.strain();
    fishPos.lerpVectors(S.castTarget, dockEdge, f.progress);
    fishPos.y = 0.25 + Math.abs(Math.sin(W.time * 3.4)) * (0.7 + f.species.fight);
    fishPos.x += Math.sin(W.time * 2.7) * 0.55;
    W.hookFish.position.copy(fishPos);
    W.hookFish.rotation.set(0, -0.6 + Math.sin(W.time * 5) * 0.35, Math.cos(W.time * 3.4) * 0.55);
    S.splashTimer -= dt;
    if (S.splashTimer <= 0) {
      S.splashTimer = 0.22;
      spawnSplash(W, fishPos.clone().setY(0.2), f.surging ? 16 : 8, 0.7 + f.species.fight * 0.6);
    }
    setLineCurve(W, tip, fishPos.clone().add(new THREE.Vector3(0.6, 0.25, 0)), 1.1, Math.min(1, f.tension));
    const limit = DIFFICULTIES[S.difficulty].tensionLimit;
    hud.showMeter(
      f.surging ? '⚠ IT IS RUNNING — RELEASE!' : `REEL! FISH ${Math.round(f.progress * 100)}% LANDED`,
      Math.min(1, f.tension / limit), null, 0.8);
    hud.showPrompt(f.surging
      ? '<span class="accent">It\'s running — RELEASE</span> or the line snaps!'
      : `Reel it in! <span class="accent">${Math.round(f.progress * 100)}%</span> landed`);
    if (result === 'landed') landFish();
    else if (result === 'snapped') loseFish('💥 The line snapped! Release when it surges.');
    else if (result === 'escaped') loseFish('It shook free after a long fight…');
  } else if (S.phase === 'landed') {
    S.landedTimer += dt;
    const t = Math.min(1, S.landedTimer / 0.85);
    fishPos.lerpVectors(dockEdge, new THREE.Vector3(-6.4, 3.1, 6.6), t);
    fishPos.y += Math.sin(t * Math.PI) * 1.7;
    W.hookFish.position.copy(fishPos);
    W.hookFish.rotation.set(0, -0.4, Math.sin(W.time * 7) * 0.22);
    arm.rotation.x += (-1.65 - arm.rotation.x) * Math.min(1, dt * 8);
    setLineCurve(W, tip, fishPos.clone().add(new THREE.Vector3(0.5, 0.3, 0)), 0.35, 0.4);
    if (S.landedTimer > 2.9) {
      S.phase = 'idle';
      W.hookFish.visible = false;
      hideLine(W);
    }
  }
}

// ---------- screenshot states (real game state, seeded) ----------
function seedDemoStats() {
  S.gold = 1240; S.level = 7; S.xp = 180; S.day = 3;
  S.rodId = 'glass-rod'; S.ownedRods = ['twig-rod', 'bamboo-rod', 'pine-rod', 'glass-rod'];
  S.baitId = 'shrimp-bit';
  S.baitStock = { 'bread-crumb': 12, 'garden-worm': 18, 'corn-kernel': 9, 'shrimp-bit': 24, 'glow-grub': 7 };
  S.catchesToday = 37; S.weightToday = 98.6; S.valueToday = 2418; S.combo = 7;
  const demoLog = [['coral-snapper', 2.64], ['rainbow-betta', 1.42], ['emerald-gar', 4.18], ['scarlet-arowana', 5.06], ['lantern-koi', 3.42], ['gilded-sunfish', 6.84]];
  S.log = demoLog.map(([id, kg]) => ({ species: speciesById(id), kg, value: fishValue(speciesById(id), kg, null) }));
  S.basket = S.log.map((e) => ({ species: e.species, kg: e.kg }));
  const st = S.stats;
  st.totalCatches = 148; st.totalWeightKg = 412.6; st.rareCatches = 31; st.legendCatches = 1;
  st.goldEarnedSelling = 5240; st.peakGold = 2310; st.bestCombo = 8;
  st.biggestKg = 14.6; st.biggestName = 'Glacier Sturgeon';
  st.spotsCaughtAt = { 'sunny-cove': true, 'pine-lake': true, 'coral-pier': true, 'misty-marsh': true };
  for (const s of [speciesById('sunperch'), speciesById('pebble-minnow'), speciesById('reed-carp'), speciesById('silver-dace'),
    speciesById('mud-catfish'), speciesById('copper-bream'), speciesById('speckled-trout'), speciesById('coral-snapper'),
    speciesById('rainbow-smelt'), speciesById('marsh-pike'), speciesById('striped-basslet'), speciesById('golden-tench'),
    speciesById('ember-salmon'), speciesById('lantern-koi'), speciesById('frost-char'), speciesById('bubble-puffer'),
    speciesById('velvet-eel'), speciesById('thornback-ray'), speciesById('moonfin-tetra')]) {
    st.bySpecies[s.id] = { count: 3 + (s.name.length % 9), bestKg: Math.round(s.maxKg * 0.72 * 100) / 100 };
  }
  S.claimedQuests = ['q-first-splash', 'q-bucket-brigade', 'q-perch-patrol'];
}

function applyShotState(shot) {
  S.rng = seededRng(20261213);
  seedDemoStats();
  if (shot === '1') {
    S.spotId = 'trophy-tide-cove'; S.hour = 10.4; S.tournamentBest = 11.9; setDepthZone(1); S.weather = 'sunny';
    S.event = EVENTS.find((e) => e.id === 'trophy-tide'); S.eventLeft = 342; S.eventIndex = 8;
    S.rodId = 'trophy-tide-rod'; S.ownedRods.push('trophy-tide-rod');
    S.baitId = 'sun-shrimp'; S.baitStock['sun-shrimp'] = 18;
    seedWagerDemo(S);
    refreshTheme(); refreshHud();
    // v3 cover: giant orange sunfish leaping clear of wide bright water,
    // taut line from the rod tip straight to its mouth, catch card above
    const species = speciesById('gilded-sunfish');
    setHookFish(species, 6.84);
    W.hookFish.position.set(2.6, 3.4, 2.2);
    W.hookFish.rotation.set(0, -0.45, 0.42);
    W.character.armR.rotation.x = -1.65;
    setLineCurve(W, currentRodTip(), new THREE.Vector3(4.1, 3.85, 2.2), 0.5, 0.95);
    spawnSplash(W, new THREE.Vector3(2.6, 0.25, 2.2), 64, 2.2);
    hud.showCatchCard(species, 6.84, 373, 92, true);
    hud.showPrompt('');
    S.phase = 'shot';
  } else if (shot === '2') {
    S.spotId = 'coral-pier'; S.hour = 10.3; setDepthZone(2); showHookGrade('★ PERFECT HOOK! ★'); S.weather = 'breezy';
    S.event = EVENTS[4]; S.eventLeft = 341; S.eventIndex = 4;
    S.catchesToday = 38; S.weightToday = 104.2; S.valueToday = 2791; S.combo = 8;
    S.tournamentBest = 11.9;
    seedWagerDemo(S);
    refreshTheme(); refreshHud();
    const species = speciesById('scarlet-arowana');
    setHookFish(species, 6.42);
    W.hookFish.position.set(3.4, 2.5, 1.6);
    W.hookFish.rotation.set(0, -0.65, -0.4);
    W.character.armR.rotation.x = -1.25;
    setLineCurve(W, currentRodTip(), new THREE.Vector3(4.9, 2.85, 1.6), 0.4, 0.97);
    spawnSplash(W, new THREE.Vector3(3.4, 0.25, 1.6), 52, 1.9);
    hud.showMeter('⚠ IT IS RUNNING — RELEASE!', 0.86, null, 0.8);
    hud.showPrompt('<span class="accent">It\'s running — RELEASE</span> or the line snaps!');
    S.phase = 'shot';
  } else if (shot === '3') {
    S.spotId = 'coral-pier'; S.hour = 18.6; S.weather = 'sunny';
    S.event = EVENTS[3]; S.eventLeft = 287; S.eventIndex = 3;
    S.gold = 2340;
    refreshTheme(); refreshHud();
    W.character.armR.rotation.x = -0.55;
    hud.openShop(S, actions);
    S.phase = 'shot';
  } else if (shot === '4') {
    S.spotId = 'starfall-reef'; S.hour = 21.4; S.tournamentBest = 11.9; setDepthZone(2); S.weather = 'clear-night';
    S.event = EVENTS.find((e) => e.id === 'starfall-shower'); S.eventLeft = 264; S.eventIndex = 7;
    S.level = 11;
    refreshTheme(); refreshHud();
    seedWagerDemo(S);
    const species = speciesById('aurora-leviathan');
    setHookFish(species, 17.8);
    W.hookFish.position.set(2.8, 3.2, 2.4);
    W.hookFish.rotation.set(0, -0.5, 0.45);
    W.character.armR.rotation.x = -1.6;
    setLineCurve(W, currentRodTip(), new THREE.Vector3(4.5, 3.7, 2.4), 0.5, 0.9);
    spawnSplash(W, new THREE.Vector3(2.8, 0.25, 2.4), 64, 2.2);
    hud.showCatchCard(species, 17.8, 2084, 336, true);
    hud.showPrompt('');
    S.phase = 'shot';
  }
}

// ---------- boot + loop ----------
mountHarborPlus(W, S);
mountTrophyTide(S, { wager: () => {
  if (placeWager(S, getDepthZone().id, 50)) { hud.showToast(`Sonar Wager: 50 gold on a rare ${getDepthZone().label} catch!`); refreshHud(); }
} });
if (SHOT) applyShotState(SHOT);
else {
  refreshTheme();
  refreshHud();
  hud.showPrompt('Press <span class="accent">SPACE</span> or CAST to throw your line!');
  setTimeout(() => { if (S.phase === 'idle') hud.showPrompt(''); }, 6000);
}

let lastNow = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (S.phase !== 'shot') update(dt);
  else {
    // screenshot state: keep ambient life barely moving, poses frozen
    updateWorld(W, dt * 0.25);
  }
  W.renderer.render(W.scene, W.camera);
  const seaSpot = ['coral-pier', 'starfall-reef', 'moonlit-lagoon', 'aurora-fjord', 'kelp-harbor'].includes(S.spotId);
  drawBay(bayCanvas, { hour: S.hour, hooked: S.phase === 'fight' || S.phase === 'shot', sea: seaSpot });
  if (!window.__READY) window.__READY = true;
}
requestAnimationFrame(frame);

// Playtest / automation surface: the same actions the input handlers call.
window.__game = {
  state: S, actions, world: W,
  startCast, releaseCast, triggerBite, hookSet,
  setReeling(v) { S.reeling = v; },
  pressAction, releaseAction,
  startEventById(id) { const e = EVENTS.find((ev) => ev.id === id); if (e) startEvent(e); return !!e; },
  placeWager(zone, stake) { const ok = placeWager(S, zone, stake); refreshHud(); return ok; },
  wager: wagerSnapshot,
  openTrophyWall() { openTrophyWall(S); },
  trophyWall: () => trophyWallRows(S),
  counts: () => ({ species: SPECIES.length, spots: SPOTS.length, rods: RODS.length, baits: BAITS.length, quests: QUESTS.length, events: EVENTS.length }),
  setHour(h) { S.hour = h; refreshTheme(); refreshHud(); },
  snapshot() {
    return {
      phase: S.phase, gold: S.gold, level: S.level, xp: S.xp,
      catchesToday: S.catchesToday, weightToday: S.weightToday, valueToday: S.valueToday,
      combo: S.combo, spotId: S.spotId, rodId: S.rodId, baitId: S.baitId,
      baitStock: { ...S.baitStock }, ownedRods: [...S.ownedRods],
      basket: S.basket.length, log: S.log.length,
      event: S.event ? S.event.id : null, mode: S.mode, difficulty: S.difficulty,
      stats: JSON.parse(JSON.stringify(S.stats)),
      claimedQuests: [...S.claimedQuests],
      fight: S.fight ? { species: S.fight.species.id, kg: S.fight.kg, progress: S.fight.progress, tension: S.fight.tension, surging: S.fight.surging } : null,
    };
  },
};
