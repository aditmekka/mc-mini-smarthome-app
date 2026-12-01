import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The stand has to work offline, so the fonts are served from assets/fonts
// instead of fonts.googleapis.com.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'assets', 'fonts');

// Nunito ships as one variable file covering 400 to 800.
const FAMILIES = [
  { query: 'Nunito:wght@400;700;800', files: { 400: 'nunito-var.woff2', 700: 'nunito-var.woff2', 800: 'nunito-var.woff2' } },
  { query: 'IBM+Plex+Mono:wght@400;500', files: { 400: 'plex-mono-400.woff2', 500: 'plex-mono-500.woff2' } },
];

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

async function grab(family) {
  const cssUrl = `https://fonts.googleapis.com/css2?family=${family.query}&display=swap`;
  const css = await (await fetch(cssUrl, { headers: { 'user-agent': UA } })).text();

  const blocks = [...css.matchAll(/\/\*\s*(\S+)\s*\*\/\s*@font-face\s*{([^}]+)}/g)];
  // Only the latin subset is kept. Writing latin-ext over it would drop A-Z.
  const usable = blocks
    .map((m) => ({ subset: m[1], body: m[2] }))
    .filter((b) => b.subset === 'latin');

  for (const block of usable) {
    const weight = Number(/font-weight:\s*(\d+)/.exec(block.body)?.[1] ?? 400);
    const file = family.files[weight];
    if (!file) continue;
    const url = /src:\s*url\(([^)]+)\)/.exec(block.body)?.[1];
    if (!url) continue;

    const bytes = Buffer.from(await (await fetch(url)).arrayBuffer());
    await fs.writeFile(path.join(outDir, file), bytes);
    console.log(`${file}  ${bytes.length} bytes`);
  }
}

await fs.mkdir(outDir, { recursive: true });
for (const family of FAMILIES) await grab(family);
console.log('Fonts written to assets/fonts.');
