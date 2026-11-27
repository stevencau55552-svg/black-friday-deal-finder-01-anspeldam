// DealRadar hand-in program (Node 22, standard library only).
//
// The entry is the app/ folder next to this file: plain static files a
// browser opens at app/index.html, with no build step and no network use at
// runtime. This program copies app/ and screenshots/ into the output
// directory (MAKEFUN_OUTPUT_DIR, default /output) and writes dossier.json
// there with the vendored make.fun library, so the scorer can compare the
// dossier byte for byte against its own copy.
//
// Run locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the site and its screenshots across, creating the output tree first.
mkdirSync(outputDir, { recursive: true });
cpSync(join(entryDir, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsOut = join(outputDir, 'screenshots');
mkdirSync(shotsOut, { recursive: true });
const shotsIn = join(entryDir, 'screenshots');
if (existsSync(shotsIn)) {
  cpSync(shotsIn, shotsOut, { recursive: true });
}

// The caps mirror the scorer's gate: only text_max_bytes shapes the dossier
// bytes; the rest make this program refuse exactly what the scorer refuses
// (more than 4 screenshots or one over 256 KiB; an app/ over 993 entries or
// 16 MiB).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
