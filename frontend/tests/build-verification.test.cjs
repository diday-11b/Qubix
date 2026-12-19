const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
async function fixture(t, entries) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'qubix-build-check-'));
  t.after(async () => {
    if (!path.basename(root).startsWith('qubix-build-check-') || path.dirname(root) !== os.tmpdir()) throw Error('Unsafe fixture cleanup');
    await fs.rm(root, { recursive: true, force: true });
  });
  for (const [file, text] of Object.entries(entries)) {
    await fs.mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await fs.writeFile(path.join(root, file), text);
  }
  return root;
}
async function verify(root, routing = {}) {
  const { verifyBuild } = await import('../scripts/verify-build.mjs');
  return verifyBuild(root, { required: ['index.html'], routing, quiet: true });
}
test('build verifier follows static and dynamic JavaScript imports including re-exports', async t => {
  const root = await fixture(t, { 'index.html': '<script type="module" src="/app.js"></script>', 'app.js': "export { value } from './shared.js?v=1'; import('./missing.js');", 'shared.js': 'export const value = 1;' });
  await assert.rejects(verify(root), /app.js -> missing.js/);
});
test('build verifier rejects missing JavaScript-created artwork', async t => {
  const root = await fixture(t, { 'index.html': '<script src="app.js"></script>', 'app.js': "image.src='/art/missing.svg';" });
  await assert.rejects(verify(root), /art\/missing.svg/);
});
test('build verifier preserves redirected public image paths', async t => {
  const root = await fixture(t, { 'index.html': '<img src="/old.svg">', 'canonical.svg': '<svg/>' });
  await verify(root, { redirects: [{ source: '/old.svg', destination: '/canonical.svg' }] });
});
test('build verifier rejects redirect cycles and duplicate route sources', async t => {
  const root = await fixture(t, { 'index.html': '<img src="/a.svg">' });
  await assert.rejects(verify(root, { redirects: [{ source: '/a.svg', destination: '/b.svg' }, { source: '/b.svg', destination: '/a.svg' }, { source: '/a.svg', destination: '/a.svg' }] }), /redirect cycle/);
  await assert.rejects(verify(root, { redirects: [{ source: '/a.svg', destination: '/index.html' }, { source: '/a.svg', destination: '/index.html' }] }), /Duplicate redirects/);
});
test('build verifier rejects an exact rewrite with no output target', async t => {
  const root = await fixture(t, { 'index.html': '<p>Ready</p>' });
  await assert.rejects(verify(root, { rewrites: [{ source: '/lost', destination: '/missing.html' }] }), /missing.html/);
});
test('build verifier reports uncertain legacy wildcard routes without deleting them', async t => {
  const root = await fixture(t, { 'index.html': '<p>Ready</p>' });
  const result = await verify(root, { rewrites: [{ source: '/legacy/:path*', destination: '/design-only/:path*' }] });
  assert.equal(result.warnings.length, 1);
});
test('build verifier keeps path matching case-sensitive', async t => {
  const root = await fixture(t, { 'index.html': '<img src="/Owl.svg">', 'owl.svg': '<svg/>' });
  await assert.rejects(verify(root), /Owl.svg/);
});
test('build verifier rejects developer configuration in public output', async t => {
  const root = await fixture(t, { 'index.html': '<p>Ready</p>', 'package.json': '{}' });
  await assert.rejects(verify(root), /Non-public file/);
});

test('build verifier applies redirects before physical-file lookup', async t => {
  const root = await fixture(t, { 'index.html': '<img src="/a.svg">', 'a.svg': '<svg/>', 'b.svg': '<svg/>' });
  await assert.rejects(verify(root, { redirects: [{ source: '/a.svg', destination: '/b.svg' }, { source: '/b.svg', destination: '/a.svg' }] }), /redirect cycle/);
  await assert.rejects(verify(root, { redirects: [{ source: '/a.svg', destination: '/missing.svg' }] }), /missing.svg/);
});
test('build verifier resolves root navigation to index.html', async t => {
  const root = await fixture(t, { 'index.html': '<a href="/">Home</a>' });
  await verify(root);
});
