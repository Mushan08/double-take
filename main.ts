// Double Take hand-in program. The playable game is the static site under
// game/ — eight hand-drawn SVG scene pairs, plain HTML, CSS and ES modules
// with no build step and no network use. This program copies game/ and
// screenshots/ into the output directory and writes dossier.json through
// the vendored dossier builder, the same bytes the grader's gate rebuilds.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps for this bounty: 160 KiB dossier text, at most 4 screenshots of
// 256 KiB each, game/ at most 993 entries and 48 MiB, paths up to 1000 bytes.
const entryCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossierBytes = buildDossier(outputDir, entryCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  console.log(`dossier.json written (${dossierBytes.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
