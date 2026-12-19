import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const here = path.dirname(fileURLToPath(import.meta.url));
const hash = text => createHash('sha256').update(text).digest('hex');
const stripComments = text => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '');
const textExtensions = /\.(?:css|html|[cm]?js|tsx?|svg|json)$/i;
const ignored = new Set(['dist', 'node_modules', '.git', '.vercel', 'tests']);
const lineAt = (text, index) => text.slice(0, index).split('\n').length;

export function auditSources(sources, policy) {
  const errors = [], reviewedExceptions = [], counts = { files: Object.keys(sources).length, pages: 0, declarations: 0 };
  const exceptionMap = new Map(policy.exceptions.map(item => [item.file, item]));
  const allowedFamily = /^(?:var\(--font-(?:primary|khmer|icons|symbols|emoji)\)|inherit|initial|unset|revert)(?:\s*!important)?$/i;
  function fail(file, rule, value, text = '', index = 0) {
    errors.push({ file, line: lineAt(text, index), rule, value: String(value).slice(0, 180) });
  }
  const canonical = sources[policy.canonicalStylesheet];
  if (!canonical) fail(policy.canonicalStylesheet, 'canonical stylesheet', 'Missing shared typography configuration.');
  else {
    const text = stripComments(canonical);
    for (const token of policy.requiredTokens) {
      const definitions = [...text.matchAll(new RegExp(token + '\\s*:', 'g'))];
      if (definitions.length !== 1) fail(policy.canonicalStylesheet, 'token source of truth', token + ' must be defined once.');
    }
    const primary = text.match(/--font-primary\s*:\s*([^;}]+)/)?.[1].replace(/["'\s]/g, '');
    if (primary !== [policy.principalFamily, policy.languageFallback.family, 'system-ui', 'sans-serif'].map(family => family.replace(/\s/g, '')).join(','))
      fail(policy.canonicalStylesheet, 'principal family', 'The existing approved principal/fallback stack must not change silently.');
    const faces = [...text.matchAll(/@font-face\s*\{([^}]+)\}/g)];
    const families = faces.map(m => m[1].match(/font-family\s*:\s*["']([^"']+)["']/)?.[1]).sort();
    if (families.join('|') !== [policy.principalFamily, policy.languageFallback.family].sort().join('|'))
      fail(policy.canonicalStylesheet, 'font resources', 'Exactly the principal face and necessary Khmer face are allowed.');
    const primaryFace = faces.find(m => m[1].includes('"' + policy.principalFamily + '"'));
    if (!primaryFace || !/font-weight\s*:\s*400\s*;/.test(primaryFace[1]))
      fail(policy.canonicalStylesheet, 'supported weight', 'The approved principal file has only weight 400.');
  }
  for (const [file, original] of Object.entries(sources)) {
    const exception = exceptionMap.get(file);
    if (exception) {
      if (hash(original) !== exception.sha256) fail(file, 'exception changed', exception.reason);
      reviewedExceptions.push(exception);
      continue;
    }
    let text = stripComments(original);
    if (file === policy.canonicalStylesheet) text = text.replace(/@font-face\s*\{[^}]+\}/g, '');
    else {
      if (/@font-face\s*\{/.test(text)) fail(file, 'duplicate face', 'Define font faces only in the canonical stylesheet.');
      if (/--(?:qb-font|font-primary|font-khmer|font-icons|font-symbols|font-emoji)\s*:/.test(text))
        fail(file, 'conflicting configuration', 'Principal/fallback/compatibility tokens belong only in the canonical stylesheet.');
    }
    for (const m of text.matchAll(/font-family\s*:\s*([^;}\r\n]+)/gi)) {
      counts.declarations++;
      if (!allowedFamily.test(m[1].trim())) fail(file, 'hardcoded family', m[1], text, m.index);
    }
    for (const m of text.matchAll(/font-family\s*=\s*["']([^"']+)["']/gi)) {
      counts.declarations++;
      if (!allowedFamily.test(m[1].trim())) fail(file, 'SVG family', m[1], text, m.index);
    }
    for (const m of text.matchAll(/(?<![-\w])font\s*:\s*([^;}\r\n]+)/gi)) {
      if (!/^(inherit|initial|unset|revert)\s*$/.test(m[1].trim()) && !/var\(--font-primary\)/.test(m[1]))
        fail(file, 'font shorthand bypass', m[1], text, m.index);
    }
    for (const m of text.matchAll(/(?:["']?fontFamily["']?\s*:\s*\{)([\s\S]*?)\}/g)) {
      const values = [...m[1].matchAll(/:\s*\[([^\]]*)\]/g)];
      if (!values.length || values.some(value => !/^\s*["']var\(--font-primary\)["']\s*$/.test(value[1])))
        fail(file, 'theme family', 'Theme font families must reference the principal token.', text, m.index);
    }
    for (const m of text.matchAll(/[\w.]+\.font\s*=\s*([^\r\n;]+)/g)) {
      if (!/QBTypography\.canvasFont\(/.test(m[1])) fail(file, 'canvas font bypass', m[1], text, m.index);
    }
    for (const m of text.matchAll(/(?:\.fontFamily\s*=\s*|setProperty\(\s*["']font-family["']\s*,\s*)([^\r\n;]+)/g)) {
      if (!/var\(--font-(?:primary|khmer|icons|symbols|emoji)\)/.test(m[1]))
        fail(file, 'runtime family bypass', m[1], text, m.index);
    }
    const imports = [...text.matchAll(/https:\/\/fonts\.googleapis\.com[^"'<>\\)\s]+/g)].map(m => m[0].replaceAll('&amp;', '&'));
    const seen = new Set();
    for (const url of imports) {
      const families = new URL(url).searchParams.getAll('family');
      if (!families.length) continue; // A preconnect is not a font import.
      if (families.some(family => !/^Material Symbols Outlined(?::|$)/.test(family)))
        fail(file, 'external text font', url);
      if (seen.has(url)) fail(file, 'duplicate font import', url);
      seen.add(url);
    }
    if (/\.(css|js|html)$/.test(file) && /@import[^;]*(?:qubix-font|styles\/fonts)\.css/.test(text) &&
        !policy.compatibilityStylesheets.includes(file))
      fail(file, 'duplicate typography loader', 'Pages load typography once; component styles inherit it.');
    if (file.endsWith('.html')) {
      counts.pages++;
      const scriptTags = [...text.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi)];
      const helper = scriptTags.find(tag => /\/assets\/qubix-typography\.js(?:\?|$)/.test(tag[1]));
      for (const script of scriptTags) {
        let target;
        try { target = new URL(script[1], 'https://local.invalid/' + file); } catch { continue; }
        if (target.origin !== 'https://local.invalid') continue;
        const dependency = sources[target.pathname.slice(1)];
        if (dependency?.includes('QBTypography.') && (!helper || helper.index > script.index))
          fail(file, 'canvas helper order', 'Load the typography helper before a canvas consumer.');
      }


      const links = [...text.matchAll(/<link\b[^>]*>/gi)].map(m => m[0]);
      const loaders = links.filter(tag => /href\s*=\s*["']\/assets\/qubix-font\.css(?:[?"'])/i.test(tag));
      if (loaders.length !== 1) fail(file, 'missing or duplicate page loader', 'Each page must link the canonical font stylesheet exactly once.');
      if (links.some(tag => /href\s*=\s*["'][^"']*\/src\/styles\/fonts\.css/.test(tag)))
        fail(file, 'obsolete page loader', 'Use the canonical stylesheet directly.');
    }
  }
  for (const exception of policy.exceptions) {
    if (!(exception.file in sources)) fail(exception.file, 'missing exception', 'Remove stale policy entries only after checking their references.');
  }
  return { errors, counts, reviewedExceptions };
}

export async function auditProject(frontendRoot = path.resolve(here, '..')) {
  const policy = JSON.parse(await readFile(path.join(frontendRoot, 'scripts/font-policy.json'), 'utf8'));
  const sources = {}, fontFiles = [];
  async function walk(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || ignored.has(entry.name)) continue;
      const file = path.join(dir, entry.name), relative = path.relative(frontendRoot, file).split(path.sep).join('/');
      if (entry.isDirectory()) await walk(file);
      else if (/\.(ttf|otf|woff2?)$/i.test(file)) fontFiles.push(relative);
      else if (textExtensions.test(file)) sources[relative] = await readFile(file, 'utf8');
    }
  }
  await walk(frontendRoot);
  const result = auditSources(sources, policy);
  const allowedAssets = new Set(policy.resources.map(item => item.file));
  for (const file of fontFiles) if (!allowedAssets.has(file))
    result.errors.push({ file, line: 1, rule: 'unapproved font asset', value: 'New font files require explicit approval and policy registration.' });
  for (const resource of policy.resources) {
    try {
      if (hash(await readFile(path.join(frontendRoot, resource.file))) !== resource.sha256)
        result.errors.push({ file: resource.file, line: 1, rule: 'resource changed', value: 'Font/license bytes differ from the reviewed source.' });
    } catch {
      result.errors.push({ file: resource.file, line: 1, rule: 'resource missing', value: 'Required font/license file missing.' });
    }
  }
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await auditProject();
  for (const error of result.errors) console.error(error.file + ':' + error.line + ' [' + error.rule + '] ' + error.value);
  console.log('Typography policy: ' + result.counts.files + ' source files, ' + result.counts.pages + ' editable HTML entries, ' + result.reviewedExceptions.length + ' explicit exceptions, ' + result.errors.length + ' failures.');
  process.exitCode = result.errors.length ? 1 : 0;
}
