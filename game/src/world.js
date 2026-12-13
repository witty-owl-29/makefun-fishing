// world.js — the 3D scene of Tidewhistle Bay: water, dock, boat, shop hut,
// market stall, trees, mountains, lanterns and the fisher character with
// rod and line. One builder per landmark; spot themes repaint and re-dress
// the same bay so every location reads at a glance.
import * as THREE from '../vendor/three.min.js';
import { buildFishMesh, speciesById } from './fish-species.js';

function mat(color, rough = 0.75) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02 });
}
function glowMat(color, intensity = 1.6) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
}
function box(color, w, h, d, x, y, z, ry = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true;
  return m;
}
function cyl(color, rTop, rBot, h, x, y, z, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
function sph(color, sx, sy, sz, x, y, z) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat(color));
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.castShadow = true;
  return m;
}
function cone(color, r, h, x, y, z, seg = 14) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color));
  m.position.set(x, y, z); m.castShadow = true;
  return m;
}

// Deterministic scatter so the bay looks the same every load.
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xdff4ff, 70, 150);
  const camera = new THREE.PerspectiveCamera(38, 1280 / 800, 0.1, 300);
  camera.position.set(0.5, 16.5, 31.5);
  camera.lookAt(-1, 1.0, -3);

  const hemi = new THREE.HemisphereLight(0xcfeaff, 0x4a7a5e, 0.95);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d9, 2.0);
  sun.position.set(18, 30, 14);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -38; sun.shadow.camera.right = 38;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -30;
  sun.shadow.camera.far = 90;
  sun.shadow.bias = -0.0004;
  scene.add(sun);

  const W = { renderer, scene, camera, hemi, sun, time: 0 };
  W.water = buildWater(scene);
  W.shore = buildShore(scene);
  W.mountains = buildMountains(scene);
  W.dock = buildDock(scene);
  W.hut = buildShopHut(scene);
  W.stall = buildMarketStall(scene);
  W.boat = buildBoat(scene);
  W.character = buildFisher(scene, { coat: 0xe86a3a, hat: 0xf2d16b, pants: 0x2e5a7a, scarf: 0x2e9a8a, skin: 0xf2c49b });
  W.character.group.position.set(-8.2, 1.15, 7);
  W.character.group.rotation.y = Math.PI / 2 - 0.35;
  W.kid = buildFisher(scene, { coat: 0x4db2ff, hat: 0xe85d75, pants: 0x5a4a8c, scarf: 0xf2d16b, skin: 0xc98a5e }, 0.62);
  W.kid.group.position.set(-13.5, 1.15, 8.1);
  W.kid.group.rotation.y = Math.PI / 2 + 0.2;
  W.props = buildSpotProps(scene);
  W.sky = buildSkyProps(scene);
  W.ambientFish = buildAmbientFish(scene);
  W.ripples = buildRipples(scene);
  W.splash = buildSplashPool(scene);
  W.line = buildFishingLine(scene);
  W.bobber = buildBobber(scene);
  W.hookFish = new THREE.Group();
  scene.add(W.hookFish);
  W.sign = buildSpotSign(scene);
  W.weatherFx = buildWeatherFx(scene);
  return W;
}

function buildWater(scene) {
  const geo = new THREE.PlaneGeometry(140, 90, 48, 32);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const shallow = new THREE.Color(0x5ec8e8);
  const deep = new THREE.Color(0x1d6f9e);
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i); // plane local Y becomes -Z after rotation
    const t = THREE.MathUtils.clamp((y + 45) / 90, 0, 1);
    tmp.copy(deep).lerp(shallow, Math.pow(t, 1.6));
    colors[i * 3] = tmp.r; colors[i * 3 + 1] = tmp.g; colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x99d9f2 });
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0, 2);
  mesh.receiveShadow = true;
  scene.add(mesh);
  // pale sparkle flecks on the surface, kept sparse for screenshot size
  const rand = seededRandom(77);
  const flecks = new THREE.Group();
  for (let i = 0; i < 44; i++) {
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.32 + rand() * 0.5, 10),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.08 + rand() * 0.09 }));
    f.rotation.x = -Math.PI / 2;
    f.scale.y = 0.35;
    f.position.set(-34 + rand() * 68, 0.03, -12 + rand() * 34);
    flecks.add(f);
  }
  scene.add(flecks);
  return { mesh, material, flecks };
}

function buildShore(scene) {
  const g = new THREE.Group();
  const grass = box(0x6fbf5a, 140, 1.6, 26, 0, 0.2, -27);
  const sand = box(0xf2ddae, 140, 1.1, 6, 0, 0.05, -13.5);
  g.add(grass, sand);
  const rand = seededRandom(31);
  for (let i = 0; i < 46; i++) { // grass tufts and flowers on the bank
    const x = -36 + rand() * 72;
    const z = -15.5 - rand() * 9;
    g.add(cone(i % 5 === 0 ? 0xff8ab0 : 0x4e9a4a, 0.22, 0.55, x, 1.25, z, 7));
  }
  for (let i = 0; i < 12; i++) { // shoreline rocks
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5 + rand() * 0.7), mat(0x8a94a3, 0.95));
    rock.position.set(-34 + rand() * 68, 0.25, -11.6 + rand() * 1.6);
    rock.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    rock.castShadow = true;
    g.add(rock);
  }
  for (let x = -34; x <= 34; x += 4) { // picket fence along the bank
    if (x > -20 && x < -11) continue; // gap at the shop hut
    g.add(box(0xf2e3c2, 0.22, 1.15, 0.12, x, 1.55, -12.6));
    g.add(cone(0xf2e3c2, 0.19, 0.3, x, 2.28, -12.6, 4));
  }
  g.add(box(0xe8d5ae, 72, 0.16, 0.1, 0, 1.85, -12.66));
  g.add(box(0xe8d5ae, 72, 0.16, 0.1, 0, 1.35, -12.66));
  scene.add(g);
  return { group: g, grass, sand };
}

function buildMountains(scene) {
  const g = new THREE.Group();
  const peaks = [[-34, 17, 15], [-16, 23, 19], [2, 19, 16], [20, 25, 20], [37, 16, 14]];
  for (const [x, h, r] of peaks) {
    g.add(cone(0x6a86a8, r, h, x, h / 2 - 1, -46, 7));
    g.add(cone(0xffffff, r * 0.34, h * 0.34, x, h - h * 0.17 - 1, -46, 7));
  }
  for (const [x, s] of [[-26, 13], [12, 15], [30, 11]]) {
    g.add(sph(0x5da856, s, s * 0.42, s * 0.7, x, 0.4, -33));
  }
  scene.add(g);
  return g;
}

function buildDock(scene) {
  const g = new THREE.Group();
  const plankColors = [0xa9743f, 0xb9824c, 0x9c6a38];
  for (let i = 0; i < 16; i++) {
    g.add(box(plankColors[i % 3], 1.02, 0.22, 3.4, -22 + i * 1.04, 1.05, 7));
  }
  for (const x of [-21.5, -17, -12.5, -8, -6.4]) {
    for (const z of [5.6, 8.4]) g.add(cyl(0x6e4a26, 0.22, 0.26, 2.6, x, 0, z));
  }
  g.add(box(0x8a5a33, 16.6, 0.3, 0.35, -14.2, 0.82, 5.45));
  g.add(box(0x8a5a33, 16.6, 0.3, 0.35, -14.2, 0.82, 8.55));
  // rope rail along the back edge
  const railPosts = [-21.5, -17.5, -13.5, -9.5];
  for (const x of railPosts) g.add(cyl(0x6e4a26, 0.11, 0.13, 1.5, x, 1.85, 8.45));
  for (let i = 0; i < railPosts.length - 1; i++) {
    const rope = cyl(0xd9c9a3, 0.045, 0.045, 4.05, (railPosts[i] + railPosts[i + 1]) / 2, 2.42, 8.45, 6);
    rope.rotation.z = Math.PI / 2;
    g.add(rope);
  }
  // crates, barrel and the catch bucket with fish tails poking out
  g.add(box(0xc98a4b, 1.15, 1.15, 1.15, -19.6, 1.75, 8.2, 0.3));
  g.add(box(0xb9824c, 0.95, 0.95, 0.95, -19.5, 2.8, 8.25, -0.15));
  g.add(box(0xc98a4b, 1.05, 1.05, 1.05, -10.6, 1.7, 8.35, 0.12));
  const barrel = cyl(0x8a5a33, 0.55, 0.48, 1.25, -17.8, 1.8, 8.3, 14);
  g.add(barrel);
  for (const y of [1.35, 2.25]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 8, 20), mat(0x4a4a52, 0.5));
    band.position.set(-17.8, y, 8.3); band.rotation.x = Math.PI / 2;
    g.add(band);
  }
  const bucket = cyl(0x3a7ab5, 0.52, 0.4, 0.85, -9.6, 1.6, 6.1, 14);
  g.add(bucket);
  const bucketFish = buildFishMesh(speciesById('sunperch'), 0.55);
  bucketFish.position.set(-9.6, 2.15, 6.1);
  bucketFish.rotation.z = 1.9;
  g.add(bucketFish);
  const bucketFish2 = buildFishMesh(speciesById('silver-dace'), 0.45);
  bucketFish2.position.set(-9.35, 2.1, 6.3);
  bucketFish2.rotation.z = 2.3;
  g.add(bucketFish2);
  scene.add(g);
  return g;
}

export function buildLanternPost(x, y, z, lampColor = 0xffc93c) {
  const g = new THREE.Group();
  g.add(cyl(0x5a3a22, 0.09, 0.12, 2.6, 0, 1.3, 0));
  g.add(box(0x5a3a22, 0.62, 0.12, 0.62, 0, 2.95, 0));
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.46), glowMat(lampColor, 0.55));
  lamp.position.y = 2.6;
  g.add(lamp);
  g.add(cone(0xb53a2e, 0.55, 0.4, 0, 3.2, 0, 4));
  g.position.set(x, y, z);
  g.userData.lamp = lamp;
  return g;
}

function buildShopHut(scene) {
  const g = new THREE.Group();
  g.add(box(0xf2e3c2, 6.4, 3.6, 4.6, 0, 1.8, 0));
  g.add(box(0x8a5a33, 6.7, 0.35, 4.9, 0, 3.75, 0));
  const roof = cone(0xb53a2e, 4.9, 2.5, 0, 5.15, 0, 4);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.15, 1, 0.85);
  g.add(roof);
  g.add(box(0x6e4a26, 1.3, 2.4, 0.18, -1.6, 1.2, 2.36)); // door
  g.add(sph(0xf2b821, 0.14, 0.14, 0.14, -1.15, 1.2, 2.5)); // knob
  for (const wx of [1.1, 2.4]) { // glowing windows with cross frames
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 0.12), glowMat(0xffe9a3, 0.5));
    win.position.set(wx, 2.1, 2.36);
    g.add(win);
    g.add(box(0x6e4a26, 1.1, 0.12, 0.16, wx, 2.1, 2.4));
    g.add(box(0x6e4a26, 0.12, 1.1, 0.16, wx, 2.1, 2.4));
  }
  // striped awning over the counter
  for (let i = 0; i < 7; i++) {
    const stripe = box(i % 2 ? 0xffffff : 0xe85d3a, 0.95, 0.1, 1.9, -2.85 + i * 0.95, 3.15, 3.1);
    stripe.rotation.x = 0.42;
    g.add(stripe);
  }
  g.add(box(0xa9743f, 6.2, 0.9, 1.1, 0, 0.75, 3.0)); // counter
  // sign board with a golden fish
  g.add(box(0x2e5a7a, 4.6, 1.0, 0.16, 0, 4.35, 2.45));
  const signFish = buildFishMesh(speciesById('golden-tench'), 0.85);
  signFish.position.set(-1.5, 4.35, 2.62);
  g.add(signFish);
  for (let i = 0; i < 5; i++) g.add(sph(0xffe9a3, 0.16, 0.16, 0.1, 0.1 + i * 0.55, 4.35, 2.56));
  // crates of fish and bait jars by the counter
  g.add(box(0xc98a4b, 1.2, 0.7, 0.9, -2.2, 1.55, 3.0));
  const crateFish = buildFishMesh(speciesById('coral-snapper'), 0.6);
  crateFish.position.set(-2.2, 2.0, 3.0);
  crateFish.rotation.y = 0.4;
  g.add(crateFish);
  for (let i = 0; i < 4; i++) {
    g.add(cyl([0xf2d16b, 0xff9a7a, 0x9fe8ff, 0xe6eaff][i], 0.24, 0.24, 0.55, 0.6 + i * 0.62, 1.48, 3.05, 10));
    g.add(cyl(0x6e4a26, 0.27, 0.27, 0.12, 0.6 + i * 0.62, 1.82, 3.05, 10));
  }
  g.position.set(-15.5, 1.0, -14.5);
  g.rotation.y = 0.16;
  scene.add(g);
  return g;
}

function buildMarketStall(scene) {
  const g = new THREE.Group();
  for (const [x, z] of [[-2.2, -1.2], [2.2, -1.2], [-2.2, 1.2], [2.2, 1.2]]) {
    g.add(cyl(0x6e4a26, 0.11, 0.13, 3.1, x, 1.55, z));
  }
  for (let i = 0; i < 6; i++) { // teal-and-white canopy stripes
    const stripe = box(i % 2 ? 0xffffff : 0x2e9a8a, 0.92, 0.1, 3.4, -2.3 + i * 0.92, 3.35, 0);
    stripe.rotation.z = i < 3 ? 0.16 : -0.16;
    g.add(stripe);
  }
  g.add(box(0xa9743f, 5.0, 0.85, 2.2, 0, 0.85, 0.3)); // stall table
  const display = ['striped-basslet', 'ember-salmon', 'lantern-koi'];
  display.forEach((id, i) => {
    g.add(box(0xc98a4b, 1.35, 0.4, 0.95, -1.6 + i * 1.6, 1.5, 0.35));
    const f = buildFishMesh(speciesById(id), 0.62);
    f.position.set(-1.6 + i * 1.6, 1.85, 0.35);
    f.rotation.y = i * 0.35 - 0.3;
    g.add(f);
  });
  for (let i = 0; i < 6; i++) { // hanging price tags / bunting
    g.add(cone([0xe85d75, 0xf2d16b, 0x4db2ff][i % 3], 0.3, 0.62, -2.4 + i * 0.96, 2.75, 1.45, 4));
  }
  g.position.set(11.5, 1.0, -14.8);
  g.rotation.y = -0.14;
  scene.add(g);
  return g;
}

function buildBoat(scene) {
  const g = new THREE.Group();
  const hull = sph(0xb53a2e, 7.2, 1.7, 2.6, 0, 0.55, 0);
  g.add(hull);
  g.add(box(0xf2e3c2, 5.6, 0.5, 2.1, 0, 1.15, 0)); // deck rim
  g.add(box(0x8a5a33, 4.6, 0.35, 1.7, -0.2, 1.35, 0)); // bench deck
  const bow = cone(0xb53a2e, 1.15, 2.2, 3.9, 0.75, 0, 10);
  bow.rotation.z = -Math.PI / 2;
  bow.scale.z = 0.9;
  g.add(bow);
  g.add(cyl(0x6e4a26, 0.09, 0.12, 5.2, 0.4, 3.6, 0)); // mast
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0); sailShape.lineTo(0, 3.6); sailShape.lineTo(2.5, 0.25); sailShape.closePath();
  const sail = new THREE.Mesh(new THREE.ShapeGeometry(sailShape),
    new THREE.MeshStandardMaterial({ color: 0xfff6e0, side: THREE.DoubleSide, roughness: 0.85 }));
  sail.position.set(0.52, 1.7, 0);
  sail.castShadow = true;
  g.add(sail);
  const sailStripe = new THREE.Mesh(new THREE.ShapeGeometry(sailShape),
    new THREE.MeshStandardMaterial({ color: 0xe85d3a, side: THREE.DoubleSide, roughness: 0.85 }));
  sailStripe.scale.set(0.55, 0.55, 1);
  sailStripe.position.set(0.54, 1.72, 0.02);
  g.add(sailStripe);
  g.add(cone(0xf2b821, 0.34, 0.95, 0.4, 6.5, 0, 4)); // pennant
  const boatLantern = buildLanternPost(3.1, 1.2, 0, 0xffc93c);
  boatLantern.scale.setScalar(0.8);
  g.add(boatLantern);
  g.add(box(0xc98a4b, 1.0, 1.0, 1.0, -2.3, 1.9, 0.3, 0.25));
  g.add(cyl(0x3a7ab5, 0.42, 0.34, 0.75, -1.2, 1.85, -0.4, 12)); // bucket
  // seated fisher in the boat, rod over the side
  const sailor = buildFisher(null, { coat: 0x2e5a7a, hat: 0xe85d3a, pants: 0x8a5a33, scarf: 0xf2d16b, skin: 0x8a5a3a }, 0.92);
  sailor.group.position.set(-0.6, 1.5, 0.1);
  sailor.group.rotation.y = Math.PI / 2 + 0.5;
  g.add(sailor.group);
  g.position.set(10.2, 0.1, -6.8);
  g.rotation.y = -0.5;
  scene.add(g);
  return { group: g, sailor, lantern: boatLantern, baseY: 0.1 };
}

// A fisher with a face, straw hat, scarf, coat, arms and a rod in the right
// hand. The right arm + rod pivot at the shoulder for cast/reel poses.
export function buildFisher(scene, palette, scale = 1) {
  const g = new THREE.Group();
  for (const side of [1, -1]) { // boots + legs
    g.add(box(0x4a3220, 0.34, 0.3, 0.55, side * 0.24, 0.15, 0.08));
    g.add(cyl(palette.pants, 0.19, 0.22, 0.85, side * 0.24, 0.72, 0));
  }
  const coat = cyl(palette.coat, 0.52, 0.72, 1.25, 0, 1.72, 0, 16);
  g.add(coat);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.09, 8, 20), mat(0x5a3a22));
  belt.position.y = 1.32; belt.rotation.x = Math.PI / 2; belt.scale.z = 0.85;
  g.add(belt);
  g.add(sph(0xf2b821, 0.2, 0.16, 0.08, 0, 1.32, 0.56)); // belt buckle
  for (let i = 0; i < 3; i++) g.add(sph(0xfff6e0, 0.09, 0.09, 0.06, 0, 1.95 - i * 0.28, 0.55 - i * 0.04)); // buttons
  g.add(box(0x2e9a8a, 0.72, 0.95, 0.4, 0, 1.85, -0.55)); // backpack
  const blanket = cyl(0xe85d75, 0.2, 0.2, 0.85, 0, 2.45, -0.55, 10);
  blanket.rotation.z = Math.PI / 2;
  g.add(blanket);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 10, 20), mat(palette.scarf));
  scarf.position.y = 2.42; scarf.rotation.x = Math.PI / 2;
  g.add(scarf);
  g.add(box(palette.scarf, 0.3, 0.7, 0.1, 0.3, 2.05, 0.42)); // scarf tail
  // head with a face: eyes, nose, cheeks, smile
  const head = new THREE.Group();
  head.position.y = 2.85;
  head.add(sph(palette.skin, 0.78, 0.85, 0.75, 0, 0, 0));
  for (const side of [1, -1]) {
    head.add(sph(0xffffff, 0.15, 0.18, 0.08, side * 0.17, 0.06, 0.34));
    head.add(sph(0x1d2430, 0.075, 0.1, 0.05, side * 0.17, 0.06, 0.4));
    head.add(sph(0xf2a0a0, 0.16, 0.1, 0.05, side * 0.3, -0.13, 0.3)); // cheek
    const brow = box(0x4a3220, 0.2, 0.05, 0.05, side * 0.17, 0.24, 0.36);
    brow.rotation.z = side * -0.15;
    head.add(brow);
  }
  head.add(cone(0xe8a87a, 0.09, 0.22, 0, -0.05, 0.42, 8)).children;
  head.children[head.children.length - 1].rotation.x = Math.PI / 2;
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 8, 14, Math.PI), mat(0x8a4a3a));
  smile.position.set(0, -0.16, 0.36);
  smile.rotation.z = Math.PI;
  head.add(smile);
  // straw hat: wide brim, dome, coloured band
  head.add(cyl(palette.hat, 0.78, 0.85, 0.09, 0, 0.34, 0, 22));
  head.add(sph(palette.hat, 0.72, 0.55, 0.7, 0, 0.42, 0));
  const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.07, 8, 20), mat(palette.scarf));
  hatBand.position.y = 0.4; hatBand.rotation.x = Math.PI / 2;
  head.add(hatBand);
  g.add(head);
  // left arm resting down, right arm holding the rod (shoulder pivot)
  const armL = new THREE.Group();
  armL.position.set(-0.58, 2.22, 0);
  armL.add(cyl(palette.coat, 0.17, 0.15, 0.95, 0, -0.45, 0));
  armL.add(sph(palette.skin, 0.2, 0.22, 0.2, 0, -0.98, 0));
  armL.rotation.z = 0.35;
  g.add(armL);
  const armR = new THREE.Group();
  armR.position.set(0.58, 2.22, 0);
  armR.add(cyl(palette.coat, 0.17, 0.15, 0.95, 0, -0.45, 0));
  armR.add(sph(palette.skin, 0.21, 0.23, 0.21, 0, -0.98, 0));
  const rod = buildRod();
  rod.group.position.set(0, -0.98, 0.05);
  armR.add(rod.group);
  armR.rotation.x = -0.85;
  g.add(armR);
  g.scale.setScalar(scale);
  if (scene) scene.add(g);
  return { group: g, head, armL, armR, rod };
}

// Rod with cork handle, reel, guides and a tip anchor the line ties to.
export function buildRod() {
  const g = new THREE.Group();
  const handle = cyl(0xc98a4b, 0.075, 0.09, 0.95, 0, 0.1, 0, 10);
  g.add(handle);
  const shaft = cyl(0xd94f30, 0.04, 0.085, 4.6, 0, 2.75, 0, 8);
  g.add(shaft);
  const reelBody = cyl(0xf2b821, 0.24, 0.24, 0.16, 0.16, 0.55, 0, 14);
  reelBody.rotation.z = Math.PI / 2;
  g.add(reelBody);
  g.add(sph(0x4a4a52, 0.12, 0.12, 0.12, 0.3, 0.38, 0));
  for (let i = 0; i < 4; i++) {
    const guide = new THREE.Mesh(new THREE.TorusGeometry(0.09 - i * 0.015, 0.02, 6, 12), mat(0xd9e2ea, 0.35));
    guide.position.set(0, 1.6 + i * 0.95, 0.07);
    g.add(guide);
  }
  const tip = new THREE.Object3D();
  tip.position.set(0, 5.05, 0);
  g.add(tip);
  g.rotation.x = 0.5;
  return { group: g, tip, shaft };
}

function buildSpotProps(scene) {
  const rand = seededRandom(1234);
  const groups = {};
  // round leafy trees along the bank (cove / lagoon / marsh base)
  const leafy = new THREE.Group();
  const treeSpots = [[-27, -18], [-12, -19.5], [-3, -18], [6, -19], [23, -18.5], [31, -19.5], [-33, -16.5], [11, -20.5]];
  for (const [x, z] of treeSpots) {
    const s = 0.72 + rand() * 0.38;
    leafy.add(cyl(0x6e4a26, 0.28 * s, 0.4 * s, 2.4 * s, x, 1 + 1.2 * s, z));
    leafy.add(sph(0x3f9a4a, 3.4 * s, 3.0 * s, 3.2 * s, x, 1 + 3.6 * s, z));
    leafy.add(sph(0x55b85e, 2.4 * s, 2.1 * s, 2.3 * s, x + 1.1 * s, 1 + 4.4 * s, z + 0.4));
    leafy.add(sph(0x2e7d3a, 2.0 * s, 1.8 * s, 1.9 * s, x - 1.2 * s, 1 + 4.2 * s, z - 0.3));
    for (let i = 0; i < 5; i++) leafy.add(sph(0xe85d3a, 0.22, 0.22, 0.22, x + (rand() - 0.5) * 2.6 * s, 1 + (3 + rand() * 1.8) * s, z + 1.3 * s));
  }
  groups.leafy = leafy;
  // pines for Pine Lake / Snowpeak (snowy variant swaps cap colour via theme)
  const pines = new THREE.Group();
  const pineCaps = [];
  for (let i = 0; i < 14; i++) {
    const x = -34 + i * 5.2 + rand() * 2;
    const z = -18.5 - rand() * 4;
    const s = 0.95 + rand() * 0.65;
    pines.add(cyl(0x5a3a22, 0.24 * s, 0.36 * s, 1.8 * s, x, 1 + 0.9 * s, z));
    pines.add(cone(0x2e6b3e, 1.9 * s, 3.2 * s, x, 1 + 3.1 * s, z, 10));
    pines.add(cone(0x35804a, 1.45 * s, 2.6 * s, x, 1 + 4.7 * s, z, 10));
    const cap = cone(0xffffff, 0.95 * s, 1.9 * s, x, 1 + 6.1 * s, z, 10);
    cap.visible = false;
    pineCaps.push(cap);
    pines.add(cap);
    pines.add(cone(0x2e7d46, 0.95 * s, 1.9 * s, x, 1 + 6.1 * s, z, 10));
  }
  groups.pines = pines;
  groups.pineCaps = pineCaps;
  // palms for the cove and coral pier
  const palms = new THREE.Group();
  for (const [x, z, lean] of [[-29, -13.5, 0.3], [26, -13, -0.35], [33, -15, -0.2], [-24, -15.5, 0.22]]) {
    const palm = new THREE.Group();
    for (let i = 0; i < 4; i++) palm.add(cyl(0xa9743f, 0.2 - i * 0.02, 0.24 - i * 0.02, 1.5, Math.sin(lean) * i * 1.1, 0.75 + i * 1.35, 0));
    const topX = Math.sin(lean) * 4.4;
    for (let i = 0; i < 7; i++) {
      const frond = cone(0x3fae5a, 0.34, 3.4, topX, 6.1, 0, 6);
      frond.scale.z = 0.28;
      frond.rotation.z = 1.15;
      frond.rotation.y = (i / 7) * Math.PI * 2;
      const holder = new THREE.Group();
      holder.position.set(topX, 6.1, 0);
      frond.position.set(0, 0, 0);
      frond.rotation.set(0, 0, 0);
      frond.position.x = 1.55;
      frond.rotation.z = Math.PI / 2 + 0.5;
      holder.rotation.y = (i / 7) * Math.PI * 2;
      holder.add(frond);
      palm.add(holder);
    }
    palm.add(sph(0x8a5a33, 0.42, 0.42, 0.42, topX + 0.3, 5.8, 0.25));
    palm.add(sph(0x8a5a33, 0.42, 0.42, 0.42, topX - 0.25, 5.75, -0.3));
    palm.position.set(x, 0.8, z);
    palms.add(palm);
  }
  groups.palms = palms;
  // marsh reeds with cattails + lily pads
  const marsh = new THREE.Group();
  for (let i = 0; i < 60; i++) {
    const x = -33 + rand() * 66;
    const z = rand() < 0.6 ? -11.5 + rand() * 2 : 10 + rand() * 9;
    const h = 1.6 + rand() * 1.5;
    marsh.add(cyl(0x5d8a4a, 0.035, 0.06, h, x, h / 2, z, 6));
    if (i % 3 === 0) marsh.add(cyl(0x7a4a26, 0.11, 0.11, 0.55, x, h + 0.2, z, 8));
  }
  groups.marsh = marsh;
  const lilies = new THREE.Group();
  for (let i = 0; i < 26; i++) {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.55 + rand() * 0.6, 14), mat(0x3f9a5a, 0.6));
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(-30 + rand() * 60, 0.06, -10 + rand() * 26);
    lilies.add(pad);
    if (i % 4 === 0) lilies.add(cone(0xff8ab0, 0.24, 0.4, pad.position.x, 0.28, pad.position.z, 8));
  }
  groups.lilies = lilies;
  // coral heads + starfish in the shallows
  const coral = new THREE.Group();
  for (let i = 0; i < 16; i++) {
    const x = -28 + rand() * 56;
    const z = -9 + rand() * 22;
    const c = [0xff7a9a, 0xff9a5c, 0xc46aff][i % 3];
    for (let b = 0; b < 4; b++) {
      const branch = cyl(c, 0.1, 0.18, 0.45 + rand() * 0.4, x + (rand() - 0.5) * 0.8, 0.12, z + (rand() - 0.5) * 0.8, 7);
      branch.rotation.z = (rand() - 0.5) * 0.7;
      coral.add(branch);
    }
    if (i % 3 === 0) {
      const star = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42), mat(0xff9a3c, 0.8));
      star.scale.set(1, 0.28, 1);
      star.position.set(x + 1.2, 0.12, z + 0.6);
      coral.add(star);
    }
  }
  groups.coral = coral;
  // dock + shore lanterns, string lights and floating festival lanterns
  const lanterns = new THREE.Group();
  const lampMeshes = [];
  for (const [x, y, z] of [[-20.5, 1.15, 5.7], [-14.5, 1.15, 5.7], [-6.8, 1.15, 8.3], [-15, 1.0, -12], [10, 1.0, -12], [21, 1.0, -12.5]]) {
    const post = buildLanternPost(x, y, z);
    lampMeshes.push(post.userData.lamp);
    lanterns.add(post);
  }
  const stringLights = new THREE.Group();
  const bulbColors = [0xff8a5c, 0xffc93c, 0xff8ab0, 0x7fd4ff, 0x9fe8a8];
  for (let s = 0; s < 2; s++) {
    const x0 = -15 + s * 12, x1 = x0 + 12;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const sag = Math.sin(t * Math.PI) * -0.7;
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), glowMat(bulbColors[(i + s) % 5], 0.4));
      bulb.position.set(x0 + (x1 - x0) * t, 4.6 + sag, -11.6);
      bulb.userData.isBulb = true;
      stringLights.add(bulb);
      lampMeshes.push(bulb);
    }
  }
  lanterns.add(stringLights);
  const floatLanterns = new THREE.Group();
  for (let i = 0; i < 18; i++) {
    const fl = new THREE.Group();
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.55),
      glowMat([0xffb84d, 0xff8ab0, 0xffe98a][i % 3], 0.5));
    paper.position.y = 0.3;
    fl.add(paper);
    fl.add(box(0x8a5a33, 0.7, 0.1, 0.7, 0, 0.05, 0));
    fl.add(cone(0xb53a2e, 0.48, 0.3, 0, 0.66, 0, 4));
    fl.position.set(-26 + rand() * 52, 0, -8 + rand() * 22);
    fl.userData.phase = rand() * Math.PI * 2;
    floatLanterns.add(fl);
    lampMeshes.push(paper);
  }
  floatLanterns.visible = false;
  lanterns.add(floatLanterns);
  groups.lanterns = lanterns;
  groups.floatLanterns = floatLanterns;
  groups.lampMeshes = lampMeshes;
  groups.stringLights = stringLights;
  // buoys bobbing in the bay
  const buoys = new THREE.Group();
  for (const [x, z] of [[-2, -7], [11, 6], [22, -1], [-16, -3]]) {
    const buoy = new THREE.Group();
    buoy.add(sph(0xe8452e, 0.68, 0.68, 0.68, 0, 0.2, 0));
    buoy.add(cyl(0xffffff, 0.44, 0.44, 0.3, 0, 0.3, 0, 12));
    buoy.add(cone(0xe8452e, 0.22, 0.45, 0, 0.72, 0, 10));
    buoy.position.set(x, 0, z);
    buoy.userData.phase = rand() * 6;
    buoys.add(buoy);
  }
  groups.buoys = buoys;
  for (const key of ['leafy', 'pines', 'palms', 'marsh', 'lilies', 'coral', 'lanterns', 'buoys']) scene.add(groups[key]);
  return groups;
}

function buildSkyProps(scene) {
  const g = new THREE.Group();
  const sunBall = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 18), glowMat(0xffdf6b, 1.8));
  sunBall.position.set(26, 24, -58);
  g.add(sunBall);
  const sunHalo = new THREE.Mesh(new THREE.CircleGeometry(4.6, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff3b0, transparent: true, opacity: 0.35 }));
  sunHalo.position.copy(sunBall.position);
  g.add(sunHalo);
  const moon = sph(0xf2f0e0, 4.4, 4.4, 1.2, -27, 25, -58);
  moon.material = glowMat(0xf2f0e0, 0.55);
  g.add(moon);
  for (const [dx, dy, s] of [[-0.8, 0.6, 0.7], [0.9, -0.4, 0.55], [0.2, 1.1, 0.45]]) {
    g.add(sph(0xd9d5c2, s, s, 0.3, -27 + dx, 25 + dy, -57.2));
  }
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(260 * 3);
  const rand = seededRandom(9);
  for (let i = 0; i < 260; i++) {
    starPos[i * 3] = -70 + rand() * 140;
    starPos[i * 3 + 1] = 14 + rand() * 42;
    starPos[i * 3 + 2] = -62;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.32, transparent: true, opacity: 0 }));
  g.add(stars);
  const clouds = [];
  for (let i = 0; i < 6; i++) {
    const cloud = new THREE.Group();
    const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.94 });
    for (const [dx, dy, s] of [[0, 0, 3.6], [2.2, -0.3, 2.6], [-2.3, -0.4, 2.4], [0.9, 0.7, 2.2]]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), cm);
      puff.scale.set(s, s * 0.52, s * 0.7);
      puff.position.set(dx, dy, 0);
      cloud.add(puff);
    }
    cloud.position.set(-44 + i * 16 + rand() * 6, 16 + rand() * 4.5, -44 - rand() * 10);
    cloud.userData.speed = 0.25 + rand() * 0.3;
    clouds.push(cloud);
    g.add(cloud);
  }
  const birds = [];
  for (let i = 0; i < 5; i++) {
    const bird = new THREE.Group();
    const wingL = cone(0x3a4a5e, 0.16, 1.15, -0.5, 0, 0, 6);
    wingL.rotation.z = Math.PI / 2 - 0.45;
    const wingR = cone(0x3a4a5e, 0.16, 1.15, 0.5, 0, 0, 6);
    wingR.rotation.z = -Math.PI / 2 + 0.45;
    bird.add(wingL, wingR, sph(0xf2f2f2, 0.42, 0.34, 0.6, 0, 0, 0));
    bird.userData = { wingL, wingR, phase: i * 1.7, radius: 20 + i * 3.5, height: 15 + i * 1.4, speed: 0.05 + i * 0.008 };
    birds.push(bird);
    g.add(bird);
  }
  scene.add(g);
  return { group: g, sunBall, sunHalo, moon, stars, clouds, birds };
}

function buildAmbientFish(scene) {
  const school = [];
  const ids = ['sunperch', 'silver-dace', 'coral-snapper', 'rainbow-smelt', 'speckled-trout', 'moonfin-tetra'];
  const rand = seededRandom(55);
  for (let i = 0; i < 9; i++) {
    const fish = buildFishMesh(speciesById(ids[i % ids.length]), 0.62 + rand() * 0.4);
    fish.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.55; } });
    fish.userData = { cx: -14 + rand() * 34, cz: -7 + rand() * 15, r: 2.5 + rand() * 4, speed: 0.25 + rand() * 0.3, phase: rand() * 6.28, leapAt: rand() * 9 };
    school.push(fish);
    scene.add(fish);
  }
  return school;
}

function buildRipples(scene) {
  const ripples = [];
  for (let i = 0; i < 10; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 6, 28),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;
    ring.visible = false;
    ring.userData = { age: 99, maxR: 2 };
    ripples.push(ring);
    scene.add(ring);
  }
  return ripples;
}

export function spawnRipple(W, x, z, maxR = 2.2) {
  const ring = W.ripples.find((r) => r.userData.age > 1.6) || W.ripples[0];
  ring.position.x = x; ring.position.z = z;
  ring.userData.age = 0;
  ring.userData.maxR = maxR;
  ring.visible = true;
}

function buildSplashPool(scene) {
  const drops = [];
  for (let i = 0; i < 90; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xdff6ff, transparent: true, opacity: 0.92 }));
    drop.visible = false;
    drop.userData = { vel: new THREE.Vector3(), life: 0 };
    drops.push(drop);
    scene.add(drop);
  }
  return drops;
}

export function spawnSplash(W, pos, count = 22, power = 1) {
  let spawned = 0;
  for (const drop of W.splash) {
    if (drop.visible) continue;
    const a = Math.random() * Math.PI * 2;
    const r = (0.4 + Math.random() * 1.5) * power;
    drop.position.copy(pos);
    drop.userData.vel.set(Math.cos(a) * r, (2.6 + Math.random() * 2.6) * power, Math.sin(a) * r);
    drop.userData.life = 0.75 + Math.random() * 0.3;
    drop.scale.setScalar(0.7 + Math.random() * 0.9);
    drop.visible = true;
    if (++spawned >= count) break;
  }
  spawnRipple(W, pos.x, pos.z, 1.6 + power * 1.4);
}

function buildFishingLine(scene) {
  const segments = [];
  const material = new THREE.MeshBasicMaterial({ color: 0xfff6d9 });
  for (let i = 0; i < 16; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 1, 5), material);
    seg.visible = false;
    segments.push(seg);
    scene.add(seg);
  }
  return { segments, material };
}

const _va = new THREE.Vector3();
const _vb = new THREE.Vector3();
const _vm = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

// Draws the line as a sagging curve of small cylinders: bright and thick
// enough to read from the rod tip to the fish at thumbnail size.
export function setLineCurve(W, from, to, sagAmount, tension = 0) {
  const sag = sagAmount * (1 - tension * 0.92);
  _vm.copy(from).add(to).multiplyScalar(0.5);
  _vm.y -= sag;
  const segs = W.line.segments;
  let prev = null;
  for (let i = 0; i <= segs.length; i++) {
    const t = i / segs.length;
    const a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
    _va.set(
      a * from.x + b * _vm.x + c * to.x,
      a * from.y + b * _vm.y + c * to.y,
      a * from.z + b * _vm.z + c * to.z,
    );
    if (prev) {
      const seg = segs[i - 1];
      seg.visible = true;
      seg.position.copy(prev).add(_va).multiplyScalar(0.5);
      _vb.copy(_va).sub(prev);
      seg.scale.set(1, Math.max(0.001, _vb.length()), 1);
      seg.quaternion.setFromUnitVectors(_up, _vb.normalize());
    }
    prev = _va.clone();
  }
  W.line.material.color.setHSL(0.13 - tension * 0.13, 0.95, 0.72);
}

export function hideLine(W) {
  for (const seg of W.line.segments) seg.visible = false;
}

function buildBobber(scene) {
  const g = new THREE.Group();
  g.add(sph(0xe8452e, 0.42, 0.42, 0.42, 0, 0.1, 0));
  g.add(sph(0xffffff, 0.43, 0.24, 0.43, 0, -0.02, 0));
  g.add(cyl(0xf2b821, 0.045, 0.045, 0.55, 0, 0.5, 0, 8));
  g.add(sph(0xe8452e, 0.14, 0.14, 0.14, 0, 0.8, 0));
  g.visible = false;
  scene.add(g);
  return g;
}

function buildSpotSign(scene) {
  const g = new THREE.Group();
  g.add(cyl(0x6e4a26, 0.13, 0.16, 2.6, 0, 1.0, 0));
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const texture = new THREE.CanvasTexture(canvas);
  const board = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.95, 0.14),
    [mat(0x6e4a26), mat(0x6e4a26), mat(0x6e4a26), mat(0x6e4a26),
     new THREE.MeshStandardMaterial({ map: texture, roughness: 0.7 }), mat(0x6e4a26)]);
  board.position.y = 2.5;
  board.castShadow = true;
  g.add(board);
  g.add(cone(0xb53a2e, 0.5, 0.45, 0, 3.2, 0, 4));
  g.position.set(-4.5, 0, -9.5);
  g.rotation.y = 0.12;
  scene.add(g);
  return { group: g, canvas, texture };
}

export function paintSpotSign(W, spotName) {
  const ctx = W.sign.canvas.getContext('2d');
  ctx.fillStyle = '#2e5a7a';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#f2d16b';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.fillStyle = '#fff6e0';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(spotName.toUpperCase(), 256, 66);
  W.sign.texture.needsUpdate = true;
}

function buildWeatherFx(scene) {
  const count = 700;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  const rand = seededRandom(4);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = -38 + rand() * 76;
    pos[i * 3 + 1] = rand() * 26;
    pos[i * 3 + 2] = -20 + rand() * 38;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const material = new THREE.PointsMaterial({ color: 0xcfeaff, size: 0.16, transparent: true, opacity: 0.75 });
  const points = new THREE.Points(geo, material);
  points.visible = false;
  scene.add(points);
  return { points, material, mode: 'none' };
}

// Repaints the bay for a spot + time of day: water gradient, shore colours,
// fog, which prop families show, sun/moon/stars and lantern glow.
export function applySpotTheme(W, spot, phase, festivalOn) {
  const night = phase === 'night';
  const dusk = phase === 'dusk' || phase === 'dawn';
  // water vertex gradient
  const pos = W.water.mesh.geometry.attributes.position;
  const colors = W.water.mesh.geometry.attributes.color;
  const deep = new THREE.Color(spot.deep);
  const shallow = new THREE.Color(spot.water).lerp(new THREE.Color(0xffffff), 0.1);
  if (night) { deep.lerp(new THREE.Color(0x2a5a9e), 0.35); shallow.lerp(new THREE.Color(0x4a7ab5), 0.3); }
  if (dusk) { shallow.lerp(new THREE.Color(0xffb84d), 0.28); }
  const tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) + 45) / 90, 0, 1);
    tmp.copy(deep).lerp(shallow, Math.pow(t, 1.6));
    colors.setXYZ(i, tmp.r, tmp.g, tmp.b);
  }
  colors.needsUpdate = true;
  W.shore.grass.material.color.set(night ? 0x2e5a3e : spot.grass);
  W.shore.sand.material.color.set(night ? 0x8a94b8 : spot.sand);
  W.scene.fog.color.set(spot.fog);
  W.scene.fog.near = spot.props === 'marsh' ? 34 : 70;
  W.scene.fog.far = spot.props === 'marsh' ? 95 : 150;
  const p = W.props;
  p.leafy.visible = ['cove', 'coral', 'lagoon', 'marsh'].includes(spot.props);
  p.pines.visible = ['pine', 'snow'].includes(spot.props);
  for (const cap of p.pineCaps) cap.visible = spot.props === 'snow';
  p.palms.visible = ['cove', 'coral'].includes(spot.props);
  p.marsh.visible = ['marsh', 'lagoon', 'pine'].includes(spot.props);
  p.lilies.visible = ['marsh', 'pine', 'lagoon', 'cove'].includes(spot.props);
  p.coral.visible = spot.props === 'coral';
  p.floatLanterns.visible = festivalOn || spot.props === 'lagoon';
  // light + sky bodies
  W.hemi.intensity = night ? 0.78 : dusk ? 0.85 : 0.95;
  W.hemi.color.set(night ? 0x8aa8e8 : dusk ? 0xffe0bd : 0xcfeaff);
  W.sun.intensity = night ? 0.85 : dusk ? 1.35 : 2.0;
  W.sun.color.set(night ? 0xaec4ff : dusk ? 0xffcf8a : 0xfff2d9);
  W.sky.sunBall.visible = !night;
  W.sky.sunHalo.visible = !night;
  W.sky.sunBall.position.set(phase === 'dawn' ? -24 : 17, dusk ? 10 : 19, -58);
  W.sky.sunHalo.position.copy(W.sky.sunBall.position);
  W.sky.moon.visible = night;
  W.sky.stars.material.opacity = night ? 0.95 : 0;
  for (const cloud of W.sky.clouds) {
    cloud.visible = !night;
    cloud.children.forEach((puff) => { puff.material.color.set(dusk ? 0xffd9c2 : 0xffffff); });
  }
  const lampGlow = night || festivalOn ? 2.3 : dusk ? 1.4 : 0.18;
  for (const lamp of p.lampMeshes) lamp.material.emissiveIntensity = lampGlow;
  paintSpotSign(W, spot.name);
}

export function setWeatherFx(W, weatherId) {
  const fx = W.weatherFx;
  if (weatherId === 'rainy') { fx.mode = 'rain'; fx.points.visible = true; fx.material.color.set(0xaed4f2); fx.material.size = 0.15; }
  else if (weatherId === 'snowy') { fx.mode = 'snow'; fx.points.visible = true; fx.material.color.set(0xffffff); fx.material.size = 0.24; }
  else { fx.mode = 'none'; fx.points.visible = false; }
}

// Ambient life: bobbing boat and buoys, drifting clouds, circling gulls,
// swimming fish shadows, ripples, splash drops, weather fall.
export function updateWorld(W, dt) {
  W.time += dt;
  const t = W.time;
  W.boat.group.position.y = W.boat.baseY + Math.sin(t * 0.9) * 0.14;
  W.boat.group.rotation.z = Math.sin(t * 0.7) * 0.03;
  W.boat.group.rotation.x = Math.cos(t * 0.55) * 0.02;
  for (const buoy of W.props.buoys.children) {
    buoy.position.y = Math.sin(t * 1.3 + buoy.userData.phase) * 0.16;
    buoy.rotation.z = Math.sin(t + buoy.userData.phase) * 0.14;
  }
  for (const fl of W.props.floatLanterns.children) {
    fl.position.y = Math.sin(t * 1.1 + fl.userData.phase) * 0.1;
    fl.rotation.y += dt * 0.12;
  }
  for (const cloud of W.sky.clouds) {
    cloud.position.x += cloud.userData.speed * dt;
    if (cloud.position.x > 58) cloud.position.x = -58;
  }
  for (const bird of W.sky.birds) {
    const u = bird.userData;
    const a = t * u.speed + u.phase;
    bird.position.set(Math.cos(a) * u.radius, u.height + Math.sin(t * 0.8 + u.phase) * 0.8, -12 + Math.sin(a) * u.radius * 0.45);
    bird.rotation.y = -a;
    const flap = Math.sin(t * 7 + u.phase) * 0.55;
    u.wingL.rotation.z = Math.PI / 2 - 0.45 + flap;
    u.wingR.rotation.z = -Math.PI / 2 + 0.45 - flap;
  }
  for (const fish of W.ambientFish) {
    const u = fish.userData;
    const a = t * u.speed + u.phase;
    const leapCycle = (t + u.leapAt) % 11;
    const leaping = leapCycle < 0.85;
    const leapY = leaping ? Math.sin((leapCycle / 0.85) * Math.PI) * 1.5 : 0;
    fish.position.set(u.cx + Math.cos(a) * u.r, -0.42 + leapY, u.cz + Math.sin(a) * u.r * 0.6);
    fish.rotation.y = -a - Math.PI / 2 + Math.PI;
    fish.rotation.z = leaping ? Math.cos((leapCycle / 0.85) * Math.PI) * 0.7 : Math.sin(t * 6 + u.phase) * 0.08;
    if (leaping && leapCycle < dt * 1.5) spawnSplash(W, fish.position.clone().setY(0.15), 8, 0.55);
  }
  for (const ring of W.ripples) {
    if (ring.userData.age > 1.6) { ring.visible = false; continue; }
    ring.userData.age += dt;
    const k = ring.userData.age / 1.6;
    const r = 0.3 + k * ring.userData.maxR;
    ring.scale.set(r, r, 1);
    ring.material.opacity = 0.55 * (1 - k);
  }
  for (const drop of W.splash) {
    if (!drop.visible) continue;
    drop.userData.life -= dt;
    drop.userData.vel.y -= 9.5 * dt;
    drop.position.addScaledVector(drop.userData.vel, dt);
    if (drop.userData.life <= 0 || drop.position.y < -0.2) drop.visible = false;
  }
  if (W.weatherFx.points.visible) {
    const pos = W.weatherFx.points.geometry.attributes.position;
    const fall = W.weatherFx.mode === 'rain' ? 17 : 3.2;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) - fall * dt;
      if (y < 0) y = 26;
      pos.setY(i, y);
      if (W.weatherFx.mode === 'snow') pos.setX(i, pos.getX(i) + Math.sin(t * 2 + i) * dt * 0.7);
    }
    pos.needsUpdate = true;
  }
  // gentle character breathing / rod sway when idle is handled by main poses
  W.kid.armR.rotation.x = -0.85 + Math.sin(t * 1.4) * 0.06;
  W.boat.sailor.armR.rotation.x = -0.85 + Math.sin(t * 1.1 + 2) * 0.07;
}

export function resizeWorld(W, width, height) {
  W.renderer.setSize(width, height, false);
  W.camera.aspect = width / height;
  W.camera.updateProjectionMatrix();
}
