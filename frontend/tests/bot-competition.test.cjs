const test = require('node:test'),
  assert = require('node:assert/strict');
const { MatchClock, MatchBot, winner, PROFILES } = require('../assets/qubix-bot-engine.js');
function env() {
  let now = 0,
    id = 0;
  const jobs = new Map(),
    stale = [];
  const clock = new MatchClock({
    now: () => now,
    set(fn, delay) {
      jobs.set(++id, { fn, at: now + delay });
      stale.push(fn);
      return id;
    },
    clear(id) {
      jobs.delete(id);
    }
  });
  return {
    clock,
    stale,
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const entry = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!entry) break;
        now = entry[1].at;
        jobs.delete(entry[0]);
        entry[1].fn();
      }
      now = end;
    }
  };
}
test('one simulated decision per question; after waits for actual bot action', () => {
  const e = env(),
    bot = new MatchBot({ clock: e.clock, random: () => 0.2 }),
    events = [];
  assert.equal(
    bot.challenge('q1', (d) => {
      events.push(d.correct);
      return { score: 15, progress: 1 };
    }),
    true
  );
  assert.equal(
    bot.challenge('q1', () => {
      throw Error('duplicate');
    }),
    false
  );
  bot.after('q1', () => events.push('done'));
  assert.equal(bot.score, 0);
  e.advance(5000);
  assert.deepEqual(events, [true, 'done']);
  assert.equal(bot.score, 15);
  assert.equal(bot.progress, 1);
});
test('bot misses are real decisions and difficulty changes performance', () => {
  assert.ok(
    PROFILES.easy.accuracy < PROFILES.medium.accuracy &&
      PROFILES.medium.accuracy < PROFILES.hard.accuracy
  );
  for (const [level, expected] of [
    ['easy', false],
    ['hard', true]
  ]) {
    const e = env(),
      bot = new MatchBot({ clock: e.clock, level, random: () => 0.8 });
    bot.challenge(1, (d) => ({ score: d.correct ? 10 : 0 }));
    e.advance(5000);
    assert.equal(bot.score, expected ? 10 : 0);
  }
});
test('pause freezes every timer; repeated resume cannot duplicate actions', () => {
  const e = env(),
    bot = new MatchBot({ clock: e.clock, random: () => 0 });
  let ui = 0;
  bot.challenge(1, () => ({ score: 10 }));
  e.clock.schedule(1000, () => ui++);
  e.advance(400);
  bot.pause();
  bot.pause();
  e.advance(10000);
  assert.equal(bot.score, 0);
  assert.equal(ui, 0);
  bot.resume();
  bot.resume();
  e.advance(600);
  assert.equal(ui, 1);
  e.advance(2000);
  assert.equal(bot.score, 10);
});
test('reset and dispose invalidate queued callbacks and clear match state', () => {
  const e = env(),
    bot = new MatchBot({ clock: e.clock, random: () => 0 });
  bot.challenge(1, () => ({ score: 10 }));
  const stale = e.stale[0];
  bot.reset();
  stale();
  e.advance(5000);
  assert.equal(bot.score, 0);
  bot.challenge(2, () => ({ score: 20 }));
  bot.dispose();
  e.advance(5000);
  assert.equal(bot.score, 0);
});
test('winner calculation handles wins, losses and ties without a player advantage', () => {
  assert.equal(winner(20, 10), 'player');
  assert.equal(winner(10, 20), 'bot');
  assert.equal(winner(10, 10), 'tie');
});
test('collision detection and exact recipe validation use actual input', async () => {
  const { catchToy, recipeMatches } = await import('../src/games/shared/mechanics.js');
  const toys = [
    { x: 12.5, points: 10 },
    { x: 62.5, points: 20 }
  ];
  assert.equal(catchToy(0, toys, 8), null);
  assert.equal(catchToy(62, toys, 8).points, 20);
  assert.ok(recipeMatches(['word', 'leaf'], ['leaf', 'word']));
  assert.ok(!recipeMatches(['word', 'leaf', 'star'], ['word', 'leaf']));
  assert.ok(!recipeMatches(['word', 'word'], ['word', 'leaf']));
});
test('all competitive content banks have ten distinct valid questions per difficulty', async () => {
  const { validQuestion } = await import('../src/games/shared/session.js');
  for (const slug of [
    'claw-machine-toy-drop',
    'potion-lab-alchemy',
    'balloon-pop-math-sprint',
    'ship-battle'
  ]) {
    const { buildQuestions } = await import('../src/games/' + slug + '/questions.js').catch(
      async (error) => {
        if (slug === 'balloon-pop-math-sprint')
          return import('../src/games/shared/content/arithmetic.js');
        throw error;
      }
    );
    for (const level of ['easy', 'medium', 'hard']) {
      const topics =
        slug === 'ship-battle'
          ? ['phonics', 'science', 'vocabulary', 'spelling', 'math']
          : [undefined];
      for (const topic of topics) {
        const qs = buildQuestions({ difficulty: level, topic });
        assert.equal(qs.length, 10, slug + ' ' + topic + ' ' + level);
        assert.equal(new Set(qs.map((q) => q.id)).size, 10);
        for (const q of qs) {
          assert.ok(validQuestion(q), q.prompt);
          assert.equal(q.options.length, 4, q.prompt);
        }
      }
    }
  }
});
test('wheel pointer targets exactly the chosen member and no-repeat excludes winners', async () => {
  const { targetRotation, eligibleMembers } = await import('../games/wheel-spin-carnival/core.js');
  for (const size of [1, 2, 7, 300])
    for (let index = 0; index < size; index++) {
      const angle = targetRotation(113, index, size);
      const pointer = ((360 - (angle % 360)) % 360) / (360 / size);
      assert.equal(Math.floor(pointer), index);
    }
  assert.deepEqual(eligibleMembers([{ id: 1 }, { id: 2 }], [{ id: 1 }], 'unique'), [{ id: 2 }]);
});

test('a queued pre-pause callback cannot fire early after resume', () => {
  const e = env();
  let count = 0;
  e.clock.schedule(1000, () => count++);
  const stale = e.stale[0];
  e.advance(400);
  e.clock.pause();
  e.advance(5000);
  e.clock.resume();
  stale();
  assert.equal(count, 0);
  e.advance(599);
  assert.equal(count, 0);
  e.advance(1);
  assert.equal(count, 1);
});
