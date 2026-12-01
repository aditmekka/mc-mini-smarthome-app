import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Web Serial needs a secure context. http://localhost counts as one, so this
// server exists instead of opening index.html from the file system.

// ROOT lets the same server serve an assembled copy, for testing a Pages-style
// subpath before deploying.
const root = process.env.ROOT
  ? path.resolve(process.env.ROOT)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT ?? 5173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.hex': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  let rel = decodeURIComponent(url.pathname);
  // GitHub Pages serves index.html for a directory URL; do the same here.
  if (rel.endsWith('/')) rel += 'index.html';
  const target = path.resolve(root, '.' + rel);

  // The toolchain and the build output are not part of the site. Only hide them
  // when serving the project itself, not an assembled copy that sits inside build/.
  const top = path.relative(root, target).split(path.sep)[0];
  const hidden = process.env.ROOT ? false : (top === 'tools' || top === 'build');

  if (!target.startsWith(root) || hidden) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  fs.readFile(target, (error, data) => {
    if (error) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end(`Not found: ${rel}`);
      return;
    }
    res.writeHead(200, {
      'content-type': TYPES[path.extname(target).toLowerCase()] ?? 'application/octet-stream',
      'cache-control': 'no-store',
      'access-control-allow-origin': 'null',
    }).end(data);
  });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Demo flasher on http://localhost:${port}`);
  console.log('Open it in Chrome or Edge. Other browsers have no Web Serial.');
});
