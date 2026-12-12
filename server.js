// Zero-dependency web server: serves the page in public/ and the planning API.
//   npm start            starts on http://localhost:4321 and opens the browser
//   PORT=8080 npm start  another port
//   NO_OPEN=1 npm start  do not open a browser

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { search, InputError, STYLES } from './src/engine.js';
import { ORIGINS } from './src/data/origins.js';
import { DESTINATIONS, INTERESTS, LANDSCAPES, REGIONS } from './src/data/destinations.js';
import { DE_PLACES, DE_NAMES } from './src/data/de-places.js';

const PORT = Number(process.env.PORT) || 4321;
const SERVE_DIR = process.env.SERVE_DIR;
const PUBLIC_DIR = fileURLToPath(new URL(SERVE_DIR ? `./${SERVE_DIR}/` : './public/', import.meta.url));
const SRC_DIR = fileURLToPath(new URL('./src/', import.meta.url));
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
};

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': TYPES['.json'], 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readBody(req, limit = 64 * 1024) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new InputError('Request too large.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

// Serves public/ at the root and the browser-side engine from src/ under /src/, the same layout
// the GitHub Pages build produces. SERVE_DIR=dist serves a finished build instead.
async function serveStatic(req, res) {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const [baseDir, rel] = !SERVE_DIR && path.startsWith('/src/') ? [SRC_DIR, path.slice(5)] : [PUBLIC_DIR, path === '/' ? 'index.html' : path];
  const file = normalize(join(baseDir, rel));
  if (!file.startsWith(baseDir)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}

const server = createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname === '/api/meta' && req.method === 'GET') {
      return sendJson(res, 200, {
        origins: ORIGINS.map(({ id, city, country }) => ({ id, city, country })),
        interests: INTERESTS,
        landscapes: LANDSCAPES,
        regions: REGIONS,
        styles: Object.entries(STYLES).map(([id, s]) => ({ id, label: s.label, stay: s.stay })),
        knownPlaces: [...new Set(DESTINATIONS.flatMap((d) => [d.city, ...d.country.split(' / ')]))].sort(),
      });
    }
    if (pathname === '/api/search' && req.method === 'POST') {
      const body = JSON.parse((await readBody(req)) || '{}');
      return sendJson(res, 200, search(body, new Date(), { places: DE_PLACES, names: DE_NAMES }));
    }
    if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'Unknown endpoint' });
    if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
    return serveStatic(req, res);
  } catch (err) {
    if (err instanceof InputError || err instanceof SyntaxError) return sendJson(res, 400, { error: err.message });
    console.error(err);
    return sendJson(res, 500, { error: 'Something went wrong while planning.' });
  }
});

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://localhost:${PORT}`;
  console.log(`HolidayScanner running at ${url}`);
  if (!process.env.NO_OPEN) openBrowser(url);
});
