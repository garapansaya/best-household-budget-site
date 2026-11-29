// HearthLedger hand-in (Node 22, standard library only).
//
// The site is plain static files in app/ (index.html plus ES modules and
// one stylesheet, no build step, nothing fetched over the network). This
// program copies app/ and screenshots/ next to this file into the output
// directory and writes output/dossier.json with the vendored make.fun
// dossier library, which is the summary the judge reads.
//
// Run it locally as:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader MAKEFUN_OUTPUT_DIR is unset and /output is used.
// The program runs twice and must write identical bytes both times.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy the site and its screenshots. The output directory is wiped of any
// previous app/ or screenshots/ first, so a stale file can never survive.
mkdirSync(outDir, { recursive: true });
for (const name of ['app', 'screenshots']) {
  const target = join(outDir, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
}
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
  console.log(`wrote ${join(outDir, 'dossier.json')}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(reportRefusals(outDir, caps, err));
  process.exitCode = 1;
}

// ---- refusal report: every reason buildDossier would refuse, in one go ----

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function readDir(path: string, shown: string, found: string[]) {
  try {
    return readdirSync(path, { withFileTypes: true });
  } catch {
    found.push(`dossier: ${shown} cannot be read`);
    return [];
  }
}

function checkApp(dir: string, caps: DossierCaps, found: string[]): void {
  const appDir = join(dir, 'app');
  if (!isDir(appDir)) {
    found.push('dossier: app/ is missing or not a directory');
    return;
  }
  let entries = 0;
  let totalBytes = 0;
  let indexBytes: number | undefined;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    for (const e of readDir(rel === '' ? appDir : join(appDir, rel), rel === '' ? 'app/' : `app/${rel}/`, found)) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      if (Buffer.byteLength(path) > (caps.app_path_max_bytes ?? APP_PATH_MAX_BYTES)) {
        found.push(`dossier cap: app/${path} is a path of ${fmt(Buffer.byteLength(path))} bytes`);
      }
      entries++;
      const st = lstatSync(join(appDir, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        totalBytes += st.size;
        if (path === 'index.html') indexBytes = st.size;
      } else {
        found.push(`dossier: app/${path} is a symbolic link or special file`);
      }
    }
  }
  const maxEntries = caps.app_max_files ?? Infinity;
  if (entries > maxEntries) found.push(`dossier cap: app/ has ${fmt(entries)} files and directories (max ${fmt(maxEntries)})`);
  if (totalBytes > (caps.app_max_bytes ?? Infinity)) {
    found.push(`dossier cap: app/'s files come to ${fmt(totalBytes)} bytes (max ${fmt(caps.app_max_bytes ?? 0)})`);
  }
  if (indexBytes === undefined) found.push('dossier: app/index.html is missing');
  else if (indexBytes > INDEX_HTML_MAX_BYTES) found.push(`dossier cap: app/index.html is ${fmt(indexBytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
}

function checkScreenshots(dir: string, caps: DossierCaps, found: string[]): void {
  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);
  if (!isDir(shotsDir)) {
    found.push('dossier: screenshots/ is missing or not a directory');
    return;
  }
  const shots = readDir(shotsDir, 'screenshots/', found)
    .filter((e) => e.isFile() && !e.name.startsWith('.'))
    .map((e) => e.name)
    .sort();
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > maxShots) found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${maxShots})`);
  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const name of shots) {
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
      found.push(`dossier: screenshots/${name}: bad name (letters, digits and . _ -, not starting with . or -)`);
    }
    const path = join(shotsDir, name);
    if (lstatSync(path).size > maxShotBytes) {
      found.push(`dossier cap: screenshots/${name} is over ${fmt(maxShotBytes)} bytes`);
    }
    const head = Buffer.alloc(8);
    const fd = openSync(path, 'r');
    try {
      readSync(fd, head, 0, 8, 0);
    } finally {
      closeSync(fd);
    }
    const isPng = head.equals(pngMagic);
    const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
    if (!isPng && !isJpeg) found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
  }
}

function reportRefusals(dir: string, caps: DossierCaps, err: Error): string {
  const found: string[] = [];
  try {
    checkApp(dir, caps, found);
    checkScreenshots(dir, caps, found);
  } catch {
    // A file that went away mid-walk: buildDossier's own words still apply.
  }
  if (found.length === 0) return `main.ts: no dossier.json written: ${err.message}`;
  return [
    `main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} reason${found.length === 1 ? '' : 's'}):`,
    ...found.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
