// Tidewhistle Bay — hand-in program for make.fun's best fishing game bounty.
// The game is the static site under game/ (index.html plus ES modules and a
// vendored three.js, no network, no build step). This program copies game/
// and screenshots/ into the output directory and writes dossier.json with
// the kit's buildDossier, exactly what the grader then checks.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output directory itself may be a fresh mount in the grader, so it is
// never removed; only the three children this program owns are cleared,
// which keeps a second run byte-identical to the first.
mkdirSync(outputDir, { recursive: true });
for (const child of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(outputDir, child), { recursive: true, force: true });
}
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer: dossier text 160 KiB, at most 4 screenshots of
// 256 KiB, game/ within 993 entries and 48 MiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Tidewhistle Bay handed in: dossier.json ${dossier.length} bytes in ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
