const test = require('node:test'),
  assert = require('node:assert/strict'),
  vm = require('node:vm'),
  fs = require('node:fs'),
  path = require('node:path');
const apiSource = fs.readFileSync(path.join(__dirname, '../assets/qubix-supabase.js'), 'utf8');
const persistenceSource = fs.readFileSync(
  path.join(__dirname, '../assets/qubix-practice-results.js'),
  'utf8'
);
const owner = '00000000-0000-0000-0000-000000000001';
const summary = {
  id: '00000000-0000-0000-0000-000000000002',
  game: 'alien-spelling',
  difficulty: 'easy',
  playerScore: 95,
  botScore: 60,
  winner: 'player',
  completed: 10,
  total: 10
};
function apiSetup({ user = { id: owner }, writeError = null, saved = true } = {}) {
  const writes = [],
    reads = [];
  const client = {
    auth: { getUser: async () => ({ data: { user }, error: null }) },
    from(table) {
      assert.equal(table, 'practice_game_results');
      const chain = {
        upsert: async (row, options) => {
          writes.push({ row, options });
          return { error: writeError };
        },
        select(columns) {
          reads.push(columns);
          return this;
        },
        eq(key, value) {
          reads.push([key, value]);
          return this;
        },
        async maybeSingle() {
          return { data: saved ? { id: summary.id } : null, error: null };
        }
      };
      return chain;
    }
  };
  const window = {
    QB_SUPABASE_CONFIG: { url: 'https://test.supabase.co', publishableKey: 'sb_publishable_test' },
    supabase: { createClient: () => client }
  };
  vm.runInNewContext(apiSource, {
    window,
    URL,
    URLSearchParams,
    setTimeout,
    clearTimeout,
    AbortController
  });
  return { api: window.QBSupabase, writes, reads };
}
test('practice save verifies user, allowlists fields, ignores duplicates and verifies persisted ownership', async () => {
  const { api, writes, reads } = apiSetup();
  await api.savePracticeResult({ ...summary, practice_only: false, role: 'admin' }, owner);
  assert.equal(writes.length, 1);
  const { row, options } = writes[0];
  assert.equal(row.user_id, owner);
  assert.equal(row.game_slug, 'alien-spelling');
  assert.equal(row.practice_only, undefined);
  assert.equal(row.role, undefined);
  assert.equal(options.onConflict, 'id');
  assert.equal(options.ignoreDuplicates, true);
  assert.ok(reads.some((v) => Array.isArray(v) && v[0] === 'user_id' && v[1] === owner));
});
test('practice save refuses guests, anonymous accounts and account switches without writing', async () => {
  for (const user of [null, { id: owner, is_anonymous: true }, { id: 'another-account' }]) {
    const { api, writes } = apiSetup({ user });
    await assert.rejects(api.savePracticeResult(summary, owner));
    assert.equal(writes.length, 0);
  }
});
test('database failures and missing confirmation never report account save success', async () => {
  for (const options of [{ writeError: { code: '42501' } }, { saved: false }]) {
    const { api } = apiSetup(options);
    await assert.rejects(api.savePracticeResult(summary, owner));
  }
});
function persistenceSetup({ session = null, save = async () => {} } = {}) {
  const nodes = [];
  function element() {
    const n = {
      textContent: '',
      hidden: false,
      children: [],
      listeners: {},
      setAttribute() {},
      append(...children) {
        this.children.push(...children);
      },
      addEventListener(name, fn) {
        this.listeners[name] = fn;
      }
    };
    nodes.push(n);
    return n;
  }
  const window = {
    QB_SUPABASE_CONFIG: { url: 'https://test.supabase.co' },
    crypto: { randomUUID: () => summary.id },
    localStorage: { getItem: () => (session ? JSON.stringify(session) : null) },
    QBSupabase: { configured: true, savePracticeResult: save },
    document: { createElement: element }
  };
  vm.runInNewContext(persistenceSource, { window, setTimeout, clearTimeout, Set, Date });
  return { api: window.QBPracticeResults, container: element(), nodes };
}
const flush = () => new Promise((resolve) => setImmediate(resolve));
test('guest result stays local without initializing the account client', async () => {
  let calls = 0;
  const { api, container } = persistenceSetup({ save: async () => calls++ });
  api.attachStatus(container, summary, null, true);
  await flush();
  assert.equal(calls, 0);
  assert.match(container.children[0].textContent, /saved on this device/);
});
test('result IDs are stable for retries and stored difficulty is normalized', () => {
  const { api } = persistenceSetup();
  const record = api.record({ ...summary, difficulty: 'advanced' });
  assert.equal(record.id, summary.id);
  assert.equal(record.difficulty, 'hard');
  assert.ok(Object.isFrozen(record));
  assert.throws(() => api.record({ ...summary, game: 'wheel-spin-carnival' }));
});
test('failed account save exposes a working retry without duplicate simultaneous requests', async () => {
  let calls = 0;
  const { api, container } = persistenceSetup({
    save: async () => {
      calls++;
      if (calls === 1) throw Error('offline');
    }
  });
  api.attachStatus(container, summary, owner, true);
  await flush();
  const [status, retry] = container.children;
  assert.equal(retry.hidden, false);
  assert.match(status.textContent, /unavailable/);
  await Promise.all([retry.listeners.click(), retry.listeners.click()]);
  assert.equal(calls, 2);
  assert.equal(retry.hidden, true);
  assert.match(status.textContent, /saved to your account/);
});
test('session snapshot excludes anonymous sessions and corrupt storage', () => {
  for (const session of [{ user: { id: owner, is_anonymous: true } }, { user: { id: 'bad-id' } }]) {
    const { api } = persistenceSetup({ session });
    assert.equal(api.sessionOwner(), null);
  }
  const { api } = persistenceSetup({ session: { user: { id: owner } } });
  assert.equal(api.sessionOwner(), owner);
});
