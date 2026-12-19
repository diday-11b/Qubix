const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const frontendRoot = require('node:path').resolve(__dirname, '..');
const html = fs.readFileSync(require('node:path').join(frontendRoot, 'teacher-tools/index.html'), 'utf8');
const script = fs.readFileSync(require('node:path').join(frontendRoot, 'assets/qubix-teacher-tools.js'), 'utf8');

test('Noise Meter exposes both approved themes and local controls', () => {
  for (const text of ['Classroom Noise Meter', 'Sleepy Birds', 'Quiet Snake', 'Start microphone', 'Full screen'])
    assert.match(html, new RegExp(text));
  assert.match(html, /id="noise-threshold"/);
});

test('Noise Meter uses microphone input locally and releases resources', () => {
  assert.match(script, /getUserMedia\(\{ audio: true \}\)/);
  assert.match(script, /track\.stop\(\)/);
  assert.match(script, /context\.close\(\)/);
  assert.match(script, /addEventListener\('pagehide'/);
  assert.match(script, /requestAnimationFrame\(paint\)/);
});

test('Classroom Timer exposes approved themes and guarded lifecycle controls', () => {
  for (const text of ['Classroom Timer', 'Popcorn', 'Bubblegum', 'Bed Catapult', 'Start', 'Pause', 'Reset'])
    assert.match(html, new RegExp(text));
  assert.match(script, /performance\.now\(\)/);
  assert.match(script, /clearTimeout\(timerId\)/);
  assert.match(script, /stopAudio\(\)/);
  assert.match(script, /addEventListener\('pagehide'/);
});
