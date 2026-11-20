(function (root) {
  'use strict';
  const PROFILES = Object.freeze({
    easy: Object.freeze({ accuracy: 0.58, reaction: [2400, 3600] }),
    medium: Object.freeze({ accuracy: 0.74, reaction: [1700, 2800] }),
    hard: Object.freeze({ accuracy: 0.88, reaction: [1100, 2200] })
  });
  function difficulty(level) {
    return level === 'advanced' ? 'hard' : PROFILES[level] ? level : 'easy';
  }
  function winner(player, bot) {
    return player === bot ? 'tie' : player > bot ? 'player' : 'bot';
  }
  class MatchClock {
    constructor({
      now = () => performance.now(),
      set = (fn, ms) => setTimeout(fn, ms),
      clear = (id) => clearTimeout(id)
    } = {}) {
      this.now = now;
      this.set = set;
      this.clear = clear;
      this.tasks = new Set();
      this.paused = false;
      this.generation = 0;
    }
    schedule(ms, fn) {
      const task = {
        remaining: Math.max(0, ms),
        fn,
        generation: this.generation,
        id: null,
        deadline: 0
      };
      this.tasks.add(task);
      if (!this.paused) this.arm(task);
      return task;
    }
    arm(task) {
      const arm = Symbol('timer-arm');
      task.arm = arm;
      task.deadline = this.now() + task.remaining;
      task.id = this.set(() => {
        if (
          !this.tasks.has(task) ||
          this.paused ||
          task.generation !== this.generation ||
          task.arm !== arm
        )
          return;
        this.tasks.delete(task);
        task.fn();
      }, task.remaining);
    }
    cancel(task) {
      if (!task) return;
      this.clear(task.id);
      this.tasks.delete(task);
    }
    pause() {
      if (this.paused) return;
      this.paused = true;
      for (const task of this.tasks) {
        this.clear(task.id);
        task.remaining = Math.max(0, task.deadline - this.now());
      }
    }
    resume() {
      if (!this.paused) return;
      this.paused = false;
      for (const task of this.tasks) this.arm(task);
    }
    reset() {
      this.generation++;
      for (const task of this.tasks) this.clear(task.id);
      this.tasks.clear();
      this.paused = false;
    }
  }
  class MatchBot {
    constructor({
      level = 'easy',
      random = Math.random,
      clock = new MatchClock(),
      accuracy,
      reaction
    } = {}) {
      this.clock = clock;
      this.random = random;
      this.level = difficulty(level);
      this.profile = {
        ...PROFILES[this.level],
        ...(accuracy === undefined ? {} : { accuracy }),
        ...(reaction ? { reaction } : {})
      };
      this.rounds = new Map();
      this.score = 0;
      this.progress = 0;
      this.correct = 0;
      this.disposed = false;
    }
    challenge(id, action) {
      if (this.disposed || this.rounds.has(id)) return false;
      const record = { done: false, waiters: [], decision: null };
      this.rounds.set(id, record);
      const [min, max] = this.profile.reaction;
      this.clock.schedule(min + (max - min) * this.random(), () => {
        if (this.disposed) return;
        const decision = Object.freeze({
          correct: this.random() < this.profile.accuracy,
          aim: this.random(),
          level: this.level
        });
        record.decision = decision;
        this.correct += Number(decision.correct);
        const gain = action(decision) || {};
        this.score += Number.isFinite(gain.score) ? gain.score : 0;
        this.progress += Number.isFinite(gain.progress) ? gain.progress : 0;
        record.done = true;
        for (const fn of record.waiters.splice(0)) fn();
        this.onChange?.();
      });
      return true;
    }
    after(id, fn) {
      const record = this.rounds.get(id);
      if (this.disposed) return;
      if (!record || record.done) fn();
      else record.waiters.push(fn);
    }
    pause() {
      this.clock.pause();
    }
    resume() {
      this.clock.resume();
    }
    reset() {
      this.clock.reset();
      this.rounds.clear();
      this.score = 0;
      this.progress = 0;
      this.correct = 0;
      this.disposed = false;
    }
    dispose() {
      this.disposed = true;
      this.clock.reset();
      for (const record of this.rounds.values()) record.waiters = [];
    }
  }
  function storeResult(result) {
    const saved = { ...result, completedAt: new Date().toISOString(), storage: 'local-practice' };
    try {
      const records = JSON.parse(localStorage.getItem('qbix.practice-results.v1') || '[]');
      localStorage.setItem(
        'qbix.practice-results.v1',
        JSON.stringify(
          [
            saved,
            ...(Array.isArray(records) ? records : []).filter(
              (row) => !saved.id || row.id !== saved.id
            )
          ].slice(0, 50)
        )
      );
      return true;
    } catch {
      return false;
    }
  }
  root.QBCompetition = { PROFILES, difficulty, winner, MatchClock, MatchBot, storeResult };
  if (typeof module !== 'undefined') module.exports = root.QBCompetition;
})(typeof window !== 'undefined' ? window : globalThis);
