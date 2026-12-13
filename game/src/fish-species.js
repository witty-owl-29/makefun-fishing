// fish-species.js — the 36 catchable species of Tidewhistle Bay and the
// low-poly mesh builder that gives every species its own silhouette, colours
// and markings, so a fish on the line looks like the species it is.
import * as THREE from '../vendor/three.min.js';

// rarity: common | rare | epic | legend.  shape: [length, height, tailSize]
// in body units.  pattern: none | stripes | spots | band | glow.
// spots: fishing spots where it lives.  hours: favourite time of day.
export const SPECIES = [
  { id: 'sunperch', name: 'Sunperch', rarity: 'common', body: 0xf2a541, belly: 0xffe3ae, fin: 0xd96f2e, shape: [1.5, 0.95, 0.55], pattern: 'stripes', minKg: 0.2, maxKg: 1.4, price: 6, fight: 0.25, xp: 4, spots: ['sunny-cove', 'pine-lake'], hours: ['day', 'dusk'] },
  { id: 'pebble-minnow', name: 'Pebble Minnow', rarity: 'common', body: 0x9fb6c3, belly: 0xe8f1f5, fin: 0x6e8a99, shape: [1.1, 0.5, 0.4], pattern: 'spots', minKg: 0.05, maxKg: 0.4, price: 3, fight: 0.12, xp: 2, spots: ['sunny-cove', 'pine-lake', 'snowpeak-tarn'], hours: ['dawn', 'day'] },
  { id: 'reed-carp', name: 'Reed Carp', rarity: 'common', body: 0x8a9a4b, belly: 0xd9e2a8, fin: 0x5f7031, shape: [1.9, 0.95, 0.6], pattern: 'none', minKg: 0.8, maxKg: 4.5, price: 8, fight: 0.4, xp: 6, spots: ['pine-lake', 'misty-marsh'], hours: ['day', 'dusk'] },
  { id: 'silver-dace', name: 'Silver Dace', rarity: 'common', body: 0xc7d6de, belly: 0xffffff, fin: 0x8fb3c7, shape: [1.4, 0.55, 0.5], pattern: 'band', minKg: 0.15, maxKg: 0.9, price: 5, fight: 0.2, xp: 3, spots: ['sunny-cove', 'coral-pier'], hours: ['dawn', 'day'] },
  { id: 'mud-catfish', name: 'Mud Catfish', rarity: 'common', body: 0x5d5a52, belly: 0xb8b2a4, fin: 0x3f3d36, shape: [2.0, 0.8, 0.55], pattern: 'none', minKg: 1.0, maxKg: 6.0, price: 9, fight: 0.45, xp: 7, spots: ['misty-marsh', 'pine-lake'], hours: ['dusk', 'night'] },
  { id: 'copper-bream', name: 'Copper Bream', rarity: 'common', body: 0xb87333, belly: 0xf0c8a0, fin: 0x8a5220, shape: [1.5, 1.1, 0.5], pattern: 'none', minKg: 0.4, maxKg: 2.2, price: 7, fight: 0.3, xp: 5, spots: ['sunny-cove', 'misty-marsh'], hours: ['day'] },
  { id: 'speckled-trout', name: 'Speckled Trout', rarity: 'common', body: 0x7d9b76, belly: 0xf3e5c3, fin: 0xc46a4a, shape: [1.8, 0.7, 0.55], pattern: 'spots', minKg: 0.3, maxKg: 2.4, price: 11, fight: 0.42, xp: 8, spots: ['pine-lake', 'snowpeak-tarn'], hours: ['dawn', 'dusk'] },
  { id: 'coral-snapper', name: 'Coral Snapper', rarity: 'common', body: 0xe85d75, belly: 0xffd3da, fin: 0xc23a52, shape: [1.6, 0.95, 0.6], pattern: 'band', minKg: 0.5, maxKg: 3.0, price: 12, fight: 0.4, xp: 8, spots: ['coral-pier', 'sunny-cove'], hours: ['day'] },
  { id: 'rainbow-smelt', name: 'Rainbow Smelt', rarity: 'common', body: 0x7fc8bc, belly: 0xe6fff8, fin: 0xe88ca0, shape: [1.3, 0.5, 0.45], pattern: 'band', minKg: 0.1, maxKg: 0.7, price: 6, fight: 0.18, xp: 4, spots: ['coral-pier', 'snowpeak-tarn'], hours: ['dawn', 'day'] },
  { id: 'marsh-pike', name: 'Marsh Pike', rarity: 'rare', body: 0x4e7a3a, belly: 0xcfe0ae, fin: 0x35542a, shape: [2.4, 0.65, 0.6], pattern: 'spots', minKg: 1.2, maxKg: 7.5, price: 18, fight: 0.6, xp: 14, spots: ['misty-marsh', 'pine-lake'], hours: ['dawn', 'dusk'] },
  { id: 'striped-basslet', name: 'Striped Basslet', rarity: 'rare', body: 0xdfe6ea, belly: 0xffffff, fin: 0x44586b, shape: [1.9, 0.85, 0.65], pattern: 'stripes', minKg: 0.8, maxKg: 5.0, price: 17, fight: 0.55, xp: 13, spots: ['coral-pier', 'sunny-cove'], hours: ['day', 'dusk'] },
  { id: 'golden-tench', name: 'Golden Tench', rarity: 'rare', body: 0xd9a821, belly: 0xffe9a3, fin: 0xa87c14, shape: [1.7, 0.9, 0.5], pattern: 'none', minKg: 0.6, maxKg: 3.4, price: 22, fight: 0.45, xp: 15, spots: ['pine-lake', 'misty-marsh'], hours: ['dusk'] },
  { id: 'frost-char', name: 'Frost Char', rarity: 'rare', body: 0x6fa8c9, belly: 0xeaf6ff, fin: 0xe07856, shape: [1.8, 0.75, 0.55], pattern: 'spots', minKg: 0.5, maxKg: 3.2, price: 20, fight: 0.52, xp: 15, spots: ['snowpeak-tarn'], hours: ['dawn', 'day'] },
  { id: 'velvet-eel', name: 'Velvet Eel', rarity: 'rare', body: 0x4a3a6b, belly: 0x9a86c4, fin: 0x2e2347, shape: [2.8, 0.42, 0.35], pattern: 'band', minKg: 0.4, maxKg: 2.8, price: 24, fight: 0.58, xp: 16, spots: ['misty-marsh', 'moonlit-lagoon'], hours: ['night'] },
  { id: 'bubble-puffer', name: 'Bubble Puffer', rarity: 'rare', body: 0xf2d16b, belly: 0xfff3c4, fin: 0xd9a83c, shape: [1.05, 1.0, 0.35], pattern: 'spots', minKg: 0.3, maxKg: 1.6, price: 21, fight: 0.35, xp: 14, spots: ['coral-pier', 'moonlit-lagoon'], hours: ['day', 'night'] },
  { id: 'ember-salmon', name: 'Ember Salmon', rarity: 'rare', body: 0xd96a4a, belly: 0xffd9c2, fin: 0x9c3d24, shape: [2.1, 0.8, 0.65], pattern: 'spots', minKg: 1.0, maxKg: 6.5, price: 26, fight: 0.66, xp: 18, spots: ['pine-lake', 'snowpeak-tarn'], hours: ['dawn', 'dusk'] },
  { id: 'moonfin-tetra', name: 'Moonfin Tetra', rarity: 'rare', body: 0x3a5a8c, belly: 0xbcd4f2, fin: 0x7fd4ff, shape: [1.2, 0.7, 0.5], pattern: 'glow', minKg: 0.1, maxKg: 0.8, price: 28, fight: 0.3, xp: 16, spots: ['moonlit-lagoon'], hours: ['night'] },
  { id: 'lantern-koi', name: 'Lantern Koi', rarity: 'epic', body: 0xf5f0e6, belly: 0xffffff, fin: 0xe85d3a, shape: [1.9, 0.85, 0.7], pattern: 'spots', minKg: 0.8, maxKg: 5.5, price: 55, fight: 0.6, xp: 34, spots: ['moonlit-lagoon', 'pine-lake'], hours: ['dusk', 'night'] },
  { id: 'swordbill', name: 'Swordbill', rarity: 'epic', body: 0x2e6b8a, belly: 0xcfeaf5, fin: 0x1d4a61, shape: [2.6, 0.7, 0.8], pattern: 'band', minKg: 2.0, maxKg: 12.0, price: 62, fight: 0.78, xp: 40, spots: ['coral-pier'], hours: ['day'] },
  { id: 'glacier-sturgeon', name: 'Glacier Sturgeon', rarity: 'epic', body: 0x8aa5b5, belly: 0xe2eef5, fin: 0x5d7d8f, shape: [2.7, 0.75, 0.6], pattern: 'stripes', minKg: 3.0, maxKg: 18.0, price: 70, fight: 0.8, xp: 44, spots: ['snowpeak-tarn'], hours: ['day', 'dusk'] },
  { id: 'royal-arowana', name: 'Royal Arowana', rarity: 'epic', body: 0xc9a227, belly: 0xffe9a3, fin: 0xe85d3a, shape: [2.3, 0.65, 0.55], pattern: 'stripes', minKg: 1.0, maxKg: 6.0, price: 78, fight: 0.72, xp: 46, spots: ['misty-marsh', 'moonlit-lagoon'], hours: ['dusk', 'night'] },
  { id: 'phantom-angler', name: 'Phantom Angler', rarity: 'epic', body: 0x2b2b3d, belly: 0x55556e, fin: 0x17171f, shape: [1.6, 1.05, 0.5], pattern: 'glow', minKg: 0.8, maxKg: 4.5, price: 85, fight: 0.68, xp: 48, spots: ['moonlit-lagoon', 'misty-marsh'], hours: ['night'] },
  { id: 'aurora-trout', name: 'Aurora Trout', rarity: 'epic', body: 0x3a9a7a, belly: 0xd8ffe9, fin: 0xb46ae8, shape: [1.9, 0.75, 0.6], pattern: 'glow', minKg: 0.6, maxKg: 4.0, price: 90, fight: 0.74, xp: 50, spots: ['snowpeak-tarn', 'moonlit-lagoon'], hours: ['night', 'dawn'] },
  { id: 'crown-koi', name: 'Crown Koi', rarity: 'legend', body: 0xffffff, belly: 0xfff6e0, fin: 0xf2b821, shape: [2.1, 0.95, 0.85], pattern: 'spots', minKg: 1.5, maxKg: 8.0, price: 220, fight: 0.85, xp: 110, spots: ['moonlit-lagoon', 'pine-lake'], hours: ['dusk', 'night'] },
  { id: 'storm-marlin', name: 'Storm Marlin', rarity: 'legend', body: 0x274b73, belly: 0xd6ecff, fin: 0x142c46, shape: [3.1, 0.8, 0.95], pattern: 'stripes', minKg: 8.0, maxKg: 42.0, price: 260, fight: 0.95, xp: 130, spots: ['coral-pier'], hours: ['day', 'dusk'] },
  { id: 'elder-leviathan', name: 'Elder Leviathan', rarity: 'legend', body: 0x3d6b5a, belly: 0xbfe3d2, fin: 0x24453a, shape: [3.4, 1.15, 0.9], pattern: 'spots', minKg: 15.0, maxKg: 65.0, price: 340, fight: 1.0, xp: 160, spots: ['misty-marsh', 'moonlit-lagoon'], hours: ['night'] },
  { id: 'starwhale-calf', name: 'Starwhale Calf', rarity: 'legend', body: 0x5a6bd6, belly: 0xe6eaff, fin: 0x39459e, shape: [2.9, 1.25, 0.8], pattern: 'glow', minKg: 6.0, maxKg: 30.0, price: 300, fight: 0.9, xp: 145, spots: ['moonlit-lagoon', 'coral-pier'], hours: ['night', 'dawn'] },
  { id: 'thornback-ray', name: 'Thornback Ray', rarity: 'rare', body: 0x7a6a8c, belly: 0xe6ddf2, fin: 0x55466b, shape: [1.7, 0.32, 0.9], pattern: 'spots', minKg: 1.0, maxKg: 9.0, price: 30, fight: 0.62, xp: 20, spots: ['coral-pier', 'misty-marsh'], hours: ['day', 'dusk'] },
  { id: 'amber-goby', name: 'Amber Goby', rarity: 'common', body: 0xd98a3a, belly: 0xffe3ae, fin: 0xa85f22, shape: [1.15, 0.6, 0.42], pattern: 'spots', minKg: 0.08, maxKg: 0.6, price: 5, fight: 0.16, xp: 3, spots: ['sunny-cove', 'ember-falls'], hours: ['day', 'dusk'] },
  { id: 'jade-loach', name: 'Jade Loach', rarity: 'rare', body: 0x2e9a6b, belly: 0xc9f2dd, fin: 0x1d6b48, shape: [2.2, 0.5, 0.45], pattern: 'band', minKg: 0.3, maxKg: 2.2, price: 27, fight: 0.5, xp: 17, spots: ['ember-falls', 'misty-marsh'], hours: ['dawn', 'dusk'] },
  { id: 'sapphire-tang', name: 'Sapphire Tang', rarity: 'rare', body: 0x2a5ad6, belly: 0xbcd4ff, fin: 0xf2d16b, shape: [1.45, 1.0, 0.55], pattern: 'band', minKg: 0.3, maxKg: 1.9, price: 29, fight: 0.48, xp: 18, spots: ['coral-pier', 'aurora-fjord'], hours: ['day'] },
  { id: 'cinder-carp', name: 'Cinder Carp', rarity: 'rare', body: 0x6b3a2e, belly: 0xd9a87a, fin: 0xe86a1e, shape: [2.0, 0.95, 0.6], pattern: 'spots', minKg: 1.0, maxKg: 7.0, price: 32, fight: 0.64, xp: 21, spots: ['ember-falls'], hours: ['dusk', 'night'] },
  { id: 'prism-perch', name: 'Prism Perch', rarity: 'epic', body: 0x8a6ae8, belly: 0xe6ddff, fin: 0x4dd6c9, shape: [1.6, 1.0, 0.6], pattern: 'glow', minKg: 0.5, maxKg: 3.6, price: 95, fight: 0.7, xp: 52, spots: ['aurora-fjord', 'moonlit-lagoon'], hours: ['night', 'dawn'] },
  { id: 'abyss-lanternfish', name: 'Abyss Lanternfish', rarity: 'epic', body: 0x1d2a4d, belly: 0x5a6b9e, fin: 0x10182e, shape: [1.5, 0.9, 0.5], pattern: 'glow', minKg: 0.4, maxKg: 3.0, price: 98, fight: 0.66, xp: 54, spots: ['aurora-fjord', 'moonlit-lagoon'], hours: ['night'] },
  { id: 'tempest-eel', name: 'Tempest Eel', rarity: 'epic', body: 0x3a7ab5, belly: 0xd6ecff, fin: 0xffe98a, shape: [2.9, 0.45, 0.4], pattern: 'stripes', minKg: 0.8, maxKg: 5.5, price: 105, fight: 0.82, xp: 58, spots: ['ember-falls', 'coral-pier'], hours: ['dusk', 'night'] },
  { id: 'pearl-moonfish', name: 'Pearl Moonfish', rarity: 'common', body: 0xe8e2f2, belly: 0xffffff, fin: 0xb8a8d9, shape: [1.35, 1.05, 0.45], pattern: 'none', minKg: 0.2, maxKg: 1.5, price: 9, fight: 0.28, xp: 6, spots: ['moonlit-lagoon', 'aurora-fjord'], hours: ['night', 'dawn'] },
];

export const RARITY_STYLE = {
  common: { label: 'Common', color: '#b8c9d4', weight: 62 },
  rare: { label: 'Rare', color: '#4db2ff', weight: 26 },
  epic: { label: 'Epic', color: '#c46aff', weight: 9 },
  legend: { label: 'Legendary', color: '#ffb821', weight: 3 },
};

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

export function speciesAtSpot(spotId) {
  return SPECIES.filter((s) => s.spots.includes(spotId));
}

function mat(color, rough = 0.55) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 });
}

function ball(color, sx, sy, sz, x, y, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), mat(color));
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function finCone(color, len, wid, x, y, z, rz, rx = 0) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1, 12), mat(color));
  m.scale.set(len, wid, 0.09);
  m.position.set(x, y, z);
  m.rotation.z = rz;
  m.rotation.x = rx;
  m.castShadow = true;
  return m;
}

// Builds a recognisable low-poly fish: plump body, pale belly, forked tail,
// dorsal + pectoral fins, big eyes, and the species pattern on top.
export function buildFishMesh(species, scale = 1) {
  const [len, hgt, tail] = species.shape;
  const g = new THREE.Group();
  const body = ball(species.body, len, hgt, hgt * 0.52, 0, 0, 0);
  g.add(body);
  g.add(ball(species.belly, len * 0.86, hgt * 0.72, hgt * 0.46, len * 0.03, -hgt * 0.22, 0));
  // forked tail: two flattened cones fanning from the rear
  g.add(finCone(species.fin, tail * 1.15, tail * 0.95, -len * 0.52 - tail * 0.32, tail * 0.26, 0, Math.PI * 0.78));
  g.add(finCone(species.fin, tail * 1.15, tail * 0.95, -len * 0.52 - tail * 0.32, -tail * 0.26, 0, Math.PI * 1.22));
  // dorsal fin along the back, pectoral fins at the sides
  g.add(finCone(species.fin, len * 0.42, hgt * 0.62, -len * 0.05, hgt * 0.52, 0, -0.35));
  g.add(finCone(species.fin, len * 0.3, hgt * 0.42, len * 0.18, -hgt * 0.28, hgt * 0.3, 2.5, 0.7));
  g.add(finCone(species.fin, len * 0.3, hgt * 0.42, len * 0.18, -hgt * 0.28, -hgt * 0.3, 2.5, -0.7));
  // eyes: white ball + dark pupil, both sides of the head
  for (const side of [1, -1]) {
    g.add(ball(0xffffff, 0.17, 0.17, 0.1, len * 0.34, hgt * 0.16, side * hgt * 0.24));
    g.add(ball(0x14181f, 0.09, 0.09, 0.06, len * 0.38, hgt * 0.16, side * hgt * 0.29));
  }
  // mouth: small dark ring at the snout, where the hook sits
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(hgt * 0.13, hgt * 0.035, 8, 16), mat(0x8a4a3a));
  mouth.position.set(len * 0.5, -hgt * 0.05, 0);
  mouth.rotation.y = Math.PI / 2;
  g.add(mouth);
  addSpeciesPattern(g, species, len, hgt);
  addSpeciesExtras(g, species, len, hgt);
  g.scale.setScalar(scale);
  g.userData.speciesId = species.id;
  return g;
}

function addSpeciesPattern(g, species, len, hgt) {
  if (species.pattern === 'stripes') {
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(hgt * 0.47, hgt * 0.055, 8, 24), mat(species.fin));
      ring.position.x = len * (0.26 - i * 0.19);
      ring.scale.set(1, 1, 0.55);
      ring.rotation.y = Math.PI / 2;
      g.add(ring);
    }
  } else if (species.pattern === 'band') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(hgt * 0.48, hgt * 0.11, 8, 24), mat(species.fin));
    band.position.x = len * 0.08;
    band.scale.set(1, 1, 0.55);
    band.rotation.y = Math.PI / 2;
    g.add(band);
  } else if (species.pattern === 'spots' || species.pattern === 'glow') {
    const spotColor = species.pattern === 'glow' ? 0x9fe8ff : species.fin;
    const spots = [[0.3, 0.22], [0.05, 0.34], [-0.2, 0.18], [0.18, -0.05], [-0.08, -0.12], [-0.34, 0.3]];
    for (const side of [1, -1]) {
      for (const [fx, fy] of spots) {
        const s = ball(spotColor, hgt * 0.2, hgt * 0.2, 0.05, len * fx, hgt * fy, side * hgt * 0.25);
        if (species.pattern === 'glow') s.material = new THREE.MeshStandardMaterial({ color: spotColor, emissive: 0x3aa8d8, emissiveIntensity: 1.6 });
        g.add(s);
      }
    }
  }
}

function addSpeciesExtras(g, species, len, hgt) {
  if (species.id === 'mud-catfish' || species.id === 'glacier-sturgeon') {
    for (const side of [1, -1]) { // whisker barbels
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.008, len * 0.42, 6), mat(0xd8d2c2));
      w.position.set(len * 0.56, -hgt * 0.12, side * hgt * 0.16);
      w.rotation.z = 1.25;
      w.rotation.y = side * 0.5;
      g.add(w);
    }
  }
  if (species.id === 'swordbill' || species.id === 'storm-marlin') { // long bill
    const bill = new THREE.Mesh(new THREE.ConeGeometry(hgt * 0.09, len * 0.55, 10), mat(species.fin));
    bill.position.set(len * 0.74, hgt * 0.02, 0);
    bill.rotation.z = -Math.PI / 2;
    g.add(bill);
  }
  if (species.id === 'phantom-angler') { // glowing lure on a stalk
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, hgt * 0.8, 6), mat(0x17171f));
    stalk.position.set(len * 0.34, hgt * 0.72, 0);
    stalk.rotation.z = -0.6;
    g.add(stalk);
    const lure = ball(0xffe98a, 0.22, 0.22, 0.22, len * 0.56, hgt * 0.98, 0);
    lure.material = new THREE.MeshStandardMaterial({ color: 0xffe98a, emissive: 0xffc93c, emissiveIntensity: 2.4 });
    g.add(lure);
  }
  if (species.id === 'bubble-puffer') { // soft spikes all over
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const spike = finCone(species.fin, 0.16, 0.3, Math.cos(a) * len * 0.34, Math.sin(a) * hgt * 0.46, (i % 3 - 1) * hgt * 0.18, a - Math.PI / 2);
      g.add(spike);
    }
  }
  if (species.id === 'crown-koi') { // little golden crown
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(hgt * 0.2, hgt * 0.24, hgt * 0.22, 8), mat(0xf2b821, 0.3));
    crown.position.set(len * 0.3, hgt * 0.58, 0);
    g.add(crown);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      g.add(ball(0xffe98a, 0.09, 0.09, 0.09, len * 0.3 + Math.cos(a) * hgt * 0.2, hgt * 0.72, Math.sin(a) * hgt * 0.2));
    }
  }
  if (species.rarity === 'legend') { // legends shimmer
    g.traverse((o) => { if (o.isMesh && o.material.emissive) o.material.emissiveIntensity = Math.max(o.material.emissiveIntensity || 0, 0.12); });
  }
}

// Visual size from weight: heavier fish are visibly bigger on the line.
export function fishScaleForWeight(species, kg) {
  const t = Math.min(1, Math.max(0, (kg - species.minKg) / Math.max(0.01, species.maxKg - species.minKg)));
  return 0.75 + t * 0.85;
}
