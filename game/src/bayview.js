// bayview.js — the painted bay scene: one big readable picture of the
// water, split at the surface so the fish below stay visible, with the
// angler facing the viewer and the line dropping straight to the catch.
const TAU = Math.PI * 2;

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function blob(g, x, y, rx, ry, color) {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, TAU);
  g.fill();
}

function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) gr.addColorStop(at, color);
  return gr;
}

// A fish drawn side-on with a tapered body, forked tail, dorsal and
// pectoral fins, gill curve, scale arcs and a bright eye. `len` is the
// nose-to-tail length; everything else follows from it so the fish stays
// in proportion with the bay at any size.
function paintFish(g, x, y, len, angle, body, belly, fin, spots) {
  g.save();
  g.translate(x, y);
  // A fish swimming left is mirrored horizontally, never rotated a
  // half-turn: rotating by PI would put the belly on top and the dorsal
  // fin underneath. Mirror only the x axis so the back stays up, the
  // belly stays down and the head still leads the swim direction.
  if (Math.cos(angle) < 0) {
    g.rotate(angle - Math.PI);
    g.scale(-1, 1);
  } else {
    g.rotate(angle);
  }
  const h = len * 0.34;
  // tail fin, forked
  g.fillStyle = fin;
  g.beginPath();
  g.moveTo(-len * 0.34, 0);
  g.quadraticCurveTo(-len * 0.58, -h * 0.72, -len * 0.62, -h * 0.86);
  g.quadraticCurveTo(-len * 0.5, -h * 0.18, -len * 0.52, 0);
  g.quadraticCurveTo(-len * 0.5, h * 0.18, -len * 0.62, h * 0.86);
  g.quadraticCurveTo(-len * 0.58, h * 0.72, -len * 0.34, 0);
  g.fill();
  // dorsal fin
  g.beginPath();
  g.moveTo(-len * 0.18, -h * 0.42);
  g.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.22, -h * 0.4);
  g.quadraticCurveTo(len * 0.02, -h * 0.3, -len * 0.18, -h * 0.42);
  g.fill();
  // body
  const bodyGrad = grad(g, 0, -h / 2, 0, h / 2, [[0, body], [0.55, body], [1, belly]]);
  g.fillStyle = bodyGrad;
  g.beginPath();
  g.moveTo(len * 0.5, 0);
  g.quadraticCurveTo(len * 0.3, -h * 0.52, -len * 0.05, -h * 0.5);
  g.quadraticCurveTo(-len * 0.34, -h * 0.44, -len * 0.42, 0);
  g.quadraticCurveTo(-len * 0.34, h * 0.44, -len * 0.05, h * 0.5);
  g.quadraticCurveTo(len * 0.3, h * 0.52, len * 0.5, 0);
  g.fill();
  g.save();
  g.clip();
  if (spots) {
    g.fillStyle = spots;
    blob(g, len * 0.16, -h * 0.22, len * 0.13, h * 0.3, spots);
    blob(g, -len * 0.14, h * 0.14, len * 0.11, h * 0.26, spots);
    blob(g, len * 0.34, h * 0.2, len * 0.07, h * 0.18, spots);
  }
  // scale arcs
  g.strokeStyle = 'rgba(255,255,255,0.35)';
  g.lineWidth = Math.max(1, len * 0.012);
  for (let row = -1; row <= 1; row++) {
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(len * (0.22 - i * 0.13), row * h * 0.26, len * 0.055, -0.9, 0.9);
      g.stroke();
    }
  }
  // sheen along the back
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.beginPath();
  g.ellipse(len * 0.05, -h * 0.3, len * 0.34, h * 0.14, -0.06, 0, TAU);
  g.fill();
  g.restore();
  // pectoral fin
  g.fillStyle = fin;
  g.beginPath();
  g.moveTo(len * 0.16, h * 0.18);
  g.quadraticCurveTo(len * 0.02, h * 0.62, -len * 0.1, h * 0.66);
  g.quadraticCurveTo(-len * 0.02, h * 0.3, len * 0.16, h * 0.18);
  g.fill();
  // gill curve + mouth
  g.strokeStyle = 'rgba(30,50,70,0.35)';
  g.lineWidth = Math.max(1, len * 0.014);
  g.beginPath();
  g.arc(len * 0.3, 0, h * 0.42, -1.15, 1.15);
  g.stroke();
  g.beginPath();
  g.arc(len * 0.47, h * 0.08, len * 0.045, 0.4, 2.2);
  g.stroke();
  // eye
  blob(g, len * 0.36, -h * 0.14, len * 0.045, len * 0.045, '#ffffff');
  blob(g, len * 0.37, -h * 0.14, len * 0.028, len * 0.028, '#16283a');
  blob(g, len * 0.385, -h * 0.19, len * 0.01, len * 0.01, '#ffffff');
  g.restore();
}

function paintTree(g, x, y, s, dark, light) {
  g.fillStyle = '#6d4a2f';
  g.fillRect(x - 3 * s, y - 26 * s, 6 * s, 26 * s);
  blob(g, x, y - 44 * s, 26 * s, 24 * s, dark);
  blob(g, x - 18 * s, y - 30 * s, 18 * s, 16 * s, dark);
  blob(g, x + 18 * s, y - 30 * s, 18 * s, 16 * s, dark);
  blob(g, x - 8 * s, y - 52 * s, 15 * s, 13 * s, light);
  blob(g, x + 12 * s, y - 40 * s, 12 * s, 10 * s, light);
}

function paintHouse(g, x, y, s, wall, roof) {
  g.fillStyle = wall;
  g.fillRect(x, y - 52 * s, 74 * s, 52 * s);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - 8 * s, y - 50 * s);
  g.lineTo(x + 37 * s, y - 88 * s);
  g.lineTo(x + 82 * s, y - 50 * s);
  g.closePath();
  g.fill();
  g.fillStyle = '#fff3c4';
  g.fillRect(x + 10 * s, y - 40 * s, 15 * s, 15 * s);
  g.fillRect(x + 48 * s, y - 40 * s, 15 * s, 15 * s);
  g.fillStyle = '#7a4b28';
  g.fillRect(x + 30 * s, y - 30 * s, 14 * s, 30 * s);
  g.strokeStyle = 'rgba(90,55,25,0.55)';
  g.lineWidth = 2 * s;
  g.strokeRect(x + 10 * s, y - 40 * s, 15 * s, 15 * s);
  g.strokeRect(x + 48 * s, y - 40 * s, 15 * s, 15 * s);
}

function paintCloud(g, x, y, s, color) {
  blob(g, x, y, 46 * s, 17 * s, color);
  blob(g, x - 34 * s, y + 5 * s, 32 * s, 13 * s, color);
  blob(g, x + 36 * s, y + 5 * s, 34 * s, 14 * s, color);
  blob(g, x + 2 * s, y - 12 * s, 30 * s, 15 * s, color);
}

// The angler, front-on and seated on the dock edge: round face under a
// cap, yellow coat, both hands on the rod handle so rod, hands and the
// straight line down to the water all read as one gesture.
function paintAngler(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  // crossed legs + boots
  g.fillStyle = '#33475e';
  g.beginPath();
  g.ellipse(-26, 62, 30, 13, 0.25, 0, TAU);
  g.ellipse(28, 62, 30, 13, -0.25, 0, TAU);
  g.fill();
  blob(g, -52, 70, 13, 9, '#22303f');
  blob(g, 54, 70, 13, 9, '#22303f');
  // coat body, wider at the hem
  g.fillStyle = grad(g, 0, -34, 0, 66, [[0, '#ffd23e'], [1, '#f5a623']]);
  g.beginPath();
  g.moveTo(-30, 64);
  g.quadraticCurveTo(-38, 6, -24, -26);
  g.quadraticCurveTo(0, -40, 24, -26);
  g.quadraticCurveTo(38, 6, 30, 64);
  g.quadraticCurveTo(0, 74, -30, 64);
  g.fill();
  // coat opening + buttons
  g.strokeStyle = 'rgba(160,90,10,0.65)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(0, -30);
  g.lineTo(0, 64);
  g.stroke();
  blob(g, 0, -8, 3.4, 3.4, '#8a5410');
  blob(g, 0, 12, 3.4, 3.4, '#8a5410');
  blob(g, 0, 32, 3.4, 3.4, '#8a5410');
  // pockets
  g.fillStyle = 'rgba(245,166,35,0.9)';
  rr(g, -27, 34, 17, 15, 4); g.fill();
  rr(g, 10, 34, 17, 15, 4); g.fill();
  // scarf
  g.fillStyle = '#e4572e';
  rr(g, -17, -38, 34, 13, 6); g.fill();
  rr(g, 8, -30, 11, 26, 5); g.fill();
  // arms reaching to the rod handle at (44, 6)
  g.strokeStyle = '#f7b733';
  g.lineCap = 'round';
  g.lineWidth = 17;
  g.beginPath();
  g.moveTo(-24, -16);
  g.quadraticCurveTo(-2, 16, 34, 12);
  g.stroke();
  g.beginPath();
  g.moveTo(24, -16);
  g.quadraticCurveTo(42, -2, 46, 4);
  g.stroke();
  // head
  blob(g, 0, -62, 27, 26, '#f6c79b');
  blob(g, -27, -60, 6, 8, '#f6c79b');
  blob(g, 27, -60, 6, 8, '#f6c79b');
  // hair tufts under the cap
  g.fillStyle = '#5b3a22';
  blob(g, -20, -76, 9, 7, '#5b3a22');
  blob(g, 20, -76, 9, 7, '#5b3a22');
  // cap with brim
  g.fillStyle = '#2e7d6b';
  g.beginPath();
  g.ellipse(0, -78, 28, 17, 0, Math.PI, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(0, -76, 34, 7, 0, 0, TAU);
  g.fill();
  blob(g, 0, -94, 5, 5, '#ffd23e');
  // face: eyes, brows, nose, smile, cheeks
  blob(g, -10, -62, 3.2, 4.2, '#22303f');
  blob(g, 10, -62, 3.2, 4.2, '#22303f');
  blob(g, -9, -64, 1.1, 1.1, '#ffffff');
  blob(g, 11, -64, 1.1, 1.1, '#ffffff');
  g.strokeStyle = '#5b3a22';
  g.lineWidth = 2.4;
  g.beginPath(); g.arc(-10, -70, 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  g.beginPath(); g.arc(10, -70, 6, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  g.strokeStyle = '#d89a68';
  g.lineWidth = 2;
  g.beginPath(); g.arc(1, -56, 3.4, -0.4, 1.7); g.stroke();
  g.strokeStyle = '#8a4b2a';
  g.lineWidth = 2.8;
  g.beginPath(); g.arc(0, -52, 9, 0.25, Math.PI - 0.25); g.stroke();
  blob(g, -17, -52, 6, 3.6, 'rgba(244,130,110,0.55)');
  blob(g, 17, -52, 6, 3.6, 'rgba(244,130,110,0.55)');
  // hands gripping the handle
  blob(g, 40, 9, 8, 7, '#f6c79b');
  blob(g, 49, 2, 8, 7, '#f6c79b');
  g.restore();
}

function paintCat(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  blob(g, 0, 0, 17, 15, '#f4f6f8');
  blob(g, 0, -20, 14, 12, '#f4f6f8');
  g.fillStyle = '#f4f6f8';
  g.beginPath();
  g.moveTo(-12, -27); g.lineTo(-14, -40); g.lineTo(-4, -31); g.closePath();
  g.moveTo(12, -27); g.lineTo(14, -40); g.lineTo(4, -31); g.closePath();
  g.fill();
  g.fillStyle = '#f2a7bb';
  g.beginPath();
  g.moveTo(-11, -30); g.lineTo(-12, -37); g.lineTo(-6, -31); g.closePath();
  g.moveTo(11, -30); g.lineTo(12, -37); g.lineTo(6, -31); g.closePath();
  g.fill();
  blob(g, -5, -20, 2.2, 3, '#22303f');
  blob(g, 5, -20, 2.2, 3, '#22303f');
  blob(g, 0, -15, 2, 1.5, '#e4577e');
  g.strokeStyle = '#d7dee6';
  g.lineWidth = 6;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(15, 8);
  g.quadraticCurveTo(30, 4, 28, -12);
  g.stroke();
  blob(g, -8, 13, 7, 4.5, '#e8edf2');
  blob(g, 8, 13, 7, 4.5, '#e8edf2');
  g.restore();
}

// view: { hour, hooked } — hour picks day / dusk / night light, hooked
// lifts the catch toward the bobber. The surface sits at y=452 in a
// 1280x800 picture; everything scales from there.
export function drawBay(canvas, view) {
  const g = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  const u = W / 1280;
  g.save();
  g.scale(u, H / 800);
  const hour = view.hour ?? 10.4;
  const night = hour >= 19.5 || hour < 5.5;
  const dusk = !night && (hour >= 17 || hour < 7);
  const SURF = 488; // surface sits BELOW the dock deck (dockTop 466)

  // ---- sky ----
  const skyStops = night
    ? [[0, '#101c44'], [0.7, '#27407c'], [1, '#3d5a96']]
    : dusk
      ? [[0, '#5a6bb5'], [0.65, '#e88ca0'], [1, '#ffb84d']]
      : [[0, '#2f9be8'], [0.6, '#6fc7f2'], [1, '#cdeffd']];
  g.fillStyle = grad(g, 0, 0, 0, SURF, skyStops);
  g.fillRect(0, 0, 1280, SURF);
  if (night) {
    blob(g, 1090, 92, 30, 30, '#f7ecc8');
    blob(g, 1078, 84, 26, 26, '#16265a');
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const sx = (i * 173) % 1280;
      const sy = (i * 97) % 300;
      g.globalAlpha = 0.35 + ((i * 37) % 60) / 100;
      g.fillRect(sx, sy, 2.4, 2.4);
    }
    g.globalAlpha = 1;
  } else {
    const sunX = dusk ? 1050 : 1130;
    const sunY = dusk ? 300 : 96;
    const glow = g.createRadialGradient(sunX, sunY, 8, sunX, sunY, 130);
    glow.addColorStop(0, 'rgba(255,240,180,0.95)');
    glow.addColorStop(1, 'rgba(255,240,180,0)');
    g.fillStyle = glow;
    g.fillRect(sunX - 140, sunY - 140, 280, 280);
    blob(g, sunX, sunY, 34, 34, '#fff3b0');
    blob(g, sunX, sunY, 27, 27, '#ffe066');
  }
  const cloudColor = night ? 'rgba(70,90,140,0.85)' : dusk ? 'rgba(255,205,190,0.92)' : 'rgba(255,255,255,0.95)';
  paintCloud(g, 300, 92, 1, cloudColor);
  paintCloud(g, 640, 66, 0.8, cloudColor);
  paintCloud(g, 920, 128, 0.65, cloudColor);
  paintCloud(g, 120, 150, 0.6, cloudColor);

  // ---- far shore: hills, village, lighthouse ----
  const hillFar = night ? '#1d3358' : dusk ? '#7a6a9e' : '#7fc98f';
  const hillNear = night ? '#24406b' : dusk ? '#5f7a6e' : '#4caf6d';
  g.fillStyle = hillFar;
  g.beginPath();
  g.moveTo(0, 360);
  g.quadraticCurveTo(240, 258, 520, 330);
  g.quadraticCurveTo(800, 262, 1060, 322);
  g.quadraticCurveTo(1200, 292, 1280, 330);
  g.lineTo(1280, SURF);
  g.lineTo(0, SURF);
  g.fill();
  g.fillStyle = hillNear;
  g.beginPath();
  g.moveTo(0, 402);
  g.quadraticCurveTo(320, 322, 640, 386);
  g.quadraticCurveTo(960, 326, 1280, 392);
  g.lineTo(1280, SURF);
  g.lineTo(0, SURF);
  g.fill();
  const leafDark = night ? '#173d33' : '#2e7d4f';
  const leafLight = night ? '#1f5240' : '#57b96e';
  paintHouse(g, 268, 392, 0.92, night ? '#8a7a68' : '#fff6e8', '#d9534f');
  paintHouse(g, 392, 404, 0.7, night ? '#7a6a5c' : '#ffe9d2', '#b5651d');
  paintHouse(g, 830, 398, 0.78, night ? '#8a7a68' : '#fff6e8', '#c94f6d');
  // windmill on the right hill
  g.fillStyle = night ? '#6a5a4c' : '#f3e2c7';
  g.beginPath();
  g.moveTo(972, 392); g.lineTo(986, 316); g.lineTo(1006, 316); g.lineTo(1020, 392);
  g.closePath(); g.fill();
  g.strokeStyle = night ? '#3a4a66' : '#8a6a45';
  g.lineWidth = 5;
  g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + 0.5;
    g.beginPath();
    g.moveTo(996, 312);
    g.lineTo(996 + Math.cos(a) * 44, 312 + Math.sin(a) * 44);
    g.stroke();
  }
  blob(g, 996, 312, 6, 6, '#8a6a45');
  paintTree(g, 238, 398, 1.15, leafDark, leafLight);
  paintTree(g, 492, 396, 1.0, leafDark, leafLight);
  paintTree(g, 578, 386, 0.8, leafDark, leafLight);
  paintTree(g, 752, 394, 1.05, leafDark, leafLight);
  paintTree(g, 1066, 398, 0.9, leafDark, leafLight);
  paintTree(g, 1152, 406, 0.7, leafDark, leafLight);
  // festival bunting between two poles
  g.strokeStyle = 'rgba(60,40,20,0.5)';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(520, 330);
  g.quadraticCurveTo(640, 372, 760, 330);
  g.stroke();
  const flagColors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff9f45'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const fx = 520 + 240 * t;
    const fy = 330 + 42 * 2 * t * (1 - t) + 4;
    g.fillStyle = flagColors[i % flagColors.length];
    g.beginPath();
    g.moveTo(fx - 8, fy);
    g.lineTo(fx + 8, fy);
    g.lineTo(fx, fy + 17);
    g.closePath();
    g.fill();
  }

  // sailboat + birds for depth on the far water
  g.fillStyle = '#8a4b2a';
  g.beginPath(); g.moveTo(1028, 430); g.lineTo(1096, 430); g.lineTo(1082, 446); g.lineTo(1042, 446); g.closePath(); g.fill();
  g.strokeStyle = '#5b3a22'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(1062, 430); g.lineTo(1062, 376); g.stroke();
  g.fillStyle = night ? '#c9d6ee' : '#ffffff';
  g.beginPath(); g.moveTo(1066, 380); g.lineTo(1066, 426); g.lineTo(1094, 426); g.closePath(); g.fill();
  g.fillStyle = night ? '#9fb6d9' : '#ffe9a8';
  g.beginPath(); g.moveTo(1058, 386); g.lineTo(1058, 426); g.lineTo(1036, 426); g.closePath(); g.fill();
  g.strokeStyle = night ? 'rgba(200,220,255,0.8)' : 'rgba(40,80,120,0.75)';
  g.lineWidth = 2.6; g.lineCap = 'round';
  for (const [bx, by, bs] of [[520,150,1],[586,128,0.8],[452,178,0.7],[760,110,0.9]]) {
    g.beginPath(); g.arc(bx-11*bs, by, 11*bs, Math.PI*1.15, Math.PI*1.85); g.stroke();
    g.beginPath(); g.arc(bx+11*bs, by, 11*bs, Math.PI*1.15, Math.PI*1.85); g.stroke();
  }

  // ---- surface water ----
  const surfStops = night
    ? [[0, '#2a4d8f'], [1, '#1d6f8e']]
    : dusk
      ? [[0, '#e88ca0'], [0.35, '#5a8fc7'], [1, '#1d8fb8']]
      : [[0, '#7fd4f7'], [0.3, '#29a7e0'], [1, '#0f7fc4']];
  g.fillStyle = grad(g, 0, 404, 0, SURF + 6, surfStops);
  g.fillRect(0, 404, 1280, SURF - 398);
  // sparkle dashes on the surface
  g.strokeStyle = night ? 'rgba(200,225,255,0.5)' : 'rgba(255,255,255,0.75)';
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const sx = 240 + ((i * 211) % 1000);
    const sy = 416 + ((i * 53) % 62);
    g.lineWidth = 2 + (i % 3);
    g.beginPath();
    g.moveTo(sx, sy);
    g.lineTo(sx + 16 + (i % 4) * 7, sy);
    g.stroke();
  }

  // ---- underwater ----
  const deepStops = night
    ? [[0, '#14506e'], [0.5, '#0d3a5c'], [1, '#082a47']]
    : [[0, '#19b8c9'], [0.45, '#0e8fb8'], [1, '#0a5f8f']];
  g.fillStyle = grad(g, 0, SURF, 0, 800, deepStops);
  g.fillRect(0, SURF, 1280, 800 - SURF);
  // light rays slanting down
  g.fillStyle = night ? 'rgba(160,210,255,0.07)' : 'rgba(255,255,230,0.13)';
  for (let i = 0; i < 6; i++) {
    const rx = 300 + i * 165;
    g.beginPath();
    g.moveTo(rx, SURF);
    g.lineTo(rx + 52, SURF);
    g.lineTo(rx + 128, 800);
    g.lineTo(rx + 30, 800);
    g.closePath();
    g.fill();
  }
  // sandy bed
  g.fillStyle = night ? '#7a6a4e' : '#e8d29a';
  g.beginPath();
  g.moveTo(0, 800);
  g.lineTo(0, 762);
  g.quadraticCurveTo(360, 724, 720, 752);
  g.quadraticCurveTo(1040, 728, 1280, 758);
  g.lineTo(1280, 800);
  g.fill();
  // rocks
  const rock = night ? '#3d4c5e' : '#7d93a8';
  const rockHi = night ? '#4d6076' : '#9db4c8';
  for (const [rx, ry, rs] of [[300, 752, 1], [560, 766, 0.7], [900, 756, 1.15], [1120, 768, 0.8], [120, 770, 0.9]]) {
    blob(g, rx, ry, 44 * rs, 20 * rs, rock);
    blob(g, rx - 12 * rs, ry - 8 * rs, 26 * rs, 12 * rs, rockHi);
  }
  // seaweed + coral
  for (let i = 0; i < 14; i++) {
    const wx = 250 + i * 74 + ((i * 37) % 26);
    const wh = 52 + ((i * 53) % 58);
    g.strokeStyle = night ? '#1d6e52' : '#2fae72';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(wx, 776);
    g.quadraticCurveTo(wx - 13, 776 - wh * 0.55, wx + 6, 776 - wh);
    g.stroke();
    g.strokeStyle = night ? '#25855f' : '#45c98a';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(wx + 12, 776);
    g.quadraticCurveTo(wx + 22, 776 - wh * 0.4, wx + 14, 776 - wh * 0.72);
    g.stroke();
  }
  for (const [cx, cy] of [[420, 762], [1010, 766], [680, 772]]) {
    g.strokeStyle = '#ff8fa3';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx, cy - 26);
    g.moveTo(cx, cy - 14);
    g.quadraticCurveTo(cx - 16, cy - 22, cx - 20, cy - 38);
    g.moveTo(cx, cy - 18);
    g.quadraticCurveTo(cx + 15, cy - 26, cx + 19, cy - 42);
    g.stroke();
    blob(g, cx - 20, cy - 40, 5, 5, '#ffb3c1');
    blob(g, cx + 19, cy - 44, 5, 5, '#ffb3c1');
    blob(g, cx, cy - 28, 5, 5, '#ffb3c1');
  }
  // ambient fish, sized to the bay (roughly 60-115 px long)
  // ambient school matched to habitat: lake fish (carp, trout, bass,
  // catfish tones) inland, sea fish (snapper, mackerel, tuna) at sea
  const school = view.sea ? [
    [880, 560, 108, Math.PI, '#e4572e', '#ffd9c2', '#b53a17', null],
    [1006, 626, 88, Math.PI, '#7fa8c9', '#e8f2f8', '#4d7599', null],
    [760, 656, 76, 0, '#3a6ea8', '#d6e9ff', '#274b73', null],
    [1090, 540, 64, Math.PI, '#c94f6d', '#ffe0e8', '#9e3350', null],
    [520, 610, 68, 0, '#57b8a2', '#d8f3ec', '#2e7d6b', null],
    [950, 700, 96, 0, '#8a9bb5', '#e8eef5', '#5d7089', null],
    [360, 690, 60, 0, '#f2994a', '#ffe3c2', '#e07b2a', null],
  ] : [
    [880, 560, 104, Math.PI, '#f2994a', '#ffe3c2', '#e07b2a', null],
    [1006, 626, 84, Math.PI, '#9fb6c9', '#e8f2f8', '#6e8aa3', null],
    [760, 656, 72, 0, '#57b96e', '#d8f3dc', '#2e7d4f', null],
    [1090, 540, 62, Math.PI, '#ffd93d', '#fff3b0', '#e8a90c', null],
    [520, 610, 66, 0, '#4d96ff', '#d6e9ff', '#2f6fd0', null],
    [950, 700, 92, 0, '#b08968', '#e8d5c0', '#8a6a45', null],
    [360, 690, 58, 0, '#ff8fa3', '#ffe0e8', '#e4577e', null],
  ];
  for (const [fx, fy, fl, fa, fb, fbelly, ffin, fspots] of school) {
    paintFish(g, fx, fy, fl, fa, fb, fbelly, ffin, fspots);
  }
  // bubbles rising near the catch
  g.strokeStyle = 'rgba(255,255,255,0.65)';
  g.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    const bx = 618 + ((i * 41) % 70);
    const by = 700 - i * 17;
    g.beginPath();
    g.arc(bx, by, 2.5 + (i % 3) * 1.4, 0, TAU);
    g.stroke();
  }

  // ---- dock, left foreground: a solid deck the angler sits on ----
  const dockTop = 466; // angler raised a little, water lowered a little
  // deck top face, sloping gently up toward the water edge
  g.fillStyle = grad(g, 0, dockTop - 14, 0, dockTop + 74, [[0, '#c08a4e'], [1, '#96622f']]);
  g.beginPath();
  g.moveTo(0, dockTop + 34);
  g.lineTo(478, dockTop - 16);
  g.lineTo(478, dockTop + 16);
  g.lineTo(0, dockTop + 74);
  g.closePath();
  g.fill();
  // plank seams running along the deck + cross joints
  g.strokeStyle = 'rgba(70,42,18,0.55)';
  g.lineWidth = 2.4;
  for (let i = 1; i < 4; i++) {
    g.beginPath();
    g.moveTo(0, dockTop + 34 + i * 10);
    g.lineTo(478, dockTop - 16 + i * 8);
    g.stroke();
  }
  for (let i = 1; i < 8; i++) {
    const px = i * 60;
    g.beginPath();
    g.moveTo(px, dockTop + 30 - i * 6.2);
    g.lineTo(px, dockTop + 70 - i * 6.8);
    g.stroke();
  }
  // front face of the deck
  g.fillStyle = '#7d5129';
  g.beginPath();
  g.moveTo(0, dockTop + 74);
  g.lineTo(478, dockTop + 16);
  g.lineTo(478, dockTop + 38);
  g.lineTo(0, dockTop + 100);
  g.closePath();
  g.fill();
  // posts dropping into the water
  for (const [px, py] of [[70, dockTop + 84], [250, dockTop + 58], [430, dockTop + 30]]) {
    g.fillStyle = '#6d4525';
    g.fillRect(px, py, 22, 150);
    g.fillStyle = '#7d5129';
    g.fillRect(px, py, 8, 150);
    blob(g, px + 11, py, 13, 6, '#96622f');
  }
  // foreground reeds framing the dock edge
  g.strokeStyle = night ? '#1d6e52' : '#2e8f5b'; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const rx = 492 + i * 13; const rh = 44 + ((i * 29) % 34);
    g.lineWidth = 4.5;
    g.beginPath(); g.moveTo(rx, SURF + 26);
    g.quadraticCurveTo(rx - 7, SURF + 26 - rh * 0.6, rx + 4, SURF + 26 - rh); g.stroke();
  }
  // rope coil + bucket on the deck
  g.strokeStyle = '#c9a86a';
  g.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(150, dockTop + 44, 26 - i * 6, 9 - i * 2, 0, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#2f7fc4';
  g.beginPath();
  g.moveTo(330, dockTop - 2);
  g.lineTo(376, dockTop - 2);
  g.lineTo(370, dockTop + 40);
  g.lineTo(336, dockTop + 40);
  g.closePath();
  g.fill();
  g.fillStyle = '#57a8e0';
  g.fillRect(328, dockTop - 8, 50, 9);
  paintFish(g, 353, dockTop + 18, 30, 0, '#ffffff', '#ffffff', '#d6e9ff', null);
  // little fish tail poking out of the bucket
  g.fillStyle = '#f2994a';
  g.beginPath();
  g.moveTo(356, dockTop - 8);
  g.lineTo(344, dockTop - 26);
  g.lineTo(368, dockTop - 26);
  g.closePath();
  g.fill();

  paintCat(g, 262, dockTop - 26, 0.95);
  paintAngler(g, 408, dockTop - 72, 1.12);

  // ---- rod + straight line to bobber and fish ----
  const handX = 408 + 46 * 1.12;
  const handY = dockTop - 72 + 4;
  const tipX = 668;
  const tipY = 252;
  g.strokeStyle = '#5b3a22';
  g.lineCap = 'round';
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(handX - 26, handY + 16);
  g.quadraticCurveTo(handX + 96, handY - 96, tipX, tipY);
  g.stroke();
  g.strokeStyle = '#8a5a33';
  g.lineWidth = 3.4;
  g.beginPath();
  g.moveTo(handX - 20, handY + 12);
  g.quadraticCurveTo(handX + 98, handY - 94, tipX, tipY);
  g.stroke();
  // guides along the rod
  g.strokeStyle = '#d9d9d9';
  g.lineWidth = 2;
  for (const t of [0.42, 0.62, 0.8, 0.93]) {
    const gx = handX - 26 + (tipX - handX + 26) * t;
    const gy = handY + 16 + (tipY - handY - 16) * t - Math.sin(t * Math.PI) * 34;
    g.beginPath();
    g.arc(gx, gy + 5, 4.4, 0, TAU);
    g.stroke();
  }
  // reel
  blob(g, handX + 6, handY + 20, 11, 11, '#33475e');
  blob(g, handX + 6, handY + 20, 6, 6, '#ffd23e');
  // the line: one straight vertical drop from tip to fish mouth
  const bobY = SURF - 18;
  const fishY = view.hooked ? 584 : 610;
  g.strokeStyle = 'rgba(255,255,255,0.95)';
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(tipX, tipY);
  g.lineTo(tipX, fishY - 52);
  g.stroke();
  // bobber on the surface, ripples around it
  g.strokeStyle = 'rgba(255,255,255,0.8)';
  for (const [rw, alpha] of [[30, 0.85], [52, 0.55], [78, 0.32]]) {
    g.globalAlpha = alpha;
    g.lineWidth = 2.6;
    g.beginPath();
    g.ellipse(tipX, bobY + 16, rw, rw * 0.24, 0, 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
  blob(g, tipX, bobY + 8, 13, 15, '#ffffff');
  g.fillStyle = '#e63946';
  g.beginPath();
  g.ellipse(tipX, bobY + 2, 13, 10, 0, Math.PI, TAU);
  g.fill();
  g.fillRect(tipX - 1.8, bobY - 16, 3.6, 12);
  blob(g, tipX, bobY - 18, 4, 4, '#ffd23e');
  // the catch, nose-up on the line, sized to the bay and matched to the
  // habitat: a spotted koi in lake water, a silver-blue tuna at sea
  if (view.sea) {
    paintFish(g, tipX, fishY, 142, -Math.PI / 2 + 0.08, '#3a6ea8', '#e8f2f8', '#274b73', null);
  } else {
    paintFish(g, tipX, fishY, 132, -Math.PI / 2 + 0.1, '#fff6ec', '#ffffff', '#f2994a', '#e63946');
  }
  // splash droplets where the line meets the water
  g.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 9; i++) {
    const dx = (i - 4) * 11;
    blob(g, tipX + dx, bobY + 8 - Math.abs(i - 4) * -2 - (i % 3) * 5, 2.6, 3.6, 'rgba(255,255,255,0.9)');
  }

  // night lanterns strung over the dock
  if (night) {
    g.strokeStyle = 'rgba(20,30,60,0.8)';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(60, 300);
    g.quadraticCurveTo(320, 372, 600, 306);
    g.stroke();
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const lx = 60 + 540 * t;
      const ly = 300 + 72 * 2 * t * (1 - t) + 6 * t;
      const halo = g.createRadialGradient(lx, ly + 16, 2, lx, ly + 16, 42);
      halo.addColorStop(0, 'rgba(255,190,90,0.85)');
      halo.addColorStop(1, 'rgba(255,190,90,0)');
      g.fillStyle = halo;
      g.fillRect(lx - 44, ly - 28, 88, 88);
      g.fillStyle = i % 2 ? '#ffb84d' : '#ff8fa3';
      rr(g, lx - 11, ly, 22, 30, 9);
      g.fill();
      g.fillStyle = '#8a5410';
      g.fillRect(lx - 7, ly - 5, 14, 6);
    }
  }
  g.restore();
}
