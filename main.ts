// GOBBLE RUN! — handover program for the make.fun turkey-run-game-01 bounty.
//
// The game is the static site under game/ (open game/index.html in any desktop
// browser; it needs no network and no build step). This program is the courier:
// when the grader runs it, it copies game/ and screenshots/ into the output
// directory exactly as committed, then writes dossier.json with the kit's own
// dossier builder so the handover matches what the gate rebuilds.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Replace one delivered folder with a fresh copy of the committed one.
function handOver(folder: string): void {
  const target = join(outDir, folder);
  rmSync(target, { recursive: true, force: true });
  const source = join(here, folder);
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

function weigh(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const item of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) {
      const inner = weigh(path);
      files += inner.files;
      bytes += inner.bytes;
    } else {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

mkdirSync(outDir, { recursive: true });
handOver('game');
handOver('screenshots');

// The caps mirror the sealed scorer's gate rows for game files and screenshots:
// they shape the dossier only where the gate allows shaping.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

const gameSize = weigh(join(outDir, 'game'));
const shotSize = weigh(join(outDir, 'screenshots'));
console.log(
  `GOBBLE RUN! handed in -> ${outDir}: game ${gameSize.files} files/${gameSize.bytes} bytes, ` +
  `screenshots ${shotSize.files} files/${shotSize.bytes} bytes, dossier ${dossier.length} bytes`,
);
