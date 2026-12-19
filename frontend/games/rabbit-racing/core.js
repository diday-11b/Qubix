(function (root) {
  'use strict';
  const TOTAL = 30,
    STEP = 100,
    FINISH = 2000;
  function buildQuestions(level = 'easy') {
    if (!['easy', 'medium', 'hard'].includes(level)) throw Error('Choose a difficulty.');
    return Object.freeze(
      Array.from({ length: TOTAL }, (_, i) => {
        let a, b, op, answer;
        if (level === 'easy') {
          a = (i % 10) + 1;
          b = Math.floor(i / 10) + 1;
          op = '+';
          answer = a + b;
        } else if (level === 'medium') {
          a = i + 15;
          b = (i % 9) + 3;
          op = i % 2 ? '−' : '+';
          answer = op === '+' ? a + b : a - b;
        } else {
          a = i + 3;
          b = (i % 7) + 3;
          op = '×';
          answer = a * b;
        }
        const options = [answer, answer + 1, answer + 2, answer - 1].map(String),
          shift = i % 4;
        options.push(...options.splice(0, shift));
        return Object.freeze({
          id: 'rabbit-' + (i + 1),
          prompt: a + ' ' + op + ' ' + b + ' = ?',
          answer: String(answer),
          options: Object.freeze(options)
        });
      })
    );
  }
  class Race {
    constructor(questions = buildQuestions()) {
      if (
        questions.length !== TOTAL ||
        questions.some(
          (q) =>
            q.options.length !== 4 || new Set(q.options).size !== 4 || !q.options.includes(q.answer)
        )
      )
        throw Error('A race needs 30 valid questions.');
      this.questions = questions;
      this.reset();
    }
    reset() {
      this.phase = 'intro';
      this.character = null;
      this.player = 0;
      this.opponent = 0;
      this.score = 0;
      this.correct = 0;
      this.answered = 0;
      this.completed = 0;
      this.wrongAttempts = 0;
      this.attempted = false;
      this.last = null;
      this.botRounds = new Set();
      this.finishWinner = null;
    }
    start(character) {
      if (this.phase !== 'intro') return false;
      this.character = character;
      this.phase = 'starting';
      return true;
    }
    openQuestion() {
      if (!['starting', 'between'].includes(this.phase) || this.completed >= TOTAL) return false;
      this.phase = 'question';
      this.attempted = false;
      return true;
    }
    submit(choice) {
      if (this.phase !== 'question' || this.attempted) return null;
      const question = this.questions[this.completed];
      if (!question.options.includes(choice)) return null;
      this.attempted = true;
      const correct = choice === question.answer;
      this.answered++;
      if (!correct) {
        this.wrongAttempts++;
        return { correct: false };
      }
      this.correct++;
      const boost = STEP;
      this.last = Object.freeze({
        correct: true,
        mover: 'player',
        boost,
        beforePlayer: this.player,
        beforeOpponent: this.opponent
      });
      this.phase = 'feedback';
      return this.last;
    }
    miss() {
      if (this.phase !== 'question') return false;
      this.last = Object.freeze({
        correct: false,
        mover: 'opponent',
        boost: 0,
        beforePlayer: this.player,
        beforeOpponent: this.opponent
      });
      this.completed++;
      this.phase = this.finishWinner || this.completed === TOTAL ? 'finished' : 'between';
      return this.last;
    }
    botMove(id, correct) {
      if (
        this.finishWinner ||
        this.botRounds.has(id) ||
        !['question', 'feedback', 'racing', 'between'].includes(this.phase)
      )
        return false;
      this.botRounds.add(id);
      if (correct) this.opponent = Math.min(FINISH, this.opponent + STEP);
      if (this.opponent >= FINISH) {
        this.finishWinner = 'opponent';
        this.phase = 'finished';
      }
      return true;
    }
    beginRace() {
      if (this.phase !== 'feedback' || this.finishWinner) return null;
      this.phase = 'racing';
      this.score += this.last.boost;
      this.player = Math.min(FINISH, this.player + this.last.boost);
      if (this.player >= FINISH) this.finishWinner = 'player';
      return this.last;
    }
    finishRace() {
      if (this.phase !== 'racing') return false;
      this.completed++;
      this.phase = this.finishWinner || this.completed === TOTAL ? 'finished' : 'between';
      return true;
    }
    showResults() {
      if (this.phase !== 'finished') return false;
      this.phase = 'results';
      return true;
    }
    result() {
      if (!['finished', 'results'].includes(this.phase)) return null;
      const tie = !this.finishWinner && this.player === this.opponent;
      return {
        winner:
          this.finishWinner || (tie ? 'tie' : this.player > this.opponent ? 'player' : 'opponent'),
        tie,
        player: this.player,
        opponent: this.opponent,
        score: this.score,
        correct: this.correct,
        incorrect: this.wrongAttempts,
        answered: this.answered,
        completed: this.completed,
        total: TOTAL,
        accuracy: this.answered ? Math.round((this.correct / this.answered) * 100) : 0
      };
    }
  }
  root.RabbitRacing = { Race, buildQuestions, TOTAL, STEP, FINISH };
  if (typeof module !== 'undefined') module.exports = root.RabbitRacing;
})(typeof window !== 'undefined' ? window : globalThis);
