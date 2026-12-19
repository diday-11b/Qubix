const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const policy = JSON.parse(fs.readFileSync(path.join(__dirname, '../scripts/font-policy.json'), 'utf8'));
const canonical = fs.readFileSync(path.join(__dirname, '../assets/qubix-font.css'), 'utf8');
const fixture = () => ({
  'assets/qubix-font.css': canonical,
  'page.html': '<head><link rel="stylesheet" href="/assets/qubix-font.css"></head><body><h1>Qubix</h1></body>'
});
async function run(sources, overrides = {}) {
  const { auditSources } = await import('../scripts/check-typography.mjs');
  return auditSources(sources, { ...policy, exceptions: [], ...overrides });
}
test('font policy accepts inherited typography and the central principal/language faces', async () => {
  const sources = fixture();
  sources['component.css'] = '.card{font-family:var(--font-primary)} button{font:inherit}';
  assert.deepEqual((await run(sources)).errors, []);
});
test('font policy rejects unauthorized CSS, shorthand, SVG and runtime families', async () => {
  for (const content of [
    '.card{font-family:Arial}', '.card{font:700 16px Arial}', '<text font-family="Arial">A</text>',
    'element.style.fontFamily="Arial";', 'element.style.setProperty("font-family","Arial");'
  ]) {
    const sources = fixture(); sources['bad.css'] = content;
    assert.ok((await run(sources)).errors.length, content);
  }
});
test('font policy rejects direct canvas strings but allows the token-based renderer', async () => {
  const sources = fixture(); sources['canvas.js'] = 'ctx.font="20px Arial";';
  assert.ok((await run(sources)).errors.some(e => e.rule === 'canvas font bypass'));
  sources['canvas.js'] = 'ctx.font=QBTypography.canvasFont(20, canvas);';
  assert.deepEqual((await run(sources)).errors, []);
});
test('font policy catches page-loader omissions/duplication and external decorative imports', async () => {
  for (const content of [
    '<head></head>',
    '<head><link href="/assets/qubix-font.css"><link href="/assets/qubix-font.css?v=2"></head>',
    '<head><link href="/assets/qubix-font.css"><link href="https://fonts.googleapis.com/css2?family=Roboto"></head>'
  ]) {
    const sources = fixture(); sources['page.html'] = content; assert.ok((await run(sources)).errors.length);
  }
});
test('font policy preserves one icon-font import but rejects duplicate imports', async () => {
  const sources = fixture(), icon = '<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined">';
  sources['page.html'] += icon;
  assert.deepEqual((await run(sources)).errors, []);
  sources['page.html'] += icon;
  assert.ok((await run(sources)).errors.some(e => e.rule === 'duplicate font import'));
});
test('font policy rejects conflicting tokens, duplicate faces and unrelated Tailwind families', async () => {
  for (const content of [
    ':root{--font-primary:Arial}', '@font-face{font-family:Arial;src:url(a.ttf)}',
    'tailwind.config={theme:{fontFamily:{display:["Quicksand"]}}}'
  ]) {
    const sources = fixture(); sources['bad.css'] = content;
    assert.ok((await run(sources)).errors.length);
  }
  const sources = fixture(); sources['theme.js'] = 'tailwind.config={theme:{fontFamily:{display:["var(--font-primary)"]}}}';
  assert.deepEqual((await run(sources)).errors, []);
});
test('font policy refuses silent principal changes and incomplete hierarchy tokens', async () => {
  const sources = fixture();
  sources['assets/qubix-font.css'] = canonical.replace('--font-primary:', '--different-font:');
  assert.ok((await run(sources)).errors.some(e => e.rule === 'token source of truth'));
});
test('approved artwork/language exceptions cannot silently change or disappear', async () => {
  const sources = fixture(), art = '<text font-family="Arial">Approved illustration</text>';
  sources['approved.svg'] = art;
  const exceptions = [{ file: 'approved.svg', sha256: crypto.createHash('sha256').update(art).digest('hex'), reason: 'Approved artwork' }];
  assert.deepEqual((await run(sources, { exceptions })).errors, []);
  sources['approved.svg'] += 'changed';
  assert.ok((await run(sources, { exceptions })).errors.some(e => e.rule === 'exception changed'));
  delete sources['approved.svg'];
  assert.ok((await run(sources, { exceptions })).errors.some(e => e.rule === 'missing exception'));
});
test('canvas typography uses resolved CSS tokens, supported weight and font-ready redraw boundary', async () => {
  const calls = [], root = { closest: () => null };
  const document = { documentElement: { lang: 'en' }, fonts: { load: (font, text) => { calls.push({ font, text }); return Promise.resolve([]); } } };
  const context = { window: {}, document, getComputedStyle: () => ({ getPropertyValue: key => key === '--font-primary' ? '"Principal", "Khmer"' : '"Khmer", "Principal"' }) };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../assets/qubix-typography.js'), 'utf8'), context);
  const api = context.window.QBTypography;
  assert.equal(api.canvasFont(20, root), '400 20px "Principal", "Khmer"');
  document.documentElement.lang = 'km';
  assert.equal(api.canvasFont(18, root), '400 18px "Khmer", "Principal"');
  assert.throws(() => api.canvasFont(0, root), /positive/);
  await api.ready(root);
  assert.equal(calls.length, 2); assert.equal(calls[1].text, 'ខ្មែរ');
});


test('font policy verifies that canvas helper loads before its renderer', async () => {
  const sources = fixture();
  sources['canvas.js'] = 'ctx.font=QBTypography.canvasFont(20, canvas);';
  sources['page.html'] += '<script src="canvas.js"></script>';
  assert.ok((await run(sources)).errors.some(e => e.rule === 'canvas helper order'));
  sources['page.html'] = sources['page.html'].replace('<script src="canvas.js">', '<script src="/assets/qubix-typography.js"></script><script src="canvas.js">');
  assert.deepEqual((await run(sources)).errors, []);
});
