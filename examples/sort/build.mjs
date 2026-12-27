import { build } from 'vite';
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
if (!existsSync(new URL('../../packages/anim-runtime/dist', import.meta.url))) {
  console.error('The runtime is not built yet. Run `npm run build` at the repository root first.');
  process.exit(1);
}
const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' });
const status = git('status', '--porcelain');
const head = git('rev-parse', '--verify', 'HEAD');
const revision = status.status === 0 && !status.stdout && head.status === 0 ? head.stdout.trim() : 'local';
await build({ root, base: './', build: { emptyOutDir: true, license: { fileName: 'licenses.txt' } } });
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

const siteOrigin = (process.env.LINEAR_RUNTIME_PUBLIC_URL || 'https://runtime.linearbits.com').replace(/\/+$/, '');
await Promise.all([
  writeFile(root + 'dist/.nojekyll', ''),
  writeFile(root + 'dist/revision.txt', `${revision}\n`),
  writeFile(
    root + 'dist/robots.txt',
    [
      '# robots.txt for LinearBits Runtime',
      'User-agent: *',
      'Allow: /',
      '',
      'User-agent: OAI-SearchBot',
      'User-agent: ChatGPT-User',
      'User-agent: Claude-SearchBot',
      'User-agent: Claude-User',
      'User-agent: PerplexityBot',
      'User-agent: Perplexity-User',
      'User-agent: DuckAssistBot',
      'User-agent: MistralAI-User',
      'User-agent: Applebot',
      'User-agent: YouBot',
      'User-agent: Meta-ExternalFetcher',
      'User-agent: Meta-WebIndexer',
      'User-agent: Google-CloudVertexBot',
      'Allow: /',
      '',
      'User-agent: GPTBot',
      'User-agent: ClaudeBot',
      'User-agent: Google-Extended',
      'User-agent: Applebot-Extended',
      'User-agent: Meta-ExternalAgent',
      'User-agent: CCBot',
      'User-agent: Amazonbot',
      'Allow: /',
      '',
      `Sitemap: ${siteOrigin}/sitemap.xml`,
      `# LLM-readable index: ${siteOrigin}/llms.txt`,
      '',
    ].join('\n'),
  ),
  writeFile(
    root + 'dist/sitemap.xml',
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      '  <url>',
      `    <loc>${siteOrigin}/</loc>`,
      '    <changefreq>monthly</changefreq>',
      '    <priority>1.0</priority>',
      '  </url>',
      '</urlset>',
      '',
    ].join('\n'),
  ),
  writeFile(
    root + 'dist/llms.txt',
    [
      '# LinearBits Runtime (@linearbits/runtime)',
      '',
      '> Deterministic React algorithm animation playback runtime, board renderer, and visual effects engine powering interactive algorithm walkthroughs in LinearBits.',
      '',
      '## Resources',
      '',
      `- [Insertion sort live demo](${siteOrigin}/): Interactive React playback demo with step, scrub, and state inspection.`,
      '- [Source repository](https://github.com/LinearBits/linear-runtime): MIT-licensed package source and documentation.',
      '- [LinearBits Platform](https://linearbits.com/): Main coding interview preparation studio.',
      '',
    ].join('\n'),
  ),
]);
