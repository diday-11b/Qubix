import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const REQUIRED_ENTRIES = [
  'index.html', '01._qubix_public_homepage/code.html',
  '02._qubix_explore_games_catalog/code.html', '03._qubix_game_details_ship_battle/code.html',
  '16._qubix_unified_sign_in_sign_up/code.html', 'auth/callback.html', 'auth/onboarding.html',
  'teacher-tools/index.html', 'assets/qubix-teacher-tools.js', 'assets/qubix-teacher-tools.css',
  'games/rabbit-racing/index.html', 'games/rabbit-racing/app.js',
  'assets/vendor/supabase-2.118.0.js', 'assets/vendor/supabase-2.118.0.LICENSE.txt',
  'assets/qubix-adventure-setup.js', 'assets/brand/qubix-owl-mark.svg',
  'assets/animations/qubix-homepage-owl.json', 'assets/qubix-homepage-owl.js', 'assets/supabase-config.js'
];

export async function verifyBuild(output, { required = REQUIRED_ENTRIES, routing, quiet = false } = {}) {
  const root = path.resolve(output), files = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const name = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) throw new Error('Public output must not contain symbolic links.');
      if (entry.isDirectory()) await walk(name);
      else if (entry.isFile()) files.push(name);
    }
  }
  await walk(root);
  const available = new Set(files.map(file => path.relative(root, file).split(path.sep).join('/')));
  const config = routing ?? JSON.parse(await readFile(path.resolve(here, '../../vercel.json'), 'utf8'));
  const failures = required.filter(file => !available.has(file)).map(file => 'Missing entry: ' + file);
  const warnings = [];
  for (const file of available) {
    if (/(^|\/)(?:\.env[^/]*|supabase|tests|scripts|\.git)(\/|$)|\.(?:sql|md|log)$/i.test(file) ||
        ['package.json', 'assets/supabase-config.example.js'].includes(file)) {
      failures.push('Non-public file in output: ' + file);
    }
  }
  function destination(rules, pathname) {
    for (const rule of rules || []) {
      if (rule.source.endsWith('/:path*')) {
        const prefix = rule.source.slice(0, -7);
        if (pathname === prefix || pathname.startsWith(prefix + '/')) {
          return rule.destination.replace('/:path*', pathname.slice(prefix.length));
        }
      } else if (rule.source === pathname) return rule.destination;
    }
    return null;
  }
  function exists(target) {
    const file = target.replace(/^\/+/, '').replace(/\/$/, '');
    if (!file) return available.has('index.html');
    return available.has(file) || available.has(file + '/index.html');
  }
  function reference(ref, owner) {
    ref = ref.trim();
    if (!ref || ref.startsWith('#') || ref.startsWith('//') || /^[a-z][a-z0-9+.-]*:/i.test(ref) || /\$\{|\{\{/.test(ref)) return;
    let url;
    try { url = new URL(ref, 'https://build.invalid/' + owner); } catch { return; }
    let target;
    try { target = decodeURIComponent(url.pathname); } catch { return; }
    const visited = new Set();
    for (let depth = 0; depth < 20; depth++) {
      if (visited.has(target)) { failures.push(owner + ' -> redirect cycle: ' + target); return; }
      visited.add(target);
      const next = destination(config.redirects, target) || destination(config.rewrites, target);
      if (!next) { if (exists(target)) return; break; }
      if (/^https?:\/\//i.test(next)) return; // External content is not probed by this local verifier.
      target = new URL(next, 'https://build.invalid').pathname;
    }
    failures.push(owner + ' -> ' + target.replace(/^\//, ''));
  }
  const assetLiteral = /["'`]((?:\/(?!\/)|\.\.?\/)[^"'`\s<>\\]+?\.(?:html|js|mjs|css|svg|png|jpg|jpeg|webp|gif|json|mp3|wav|woff2)(?:\?[^"'`\s<>\\]*)?)["'`]/g;
  for (const file of available) {
    if (!/\.(?:html|css|js|mjs)$/.test(file) || file.startsWith('assets/vendor/')) continue;
    const text = await readFile(path.join(root, file), 'utf8');
    if (file.endsWith('.html')) {
      for (const match of text.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)) reference(match[1], file);
    }
    if (file.endsWith('.css')) {
      for (const match of text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) reference(match[1], file);
    }
    if (/\.(?:js|mjs)$/.test(file)) {
      for (const match of text.matchAll(/\b(?:from\s*|import\s*\()\s*["']((?:\/|\.\.?\/)[^"']+)["']/g)) reference(match[1], file);
      for (const match of text.matchAll(assetLiteral)) reference(match[1], file);
    }
  }
  for (const kind of ['redirects', 'rewrites']) {
    const seen = new Set();
    for (const rule of config[kind] || []) {
      if (seen.has(rule.source)) failures.push('Duplicate ' + kind + ' source: ' + rule.source);
      seen.add(rule.source);
      if (/^https?:\/\//i.test(rule.destination)) continue;
      if (rule.destination.endsWith('/:path*')) {
        const prefix = rule.destination.slice(1, -7) + '/';
        if (![...available].some(file => file.startsWith(prefix))) {
          warnings.push('Legacy wildcard has no public files: ' + rule.source + ' -> ' + rule.destination);
        }
      } else reference(rule.destination, kind + ':' + rule.source);
    }
  }
  if (failures.length) throw new Error('Static build verification failed:\n' + [...new Set(failures)].join('\n'));
  if (!quiet) {
    console.log(`Verified ${available.size} public files, JavaScript references, and ${((config.redirects || []).length + (config.rewrites || []).length)} route rules.`);
    for (const warning of warnings) console.warn(warning);
  }
  return { files: available.size, warnings };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await verifyBuild(path.resolve(here, '../dist'));
}
