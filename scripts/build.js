// Builds the static site for GitHub Pages (or any static host) into dist/:
// the page from public/ plus the planning engine from src/, which runs in the browser.
import { cp, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist`;

await rm(dist, { recursive: true, force: true });
await cp(`${root}public`, dist, { recursive: true });
await cp(`${root}src`, `${dist}/src`, { recursive: true });
await writeFile(`${dist}/.nojekyll`, ''); // serve files as they are, no Jekyll processing
console.log('Built dist/');
