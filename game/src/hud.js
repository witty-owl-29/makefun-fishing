// hud.js — every 2D panel over the 3D bay: top bar, event banner, catch
// counter and log, quest tracker, gear chips, meters, and the shop / log /
// map / quest / event modal panels. Chunky type, readable at thumbnail size.
import { SPECIES, RARITY_STYLE, speciesAtSpot } from './fish-species.js';
import { RODS, BAITS, SPOTS, rodById, baitById, spotById, weatherById, dayPhase, PHASE_LABEL } from './gear-and-spots.js';
import { QUESTS, EVENTS, questProgress } from './quests-and-events.js';
import { DIFFICULTIES, MODES, fishValue } from './fishing.js';
import { xpForNextLevel } from './save.js';

const $ = (id) => document.getElementById(id);
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
export const fmt = (n) => Math.round(n).toLocaleString('en-US');

export function renderTopBar(S) {
  $('gold-amount').textContent = fmt(S.gold);
  $('level-label').textContent = `Level ${S.level} Angler`;
  const need = xpForNextLevel(S.level);
  $('xp-label').textContent = `${S.xp} / ${need} XP`;
  $('xp-fill').style.width = `${Math.min(100, (S.xp / need) * 100)}%`;
  $('mode-chip').textContent = `${MODES[S.mode].name} · ${DIFFICULTIES[S.difficulty].name}`;
  const hh = String(Math.floor(S.hour)).padStart(2, '0');
  const mm = String(Math.floor((S.hour % 1) * 60)).padStart(2, '0');
  const sprint = S.mode === 'sprint' && S.sprintLeft > 0 ? ` · ⏱ ${Math.floor(S.sprintLeft / 60)}:${String(Math.floor(S.sprintLeft % 60)).padStart(2, '0')}` : '';
  $('clock-chip').textContent = `Day ${S.day} · ${hh}:${mm} · ${weatherById(S.weather).name}${sprint}`;
}

export function renderEventBanner(S) {
  const banner = $('event-banner');
  if (!S.event) {
    banner.style.display = 'block';
    $('event-name').textContent = '✦ FESTIVAL DAY AT THE BAY';
    $('event-detail').textContent = `next event in ${formatCountdown(S.nextEventIn)} · press E for the schedule`;
    return;
  }
  banner.style.display = 'block';
  $('event-name').textContent = `${S.event.icon} ${S.event.name.toUpperCase()}`;
  $('event-detail').textContent = `${eventBonusText(S.event)} · ${formatCountdown(S.eventLeft)} left`;
}

export function eventBonusText(event) {
  const parts = [];
  if (event.rareBonus) parts.push(`rare fish +${event.rareBonus}%`);
  if (event.priceBonus) parts.push(`sell price +${Math.round(event.priceBonus * 100)}%`);
  if (event.xpBonus) parts.push(`XP +${Math.round(event.xpBonus * 100)}%`);
  if (event.weightBonus) parts.push(`fish weight +${Math.round(event.weightBonus * 100)}%`);
  return parts.join(' · ');
}

function formatCountdown(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function renderCatchPanel(S) {
  $('catch-count').textContent = S.catchesToday;
  $('today-line').innerHTML = `${S.weightToday.toFixed(1)} kg · worth <b>${fmt(S.valueToday)} gold</b>`;
  $('combo-line').textContent = S.combo >= 2 ? `🔥 COMBO ×${S.combo} — XP bonus +${Math.min(S.combo, 10) * 6}%` : '';
  const list = $('log-list');
  list.innerHTML = '';
  const recent = S.log.slice(-6).reverse();
  if (!recent.length) {
    list.innerHTML = '<li style="color:#cfe4f2">No fish yet — cast your line!</li>';
    return;
  }
  for (const entry of recent) {
    const li = document.createElement('li');
    li.innerHTML = `<span class="fish-dot" style="background:${hex(entry.species.body)}"></span>` +
      `<span style="color:${RARITY_STYLE[entry.species.rarity].color}">${entry.species.name}</span>` +
      `<span class="log-kg">${entry.kg.toFixed(2)} kg</span>` +
      `<span class="log-val">${fmt(entry.value)} g</span>`;
    list.appendChild(li);
  }
}

export function renderRightPanel(S) {
  const spot = spotById(S.spotId);
  $('spot-name').textContent = spot.name;
  $('spot-blurb').textContent = spot.blurb;
  const tags = $('spot-species');
  tags.innerHTML = '';
  for (const s of speciesAtSpot(S.spotId)) {
    const tag = document.createElement('span');
    tag.className = 'species-tag';
    tag.style.borderColor = RARITY_STYLE[s.rarity].color;
    tag.style.color = RARITY_STYLE[s.rarity].color;
    const caught = S.stats.bySpecies[s.id];
    tag.textContent = `${caught ? '✓ ' : ''}${s.name}`;
    tags.appendChild(tag);
  }
  const mini = $('quest-mini');
  mini.innerHTML = '';
  const active = QUESTS.filter((q) => !S.claimedQuests.includes(q.id)).slice(0, 3);
  for (const q of active) {
    const prog = Math.min(questProgress(q, S.stats), q.target);
    const row = document.createElement('div');
    row.className = 'quest-row';
    row.innerHTML = `<div class="quest-name"><span>${q.name}</span><span class="q-prog">${fmt(prog)}/${fmt(q.target)}</span></div>` +
      `<div class="quest-blurb">${q.blurb} Reward ${q.rewardGold}g</div>` +
      `<div class="quest-track"><div class="quest-fill" style="width:${(prog / q.target) * 100}%"></div></div>`;
    mini.appendChild(row);
  }
  if (!active.length) mini.innerHTML = '<div class="quest-blurb">All quests complete. Legend status!</div>';
}

export function renderGearChips(S) {
  const rod = rodById(S.rodId);
  const bait = baitById(S.baitId);
  $('rod-name').textContent = rod.name;
  $('rod-stat').textContent = `power ${rod.power.toFixed(1)} · cast ${rod.cast}m · rare +${rod.rare}%`;
  $('bait-name').textContent = `${bait.name} ×${S.baitStock[S.baitId] || 0}`;
  $('bait-stat').textContent = `bite speed ×${bait.attract.toFixed(2)} · rare +${bait.rare}%`;
}

export function renderFooterCounts() {
  $('footer-counts').innerHTML =
    `${SPECIES.length} fish species<span class="sep">·</span>${SPOTS.length} fishing spots<span class="sep">·</span>` +
    `${RODS.length} rods<span class="sep">·</span>${BAITS.length} baits<span class="sep">·</span>` +
    `${QUESTS.length} quests<span class="sep">·</span>${EVENTS.length} special events<span class="sep">·</span>` +
    `3 modes<span class="sep">·</span>3 difficulties<span class="sep">·</span>day &amp; night fishing`;
}

export function showPrompt(html) { $('prompt').innerHTML = html || ''; }

export function showMeter(label, fill01, sweetRange, dangerFrom) {
  const wrap = $('meter-wrap');
  if (!label) { wrap.style.display = 'none'; return; }
  wrap.style.display = 'block';
  $('meter-label').textContent = label;
  $('meter-fill').style.width = `${Math.min(100, fill01 * 100)}%`;
  $('meter-needle').style.left = `calc(${Math.min(100, fill01 * 100)}% - 2px)`;
  const sweet = $('meter-sweet');
  if (sweetRange) {
    sweet.style.display = 'block';
    sweet.style.left = `${sweetRange[0] * 100}%`;
    sweet.style.width = `${(sweetRange[1] - sweetRange[0]) * 100}%`;
  } else sweet.style.display = 'none';
  const danger = $('meter-danger');
  if (dangerFrom !== null && dangerFrom !== undefined) {
    danger.style.display = 'block';
    danger.style.left = `${dangerFrom * 100}%`;
    danger.style.width = `${(1 - dangerFrom) * 100}%`;
  } else danger.style.display = 'none';
}

let catchCardTimer = null;
export function showCatchCard(species, kg, value, xp, sticky = false) {
  const card = $('catch-card');
  const rarity = RARITY_STYLE[species.rarity];
  $('catch-rarity').textContent = species.rarity === 'common' ? 'CAUGHT!' : `${rarity.label.toUpperCase()} CATCH!`;
  $('catch-rarity').style.color = rarity.color;
  $('catch-name').textContent = species.name;
  $('catch-stats').textContent = `${kg.toFixed(2)} kg · worth ${fmt(value)} gold · +${xp} XP`;
  card.style.borderColor = rarity.color;
  card.style.display = 'block';
  card.style.transform = 'translateX(-50%) scale(1)';
  clearTimeout(catchCardTimer);
  if (!sticky) catchCardTimer = setTimeout(() => { card.style.display = 'none'; }, 3400);
}
export function hideCatchCard() { $('catch-card').style.display = 'none'; }

let toastTimer = null;
export function showToast(text, ms = 3200) {
  const toast = $('toast');
  toast.textContent = text;
  toast.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.display = 'none'; }, ms);
}

// ---------- modal panels ----------
export function modalOpen() { return $('modal-backdrop').style.display === 'flex'; }
export function closeModal() { $('modal-backdrop').style.display = 'none'; }
function openModal(html) {
  $('modal').innerHTML = html;
  $('modal-backdrop').style.display = 'flex';
}

export function openShop(S, actions) {
  const rodRows = RODS.map((rod) => {
    const owned = S.ownedRods.includes(rod.id);
    const equipped = S.rodId === rod.id;
    const btn = equipped ? '<button disabled>EQUIPPED</button>'
      : owned ? `<button data-equip-rod="${rod.id}">EQUIP</button>`
      : `<button data-buy-rod="${rod.id}" ${S.gold < rod.price ? 'disabled style="opacity:.45"' : ''}>${fmt(rod.price)} g</button>`;
    return `<div class="shop-item ${equipped ? 'equipped' : ''}"><span class="swatch" style="background:${rod.color}"></span>` +
      `<div class="si-main"><div class="si-name">${rod.name}</div>` +
      `<div class="si-stat">power ${rod.power.toFixed(1)} · cast ${rod.cast}m · rare +${rod.rare}% — ${rod.blurb}</div></div>${btn}</div>`;
  }).join('');
  const baitRows = BAITS.map((bait) => {
    const stock = S.baitStock[bait.id] || 0;
    const equipped = S.baitId === bait.id;
    const equipBtn = equipped ? '<button disabled>IN USE</button>' : `<button data-equip-bait="${bait.id}" ${stock ? '' : 'disabled style="opacity:.45"'}>USE</button>`;
    return `<div class="shop-item ${equipped ? 'equipped' : ''}"><span class="swatch" style="background:${bait.color}"></span>` +
      `<div class="si-main"><div class="si-name">${bait.name} <span style="color:#9fe8ff">×${stock}</span></div>` +
      `<div class="si-stat">bite ×${bait.attract.toFixed(2)} · rare +${bait.rare}% — ${bait.blurb}</div></div>` +
      `<button data-buy-bait="${bait.id}" ${S.gold < bait.price ? 'disabled style="opacity:.45"' : ''}>+10 · ${bait.price} g</button>${equipBtn}</div>`;
  }).join('');
  const basketValue = S.basket.reduce((sum, e) => sum + fishValue(e.species, e.kg, S.event), 0);
  openModal(`<h2>Bay Market &amp; Tackle Shop</h2>` +
    `<div class="modal-sub">Gold: <b style="color:#ffe98a">${fmt(S.gold)}</b> · Basket: ${S.basket.length} fish worth <b style="color:#7ae08a">${fmt(basketValue)} gold</b>` +
    `${S.event && S.event.priceBonus ? ` <span style="color:#c46aff">(${S.event.name} price bonus active!)</span>` : ''} ` +
    `<button id="sell-all" style="margin-left:10px" ${S.basket.length ? '' : 'disabled style="opacity:.45"'}>SELL ALL FISH</button></div>` +
    `<div class="shop-grid"><div class="shop-col"><h4>RODS (${RODS.length})</h4>${rodRows}</div>` +
    `<div class="shop-col"><h4>BAITS (${BAITS.length})</h4>${baitRows}</div></div>`);
  $('modal').querySelectorAll('[data-buy-rod]').forEach((b) => b.onclick = () => actions.buyRod(b.dataset.buyRod));
  $('modal').querySelectorAll('[data-equip-rod]').forEach((b) => b.onclick = () => actions.equipRod(b.dataset.equipRod));
  $('modal').querySelectorAll('[data-buy-bait]').forEach((b) => b.onclick = () => actions.buyBait(b.dataset.buyBait));
  $('modal').querySelectorAll('[data-equip-bait]').forEach((b) => b.onclick = () => actions.equipBait(b.dataset.equipBait));
  const sell = $('sell-all');
  if (sell) sell.onclick = () => actions.sellAll();
}

export function openLog(S) {
  const cells = SPECIES.map((s) => {
    const rec = S.stats.bySpecies[s.id];
    const rarity = RARITY_STYLE[s.rarity];
    return `<div class="collection-cell ${rec ? '' : 'locked'}"><span class="fish-dot" style="background:${hex(s.body)}"></span>` +
      `<div><div class="c-name" style="color:${rarity.color}">${rec ? s.name : '??? ' + rarity.label}</div>` +
      `<div class="c-meta">${rec ? `caught ×${rec.count} · best ${rec.bestKg.toFixed(2)} kg` : `${s.minKg}–${s.maxKg} kg · ${s.hours.join('/')}`}</div></div></div>`;
  }).join('');
  const caughtCount = Object.keys(S.stats.bySpecies).length;
  openModal(`<h2>Catch Log &amp; Collection</h2>` +
    `<div class="modal-sub">Species discovered <b style="color:#ffe98a">${caughtCount} / ${SPECIES.length}</b> · ` +
    `lifetime ${fmt(S.stats.totalCatches)} fish · ${S.stats.totalWeightKg.toFixed(1)} kg · biggest: ${S.stats.biggestName || '—'} ${S.stats.biggestKg ? S.stats.biggestKg.toFixed(2) + ' kg' : ''} · ` +
    `today ${S.catchesToday} fish worth ${fmt(S.valueToday)} gold</div>` +
    `<div class="collection-grid">${cells}</div>`);
}

export function openMap(S, actions) {
  const cards = SPOTS.map((spot) => {
    const locked = S.level < spot.unlockLevel;
    const here = speciesAtSpot(spot.id);
    const best = here.reduce((a, b) => (RARITY_STYLE[b.rarity].weight < RARITY_STYLE[a.rarity].weight ? b : a), here[0]);
    return `<div class="spot-card ${S.spotId === spot.id ? 'current' : ''} ${locked ? 'locked' : ''}" data-spot="${spot.id}" ` +
      `style="background:linear-gradient(160deg, ${spot.sky[0]}, ${hex(spot.water)})">` +
      `<div class="s-name">${spot.name}</div><div class="s-blurb">${spot.blurb}</div>` +
      `<div class="s-meta">${locked ? `🔒 unlocks at Level ${spot.unlockLevel}` : S.spotId === spot.id ? '● you are here' : 'click to travel'} · ${here.length} species · top: ${best.name}</div></div>`;
  }).join('');
  openModal(`<h2>Fishing Spots of the Bay</h2>` +
    `<div class="modal-sub">Eight spots, each with its own species, weather and mood. Your level: <b style="color:#ffe98a">${S.level}</b></div>` +
    `<div class="spot-grid">${cards}</div>`);
  $('modal').querySelectorAll('[data-spot]').forEach((card) => {
    card.onclick = () => actions.travelTo(card.dataset.spot);
  });
}

export function openQuests(S, actions) {
  const rows = QUESTS.map((q) => {
    const prog = Math.min(questProgress(q, S.stats), q.target);
    const done = prog >= q.target;
    const claimed = S.claimedQuests.includes(q.id);
    const btn = claimed ? '<span style="color:#7ae08a;font-weight:900">✓ CLAIMED</span>'
      : done ? `<button data-claim="${q.id}">CLAIM ${q.rewardGold}g</button>`
      : `<span style="font-weight:900;color:#9fe8ff">${fmt(prog)} / ${fmt(q.target)}</span>`;
    return `<div class="quest-list-row"><div class="q-main">` +
      `<div class="quest-name"><span>${q.name}</span><span class="q-prog">+${q.rewardGold} gold · +${q.rewardXp} XP</span></div>` +
      `<div class="quest-blurb">${q.blurb}</div>` +
      `<div class="quest-track"><div class="quest-fill" style="width:${(prog / q.target) * 100}%"></div></div></div>${btn}</div>`;
  }).join('');
  openModal(`<h2>Quest Board</h2><div class="modal-sub">${QUESTS.length} quests · ${S.claimedQuests.length} claimed · rewards pay gold and XP</div>` +
    `<div style="max-height:470px;overflow-y:auto;padding-right:6px">${rows}</div>`);
  $('modal').querySelectorAll('[data-claim]').forEach((b) => b.onclick = () => actions.claimQuest(b.dataset.claim));
}

export function openEvents(S, actions) {
  const rows = EVENTS.map((event) => {
    const active = S.event && S.event.id === event.id;
    return `<div class="quest-list-row"><div class="q-main">` +
      `<div class="quest-name"><span style="color:${event.color}">${event.icon} ${event.name}</span>` +
      `<span class="q-prog">${active ? '● LIVE NOW · ' + formatCountdown(S.eventLeft) + ' left' : event.minutes + ' min'}</span></div>` +
      `<div class="quest-blurb">${event.blurb}</div>` +
      `<div class="quest-blurb" style="color:#ffe98a">${eventBonusText(event)}</div></div></div>`;
  }).join('');
  let board = '';
  if (S.event && S.event.id === 'biggest-tournament') {
    const entries = [...S.tournamentRivals.map((r) => ({ name: r.name, kg: r.bestKg, me: false })),
      { name: 'YOU', kg: S.tournamentBest, me: true }].sort((a, b) => b.kg - a.kg);
    board = `<h4 style="color:#7ae08a;letter-spacing:2px;margin:10px 0 4px">TOURNAMENT BOARD — HEAVIEST FISH</h4>` +
      entries.map((e, i) => `<div class="board-row ${e.me ? 'me' : ''}"><span>#${i + 1} ${e.name}</span><span>${e.kg.toFixed(2)} kg</span></div>`).join('');
  }
  openModal(`<h2>Festival Events</h2>` +
    `<div class="modal-sub">Six special events rotate all day — each one really changes the fishing. ` +
    `${S.event ? `Live now: <b style="color:${S.event.color}">${S.event.name}</b>` : `Next event in ${formatCountdown(S.nextEventIn)}`}</div>` +
    rows + board);
}

export function openPause(S, actions) {
  openModal(`<h2>Paused — Tidewhistle Bay</h2>` +
    `<div class="modal-sub">Mode and difficulty change how the game plays, not just the label.</div>` +
    `<div class="shop-grid"><div class="shop-col"><h4>MODE</h4>` +
    Object.values(MODES).map((m) => `<div class="shop-item ${S.mode === m.id ? 'equipped' : ''}"><div class="si-main">` +
      `<div class="si-name">${m.name}</div><div class="si-stat">${m.blurb}</div></div>` +
      `<button data-mode="${m.id}">${S.mode === m.id ? 'ACTIVE' : 'PLAY'}</button></div>`).join('') +
    `</div><div class="shop-col"><h4>DIFFICULTY</h4>` +
    Object.values(DIFFICULTIES).map((d) => `<div class="shop-item ${S.difficulty === d.id ? 'equipped' : ''}"><div class="si-main">` +
      `<div class="si-name">${d.name}</div><div class="si-stat">bite window ${(d.biteWindowMs / 1000).toFixed(2)}s · fish strength ×${d.fightScale} — ${d.blurb}</div></div>` +
      `<button data-difficulty="${d.id}">${S.difficulty === d.id ? 'ACTIVE' : 'SET'}</button></div>`).join('') +
    `</div></div>` +
    `<div class="modal-sub" style="margin-top:12px">Controls: SPACE / click — cast, hook, hold to reel, release when it surges. ` +
    `B shop · L log · M map · Q quests · E events · 1–8 travel · N next event (festival bell) · S sound ${S.muted ? 'off' : 'on'} · P resume</div>` +
    `<button id="resume-btn">RESUME FISHING</button> <button id="sound-btn">${S.muted ? 'SOUND: OFF' : 'SOUND: ON'}</button>`);
  $('modal').querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => actions.setMode(b.dataset.mode));
  $('modal').querySelectorAll('[data-difficulty]').forEach((b) => b.onclick = () => actions.setDifficulty(b.dataset.difficulty));
  $('resume-btn').onclick = () => actions.resume();
  $('sound-btn').onclick = () => actions.toggleSound();
}
