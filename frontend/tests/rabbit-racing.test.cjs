const test = require('node:test'),
  assert = require('node:assert/strict');
const { Race, buildQuestions, TOTAL, STEP } = require('../games/rabbit-racing/core.js');
const Clock = require('../games/rabbit-racing/clock.js');
function clockEnv() {
  let now = 0,
    id = 0;
  const jobs = new Map(),
    all = [];
  const clock = new Clock({
    now: () => now,
    set(fn, delay) {
      jobs.set(++id, { fn, at: now + delay });
      all.push(fn);
      return id;
    },
    clear(id) {
      jobs.delete(id);
    }
  });
  return {
    clock,
    all,
    advance(ms) {
      const end = now + ms;
      while (true) {
        const next = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        now = next[1].at;
        jobs.delete(next[0]);
        next[1].fn();
      }
      now = end;
    }
  };
}
test('30 distinct valid maths questions, with accurate answers', () => {
  const qs = buildQuestions();
  assert.equal(qs.length, 30);
  assert.equal(new Set(qs.map((q) => q.prompt)).size, 30);
  for (const [i, q] of qs.entries()) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.answer));
    const [a, op, b] = q.prompt.split(' ');
    assert.equal(Number(q.answer), op === '+' ? +a + +b : op === '−' ? +a - +b : +a * +b);
    assert.equal(q.id, `rabbit-${i + 1}`);
  }
});
test('each question accepts one answer; a miss advances without moving the player', () => {
  const r = new Race();
  r.start('clover');
  r.openQuestion();
  const q = r.questions[0];
  const wrong = q.options.find((x) => x !== q.answer);
  assert.equal(r.submit(wrong).correct, false);
  assert.equal(r.submit(wrong), null);
  assert.equal(r.submit(q.answer), null);
  assert.equal(r.answered, 1);
  assert.equal(r.phase, 'question');
  assert.deepEqual([r.player, r.opponent], [0, 0]);
  assert.ok(r.botMove(0, true));
  assert.equal(r.opponent, 100);
  assert.equal(r.botMove(0, true), false);
  assert.ok(r.miss());
  assert.equal(r.phase, 'between');
  assert.equal(r.completed, 1);
  assert.deepEqual([r.player, r.score], [0, 0]);
});
test('first racer to finish wins and late bot callbacks cannot change it', () => {
  const r = new Race();
  r.start('clover');
  while (r.phase !== 'finished') {
    r.openQuestion();
    r.submit(r.questions[r.completed].answer);
    r.beginRace();
    r.finishRace();
  }
  assert.equal(r.player, 2000);
  assert.equal(r.result().winner, 'player');
  assert.equal(r.botMove(99, true), false);
  assert.ok(r.showResults());
  assert.equal(r.showResults(), false);
});
test('bot can win by reaching finish while the player is still answering', () => {
  const r = new Race();
  r.start('clover');
  r.openQuestion();
  for (let i = 0; i < 20; i++) r.botMove(i, true);
  assert.equal(r.result().winner, 'opponent');
  assert.equal(r.submit(r.questions[0].answer), null);
});
test('a pending correct answer earns no points or distance if Dash crosses first', () => {
  const r = new Race();
  r.start('clover');
  for (let i = 0; i < 19; i++) {
    r.openQuestion();
    r.botMove(i, true);
    r.submit(r.questions[i].answer);
    r.beginRace();
    r.finishRace();
  }
  r.openQuestion();
  const question = r.questions[19];
  assert.equal(r.submit(question.answer).boost, 100);
  assert.ok(r.botMove(19, true));
  assert.equal(r.beginRace(), null);
  assert.equal(r.finishRace(), false);
  assert.deepEqual(
    [r.result().winner, r.result().score, r.result().player, r.result().completed],
    ['opponent', 1900, 1900, 19]
  );
});
test('distance ties at the checkpoint limit remain ties', () => {
  const r = new Race();
  r.phase = 'finished';
  r.player = r.opponent = 1500;
  r.completed = 30;
  assert.equal(r.result().winner, 'tie');
  assert.equal(r.result().tie, true);
});
test('question complexity changes with selected race difficulty', () => {
  assert.ok(buildQuestions('easy').every((q) => q.prompt.includes('+')));
  assert.ok(buildQuestions('medium').some((q) => q.prompt.includes('−')));
  assert.ok(buildQuestions('hard').every((q) => q.prompt.includes('×')));
});
for (const duration of [2000, 900])
  test('Exit dialog preserves remaining ' + duration + 'ms countdown', () => {
    const { clock, advance } = clockEnv();
    let runs = 0;
    clock.schedule(duration, () => runs++);
    advance(250);
    clock.pause();
    advance(10000);
    assert.equal(runs, 0);
    clock.resume();
    advance(duration - 251);
    assert.equal(runs, 0);
    advance(1);
    assert.equal(runs, 1);
    advance(10000);
    assert.equal(runs, 1);
  });
test('Leaving invalidates queued callbacks and cannot change a fresh race', () => {
  const { clock, all, advance } = clockEnv();
  const race = new Race();
  race.start('clover');
  clock.schedule(2000, () => race.openQuestion());
  const stale = all[0];
  clock.pause();
  clock.reset();
  race.reset();
  stale();
  advance(10000);
  assert.equal(race.phase, 'intro');
  assert.equal(race.score, 0);
});
test('Repeated Keep Racing resumes do not multiply transitions', () => {
  const { clock, advance } = clockEnv();
  let count = 0;
  clock.schedule(2000, () => count++);
  for (let i = 0; i < 3; i++) {
    advance(200);
    clock.pause();
    clock.pause();
    advance(5000);
    clock.resume();
    clock.resume();
  }
  advance(1400);
  assert.equal(count, 1);
});
test('Browser timer defaults retain the correct receiver', () => {
  const vm = require('node:vm'),
    fs = require('node:fs'),
    path = require('node:path');
  const ctx = vm.createContext({ performance: { now: () => 0 } });
  vm.runInContext(
    'function setTimeout(){if(this!==globalThis)throw Error("Illegal invocation");return 1}function clearTimeout(){if(this!==globalThis)throw Error("Illegal invocation")}',
    ctx
  );
  vm.runInContext(
    fs.readFileSync(path.join(__dirname, '../games/rabbit-racing/clock.js'), 'utf8'),
    ctx
  );
  vm.runInContext(
    'var clock=new RabbitRaceClock();clock.schedule(2000,()=>{});clock.pause();clock.resume();clock.reset();',
    ctx
  );
});
