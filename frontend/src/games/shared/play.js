import { isAvailable } from './availability.js?v=11';
import { element, link, applyGameStyles } from './dom.js?v=11';
import { journey } from './navigation.js?v=11';
import { gameHref } from './question-selection.js?v=11';
import { validateSettings } from './settings-state.js?v=11';
import { takeLaunch } from './launch.js?v=11';
import { Session, shuffle } from './session.js?v=11';
import { MatchBot, MatchClock, winner, storeResult } from './competition.js';
let disposeCurrent = () => {};
const identities = {
  'ship-battle': 'Enemy Ship Bot',
  'claw-machine-toy-drop': 'Claw Machine Bot',
  'potion-lab-alchemy': 'Wizard Bot',
  'balloon-pop-math-sprint': 'Math Bot',
  'alien-spelling': 'Alien Bot'
};
export async function startGame(root, game, selection, suppliedLaunch) {
  if (!isAvailable(game)) {
    disposeCurrent();
    root.replaceChildren(
      element('h1', '', game.title),
      element('p', '', 'Coming Soon'),
      link('← Games to explore', gameHref(null, selection), 'qb-game-back')
    );
    return;
  }
  const storedLaunch = takeLaunch(game, selection);
  const launch = suppliedLaunch || storedLaunch;
  if (!launch?.accepted || validateSettings(game.settings, launch.config).length) {
    disposeCurrent();
    root.replaceChildren(
      element('h1', '', 'Choose your game options first'),
      link('Review Game Settings', gameHref(game.slug, selection, 'settings'))
    );
    return;
  }
  const accountOwner = window.QBPracticeResults.sessionOwner();
  const config = structuredClone(launch.config);
  applyGameStyles(game);
  const engine = await game.gameplay();
  let questions = engine.buildQuestions(config);
  if (config.randomize) questions = shuffle(questions);
  if (questions.length < config.count) throw Error('Not enough questions for this match.');
  questions = questions
    .slice(0, config.count)
    .map((q) => ({ ...q, ...(q.options ? { options: shuffle(q.options) } : {}) }));
  const session = new Session(questions),
    clock = new MatchClock(),
    bot = new MatchBot({ level: config.difficulty, clock });
  let sound = config.sound !== false,
    effectContext = null,
    disposed = false,
    finished = false,
    playerScore = 0,
    last = '',
    botMessage = 'Thinking about the next challenge…',
    timerId = null,
    turnId = null,
    seconds = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const abort = new AbortController(),
    steps = journey(selection, true);
  const heading = element('header', 'play-heading');
  heading.append(
    element('h1', '', game.title),
    element('p', 'practice-source', game.practiceLabel(config) + ' · Local practice')
  );
  const hud = element('div', 'play-hud'),
    progress = element('strong'),
    tools = element('div', 'play-tools'),
    scoreboard = element('section', 'competition-scoreboard');
  scoreboard.setAttribute('aria-label', 'Player and bot scores');
  scoreboard.setAttribute('aria-live', 'polite');
  const playerLabel = element('strong'),
    botLabel = element('strong'),
    botStatus = element('p'),
    timerLabel = element('span');
  const playerTile = element('div'),
    botTile = element('div');
  playerTile.append(element('span', '', '🧒 You'), playerLabel);
  botTile.append(element('span', '', '🤖 ' + identities[game.slug]), botLabel, botStatus);
  scoreboard.append(playerTile, botTile, timerLabel);
  const wrap = element('div', 'play-stage'),
    area = element('div', 'play-area'),
    cover = element('div', 'pause-cover', 'Game paused');
  cover.hidden = true;
  wrap.append(area, cover);
  const feedback = element('section', 'play-feedback');
  feedback.setAttribute('aria-live', 'polite');
  progress.tabIndex = -1;
  function button(text, action, className = 'qb-button') {
    const b = element('button', className, text);
    b.type = 'button';
    b.addEventListener('click', () => {
      if (!disposed) action();
    });
    return b;
  }
  function stop() {
    root.dataset.roundActive = 'false';
    disposed = true;
    bot.dispose();
    clock.reset();
    abort.abort();
    engineView.dispose?.();
    window.speechSynthesis?.cancel();
  }
  function playEffect(type) {
    if (!sound) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    try {
      effectContext ||= new AudioCtor();
      const now = effectContext.currentTime;
      const oscillator = effectContext.createOscillator();
      const gain = effectContext.createGain();
      const [start, end] = type === 'impact' ? [180, 70] : type === 'splash' ? [420, 180] : [120, 55];
      oscillator.type = type === 'splash' ? 'sine' : 'sawtooth';
      oscillator.frequency.setValueAtTime(start, now);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + 0.22);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      oscillator.connect(gain).connect(effectContext.destination);
      oscillator.start(now); oscillator.stop(now + 0.25);
      void effectContext.resume();
    } catch { /* Audio is an enhancement; gameplay remains available. */ }
  }
  function sync() {
    progress.textContent = finished
      ? 'Match complete'
      : 'Round ' + Math.min(session.solved + 1, session.total) + ' / ' + session.total;
    playerLabel.textContent = playerScore + ' points';
    botLabel.textContent = bot.score + ' points';
    botStatus.textContent = botMessage;
    if (game.slug === 'balloon-pop-math-sprint')
      timerLabel.textContent = seconds
        ? 'Thinking time: ' + seconds + ' seconds · take your time'
        : 'Keep trying! You can still finish this question.';
    engineView.update?.();
  }
  function setPaused() {
    if (finished) return;
    session.paused = !session.paused;
    pause.textContent = session.paused ? 'Resume' : 'Pause';
    root.classList.toggle('is-paused', session.paused);
    cover.hidden = session.paused === false;
    area.inert = feedback.inert = session.paused;
    if (session.paused) {
      clock.pause();
      window.speechSynthesis?.cancel();
    } else clock.resume();
  }
  const pause = button('Pause', setPaused),
    audio = button(sound ? 'Sound on' : 'Sound off', () => {
      sound = !sound;
      audio.textContent = sound ? 'Sound on' : 'Sound off';
      audio.setAttribute('aria-pressed', String(sound));
      if (!sound) window.speechSynthesis?.cancel();
    });
  audio.setAttribute('aria-pressed', String(sound));
  tools.append(
    pause,
    audio,
    button('Restart', () => {
      stop();
      startGame(root, game, selection, launch);
    }),
    link('Exit Game', gameHref(null, selection), 'qb-button')
  );
  hud.append(progress, tools);
  const rt = {
    session,
    config,
    game,
    element,
    button,
    paint,
    bot,
    clock,
    get score() {
      return playerScore;
    },
    get seconds() {
      return seconds;
    },
    answer(value) {
      const result = session.submit(value);
      if (result.accepted) {
        last = result.correct
          ? 'Correct! Your game action is unlocked.'
          : game.slug === 'ship-battle'
            ? 'The enemy ship attacks. Your ship stays in place.'
            : 'Good try! Read the clue and try again.';
        if (!result.correct) engineView.onWrong?.();
        if (!result.correct && game.slug === 'ship-battle' && session.resolveWrong()) {
          rt.next();
        }
      }
      return result;
    },
    reward(points) {
      const gain =
        points ?? Math.max(4, 10 - 2 * ((session.attempts.get(session.question.id) || 1) - 1));
      if (!session.reward(gain)) return false;
      playerScore += gain;
      clock.cancel(timerId);
      sync();
      if (area.contains(document.activeElement)) progress.focus({ preventScroll: true });
      area.querySelectorAll('button,input').forEach((b) => (b.disabled = true));
      feedback.replaceChildren(
        element('p', 'correct-answer-message', 'Well done! +' + gain + ' points')
      );
      return true;
    },
    animate(ms, fn) {
      clock.schedule(reduced ? 0 : ms, () => {
        if (!disposed && !finished) fn();
      });
    },
    next() {
      if (finished || disposed) return;
      const id = session.question.id;
      botMessage = 'Waiting for the bot’s turn to finish…';
      sync();
      bot.after(id, () => {
        if (disposed || finished) return;
        if (engineView.shouldEnd?.()) {
          results();
          return;
        }
        if (session.advance()) {
          last = 'Your next challenge is ready.';
          paint();
        }
      });
    },
    hint(panel, q) {
      if (config.mode === 'practice' && q.hint) panel.append(element('p', 'play-hint', q.hint));
    },
    speak(text) {
      if (!sound || !window.speechSynthesis) return false;
      speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'en-US';
      speechSynthesis.speak(speech);
      return true;
    },
    playEffect
  };
  const engineView = engine.mount(rt);
  bot.onChange = () => {
    if (finished || disposed) return;
    sync();
    if (engineView.shouldEnd?.()) results();
  };
  function beginTurn() {
    const q = session.question;
    if (turnId === q.id) return;
    turnId = q.id;
    seconds = { easy: 60, medium: 45, hard: 35, advanced: 35 }[config.difficulty] || 60;
    botMessage = identities[game.slug] + ' is thinking…';
    if (game.slug === 'balloon-pop-math-sprint') {
      function tick() {
        if (finished || disposed || turnId !== q.id || session.phase === 'animating') return;
        seconds = Math.max(0, seconds - 1);
        sync();
        if (seconds) timerId = clock.schedule(1000, tick);
      }
      timerId = clock.schedule(1000, tick);
    }
    bot.challenge(q.id, (decision) => {
      if (finished || disposed) return {};
      botMessage = decision.correct
        ? 'Answered correctly and took a turn!'
        : 'Missed this challenge. Keep going!';
      const gain = engineView.botAction?.(decision) || { score: decision.correct ? 10 : 0 };
      botTile.classList.remove('bot-action-pulse');
      void botTile.offsetWidth;
      botTile.classList.add('bot-action-pulse');
      botMessage = gain.message || botMessage;
      return gain;
    });
  }
  function results() {
    root.dataset.roundActive = 'false';
    if (finished || disposed) return;
    finished = true;
    clock.reset();
    bot.dispose();
    botMessage = 'Match complete.';
    timerLabel.hidden = true;
    session.phase = 'complete';
    const result = session.result(),
      values = engineView.matchValues?.() || [playerScore, bot.score],
      outcome = winner(...values);
    const card = element('section', 'play-card results-card');
    card.setAttribute('aria-label', 'Match results');
    card.dataset.winner = outcome;
    const celebration = element('div', 'match-celebration', '🎉');
    celebration.setAttribute('aria-hidden', 'true');
    card.append(celebration);
    card.append(
      element(
        'h2',
        '',
        outcome === 'tie'
          ? 'It’s a tie!'
          : outcome === 'player'
            ? 'You win!'
            : identities[game.slug] + ' wins!'
      ),
      element('p', '', 'Every challenge helped you learn. Great effort!')
    );
    const stats = element('dl', 'result-stats');
    for (const [label, value] of [
      ['Your score', playerScore],
      ['Bot score', bot.score],
      ['Completed rounds', result.completed + ' / ' + result.total],
      ['Correct first try', result.firstTry],
      ['Retries', result.wrongAttempts],
      ...(engineView.resultDetails?.() || [])
    ]) {
      const tile = element('div');
      tile.append(element('dt', '', label), element('dd', '', String(value)));
      stats.append(tile);
    }
    const summary = window.QBPracticeResults.record({
      game: game.slug,
      difficulty: config.difficulty,
      playerScore,
      botScore: bot.score,
      winner: outcome,
      completed: result.completed,
      total: result.total
    });
    const saved = storeResult(summary);
    card.append(stats);
    window.QBPracticeResults.attachStatus(card, summary, accountOwner, saved);
    const actions = element('div', 'play-result-actions');
    actions.append(
      button(
        'Retry',
        () => {
          stop();
          startGame(root, game, selection, launch);
        },
        'qb-button qb-button--mint'
      )
    );
    const levels = game.settings.fields.find((f) => f.key === 'difficulty').options,
      at = levels.findIndex((o) => o.value === config.difficulty);
    if (at < levels.length - 1)
      actions.append(
        button(
          'Next Level',
          () => {
            stop();
            const next = structuredClone(launch);
            next.config.difficulty = levels[at + 1].value;
            next.config.mode = 'adventure';
            startGame(root, game, selection, next);
          },
          'qb-button qb-button--blue'
        )
      );
    actions.append(link('Exit', gameHref(null, selection), 'qb-button'));
    card.append(actions);
    area.replaceChildren(card);
    feedback.replaceChildren();
    tools.hidden = true;
    actions.querySelector('button').focus();
    progress.textContent = 'Match complete';
    sync();
    window.QBCorrectConfetti?.play();
  }
  function paint() {
    if (disposed || finished) return;
    if (session.phase === 'complete') {
      results();
      return;
    }
    const active = document.activeElement;
    const hadFocus = active === progress || area.contains(active) || feedback.contains(active);
    const answer = active?.textContent.trim();
    beginTurn();
    area.replaceChildren();
    engineView.render(area);
    feedback.replaceChildren(element('p', '', last));
    if (session.phase === 'question')
      feedback.append(button('Hear question', () => rt.speak(session.question.prompt)));
    if (session.phase === 'feedback')
      feedback.append(
        button(
          'Try again',
          () => {
            if (session.retry()) {
              last = 'You can do this!';
              paint();
            }
          },
          'qb-button qb-button--blue'
        )
      );
    sync();
    if (hadFocus) {
      const controls = [...area.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
      const retry = session.phase === 'feedback' ? feedback.querySelector('button') : null;
      const same = controls.find(control => answer && control.textContent.trim() === answer);
      (retry || same || controls[0] || progress).focus({ preventScroll: Boolean(same) });
    }
  }
  if (game.slug === 'balloon-pop-math-sprint') {
    let count = 3;
    const countdown = element('h2', '', 'Get ready · ' + count);
    area.replaceChildren(countdown);
    function step() {
      if (disposed) return;
      count--;
      if (count) {
        countdown.textContent = 'Get ready · ' + count;
        clock.schedule(1000, step);
      } else paint();
    }
    clock.schedule(1000, step);
  } else {
    try {
      paint();
    } catch (error) {
      clock.reset();
      bot.dispose();
      throw error;
    }
  }
  disposeCurrent();
  disposeCurrent = stop;
  const lifecycle = { signal: abort.signal };
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) stop();
    else {
      clock.pause();
      window.speechSynthesis?.cancel();
    }
  }, lifecycle);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && !session.paused && !finished) clock.resume();
  }, lifecycle);
  root.classList.remove('game-configuration', 'is-paused');
  root.classList.add('game-introduction', 'playing-game');
  root.dataset.game = game.slug;
  root.dataset.roundActive = 'true';
  root.replaceChildren(steps, heading, hud, scoreboard, wrap, feedback);
  root.scrollIntoView({ block: 'start', behavior: 'auto' });
  const title = heading.querySelector('h1');
  title.tabIndex = -1;
  title.focus({ preventScroll: true });
  return true;
}
