import { build } from 'vite';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
await build({ root, base: './', build: { emptyOutDir: false } });
const files = ['LICENSE', ...['react', 'react-dom', 'scheduler'].map(name => 'node_modules/' + name + '/LICENSE')];
const notices = await Promise.all(files.map(async path => path + '\n\n' + await readFile(path, 'utf8')));
await writeFile(root + 'dist/licenses.txt', notices.join('\n\n'));
