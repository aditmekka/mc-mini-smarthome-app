// Assembles the static site into _site. Only the files the browser actually asks
// for are copied: the toolchain, the build output and originals/ stay out.

import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '_site');

const FILES = [
  'index.html',
  'styles.css',
  'app.js',
  'demos.js',
  'mock.js',
  'lcd.js',
  'previews.js',
  'flasher.js',
  'i18n.js',
];

const DIRS = ['assets', 'firmware'];

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });

for (const file of FILES) {
  await fs.copyFile(path.join(root, file), path.join(out, file));
}

for (const dir of DIRS) {
  await fs.cp(path.join(root, dir), path.join(out, dir), { recursive: true });
}

// Belt and braces: no Jekyll processing, even if the artifact is deployed by a branch route.
await fs.writeFile(path.join(out, '.nojekyll'), '');

const walk = async (dir) => {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    const stat = await fs.stat(full);
    return [{ path: path.relative(out, full), size: stat.size }];
  }));
  return files.flat();
};

const files = await walk(out);
const bytes = files.reduce((sum, file) => sum + file.size, 0);
console.log(`_site: ${files.length} files, ${(bytes / 1024).toFixed(1)} KB`);
