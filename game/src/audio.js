// audio.js — tiny WebAudio synth: every sound is generated, no audio files.
// Cast whoosh, bite plip, reel clicks, catch fanfare, coin clink, ambient
// water lapping and gulls while you wait.
let ctx = null;
let muted = false;
let ambientNodes = null;

export function setMuted(value) { muted = value; if (muted) stopAmbient(); }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain = 0.1, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 1400, 0.08); tone(520, 0.3, 'sine', 0.05, 180); },
  splash() { noiseBurst(0.25, 700, 0.12); },
  bite() { tone(880, 0.12, 'sine', 0.14, 1320); tone(1320, 0.18, 'sine', 0.12, null, 0.1); },
  hookSet() { tone(300, 0.15, 'square', 0.08, 620); },
  reelClick() { tone(1900, 0.03, 'square', 0.025); },
  strain() { tone(140, 0.2, 'sawtooth', 0.05, 110); },
  lineSnap() { noiseBurst(0.12, 2600, 0.16); tone(900, 0.25, 'sine', 0.1, 240); },
  caught(rarity) {
    const base = rarity === 'legend' ? [523, 659, 784, 1047, 1319] : rarity === 'epic' ? [523, 659, 784, 1047] : [523, 659, 784];
    base.forEach((f, i) => tone(f, 0.28, 'triangle', 0.13, null, i * 0.11));
    noiseBurst(0.3, 900, 0.08);
  },
  coin() { tone(1568, 0.09, 'square', 0.06); tone(2093, 0.16, 'square', 0.06, null, 0.07); },
  buy() { tone(784, 0.1, 'triangle', 0.1); tone(1175, 0.18, 'triangle', 0.1, null, 0.08); },
  questDone() { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.24, 'triangle', 0.11, null, i * 0.09)); },
  eventStart() { [440, 554, 659].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, null, i * 0.13)); },
  levelUp() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.26, 'triangle', 0.12, null, i * 0.1)); },
  gull() { tone(1180, 0.22, 'sine', 0.035, 840); tone(1180, 0.2, 'sine', 0.03, 800, 0.28); },
};

// Gentle looping water: filtered noise with a slow swell.
export function startAmbient() {
  if (muted || ambientNodes) return;
  const ac = ensureContext();
  if (!ac) return;
  const len = ac.sampleRate * 3;
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { last = last * 0.96 + (Math.random() * 2 - 1) * 0.04; data[i] = last * 2.4; }
  const src = ac.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 520;
  const g = ac.createGain();
  g.gain.value = 0.05;
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.14;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
  lfo.start();
  ambientNodes = { src, lfo, g };
}

export function stopAmbient() {
  if (!ambientNodes) return;
  try { ambientNodes.src.stop(); ambientNodes.lfo.stop(); } catch (e) { /* already stopped */ }
  ambientNodes = null;
}
