// gear-and-spots.js — rods, baits and the eight fishing spots of Tidewhistle
// Bay. Gear stats change the cast, the bite and the odds of rare fish;
// each spot has its own palette, weather lean and species pool.

// power: reel strength vs fish fight. cast: reach in metres (farther casts
// reach deeper, rarer water). rare: +% rare-fish odds. price in gold.
export const RODS = [
  { id: 'twig-rod', name: 'Twig Rod', power: 1.0, cast: 12, rare: 0, price: 0, color: '#a9743f', blurb: 'A bent branch and hope.' },
  { id: 'bamboo-rod', name: 'Bamboo Rod', power: 1.25, cast: 16, rare: 2, price: 120, color: '#c9b458', blurb: 'Light, springy, honest.' },
  { id: 'pine-rod', name: 'Pinewood Rod', power: 1.5, cast: 20, rare: 4, price: 300, color: '#8a5a33', blurb: 'Varnished pine, brass rings.' },
  { id: 'glass-rod', name: 'Glassfiber Rod', power: 1.85, cast: 25, rare: 7, price: 650, color: '#4db2ff', blurb: 'Bends deep, snaps back fast.' },
  { id: 'carbon-rod', name: 'Carbon Rod', power: 2.2, cast: 30, rare: 10, price: 1200, color: '#3a4150', blurb: 'Feather light, tournament stiff.' },
  { id: 'tide-rod', name: 'Tidecaller Rod', power: 2.6, cast: 36, rare: 14, price: 2200, color: '#2e9a8a', blurb: 'Shell inlay hums near big fish.' },
  { id: 'storm-rod', name: 'Stormglass Rod', power: 3.1, cast: 42, rare: 19, price: 4000, color: '#7a5ae8', blurb: 'Crackles before a legendary bite.' },
  { id: 'leviathan-rod', name: 'Leviathan Rod', power: 3.8, cast: 50, rare: 26, price: 7500, color: '#f2b821', blurb: 'Built for the fish in the stories.' },
  { id: 'aurora-rod', name: 'Aurora Rod', power: 4.4, cast: 56, rare: 33, price: 12000, color: '#4dd6c9', blurb: 'Shimmers green under northern skies.' },
  { id: 'festival-rod', name: 'Festival Champion Rod', power: 5.0, cast: 62, rare: 40, price: 18000, color: '#e85d75', blurb: 'Awarded to last year\'s tournament winner.' },
];

// attract: bite speed multiplier. rare: +% rare odds. price per pack of 10.
export const BAITS = [
  { id: 'bread-crumb', name: 'Bread Crumb', attract: 1.0, rare: 0, price: 10, color: '#e8d5a8', blurb: 'Ducks approve. Fish tolerate.' },
  { id: 'garden-worm', name: 'Garden Worm', attract: 1.2, rare: 2, price: 25, color: '#c46a7a', blurb: 'The classic wiggle.' },
  { id: 'corn-kernel', name: 'Sweet Corn', attract: 1.35, rare: 3, price: 40, color: '#f2d16b', blurb: 'Carp cannot resist.' },
  { id: 'shrimp-bit', name: 'Shrimp Bit', attract: 1.5, rare: 6, price: 70, color: '#ff9a7a', blurb: 'Sea fish come running.' },
  { id: 'glow-grub', name: 'Glow Grub', attract: 1.65, rare: 10, price: 120, color: '#9fe8ff', blurb: 'Shines in dark water.' },
  { id: 'spice-dough', name: 'Spice Dough', attract: 1.8, rare: 13, price: 190, color: '#d96f2e', blurb: 'Grandma\'s secret recipe.' },
  { id: 'moon-moth', name: 'Moon Moth', attract: 2.0, rare: 18, price: 300, color: '#e6eaff', blurb: 'Only flutters at night.' },
  { id: 'star-bait', name: 'Starlight Bait', attract: 2.3, rare: 26, price: 520, color: '#ffe98a', blurb: 'Legends turn their heads.' },
  { id: 'golden-roe', name: 'Golden Roe', attract: 2.15, rare: 22, price: 640, color: '#f2b821', blurb: 'Every predator in the bay knows this smell.' },
  { id: 'ember-shrimp', name: 'Ember Shrimp', attract: 2.5, rare: 33, price: 850, color: '#ff6b3a', blurb: 'Glows like a coal. Giants cannot ignore it.' },
];

// Each spot repaints the whole scene: sky gradient, water, shore, fog, and
// which props show (pines, coral, reeds, snow, lanterns).
export const SPOTS = [
  { id: 'sunny-cove', name: 'Sunny Cove', unlockLevel: 1, weatherLean: 'sunny', props: 'cove',
    sky: ['#7ecbf2', '#dff4ff'], water: 0x2e9ac9, deep: 0x1d6f9e, sand: 0xf2ddae, grass: 0x6fbf5a, fog: 0xdff4ff,
    blurb: 'Warm shallows, friendly perch, gulls overhead.' },
  { id: 'pine-lake', name: 'Pine Lake', unlockLevel: 2, weatherLean: 'breezy', props: 'pine',
    sky: ['#8fd0e8', '#eaf7ee'], water: 0x2a8a7a, deep: 0x1a5f52, sand: 0xd9c9a3, grass: 0x4e9a4a, fog: 0xe4f2e4,
    blurb: 'Still green water under tall pines. Trout country.' },
  { id: 'coral-pier', name: 'Coral Pier', unlockLevel: 4, weatherLean: 'sunny', props: 'coral',
    sky: ['#6fc4f0', '#fff3d9'], water: 0x1fa8c9, deep: 0x147a9e, sand: 0xffe9c4, grass: 0x7ac74f, fog: 0xe8f7ff,
    blurb: 'Salt spray, snapper schools, marlin beyond the reef.' },
  { id: 'misty-marsh', name: 'Misty Marsh', unlockLevel: 6, weatherLean: 'misty', props: 'marsh',
    sky: ['#a8bfb2', '#eef3e4'], water: 0x4a7a5e, deep: 0x2e5240, sand: 0xc9bd97, grass: 0x5d8a4a, fog: 0xdfe8d8,
    blurb: 'Reeds, fog and something huge moving slow.' },
  { id: 'snowpeak-tarn', name: 'Snowpeak Tarn', unlockLevel: 8, weatherLean: 'snowy', props: 'snow',
    sky: ['#a8d4f0', '#ffffff'], water: 0x3a8ab5, deep: 0x25607f, sand: 0xffffff, grass: 0xdff2f7, fog: 0xf2f9ff,
    blurb: 'Ice-rimmed mountain water. Char and sturgeon.' },
  { id: 'moonlit-lagoon', name: 'Moonlit Lagoon', unlockLevel: 10, weatherLean: 'clear-night', props: 'lagoon',
    sky: ['#1d2a5e', '#4a5a9e'], water: 0x24477a, deep: 0x16294d, sand: 0x8a94b8, grass: 0x2e5a4a, fog: 0x2a3a6e,
    blurb: 'Lantern light on black water. Koi and legends.' },
  { id: 'ember-falls', name: 'Ember Falls', unlockLevel: 5, weatherLean: 'breezy', props: 'pine',
    sky: ['#f2a65e', '#ffe3c2'], water: 0x2a9a8a, deep: 0x1a6b5e, sand: 0xe8c9a3, grass: 0x7a9a4a, fog: 0xf7e3c8,
    blurb: 'Waterfall mist, warm rocks, cinder carp at dusk.' },
  { id: 'aurora-fjord', name: 'Aurora Fjord', unlockLevel: 12, weatherLean: 'snowy', props: 'snow',
    sky: ['#1a3a4d', '#3a8a7a'], water: 0x1d5a7a, deep: 0x123a52, sand: 0xeaf6ff, grass: 0xcfe8dd, fog: 0x2a5a6e,
    blurb: 'Green fire in the sky, prism fish below.' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', biteBonus: 1.0, rareBonus: 0 },
  { id: 'breezy', name: 'Breezy', biteBonus: 1.15, rareBonus: 2 },
  { id: 'misty', name: 'Misty', biteBonus: 0.9, rareBonus: 6 },
  { id: 'rainy', name: 'Rainy', biteBonus: 1.3, rareBonus: 4 },
  { id: 'snowy', name: 'Snowy', biteBonus: 0.85, rareBonus: 5 },
  { id: 'clear-night', name: 'Clear Night', biteBonus: 1.1, rareBonus: 8 },
];

export function rodById(id) { return RODS.find((r) => r.id === id) || RODS[0]; }
export function baitById(id) { return BAITS.find((b) => b.id === id) || BAITS[0]; }
export function spotById(id) { return SPOTS.find((s) => s.id === id) || SPOTS[0]; }
export function weatherById(id) { return WEATHERS.find((w) => w.id === id) || WEATHERS[0]; }

// Time of day buckets that species and events care about.
export function dayPhase(hour) {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

export const PHASE_LABEL = { dawn: 'Dawn', day: 'Daytime', dusk: 'Golden dusk', night: 'Night' };
