const test = require('node:test');
const assert = require('node:assert/strict');

test('question summary failures leave an explicit local-practice selection', async (t) => {
  const { loadSelection, gameHref } = await import('../src/games/shared/question-selection.js');
  const fetch = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/questions/index.html');
    assert.ok(options.signal instanceof AbortSignal);
    return { ok: false, status: 503 };
  });
  assert.deepEqual(await loadSelection(''), { status: 'none', questionSet: null });
  assert.equal(fetch.mock.callCount(), 0);
  const selection = await loadSelection('?questionSet=Space+Explorers');
  assert.deepEqual(selection, { status: 'unavailable', questionSet: null });
  assert.equal(gameHref('ship-battle', selection, 'settings'), '/games/?game=ship-battle&view=settings');
  fetch.mock.mockImplementation(async () => { throw new TypeError('Network error'); });
  assert.deepEqual(await loadSelection('?questionSet=Space+Explorers'), selection);
});

test('authored summary names still carry the selected context through game links', async () => {
  const { selectionFromDocument, gameHref } = await import('../src/games/shared/question-selection.js');
  const name = 'Art & Nature';
  const doc = { querySelectorAll: () => [{ dataset: { name, questions: '5', kind: 'Practice', description: 'Local summary' } }] };
  const selection = selectionFromDocument(doc, name);
  assert.equal(selection.status, 'selected');
  assert.equal(selection.questionSet.count, 5);
  assert.equal(new URL(gameHref('ship-battle', selection, 'settings'), 'http://localhost').searchParams.get('questionSet'), name);
  assert.deepEqual(selectionFromDocument(doc, 'Unknown'), { status: 'invalid', questionSet: null });
});
