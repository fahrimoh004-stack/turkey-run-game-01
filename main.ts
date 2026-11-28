// Turkey Run: Escape Thanksgiving — the hand-in program (Node 22, stdlib only).
//
// This repository is the entry: game/ is the playable game as plain static
// files (an index.html plus one module per job under game/src/), screenshots/
// holds four real renders of the game, and this program copies both into the
// output directory and writes dossier.json there with the make.fun library
// vendored under vendor/.
//
// Try it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(from, to) {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree(join(here, 'game'), join(out, 'game'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
}

// The scorer's own caps, mirrored here so a bad entry fails early instead of
// on the server: at most 4 screenshots and none over 256 KiB, at most 993
// files in game/ totalling at most 48 MiB, and no path under game/ longer
// than 1000 bytes.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
