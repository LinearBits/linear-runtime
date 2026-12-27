import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const workspace = '@linearbits/runtime';
if (!existsSync('packages/anim-runtime/dist')) {
  console.error('packages/anim-runtime/dist is missing. Run `npm run build` first, from the repository root.');
  process.exit(1);
}
const staging = mkdtempSync(join(process.cwd(), '.runtime-package-'));
try {
  const [archive] = JSON.parse(execFileSync('npm', [
    'pack', '--workspace', workspace, '--ignore-scripts', '--json', '--pack-destination', staging,
  ], { encoding: 'utf8' }));
  const files = new Set(archive.files.map(({ path }) => path));
  for (const path of files) {
    assert.match(path, /^(?:LICENSE|README\.md|package\.json|(?:src|dist)\/.+)$/, `Unexpected package file: ${path}`);
    assert.doesNotMatch(path, /(?:^|\/)\.|\.test\./);
  }
  execFileSync('tar', ['-xzf', join(staging, archive.filename), '-C', staging]);
  const root = join(staging, 'package');
  const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  assert.equal(manifest.name, workspace);
  assert.equal(manifest.license, 'MIT');
  assert.equal(readFileSync(join(root, 'LICENSE'), 'utf8'), readFileSync('LICENSE', 'utf8'));
  assert.ok(files.has('README.md'));
  for (const [name, entry] of Object.entries(manifest.exports)) {
    for (const condition of ['types', 'import', 'linearbits-source']) {
      const path = entry[condition];
      assert.ok(
        typeof path === 'string' && path.startsWith('./') && files.has(path.slice(2)),
        `Missing ${condition} entry for ${name}`,
      );
    }
    await import(pathToFileURL(join(root, entry.import)));
  }
  console.log(`${archive.filename} verified, ${files.size} files and ${Object.keys(manifest.exports).length} exports`);
  console.log(archive.integrity);
} finally {
  rmSync(staging, { recursive: true, force: true });
}
