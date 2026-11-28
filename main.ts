// AOTEAROA IN NUMBERS — hand-in program (Node 22, standard library only).
//
// The site itself is plain static files in app/ (index.html plus one
// job per script: data, regions, charts, routing). This program does
// nothing clever: it gathers app/ and screenshots/ from beside this
// file into the output directory and asks the vendored make.fun
// library to write the dossier the judge reads.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// It must write the same bytes every time it runs.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function handIn() {
  // Start from a clean output so a stale file can never leak into
  // the entry: whatever is in outDir now is not ours. Never wipe
  // the repository itself or the filesystem root by accident.
  if (outDir === '/' || outDir === repoRoot) {
    throw new Error('refusing to use ' + outDir + ' as the output directory');
  }
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const appOut = join(outDir, 'app');
  cpSync(join(repoRoot, 'app'), appOut, { recursive: true });

  const shotsOut = join(outDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), shotsOut, { recursive: true });
  }

  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
}

handIn();
