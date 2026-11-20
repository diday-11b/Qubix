(() => {
  'use strict';
  const { Race, buildQuestions, TOTAL, FINISH } = RabbitRacing;
  const { MatchClock, MatchBot, storeResult } = QBCompetition;
  const root = document.querySelector('#rabbit-game'),
    screen = document.querySelector('#rr-screen');
  const dialog = document.querySelector('#rr-exit-dialog'),
    fullButton = document.querySelector('#rr-fullscreen');
  const selection = new URLSearchParams(location.search).get('questionSet');
  const library =
    '/07._qbix_game_library_arena_selection/code.html' +
    (selection ? '?' + new URLSearchParams({ questionSet: selection }) : '');
  const characters = [
    { id: 'clover', name: 'Clover', color: '#74cbb2' },
    { id: 'poppy', name: 'Poppy', color: '#ff9e91' },
    { id: 'luna', name: 'Luna', color: '#b8a0eb' }
  ];
  let selected = 'clover',
    level = 'easy',
    race = null,
    bot = null,
    clock = new MatchClock(),
    sound = true,
    paused = false,
    movement = null,
    botNote = '',
    accountOwner = null;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(text, fn, cls = 'rr-primary') {
    const b = node('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function chosen() {
    return characters.find((c) => c.id === selected) || characters[0];
  }
  function car(color) {
    return `<svg viewBox="0 0 180 135" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="#273e50" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="76" cy="28" rx="10" ry="24" fill="#fff7e9" transform="rotate(-10 76 28)"/><ellipse cx="102" cy="28" rx="10" ry="24" fill="#fff7e9" transform="rotate(9 102 28)"/><path d="M75 12v25m28-24-2 24" stroke="#f8b2b0" stroke-width="5"/><ellipse cx="90" cy="55" rx="30" ry="27" fill="#fff7e9"/><path d="M62 51q26-35 54 0" fill="${color}"/><circle cx="80" cy="57" r="2" fill="#273e50"/><circle cx="101" cy="57" r="2" fill="#273e50"/><path d="m86 66 4 3 4-3m-10 8q6 5 12 0" fill="none"/><path d="M28 84q4-16 28-16h63l26 19 15 4v22H24Z" fill="${color}"/><path d="M55 78h53l17 15H45Z" fill="#d9f5ff"/><path d="M22 98h137" fill="none"/><circle cx="52" cy="111" r="17" fill="#273e50"/><circle cx="132" cy="111" r="17" fill="#273e50"/><circle cx="52" cy="111" r="7" fill="#fff7e9"/><circle cx="132" cy="111" r="7" fill="#fff7e9"/><path d="M145 94h12" stroke="#fff4a2" stroke-width="6"/></g></svg>`;
  }

  function heading(title, lead = '') {
    root.dataset.phase = race?.phase || 'intro';
    screen.replaceChildren(node('h1', '', title));
    if (lead) screen.append(node('p', 'rr-lead', lead));
  }
  function cleanup() {
    clock.reset();
    bot?.dispose();
    movement?.cancel();
    movement = null;
    window.speechSynthesis?.cancel();
    paused = false;
    if (dialog.open) dialog.close();
  }
  function intro() {
    cleanup();
    race = null;
    heading('Rabbit Racing', 'A rabbit driver race against Dash · no account required.');
    const art = node('div', 'rr-intro-art');
    art.innerHTML =
      '<div class="rr-intro-road"></div><div class="rr-intro-car">' +
      car(chosen().color) +
      '</div>';
    screen.append(art, button('Start Adventure', setup));
    document.querySelector('#rr-exit').hidden = true;
    pauseButton.hidden = restartButton.hidden = true;
  }
  function setup() {
    heading(
      'Choose your rabbit and difficulty',
      'First to 2,000 metres wins. Answer correctly for a boost; retries give a smaller boost. Dash answers independently.'
    );
    const options = node('div', 'rr-characters');
    for (const c of characters) {
      const b = button('', () => {
        selected = c.id;
        options
          .querySelectorAll('button')
          .forEach((n) => n.setAttribute('aria-pressed', String(n === b)));
      });
      b.innerHTML = car(c.color);
      b.append(node('strong', '', c.name));
      b.setAttribute('aria-pressed', String(c.id === selected));
      options.append(b);
    }
    const panel = node('section', 'rr-panel'),
      label = node('label', '', 'Difficulty'),
      select = node('select');
    select.setAttribute('aria-label', 'Difficulty');
    for (const [value, text] of [
      ['easy', 'Easy · addition'],
      ['medium', 'Medium · addition and subtraction'],
      ['hard', 'Hard · multiplication']
    ]) {
      const o = node('option', '', text);
      o.value = value;
      select.append(o);
    }
    select.value = level;
    select.onchange = () => {
      level = select.value;
    };
    label.append(select);
    const unavailable = button('Player vs Player · Coming Soon', () => {}, 'rr-secondary');
    unavailable.disabled = true;
    panel.append(
      options,
      label,
      node(
        'p',
        '',
        'Competitor: Dash the Rabbit Driver Bot. Up to 30 questions; no answer time limit.'
      ),
      unavailable,
      button('Start Game', start)
    );
    screen.append(panel);
  }
  function start() {
    cleanup();
    accountOwner = QBPracticeResults.sessionOwner();
    race = new Race(buildQuestions(level));
    clock = new MatchClock();
    bot = new MatchBot({ level, clock });
    race.start(selected);
    bot.onChange = () => {
      sync();
      if (race.phase === 'finished') showResults();
    };
    document.querySelector('#rr-exit').hidden = false;
    pauseButton.hidden = restartButton.hidden = false;
    let count = 3;
    renderTrack('Get ready · ' + count, 'Both rabbit drivers are ready.');
    function countdown() {
      if (--count) {
        screen.querySelector('.rr-track-status h2').textContent = 'Get ready · ' + count;
        clock.schedule(1000, countdown);
      } else openQuestion();
    }
    clock.schedule(1000, countdown);
  }
  function position(distance) {
    const part = distance / FINISH;
    return 'calc(' + part * 100 + '% - var(--rr-vehicle-width) * ' + part + ')';
  }
  function hud() {
    const h = node('div', 'rr-hud');
    h.append(
      node('span', '', Math.min(race.completed + 1, TOTAL) + ' / ' + TOTAL + ' checkpoints'),
      node('strong', 'rr-score', race.score + ' points'),
      node('span', 'rr-bot-status', botNote)
    );
    const scores = node('p', 'rr-competitors');
    scores.setAttribute('aria-live', 'polite');
    screen.append(h, scores);
    sync();
  }
  function sync() {
    const scores = screen.querySelector('.rr-competitors');
    if (scores)
      scores.textContent =
        chosen().name +
        ' · You: ' +
        race.player +
        ' m, ' +
        race.score +
        ' points | Dash · Rabbit Driver Bot: ' +
        race.opponent +
        ' m, ' +
        (bot?.score || 0) +
        ' points';
    const status = screen.querySelector('.rr-bot-status');
    if (status) status.textContent = botNote;
    const enemy = screen.querySelector('[data-racer="opponent"]');
    if (enemy) enemy.style.left = position(race.opponent);
    const label = screen.querySelector('.rr-lane-opponent .rr-lane-label span');
    if (label) label.textContent = race.opponent + ' m';
  }
  function lane(name, color, distance, kind) {
    const section = node('section', 'rr-lane rr-lane-' + kind),
      label = node('div', 'rr-lane-label');
    label.append(node('strong', '', name), node('span', '', distance + ' m'));
    const roadway = node('div', 'rr-roadway'),
      vehicle = node('div', 'rr-vehicle');
    vehicle.dataset.racer = kind;
    vehicle.style.left = position(distance);
    vehicle.innerHTML = car(color);
    roadway.append(vehicle);
    section.append(label, roadway);
    return section;
  }
  function renderTrack(title, copy, before = race.player) {
    heading('Rabbit Racing');
    hud();
    const track = node('div', 'rr-track');
    track.innerHTML =
      '<div class="rr-track-sky"><span>MEADOW CIRCUIT</span><span>FINISH · 2,000 m ⚑</span></div>';
    track.append(
      lane(chosen().name + ' · You', chosen().color, before, 'player'),
      lane('Dash · Rabbit Driver Bot', '#ffd36f', race.opponent, 'opponent')
    );
    const status = node('section', 'rr-panel rr-track-status');
    status.append(node('h2', '', title), node('p', '', copy));
    screen.append(track, status);
    return status;
  }
  function openQuestion() {
    if (paused || !race.openQuestion()) return;
    const index = race.completed,
      q = race.questions[index];
    botNote = 'Dash is thinking…';
    bot.challenge(index, (d) => {
      const moved = race.botMove(index, d.correct);
      botNote = d.correct
        ? 'Dash answered correctly and accelerated!'
        : 'Dash missed this checkpoint challenge.';
      return { score: moved && d.correct ? 100 : 0 };
    });
    heading('Solve the next challenge', 'A correct answer unlocks your racing boost.');
    hud();
    const panel = node('section', 'rr-panel rr-question'),
      problem = node('h2', 'rr-problem', q.prompt),
      choices = node('div', 'rr-answers'),
      feedback = node('p', 'rr-feedback');
    feedback.setAttribute('role', 'status');
    q.options.forEach((answer, i) => {
      const b = button('', () => submit(answer, b), '');
      b.append(node('span', 'rr-letter', String.fromCharCode(65 + i)), node('span', '', answer));
      b.setAttribute('aria-label', String.fromCharCode(65 + i) + ' · ' + answer);
      choices.append(b);
    });
    panel.append(problem, choices, feedback);
    screen.append(panel);
    if (sound && window.RabbitRaceVoice) RabbitRaceVoice.speakQuestion(q.prompt);
  }
  function submit(value, b) {
    if (paused) return;
    const result = race.submit(value);
    if (!result) return;
    window.speechSynthesis?.cancel();
    const feedback = screen.querySelector('.rr-feedback');
    if (!result.correct) {
      b.classList.add('is-incorrect');
      b.disabled = true;
      feedback.textContent =
        'Good try! Choose another answer. Your rabbit stays at this checkpoint.';
      return;
    }
    screen.querySelectorAll('.rr-answers button').forEach((n) => (n.disabled = true));
    b.classList.add('is-correct');
    feedback.textContent =
      'Correct! +' + result.boost + ' points. Your rabbit is ready to accelerate.';
    clock.schedule(reduced() ? 0 : 900, animateRace);
  }
  function animateRace() {
    const result = race.beginRace();
    if (!result) return;
    const status = renderTrack(
        'Rabbit boost!',
        'You accelerated ' + result.boost + ' metres.',
        result.beforePlayer
      ),
      vehicle = screen.querySelector('[data-racer="player"]');
    if (!reduced() && vehicle.animate)
      movement = vehicle.animate(
        [{ left: position(result.beforePlayer) }, { left: position(race.player) }],
        { duration: 900, easing: 'ease-in-out', fill: 'both' }
      );
    clock.schedule(reduced() ? 0 : 950, () => {
      if (!race.finishRace()) return;
      vehicle.style.left = position(race.player);
      movement?.cancel();
      movement = null;
      if (race.phase === 'finished') {
        showResults();
        return;
      }
      status.append(node('p', '', 'Waiting for Dash to finish this turn…'));
      bot.after(race.completed - 1, () => {
        if (race.phase === 'finished') {
          showResults();
          return;
        }
        status.replaceChildren(
          node('h2', '', 'Checkpoint complete'),
          button('Next checkpoint', openQuestion)
        );
        sync();
      });
    });
  }
  function showResults() {
    if (!race.showResults()) return;
    clock.reset();
    bot.dispose();
    const r = race.result(),
      outcome = r.winner === 'opponent' ? 'bot' : r.winner;
    heading(
      outcome === 'tie'
        ? 'A racing tie!'
        : outcome === 'player'
          ? 'You win!'
          : 'Dash wins this race!',
      'Every question helped you learn. Great racing!'
    );
    const panel = node('section', 'rr-panel'),
      stats = node('dl', 'rr-results');
    for (const [label, value] of [
      ['Your distance', r.player + ' m'],
      ['Dash distance', r.opponent + ' m'],
      ['Your points', r.score],
      ['Dash points', bot.score],
      ['Completed checkpoints', r.completed + ' / ' + TOTAL],
      ['Retries', r.incorrect]
    ]) {
      const item = node('div');
      item.append(node('dt', '', label), node('dd', '', String(value)));
      stats.append(item);
    }
    const summary = QBPracticeResults.record({
      game: 'rabbit-racing',
      difficulty: level,
      playerScore: r.score,
      botScore: bot.score,
      winner: outcome,
      completed: r.completed,
      total: TOTAL
    });
    const locallySaved = storeResult(summary);
    const actions = node('div', 'rr-actions');
    actions.append(
      button('Retry', start),
      button('Exit', () => location.assign(library), 'rr-secondary')
    );
    const levels = ['easy', 'medium', 'hard'],
      at = levels.indexOf(level);
    if (at < 2)
      actions.append(
        button('Next Level', () => {
          level = levels[at + 1];
          start();
        })
      );
    panel.append(node('h2', '', 'Race results'), stats);
    QBPracticeResults.attachStatus(panel, summary, accountOwner, locallySaved);
    panel.append(actions);
    screen.append(panel);
    pauseButton.hidden = restartButton.hidden = true;
    document.querySelector('#rr-exit').hidden = true;
  }
  function pauseGame(exit = false) {
    if (!race || ['intro', 'results'].includes(race.phase) || paused) return;
    paused = true;
    clock.pause();
    movement?.pause();
    window.speechSynthesis?.cancel();
    document.querySelector('#rr-exit-title').textContent = exit
      ? 'Leave this race?'
      : 'Race paused';
    document.querySelector('#rr-exit-copy').textContent =
      'Both rabbits are paused. Resume to continue from the same position.';
    document.querySelector('#rr-keep').textContent = 'Resume';
    dialog.showModal();
    root.classList.add('rr-confirming');
  }
  function resume() {
    if (!paused) return;
    paused = false;
    dialog.close();
    clock.resume();
    movement?.play();
    root.classList.remove('rr-confirming');
  }
  const pauseButton = button('Pause', () => pauseGame(), ''),
    restartButton = button('Restart', start, '');
  document.querySelector('.rr-toolbar>div').append(pauseButton, restartButton);
  document.querySelector('#rr-exit').onclick = () => pauseGame(true);
  document.querySelector('#rr-keep').onclick = resume;
  document.querySelector('#rr-leave').onclick = () => {
    cleanup();
    location.assign(library);
  };
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault();
    resume();
  });
  const audio = document.querySelector('#rr-voice');
  audio.hidden = false;
  audio.textContent = 'Sound on';
  audio.onclick = () => {
    sound = !sound;
    audio.textContent = sound ? 'Sound on' : 'Sound off';
    audio.setAttribute('aria-pressed', String(sound));
    if (!sound) window.speechSynthesis?.cancel();
  };
  fullButton.onclick = async () => {
    if (document.fullscreenElement === root) await document.exitFullscreen();
    else {
      try {
        await root.requestFullscreen();
      } catch {
        root.classList.toggle('rr-expanded');
      }
    }
    fullButton.textContent =
      document.fullscreenElement === root || root.classList.contains('rr-expanded')
        ? 'Normal screen'
        : 'Full screen';
  };
  window.addEventListener('pagehide', cleanup);
  document.querySelector('#rr-source').textContent =
    'Local difficulty-based practice. Bot results are simulated each checkpoint. Practice results stay on this device.';
  intro();
})();
