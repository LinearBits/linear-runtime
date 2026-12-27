#!/usr/bin/env node
/**
 * Architecture and hygiene gate for linear-runtime:
 *  1. Runtime boundary: packages/anim-runtime/src/ only imports react, react-dom,
 *     react/jsx-runtime, lucide-react, or relative modules inside packages/anim-runtime/src/.
 *  2. Zero circular static ES imports across packages/anim-runtime/src/, scripts/, and examples/.
 *  3. Zero broken local links and headings in the root, docs/, scripts/ and packages/ Markdown.
 *  4. Shrink-only production file-size ratchet (MAX_PRODUCTION_FILE_LINES = 600).
 *
 * Pass `--print-ratchet` to emit a tightened FILE_SIZE_RATCHET table.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FILE_SIZE_RATCHET, MAX_PRODUCTION_FILE_LINES } from './fileSizeRatchet.mjs';

const SCRIPTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(SCRIPTS_DIR, '..');
const PRINT_RATCHET = process.argv.includes('--print-ratchet');

const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', '.git', 'coverage']);
const CODE_EXT = /\.(?:[cm]?js|[cm]?ts|tsx|jsx)$/;
const RUNTIME_PKG = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'packages/anim-runtime/package.json'), 'utf8'),
);
const ALLOWED_RUNTIME_EXTERNALS = new Set([
  ...Object.keys(RUNTIME_PKG.dependencies ?? {}),
  ...Object.keys(RUNTIME_PKG.peerDependencies ?? {}),
  'react/jsx-runtime',
]);
const IMPORT_RE = /^\s*(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?['"]([^'"\n]+)['"]/gm;
const DYNAMIC_IMPORT_RE = /\bimport\(\s*['"]([^'"\n]+)['"]\s*\)/g;
const MD_LINK_RE = /\[[^\]]*\]\(([^)]+)\)/g;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(abs, out);
    else out.push(abs);
  }
  return out;
}

function resolveImport(fromAbs, spec) {
  if (!spec.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromAbs), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    `${base}.jsx`,
    `${base}.mjs`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
    path.join(base, 'index.js'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

function extractImports(source) {
  const clean = stripComments(source);
  const specs = [];
  IMPORT_RE.lastIndex = 0;
  let m;
  while ((m = IMPORT_RE.exec(clean))) {
    if (m[1]) specs.push(m[1]);
  }
  DYNAMIC_IMPORT_RE.lastIndex = 0;
  while ((m = DYNAMIC_IMPORT_RE.exec(clean))) {
    if (m[1]) specs.push(m[1]);
  }
  return specs;
}

const files = ['packages/anim-runtime/src', 'scripts', 'examples']
  .flatMap((dir) => walk(path.join(ROOT_DIR, dir)))
  .filter(
    (abs) => CODE_EXT.test(abs) && !abs.endsWith('.d.ts') && !/\.(test|spec)\.[a-z]+$/.test(abs),
  )
  .map((abs) => ({ abs, rel: path.relative(ROOT_DIR, abs).replace(/\\/g, '/') }))
  .sort((a, b) => a.rel.localeCompare(b.rel));

const violations = [];
const graph = new Map();
const oversized = new Map();

for (const { abs, rel } of files) {
  const src = fs.readFileSync(abs, 'utf8');
  const lines = src.split('\n').length;
  if (lines > MAX_PRODUCTION_FILE_LINES) oversized.set(rel, lines);

  const deps = [];
  const inRuntimeSrc = rel.startsWith('packages/anim-runtime/src/');

  for (const spec of extractImports(src)) {
    if (spec.startsWith('.')) {
      const resolved = resolveImport(abs, spec);
      if (!resolved) {
        violations.push(`import: ${rel} imports missing file "${spec}"`);
        continue;
      }
      const targetRel = path.relative(ROOT_DIR, resolved).replace(/\\/g, '/');
      if (inRuntimeSrc && !targetRel.startsWith('packages/anim-runtime/src/')) {
        violations.push(`boundary: ${rel} escapes runtime src/ via "${spec}"`);
      }
      if (!targetRel.startsWith('..')) deps.push(targetRel);
    } else if (inRuntimeSrc && !spec.startsWith('node:')) {
      if (!ALLOWED_RUNTIME_EXTERNALS.has(spec)) {
        violations.push(`boundary: ${rel} imports disallowed external "${spec}"`);
      }
    }
  }
  graph.set(rel, deps);
}

if (PRINT_RATCHET) {
  console.log('export const FILE_SIZE_RATCHET = {');
  for (const [rel, lines] of [...oversized.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    console.log(`  '${rel}': ${lines},`);
  }
  console.log('};');
  process.exit(0);
}

const state = new Map();
const stack = [];
function dfs(node) {
  state.set(node, 1);
  stack.push(node);
  for (const next of graph.get(node) ?? []) {
    if (!graph.has(next)) continue;
    const st = state.get(next) ?? 0;
    if (st === 1) {
      const cycleStart = stack.indexOf(next);
      violations.push(`cycle: ${[...stack.slice(cycleStart), next].join(' -> ')}`);
    } else if (st === 0) {
      dfs(next);
    }
  }
  stack.pop();
  state.set(node, 2);
}
for (const node of graph.keys()) {
  if ((state.get(node) ?? 0) === 0) dfs(node);
}

for (const [rel, lines] of oversized.entries()) {
  const ceiling = FILE_SIZE_RATCHET[rel];
  if (ceiling === undefined) {
    violations.push(`file-size: ${rel} is ${lines} LOC (> ${MAX_PRODUCTION_FILE_LINES})`);
  } else if (lines > ceiling) {
    violations.push(`file-size: ${rel} grew to ${lines} LOC (ceiling ${ceiling})`);
  }
}
for (const rel of Object.keys(FILE_SIZE_RATCHET)) {
  if (!oversized.has(rel)) {
    violations.push(
      `ratchet-stale: remove ${rel} from scripts/fileSizeRatchet.mjs (now <= ${MAX_PRODUCTION_FILE_LINES} LOC or removed)`,
    );
  }
}

const mdFiles = [
  ...fs.readdirSync(ROOT_DIR).map((name) => path.join(ROOT_DIR, name)),
  ...['docs', 'scripts', 'packages'].flatMap((dir) => walk(path.join(ROOT_DIR, dir))),
]
  .filter((f) => f.endsWith('.md'))
  .map((f) => path.relative(ROOT_DIR, f).replace(/\\/g, '/'));

/** GitHub's heading anchors, with -1, -2… for repeats. */
function headingAnchors(file) {
  const seen = new Map();
  const text = fs.readFileSync(file, 'utf8').replace(/```[\s\S]*?```/g, '');
  return new Set(
    [...text.matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)].map(([, heading]) => {
      const slug = heading
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\- _]/gu, '')
        .trim()
        .replace(/ /g, '-');
      const count = seen.get(slug) ?? 0;
      seen.set(slug, count + 1);
      return count ? `${slug}-${count}` : slug;
    }),
  );
}

for (const rel of mdFiles) {
  const abs = path.join(ROOT_DIR, rel);
  const text = fs.readFileSync(abs, 'utf8').replace(/```[\s\S]*?```/g, '');
  MD_LINK_RE.lastIndex = 0;
  let m;
  while ((m = MD_LINK_RE.exec(text))) {
    const raw = m[1].trim().split(/\s+/)[0];
    if (!raw || /^(https?:|mailto:)/.test(raw)) continue;
    const [clean, anchor] = raw.split('#');
    const target = clean ? path.resolve(path.dirname(abs), clean.split('?')[0]) : abs;
    if (!fs.existsSync(target)) {
      violations.push(`doc-link: ${rel} references missing path "${raw}"`);
    } else if (anchor && target.endsWith('.md') && !headingAnchors(target).has(anchor)) {
      violations.push(`doc-link: ${rel} references missing heading "${raw}"`);
    }
  }
}

if (violations.length > 0) {
  console.error(`linear-runtime arch check failed (${violations.length}):`);
  for (const v of violations) console.error(`  - ${v}`);
  process.exit(1);
}

console.log(
  `linear-runtime arch check passed (${files.length} production files, 0 boundary violations, 0 cycles, ${oversized.size} grandfathered >${MAX_PRODUCTION_FILE_LINES} LOC files, ${mdFiles.length} docs checked).`,
);
