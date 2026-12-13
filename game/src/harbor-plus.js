// harbor-plus.js — v2 layer for Tidewhistle Bay: depth zones, daily orders,
// a rival tournament board, sonar forecast, perfect-hook timing, twelve new
// species with two new spots, extra gear/quests/events, and a much denser
// living harbor scene (rings, schools, reeds, bunting, lanterns, sailboat).
import * as THREE from '../vendor/three.min.js';
import { SPECIES } from './fish-species.js';
import { RODS, BAITS, SPOTS } from './gear-and-spots.js';
import { QUESTS, EVENTS, TOURNAMENT_RIVALS } from './quests-and-events.js';

// ---------- new spots (10 total) ----------
SPOTS.push(
  { id: 'kelp-harbor', name: 'Kelp Harbor', unlockLevel: 4, weatherLean: 'breezy', props: 'coral',
    sky: ['#6fc7c2', '#e2f6ec'], water: 0x2aa8a2, deep: 0x1a7a78, sand: 0xeed9a8, grass: 0x57a86b, fog: 0xd8f2e8,
    blurb: 'Kelp forests sway below the moored boats; big shadows cruise the green.' },
  { id: 'starfall-reef', name: 'Starfall Reef', unlockLevel: 8, weatherLean: 'clear-night', props: 'lagoon',
    sky: ['#2c3e70', '#7a86c8'], water: 0x27548f, deep: 0x173a66, sand: 0xd9c9a3, grass: 0x3f7a5e, fog: 0x9aa8d8,
    blurb: 'Fallen stars glitter on the reef; the rarest fins rise after dark.' },
);

// ---------- twelve new species (48 total), each tagged with a depth zone ----------
const NEW_FISH = [
  ['kelp-runner', 'Kelp Runner', 'common', 0x3fae6a, 0xd8f2c8, 0x1f7a4a, 'stripes', 0.4, 2.2, 9, 0.35, 6, 'shallow', ['kelp-harbor', 'sunny-cove'], ['dawn', 'day']],
  ['harbor-mullet', 'Harbor Mullet', 'common', 0x8fb8c9, 0xeaf6fb, 0x4a7a94, 'none', 0.3, 1.8, 8, 0.3, 5, 'shallow', ['kelp-harbor', 'coral-pier'], ['day', 'dusk']],
  ['sand-goby-king', 'Sand Goby King', 'rare', 0xd9a441, 0xffe9b8, 0x9a6a1f, 'spots', 0.8, 3.4, 34, 0.5, 16, 'mid', ['sunny-cove', 'kelp-harbor'], ['day']],
  ['tidepool-darter', 'Tidepool Darter', 'rare', 0x37c8d9, 0xd2fbff, 0x147a94, 'band', 0.5, 2.6, 38, 0.55, 18, 'shallow', ['coral-pier', 'starfall-reef'], ['dawn', 'dusk']],
  ['brine-lancer', 'Brine Lancer', 'rare', 0x4a6fd9, 0xcfe0ff, 0x223a7a, 'stripes', 1.2, 5.5, 55, 0.7, 24, 'deep', ['kelp-harbor', 'coral-pier'], ['day', 'dusk']],
  ['kelp-dragonet', 'Kelp Dragonet', 'epic', 0x2e9a5a, 0xb8ffd2, 0xff8a3a, 'spots', 1.5, 6.8, 120, 0.85, 42, 'mid', ['kelp-harbor', 'misty-marsh'], ['dawn', 'dusk']],
  ['abyssal-lantern', 'Abyssal Lantern', 'epic', 0x27355e, 0x8fd8ff, 0xffd23a, 'glow', 2.0, 9.5, 165, 0.95, 55, 'deep', ['starfall-reef', 'moonlit-lagoon'], ['night']],
  ['starfall-stingray', 'Starfall Stingray', 'epic', 0x5a4a9a, 0xd8ccff, 0xffd23a, 'spots', 3.0, 12.0, 210, 1.0, 68, 'deep', ['starfall-reef', 'coral-pier'], ['dusk', 'night']],
  ['comet-koi', 'Comet Koi', 'epic', 0xff7a4a, 0xfff0d8, 0xd93a5a, 'band', 1.8, 7.4, 190, 0.9, 60, 'mid', ['starfall-reef', 'moonlit-lagoon'], ['night', 'dawn']],
  ['gilded-oarfish', 'Gilded Oarfish', 'legend', 0xf2c23a, 0xfff3c8, 0xd94a2e, 'band', 4.0, 16.0, 520, 1.25, 140, 'deep', ['starfall-reef', 'aurora-fjord'], ['night']],
  ['harbor-leviathan-pup', 'Harbor Leviathan Pup', 'legend', 0x1f6f8f, 0xa8e8ff, 0x0f3a54, 'glow', 5.0, 19.0, 640, 1.35, 165, 'deep', ['kelp-harbor', 'starfall-reef'], ['dusk', 'night']],
  ['prism-seahorse', 'Prism Seahorse', 'rare', 0xe85da8, 0xffd8ee, 0x7a2e8f, 'glow', 0.3, 1.6, 72, 0.45, 30, 'shallow', ['starfall-reef', 'moonlit-lagoon'], ['dawn', 'night']],
];
for (const [id, name, rarity, body, belly, fin, pattern, minKg, maxKg, price, fight, xp, depth, spots, hours] of NEW_FISH) {
  SPECIES.push({ id, name, rarity, body, belly, fin, pattern,
    shape: [1.7, 0.95, 0.55], minKg, maxKg, price, fight, xp, spots, hours, depth });
}
// Tag every older species with the zone it truly haunts, so depth choice
// reshapes the whole pool instead of only the newcomers.
for (const s of SPECIES) {
  if (s.depth) continue;
  s.depth = (s.rarity === 'legend' || s.maxKg >= 9) ? 'deep'
    : (s.rarity === 'epic' || s.maxKg >= 4) ? 'mid' : 'shallow';
}

// ---------- new gear, spliced where shoppers will actually see it ----------
RODS.splice(4, 0,
  { id: 'kelp-weave-rod', name: 'Kelp-Weave Rod', power: 2.05, cast: 27, rare: 8, price: 850, color: '#2e9a6a', blurb: 'Braided kelp flexes, never snaps.' },
  { id: 'starfall-rod', name: 'Starfall Rod', power: 2.35, cast: 33, rare: 12, price: 1600, color: '#7a86e8', blurb: 'Meteor-glass tip hums near legends.' });
BAITS.splice(4, 0,
  { id: 'kelp-crab-bit', name: 'Kelp Crab Bit', attract: 1.58, rare: 8, price: 95, color: '#3fae6a', blurb: 'Harbor crabs, harbor giants.' },
  { id: 'star-mote-bait', name: 'Star Mote Bait', attract: 1.72, rare: 12, price: 150, color: '#c8ccff', blurb: 'Glittering motes from the reef.' });

// ---------- new quests (24) and events (8) ----------
QUESTS.push(
  { id: 'q-order-runner', name: 'Order Runner', kind: 'catch', target: 90, rewardGold: 700, rewardXp: 90, blurb: 'Land 90 fish filling harbor orders.' },
  { id: 'q-deep-diver', name: 'Deep Diver', kind: 'rare', target: 25, rewardGold: 900, rewardXp: 110, blurb: 'Catch 25 rare-or-better fish from the deep zone.' },
  { id: 'q-kelp-explorer', name: 'Kelp Explorer', kind: 'species', target: 30, rewardGold: 1100, rewardXp: 130, blurb: 'Discover 30 different species.' },
  { id: 'q-starfall-witness', name: 'Starfall Witness', kind: 'legend', target: 3, rewardGold: 2000, rewardXp: 220, blurb: 'Land 3 legendary fish under falling stars.' });
EVENTS.push(
  { id: 'kelp-bloom', name: 'Kelp Bloom', icon: '❧', color: '#3fae6a', minutes: 5,
    rareBonus: 12, priceBonus: 0.15, xpBonus: 0.25, weightBonus: 0.15,
    blurb: 'The kelp blooms green and rich: rare fish +12%, weight +15%, prices +15%.' },
  { id: 'starfall-shower', name: 'Starfall Shower', icon: '✷', color: '#a8b8ff', minutes: 5,
    rareBonus: 16, priceBonus: 0, xpBonus: 0.75, weightBonus: 0.05,
    blurb: 'Stars rain on the reef: rare fish +16%, XP +75% while they fall.' });
TOURNAMENT_RIVALS.push({ name: 'Captain Kelp', bestKg: 10.6 }, { name: 'Nova Reel', bestKg: 12.8 });

// ---------- depth zones: the cast ring you choose reshapes the pool ----------
export const DEPTH_ZONES = [
  { id: 'shallow', label: 'SHALLOW', hint: 'fast · small', color: '#7fe8ff' },
  { id: 'mid', label: 'MID-WATER', hint: 'epics rise', color: '#37c8a8' },
  { id: 'deep', label: 'DEEP', hint: 'giants!', color: '#7a86ff' },
];
let depthIndex = 2;
export function getDepthZone() { return DEPTH_ZONES[depthIndex]; }
export function setDepthZone(i) {
  depthIndex = Math.max(0, Math.min(2, i | 0));
  paintDepthPills();
  return DEPTH_ZONES[depthIndex];
}
export function depthWeight(species) {
  const zone = DEPTH_ZONES[depthIndex].id;
  if (species.depth === zone) return 3.4;
  const order = ['shallow', 'mid', 'deep'];
  return Math.abs(order.indexOf(species.depth) - depthIndex) === 1 ? 0.75 : 0.22;
}
export function depthBiteScale() { return [0.72, 1.0, 1.35][depthIndex]; }

// ---------- daily orders board: three buyers, real gold on delivery ----------
const BUYERS = ['Innkeeper Rosa', 'Chef Marlow', 'Widow Fen', 'Captain Kelp', 'Baker June', 'Nova Reel'];
let orders = [];
let orderDay = -1;
function seedOrders(day) {
  let seed = 987654321 + day * 7919;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const pool = SPECIES.filter((s) => s.rarity !== 'legend');
  const used = new Set();
  orders = [0, 1, 2].map((i) => {
    let sp = pool[Math.floor(rnd() * pool.length)];
    while (used.has(sp.id)) sp = pool[Math.floor(rnd() * pool.length)];
    used.add(sp.id);
    const need = 2 + Math.floor(rnd() * 3);
    return { buyer: BUYERS[Math.floor(rnd() * BUYERS.length)], speciesId: sp.id,
      name: sp.name, need, got: i === 0 ? need - 1 : Math.floor(rnd() * need),
      reward: Math.round(sp.price * need * 1.9) + 40, done: false };
  });
  orderDay = day;
}
export function getOrders(day) { if (orderDay !== day) seedOrders(day); return orders; }

// ---------- sonar forecast: reads the spot pool, names what is rising ----------
export function sonarForecast(spotId, hour) {
  const zone = DEPTH_ZONES[depthIndex].id;
  const atSpot = SPECIES.filter((s) => s.spots.includes(spotId));
  const here = atSpot.filter((s) => s.depth === zone);
  const ranked = [...(here.length ? here : atSpot)].sort((a, b) => b.price - a.price);
  const top = ranked[0];
  const activity = 62 + ((hour * 7 + depthIndex * 13) % 34);
  return top ? { species: top.name, activity: Math.round(activity), zone: DEPTH_ZONES[depthIndex].label }
    : { species: 'quiet water', activity: 18, zone: DEPTH_ZONES[depthIndex].label };
}

// ---------- perfect-hook timing: grade the press against the bite window ----------
let lastHookGrade = '';
export function perfectHookGrade(state) {
  const left = Math.max(0, state.biteDeadline - performance.now());
  const grade = left > 450 ? 'PERFECT HOOK!' : left > 180 ? 'Clean hook' : 'Late hook…';
  lastHookGrade = grade;
  return { grade, perfect: left > 450, leftMs: Math.round(left) };
}
export function hookGradeText() { return lastHookGrade; }

// ---------- catch hook: orders fill, rivals react, gold lands ----------
export function onCatchPlus(state, species, kg) {
  const notes = [];
  for (const o of getOrders(state.day)) {
    if (!o.done && o.speciesId === species.id && o.got < o.need) {
      o.got += 1;
      if (o.got >= o.need) { o.done = true; state.gold += o.reward; notes.push(`Order for ${o.buyer} complete: +${o.reward} gold`); }
      else notes.push(`${o.buyer}'s order: ${o.got}/${o.need} ${o.name}`);
    }
  }
  if (kg > (state.tournamentBest || 0)) state.tournamentBest = kg;
  paintBoards(state);
  return notes;
}
export function rivalBoard(state) {
  const rows = TOURNAMENT_RIVALS.map((r) => ({ name: r.name, kg: r.bestKg }))
    .sort((a, b) => b.kg - a.kg).slice(0, 4);
  rows.push({ name: 'YOU', kg: state.tournamentBest || 0, you: true });
  return rows.sort((a, b) => b.kg - a.kg);
}

// ---------- DOM: depth pills, orders+rival board, sonar, hook ring ----------
let uiState = null;
let pillEls = [];
function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}
function paintDepthPills() {
  pillEls.forEach((p, i) => p.classList.toggle('hp-on', i === depthIndex));
  const sonar = document.getElementById('hp-sonar');
  if (sonar && uiState) {
    const f = sonarForecast(uiState.spotId, uiState.hour);
    sonar.innerHTML = `SONAR ${f.zone}: <b>${f.species}</b> rising ${f.activity}%`;
  }
}
function paintBoards(state) {
  const box = document.getElementById('hp-orders');
  if (!box || !state) return;
  const rows = getOrders(state.day).map((o) =>
    `<div class="hp-row${o.done ? ' hp-done' : ''}"><span>${o.done ? '✓' : '▸'} <b>${o.name}</b> → ${o.buyer.split(' ').pop()}</span>` +
    `<span class="hp-num">${o.got}/${o.need} · ${o.reward}g</span></div>`).join('');
  const rivals = rivalBoard(state).map((r, i) =>
    `<span class="${r.you ? 'hp-you' : ''}">${i + 1} ${r.you ? 'YOU' : r.name.split(' ').pop()} ${r.kg.toFixed(1)}</span>`).join(' · ') + ' kg';
  box.innerHTML = `<div class="hp-head">DAILY ORDERS · buyers pay gold</div>${rows}` +
    `<div class="hp-head hp-rival-head">RIVAL TOURNAMENT · biggest kg</div><div class="hp-rivals">${rivals}</div>`;
}
function mountDom(state) {
  const style = el('style');
  style.textContent = [
    '.hp-panel{position:fixed;z-index:6;background:rgba(8,34,52,.88);border:2px solid #2e7aa8;border-radius:14px;',
    'color:#eaf6fb;font-family:inherit;padding:9px 12px;box-shadow:0 6px 18px rgba(0,0,0,.35)}',
    '#hp-orders{left:12px;top:505px;width:262px;font-size:12px;line-height:1.25;padding:6px 11px}',
    '.hp-head{font-size:11px;letter-spacing:1.6px;color:#7fe8ff;font-weight:700;margin-bottom:4px}',
    '.hp-rival-head{margin-top:7px;color:#ffd23a}',
    '.hp-row{display:flex;justify-content:space-between;gap:8px;padding:2px 0;border-bottom:1px dashed rgba(127,232,255,.25)}',
    '.hp-done{color:#8fe89a}.hp-num{color:#ffe98a;white-space:nowrap;font-weight:700}',
    '.hp-rivals{font-size:11px;line-height:1.45}.hp-you{color:#ffd23a;font-weight:800}',
    '#hp-depth{left:50%;top:112px;transform:translateX(-50%);display:flex;align-items:center;gap:7px;padding:6px 12px;white-space:nowrap}',
    '.hp-pill{display:inline-block;margin:0;padding:5px 13px;border-radius:999px;border:2px solid #2e7aa8;',
    'background:rgba(10,50,74,.9);color:#cfeefb;font-weight:800;font-size:13px;cursor:pointer}',
    '.hp-pill small{display:block;font-weight:600;font-size:10px;color:#9fd4e8}',
    '.hp-pill.hp-on{background:linear-gradient(180deg,#ffb821,#f07f1a);color:#2a1602;border-color:#ffe98a}',
    '.hp-pill.hp-on small{color:#5a3405}',
    '#hp-sonar{font-size:11.5px;line-height:1.3;color:#bfeaff;text-align:left}',
    '#hp-sonar b{color:#ffe98a}',
    '#hp-ring{position:fixed;z-index:7;left:50%;top:46%;width:150px;height:150px;margin:-75px 0 0 -75px;',
    'border:5px solid #ffd23a;border-radius:50%;display:none;pointer-events:none;',
    'box-shadow:0 0 24px rgba(255,210,58,.75),inset 0 0 24px rgba(255,210,58,.35)}',
    '#hp-grade{position:fixed;z-index:7;left:50%;top:238px;transform:translateX(-50%);display:none;',
    'background:linear-gradient(180deg,#ffd23a,#f07f1a);color:#2a1602;font-weight:900;font-size:21px;',
    'padding:5px 18px;border-radius:999px;border:2px solid #fff3c8;box-shadow:0 6px 16px rgba(0,0,0,.4)}',
  ].join('');
  document.head.appendChild(style);
  const ordersBox = el('div', 'hp-panel'); ordersBox.id = 'hp-orders';
  document.body.appendChild(ordersBox);
  const depthBox = el('div', 'hp-panel'); depthBox.id = 'hp-depth';
  depthBox.appendChild(el('div', 'hp-head', '◎ DEPTH<br>Z·X·C'));
  pillEls = DEPTH_ZONES.map((z, i) => {
    const b = el('button', 'hp-pill', `${z.label}<small>${z.hint}</small>`);
    b.addEventListener('click', () => setDepthZone(i));
    depthBox.appendChild(b);
    return b;
  });
  const sonar = el('div'); sonar.id = 'hp-sonar';
  depthBox.appendChild(sonar);
  document.body.appendChild(depthBox);
  const ring = el('div'); ring.id = 'hp-ring'; document.body.appendChild(ring);
  const grade = el('div'); grade.id = 'hp-grade'; document.body.appendChild(grade);
  window.addEventListener('keydown', (e) => {
    const zi = ['z', 'x', 'c'].indexOf(e.key.toLowerCase());
    if (zi >= 0) setDepthZone(zi);
  });
  paintBoards(state);
  paintDepthPills();
}
function tickDom(state) {
  const ring = document.getElementById('hp-ring');
  const grade = document.getElementById('hp-grade');
  if (!ring || !grade) return;
  if (state.phase === 'bite') {
    const left = Math.max(0, state.biteDeadline - performance.now());
    const scale = 0.45 + Math.min(1, left / 1100) * 0.85;
    ring.style.display = 'block';
    ring.style.transform = `scale(${scale.toFixed(3)})`;
    ring.style.borderColor = left > 650 ? '#8fe89a' : left > 320 ? '#ffd23a' : '#ff5a4a';
  } else ring.style.display = 'none';
  if (state.phase === 'fight' && lastHookGrade) {
    grade.style.display = 'block';
    grade.textContent = lastHookGrade === 'PERFECT HOOK!' ? '★ PERFECT HOOK! ★' : lastHookGrade;
  } else if (state.phase === 'shot' && lastHookGrade) {
    grade.style.display = 'block';
    grade.textContent = lastHookGrade;
  } else grade.style.display = 'none';
}
export function showHookGrade(text) { lastHookGrade = text; }

// ---------- scenery: a harbor that feels crowded with life ----------
const anim = { birds: [], shadows: [], rings: [], lanterns: [], clouds: [], sparkles: null, sails: [] };
function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02, flatShading: true, ...opts });
}
function put(parent, geo, material, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
  m.castShadow = true; m.receiveShadow = true;
  parent.add(m);
  return m;
}
let rngState = 20261214;
function rnd() { rngState = (rngState * 1103515245 + 12345) % 2147483648; return rngState / 2147483648; }
function between(a, b) { return a + rnd() * (b - a); }
function glowTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0, inner); grad.addColorStop(1, outer);
  g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function textSprite(text, color) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64;
  const g = c.getContext('2d');
  g.font = '900 34px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 8; g.strokeStyle = 'rgba(4,32,48,.85)'; g.strokeText(text, 128, 32);
  g.fillStyle = color; g.fillText(text, 128, 32);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  sp.scale.set(3.4, 0.85, 1);
  return sp;
}
function buildDepthRings(scene) {
  const rings = [
    [3.1, 0x7fe8ff, 'SHALLOW', 5.9, 4.6], [5.3, 0x37c8a8, 'MID', 8.2, 3.4], [7.6, 0x8a96ff, 'DEEP', 10.4, 1.6],
  ];
  for (const [radius, color, label, lx, lz] of rings) {
    const ring = put(scene, new THREE.TorusGeometry(radius, 0.09, 8, 64),
      mat(color, { emissive: color, emissiveIntensity: 0.55, transparent: true, opacity: 0.8 }),
      2.4, 0.12, 1.9, Math.PI / 2);
    ring.castShadow = false;
    const tag = textSprite(label, '#eafcff');
    tag.position.set(lx, 0.55, lz);
    scene.add(tag);
  }
}
function buildWaterLife(scene) {
  const padGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.07, 9);
  const padMat = mat(0x2e9a5a); const padMat2 = mat(0x57c86a);
  const flowerMat = mat(0xff8ac2, { emissive: 0xaa2e6a, emissiveIntensity: 0.35 });
  for (let i = 0; i < 30; i++) {
    const x = between(-13, 15); const z = between(-4.5, 8.5);
    if (Math.abs(x - 2.4) < 3.4 && Math.abs(z - 1.9) < 3) continue;
    put(scene, padGeo, i % 2 ? padMat : padMat2, x, 0.1, z, 0, rnd() * 3, 0, between(0.6, 1.5), 1, between(0.6, 1.5));
    if (i % 4 === 0) put(scene, new THREE.SphereGeometry(0.2, 8, 6), flowerMat, x + 0.3, 0.3, z);
  }
  const reedMat = mat(0x2e7a4a); const tipMat = mat(0x8a5a2e);
  const reedGeo = new THREE.CylinderGeometry(0.045, 0.07, 2.4, 5);
  for (let c = 0; c < 16; c++) {
    const cx = -14 + c * 1.9 + between(-0.5, 0.5); const cz = c % 3 === 0 ? 8.6 : -4.9 + between(-0.4, 0.4);
    for (let i = 0; i < 6; i++) {
      const x = cx + between(-0.45, 0.45); const z = cz + between(-0.35, 0.35);
      put(scene, reedGeo, reedMat, x, 1.0, z, between(-0.09, 0.09), 0, between(-0.12, 0.12));
      if (i % 2) put(scene, new THREE.CylinderGeometry(0.09, 0.09, 0.55, 6), tipMat, x, 2.25, z);
    }
  }
  const coralMats = [mat(0xff7a8a), mat(0xffa53a), mat(0xb87aff), mat(0x37c8a8)];
  for (let i = 0; i < 26; i++) {
    const x = between(7, 16); const z = between(-4, 7);
    put(scene, new THREE.ConeGeometry(between(0.25, 0.55), between(0.7, 1.7), 6),
      coralMats[i % 4], x, 0.35, z, between(-0.25, 0.25), 0, between(-0.25, 0.25));
  }
  const shadowMat = mat(0x0b3a54, { transparent: true, opacity: 0.34 });
  const shadowGeo = new THREE.SphereGeometry(1, 10, 6);
  for (let i = 0; i < 16; i++) {
    const s = put(scene, shadowGeo, shadowMat, between(-11, 14), 0.06, between(-3.5, 7.5),
      0, rnd() * 6.3, 0, between(0.9, 1.9), 0.09, between(0.35, 0.6));
    s.castShadow = false;
    anim.shadows.push({ mesh: s, cx: s.position.x, cz: s.position.z, r: between(1.2, 3.4), sp: between(0.14, 0.4), ph: rnd() * 6.3 });
  }
  const ringMat = mat(0xeafcff, { transparent: true, opacity: 0.65, emissive: 0xbfeaff, emissiveIntensity: 0.4 });
  for (let i = 0; i < 7; i++) {
    const r = put(scene, new THREE.TorusGeometry(1, 0.05, 6, 40), ringMat,
      between(-10, 13), 0.14, between(-3, 7), Math.PI / 2);
    r.castShadow = false;
    anim.rings.push({ mesh: r, ph: rnd() });
  }
  const sparkGeo = new THREE.BufferGeometry();
  const pts = [];
  for (let i = 0; i < 320; i++) pts.push(between(-17, 18), 0.16, between(-5.5, 10));
  sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({
    color: 0xeafcff, size: 0.17, transparent: true, opacity: 0.85, depthWrite: false }));
  scene.add(sparks);
  anim.sparkles = sparks;
  const lanternGlow = glowTexture('rgba(255,190,90,.95)', 'rgba(255,140,40,0)');
  for (let i = 0; i < 9; i++) {
    const x = between(-12, 15); const z = between(-4, 8);
    const g = new THREE.Group(); g.position.set(x, 0.28, z); scene.add(g);
    put(g, new THREE.BoxGeometry(0.42, 0.5, 0.42),
      mat(0xffb84a, { emissive: 0xff8a1a, emissiveIntensity: 1.15 }), 0, 0, 0, 0, rnd() * 3, 0);
    put(g, new THREE.ConeGeometry(0.42, 0.3, 4), mat(0xd94a2e), 0, 0.42, 0, 0, Math.PI / 4, 0);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: lanternGlow, transparent: true, opacity: 0.75, depthWrite: false }));
    halo.scale.set(1.7, 1.7, 1); g.add(halo);
    const streak = put(g, new THREE.PlaneGeometry(0.5, 2.2),
      mat(0xffb84a, { transparent: true, opacity: 0.3, emissive: 0xff8a1a, emissiveIntensity: 0.7 }),
      0, -0.16, 1.2, -Math.PI / 2);
    streak.castShadow = false;
    anim.lanterns.push({ group: g, ph: rnd() * 6.3 });
  }
}
function buildDockAndShore(scene) {
  const wood = mat(0x9a6a3f); const woodDark = mat(0x6f4a2a);
  const crateAt = (x, y, z, ry, tint) => {
    put(scene, new THREE.BoxGeometry(1.05, 1.05, 1.05), mat(tint), x, y, z, 0, ry, 0);
    put(scene, new THREE.BoxGeometry(1.12, 0.16, 1.12), woodDark, x, y + 0.45, z, 0, ry, 0);
  };
  crateAt(-12.6, 1.55, 5.4, 0.3, 0xb8844f); crateAt(-12.4, 2.6, 5.5, -0.15, 0xa8743f);
  crateAt(-11.3, 1.55, 6.3, 0.7, 0xc9945f); crateAt(10.8, 1.0, -4.6, 0.4, 0xb8844f);
  crateAt(12.0, 1.0, -4.2, -0.3, 0xa8743f); crateAt(-6.2, 1.5, 8.6, 0.2, 0xc9945f);
  const barrelAt = (x, y, z, tint) => {
    put(scene, new THREE.CylinderGeometry(0.52, 0.46, 1.25, 10), mat(tint), x, y, z);
    put(scene, new THREE.TorusGeometry(0.52, 0.05, 6, 18), woodDark, x, y + 0.32, z, Math.PI / 2);
    put(scene, new THREE.TorusGeometry(0.5, 0.05, 6, 18), woodDark, x, y - 0.32, z, Math.PI / 2);
  };
  barrelAt(-13.6, 1.65, 7.2, 0x7a9ab8); barrelAt(-12.7, 1.65, 8.1, 0xb85a4a);
  barrelAt(13.2, 1.1, -3.4, 0x7a9ab8); barrelAt(-4.6, 1.6, 9.2, 0x4a9a7a);
  // bucket of the day's fish, tails up, beside the fisher
  put(scene, new THREE.CylinderGeometry(0.62, 0.46, 0.95, 10), mat(0x3a7ab8), -7.6, 1.55, 6.9);
  for (let i = 0; i < 5; i++) {
    put(scene, new THREE.ConeGeometry(0.2, 0.75, 4), mat([0x8fd8ff, 0xffb84a, 0xff8ac2][i % 3]),
      -7.6 + between(-0.3, 0.3), 2.25, 6.9 + between(-0.3, 0.3), between(-0.5, 0.5), 0, between(-0.6, 0.6));
  }
  const net = put(scene, new THREE.TorusGeometry(0.95, 0.07, 8, 24), mat(0xd8c9a3), -10.9, 2.1, 8.8, 0.35, 0.4, 0);
  put(scene, new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), wood, -11.5, 1.5, 9.3, 0, 0, 0.75);
  net.castShadow = false;
  put(scene, new THREE.TorusGeometry(0.55, 0.16, 8, 20), mat(0xc9a86a), -5.6, 1.18, 7.6, Math.PI / 2);
  put(scene, new THREE.TorusGeometry(0.4, 0.13, 8, 20), mat(0xb8945a), -5.6, 1.34, 7.6, Math.PI / 2);
  const postGlow = glowTexture('rgba(255,210,120,.95)', 'rgba(255,150,50,0)');
  for (const [x, z] of [[-13.8, 4.4], [-4.2, 10.2], [14.6, -2.2]]) {
    put(scene, new THREE.CylinderGeometry(0.11, 0.14, 3.6, 7), woodDark, x, 2.4, z);
    put(scene, new THREE.BoxGeometry(0.55, 0.65, 0.55),
      mat(0xffc85a, { emissive: 0xff9a1a, emissiveIntensity: 1.3 }), x, 4.45, z, 0, 0.4, 0);
    put(scene, new THREE.ConeGeometry(0.55, 0.4, 4), mat(0x2e5a7a), x, 4.95, z, 0, Math.PI / 4, 0);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: postGlow, transparent: true, opacity: 0.8, depthWrite: false }));
    halo.scale.set(2.6, 2.6, 1); halo.position.set(x, 4.45, z); scene.add(halo);
  }
  // festival bunting strung across the whole shore
  const flagMats = [0xff5a4a, 0xffd23a, 0x37c8a8, 0xff8ac2, 0x4db2ff, 0xff8a3a].map((c) => mat(c));
  const flagGeo = new THREE.ConeGeometry(0.34, 0.85, 3);
  for (const [z, y0] of [[-6.6, 6.4], [-8.2, 7.4]]) {
    for (let i = 0; i <= 30; i++) {
      const t = i / 30; const x = -16 + t * 32;
      const y = y0 - Math.sin(t * Math.PI * 3) * 0.55 - 0.4;
      if (i % 1 === 0) put(scene, flagGeo, flagMats[i % 6], x, y, z, Math.PI, 0, 0, 1, 1, 0.35);
    }
  }
  for (const x of [-16, -5.3, 5.3, 16]) put(scene, new THREE.CylinderGeometry(0.09, 0.12, 7.6, 6), woodDark, x, 3.4, -6.6);
  // layered hills + pine forest behind the shore
  const hillMats = [mat(0x3f8a5e), mat(0x57a86b), mat(0x2e6f7a)];
  [[-21, -20, 8, 8.5], [19, -21, 9, 9.5], [0, -25, 12, 7.5], [-10, -23, 7, 6.5], [10, -24, 7, 7]].forEach(([x, z, r, h], i) => {
    put(scene, new THREE.ConeGeometry(r, h, 7), hillMats[i % 3], x, h / 2 - 0.5, z, 0, i * 0.7, 0);
    put(scene, new THREE.ConeGeometry(r * 0.22, h * 0.22, 7), mat(0xf4fbff), x, h - h * 0.11 - 0.5, z, 0, i * 0.7, 0);
  });
  const pineMat = mat(0x1f6f4a); const pineMat2 = mat(0x2e8a5a);
  for (let i = 0; i < 30; i++) {
    const x = between(-18, 18); const z = between(-11.5, -8.2); const h = between(1.3, 2.5);
    if (Math.abs(x + 11) < 3.4 && z > -10) continue;
    put(scene, new THREE.CylinderGeometry(0.13, 0.18, 0.8, 6), woodDark, x, 0.7, z);
    put(scene, new THREE.ConeGeometry(h * 0.42, h, 7), i % 2 ? pineMat : pineMat2, x, 0.9 + h / 2, z);
    put(scene, new THREE.ConeGeometry(h * 0.3, h * 0.7, 7), i % 2 ? pineMat2 : pineMat, x, 1.3 + h * 0.75, z);
  }
  const bloomMats = [0xff8ac2, 0xffd23a, 0xffffff, 0xff7a4a].map((c) => mat(c, { emissive: c, emissiveIntensity: 0.25 }));
  for (let i = 0; i < 90; i++) {
    put(scene, new THREE.SphereGeometry(0.14, 6, 5), bloomMats[i % 4],
      between(-17, 17), 0.55, between(-7.4, -5.6));
  }
  const rockMat = mat(0x7a8a94);
  for (let i = 0; i < 14; i++) {
    put(scene, new THREE.DodecahedronGeometry(between(0.4, 1.0), 0), rockMat,
      between(-16, 17), 0.25, i % 2 ? between(8.8, 10.5) : between(-5.6, -4.6), rnd() * 3, rnd() * 3, 0);
  }
}
function buildSkyAndBoats(scene) {
  const cloudMat = mat(0xffffff, { transparent: true, opacity: 0.92 });
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    g.position.set(between(-22, 22), between(13.5, 18), between(-24, -14));
    for (let j = 0; j < 5; j++) {
      put(g, new THREE.SphereGeometry(between(1.1, 2.1), 9, 7), cloudMat,
        j * 1.5 - 3, between(-0.3, 0.5), between(-0.5, 0.5), 0, 0, 0, 1.25, 0.62, 1);
    }
    scene.add(g);
    anim.clouds.push({ group: g, sp: between(0.12, 0.3) });
  }
  const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTexture('rgba(255,236,170,1)', 'rgba(255,180,60,0)'), transparent: true, opacity: 0.95, depthWrite: false }));
  sunGlow.scale.set(13, 13, 1); sunGlow.position.set(19, 15.5, -26); scene.add(sunGlow);
  const birdMat = mat(0x223a54);
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group();
    g.position.set(between(-18, 18), between(10.5, 14.5), between(-16, -6));
    const wl = put(g, new THREE.BoxGeometry(1.15, 0.09, 0.34), birdMat, -0.55, 0, 0, 0, 0, 0.42);
    const wr = put(g, new THREE.BoxGeometry(1.15, 0.09, 0.34), birdMat, 0.55, 0, 0, 0, 0, -0.42);
    scene.add(g);
    anim.birds.push({ group: g, wl, wr, sp: between(0.7, 1.4), ph: rnd() * 6.3 });
  }
  const sailboat = (x, z, ry, sailTint, hullTint) => {
    const g = new THREE.Group(); g.position.set(x, 0.35, z); g.rotation.y = ry; scene.add(g);
    put(g, new THREE.CylinderGeometry(0.7, 0.28, 4.6, 7), mat(hullTint), 0, 0.35, 0, 0, 0, Math.PI / 2, 1, 1, 1.5);
    put(g, new THREE.CylinderGeometry(0.07, 0.09, 5.2, 6), mat(0x6f4a2a), 0, 2.9, 0);
    const sailShape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0, 4.3), new THREE.Vector2(2.5, 0.25)]);
    const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape),
      mat(sailTint, { side: THREE.DoubleSide }));
    sail.position.set(0.12, 0.95, 0); sail.castShadow = true; g.add(sail);
    const stripe = new THREE.Mesh(new THREE.ShapeGeometry(
      new THREE.Shape([new THREE.Vector2(0, 1.15), new THREE.Vector2(0, 1.75), new THREE.Vector2(1.55, 1.32)])),
      mat(0xff5a4a, { side: THREE.DoubleSide }));
    stripe.position.set(0.14, 0.95, 0.01); g.add(stripe);
    put(g, new THREE.ConeGeometry(0.34, 0.9, 3), mat(0xffd23a), 0.45, 5.65, 0, 0, 0, -Math.PI / 2, 1, 1, 0.3);
    const wake = put(g, new THREE.PlaneGeometry(5.6, 1.7),
      mat(0xeafcff, { transparent: true, opacity: 0.35 }), -0.6, -0.22, 0, -Math.PI / 2);
    wake.castShadow = false;
    anim.sails.push({ group: g, ph: rnd() * 6.3, baseY: 0.35 });
    return g;
  };
  sailboat(-15.5, -1.5, 0.5, 0xffffff, 0xb84a3a);
  sailboat(16.8, 3.8, -0.7, 0xffe9b8, 0x2e6f8f);
  // a leaping silhouette school arcing out of the water, mid-scene
  const leapMat = mat(0x2e7ab8, { emissive: 0x1a4a7a, emissiveIntensity: 0.4 });
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    put(scene, new THREE.ConeGeometry(0.34, 1.5, 7), leapMat,
      -3.5 + t * 6.5, 0.5 + Math.sin(t * Math.PI) * 1.7, -2.8, 0, 0, -0.9 + t * 1.8, 1, 1, 0.45);
  }
}
function tickScene(nowMs) {
  const t = nowMs / 1000;
  for (const b of anim.birds) {
    b.group.position.x += Math.sin(t * 0.11 + b.ph) * 0.012 * b.sp;
    b.group.position.y += Math.cos(t * 1.7 + b.ph) * 0.006;
    const flap = Math.sin(t * 7 + b.ph) * 0.5;
    b.wl.rotation.z = 0.42 + flap; b.wr.rotation.z = -0.42 - flap;
  }
  for (const s of anim.shadows) {
    s.mesh.position.x = s.cx + Math.cos(t * s.sp + s.ph) * s.r;
    s.mesh.position.z = s.cz + Math.sin(t * s.sp + s.ph) * s.r * 0.55;
    s.mesh.rotation.y = -(t * s.sp + s.ph);
  }
  for (const r of anim.rings) {
    const k = (t * 0.45 + r.ph) % 1;
    r.mesh.scale.setScalar(0.5 + k * 2.3);
    r.mesh.material.opacity = 0.65 * (1 - k);
  }
  for (const l of anim.lanterns) {
    l.group.position.y = 0.28 + Math.sin(t * 1.6 + l.ph) * 0.09;
    l.group.rotation.z = Math.sin(t * 1.3 + l.ph) * 0.08;
  }
  for (const c of anim.clouds) {
    c.group.position.x += c.sp * 0.016;
    if (c.group.position.x > 30) c.group.position.x = -30;
  }
  for (const s of anim.sails) {
    s.group.position.y = s.baseY + Math.sin(t * 1.1 + s.ph) * 0.12;
    s.group.rotation.z = Math.sin(t * 0.9 + s.ph) * 0.035;
  }
  if (anim.sparkles) anim.sparkles.material.opacity = 0.62 + Math.sin(t * 2.6) * 0.28;
}
export function mountHarborPlus(world, state) {
  uiState = state;
  buildDepthRings(world.scene);
  buildWaterLife(world.scene);
  buildDockAndShore(world.scene);
  buildSkyAndBoats(world.scene);
  mountDom(state);
  setInterval(() => { tickScene(performance.now()); tickDom(state); }, 50);
  setInterval(() => { paintBoards(state); paintDepthPills(); }, 350);
  window.__harborPlus = { setDepthZone, getDepthZone, getOrders: () => getOrders(state.day),
    rivalBoard: () => rivalBoard(state), sonar: () => sonarForecast(state.spotId, state.hour),
    counts: () => ({ species: SPECIES.length, spots: SPOTS.length, rods: RODS.length,
      baits: BAITS.length, quests: QUESTS.length, events: EVENTS.length }) };
  return { orders: () => getOrders(state.day), depth: getDepthZone };
}
