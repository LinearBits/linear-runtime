import { build } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
await build({ root, base: './', build: { emptyOutDir: false, license: { fileName: 'licenses.txt' } } });
const output = root + 'dist/licenses.txt';
const [runtime, vite, rolldown, dependencies] = await Promise.all([
  readFile(new URL('../../LICENSE', import.meta.url), 'utf8'),
  readFile(new URL('../../node_modules/vite/LICENSE.md', import.meta.url), 'utf8'),
  readFile(new URL('../../node_modules/rolldown/LICENSE', import.meta.url), 'utf8'),
  readFile(output, 'utf8'),
]);
await writeFile(output, [
  '# LinearBits Runtime and sorting example', runtime,
  vite.split('# Licenses of bundled dependencies')[0],
  '# Rolldown runtime helpers', rolldown, dependencies,
].join('\n\n'));
