(() => {
  'use strict';
  const { Race, buildQuestions, TOTAL, FINISH } = RabbitRacing;
  const { MatchClock, MatchBot, storeResult } = QBCompetition;
  const art = RabbitRaceArt, fx = RabbitRaceSound;
  const root = document.querySelector('#rabbit-game'), screen = document.querySelector('#rr-screen');
  const dialog = document.querySelector('#rr-exit-dialog'), fullButton = document.querySelector('#rr-fullscreen');
  const params = new URLSearchParams(location.search);
  const selection = { name: params.get('questionSet') || '', id: params.get('questionSetId') || '' };
  const libraryParams = new URLSearchParams();
  if (selection.name) libraryParams.set('questionSet', selection.name);
  if (selection.id) libraryParams.set('questionSetId', selection.id);
  const library = '/02._qubix_explore_games_catalog/code.html' +
    (libraryParams.size ? '?' + libraryParams.toString() : '');
  const characters = [
    { id: 'clover', name: 'Clover', color: '#74cbb2', note: 'A bright-eyed forest explorer' },
    { id: 'poppy', name: 'Poppy', color: '#ff9e91', note: 'A cheerful adventure seeker' },
    { id: 'luna', name: 'Luna', color: '#b8a0eb', note: 'A curious, thoughtful racer' }
  ];
  const difficulties = [
    ['easy', 'Easy', 'Addition'],
    ['medium', 'Medium', 'Addition & subtraction'],
    ['hard', 'Hard', 'Multiplication']
  ];
  let selected = 'clover', level = 'easy', race = null, bot = null, clock = new MatchClock(),
    paused = false, movement = null, opponentMovement = null, shownOpponent = 0, botNote = '', accountOwner = null, currentWorld = null,
    loadedSet = null, loadError = '', loading = null;
  const hasSelection = Boolean(selection.name || selection.id);
  let useSelected = hasSelection;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.qbReducedMotion === 'true';
  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  function button(text, fn, cls = 'rr-primary') {
    const b = node('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', () => { fx.resume(); fn(); });
    return b;
  }
  function chosen() { return characters.find(c => c.id === selected) || characters[0]; }
  function heading(title, lead = '', phase = race?.phase || 'intro', world = 'forest') {
    root.dataset.phase = phase;
    root.classList.remove('rr-confirming');
    currentWorld = art.world(world);
    screen.replaceChildren(currentWorld);
    const header = node('header', 'rr-scene-heading');
    const eyebrow = node('p', 'rr-eyebrow', phase === 'setup' ? 'THE FOREST GARAGE' :
      ['question', 'feedback'].includes(phase) ? 'YOUR LEARNING PIT STOP' : 'QUBIX · MEADOW CIRCUIT');
    const h1 = node('h1', '', title);
    h1.tabIndex = -1;
    header.append(eyebrow, h1);
    if (phase !== 'intro') queueMicrotask(() => { if (h1.isConnected) h1.focus({ preventScroll: true }); });
    if (lead) header.append(node('p', 'rr-lead', lead));
    currentWorld.append(header);
    return currentWorld;
  }
  function cleanup() {

    clock.reset(); bot?.dispose(); movement?.cancel(); opponentMovement?.cancel();
    movement = opponentMovement = null;
    shownOpponent = 0;
    paused = false;
    root.classList.remove('rr-confirming');
    if (dialog.open) dialog.close();
  }
  function toolbar(active) {
    document.querySelector('#rr-exit').hidden = !active;
    pauseButton.hidden = restartButton.hidden = !active;
  }
  function intro() {
    cleanup(); race = null;
    const world = heading('Rabbit Racing', 'Big adventures. Little racers. A boost with every right answer.');
    const introRoad = node('div', 'rr-intro-road');
    introRoad.setAttribute('aria-hidden', 'true');
    const hero = node('div', 'rr-hero-car'); hero.append(art.car(chosen().id));
    const rival = node('div', 'rr-intro-rival'); rival.append(art.car('dash'));
    const badge = node('span', 'rr-rival-badge', 'DASH · YOUR RACING RIVAL'); rival.append(badge);
    const action = node('div', 'rr-intro-actions');
    action.append(button('Start Adventure', setup), node('p', '', 'Choose your rabbit · Solve challenges · Race Dash'));
    world.append(introRoad, rival, hero, action);
    toolbar(false);
  }
  // Uses the existing account client and RLS; the SDK loads only for an explicit set selection.
  async function selectedQuestions() {
    if (loadedSet) return loadedSet;
    if (!loading) loading = (async () => {
      let api = window.QBSupabase;
      if (!api) {
        if (!window.supabase) await import('/assets/vendor/supabase-2.118.0.js');
        await import('/assets/qubix-supabase.js');
        api = window.QBSupabase;
      }
      if (!api?.configured) throw Error('Saved question sets are unavailable. Choose local math practice or retry when connected.');
      return RabbitRaceQuestions.load(api, selection);
    })().then(result => { loadedSet = result; loadError = ''; return result; })
      .catch(error => { loadError = error.message || 'The question set could not be loaded.'; throw error; })
      .finally(() => { loading = null; });
    return loading;
  }
  function setup() {
    const world = heading('Choose your racing buddy', 'Pick a rabbit. Choose a challenge. Make this adventure yours.', 'setup', 'garage');
    toolbar(false);
    const options = node('div', 'rr-characters');
    options.setAttribute('role', 'group'); options.setAttribute('aria-label', 'Choose your rabbit');
    for (const c of characters) {
      const b = button('', () => {
        selected = c.id;
        options.querySelectorAll('button').forEach(n => {
          n.setAttribute('aria-pressed', String(n === b));
          n.querySelector('.rr-car').dataset.expression = n === b ? 'happy' : 'neutral';
        });
        fx.play('select');
      }, 'rr-character');
      b.style.setProperty('--accent', c.color);
      b.append(node('span', 'rr-character-check', '✓'), art.car(c.id), node('strong', '', c.name), node('small', '', c.note));
      b.setAttribute('aria-label', 'Choose ' + c.name);
      b.setAttribute('aria-pressed', String(c.id === selected));
      options.append(b);
    }
    const config = node('section', 'rr-garage-config');
    const label = node('h2', '', 'Choose your challenge');
    const levels = node('div', 'rr-difficulties');
    levels.setAttribute('role', 'group'); levels.setAttribute('aria-label', 'Difficulty');
    for (const [value, name, description] of difficulties) {
      const b = button('', () => {
        level = value;
        levels.querySelectorAll('button').forEach(n => n.setAttribute('aria-pressed', String(n === b)));
        fx.play('select');
      }, 'rr-difficulty');
      b.append(node('strong', '', name), node('small', '', description));
      b.setAttribute('aria-label', name + ' · ' + description);
      b.setAttribute('aria-pressed', String(level === value));
      levels.append(b);
    }
    config.append(label, levels);
    const source = node('div', 'rr-question-source');
    const sourceStatus = node('p', '');
    sourceStatus.setAttribute('role', 'status');
    const startButton = button('Start Game', () => void start());
    if (hasSelection) {
      const selectLabel = node('label', '', 'Questions ');
      const select = node('select');
      select.setAttribute('aria-label', 'Question source');
      for (const [value, text] of [['selected', selection.name || 'Selected saved question set'], ['local', 'Local math practice']]) {
        const option = node('option', '', text); option.value = value; select.append(option);
      }
      select.value = useSelected ? 'selected' : 'local';
      selectLabel.append(select);
      const retry = button('Retry loading set', () => void refreshSource(), 'rr-secondary');
      async function refreshSource() {
        if (!currentWorld.contains(source)) return;
        useSelected = select.value === 'selected';
        levels.querySelectorAll('small').forEach((small, i) => {
          small.textContent = useSelected ? 'Dash pace: ' + difficulties[i][1].toLowerCase() : difficulties[i][2];
        });
        if (!useSelected) {
          startButton.disabled = false; retry.hidden = true;
          sourceStatus.textContent = 'Local math practice selected. Your library selection is preserved in the URL.';
          return;
        }
        startButton.disabled = true; retry.hidden = true;
        sourceStatus.textContent = 'Loading your saved questions…';
        try {
          const set = await selectedQuestions();
          if (currentWorld.contains(source) && select.value === 'selected') {
            sourceStatus.textContent = set.title + ' · 30 text questions · difficulty controls Dash’s pace.';
            startButton.disabled = false;
          }
        } catch {
          if (currentWorld.contains(source) && select.value === 'selected') {
            sourceStatus.textContent = loadError; retry.hidden = false;
          }
        }
      }
      select.onchange = () => void refreshSource();
      source.append(selectLabel, sourceStatus, retry);
      queueMicrotask(() => void refreshSource());
    } else source.append(node('p', '', 'Local math practice · Up to 30 questions · No answer timer'));
    config.append(source, startButton, node('p', 'rr-garage-rules', 'First to 2,000 m wins. Right first try: +100 m. After a retry: +70 m.'),
      node('p', 'rr-mode-note', 'You vs Dash · Online player vs player is coming soon.'));
    world.append(options, config);
  }
  function start() {
    if (useSelected && !loadedSet) return;
    cleanup();
    accountOwner = QBPracticeResults.sessionOwner();
    race = new Race(useSelected ? loadedSet.questions : buildQuestions(level));
    clock = new MatchClock(); bot = new MatchBot({ level, clock }); race.start(selected);
    botNote = 'Both rabbits are ready.';
    bot.onChange = () => { sync(); if (race.phase === 'finished') showResults(); };
    toolbar(true);
    renderTrack('Get ready', 'First to 2,000 metres. Your next boost begins with a right answer.');
    const countdown = node('div', 'rr-countdown', '3');
    countdown.setAttribute('role', 'status'); countdown.setAttribute('aria-live', 'assertive');
    currentWorld.append(countdown);
    let count = 3;
    fx.play('tick');
    function next() {
      count--;
      countdown.textContent = count > 0 ? String(count) : 'GO!';
      if (!reduced()) countdown.animate([{ transform: 'translate(-50%, -50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' });
      fx.play(count > 0 ? 'tick' : 'go');
      if (count > 0) clock.schedule(1000, next);
      else clock.schedule(650, openQuestion);
    }
    clock.schedule(1000, next);
  }
  function position(distance) {
    const part = Math.min(1, Math.max(0, distance / FINISH));
    return 'calc(' + part * 100 + '% - var(--rr-vehicle-width) * ' + part + ')';
  }
  function hud() {
    const h = node('div', 'rr-hud');
    h.append(node('span', '', 'Checkpoint ' + Math.min(race.completed + 1, TOTAL) + ' / ' + TOTAL),
      node('strong', 'rr-score', race.score + ' points'), node('span', '', level + ' · You vs Dash'));
    const scores = node('div', 'rr-competitors');
    for (const [key, name] of [['player', chosen().name + ' · You'], ['opponent', 'Dash · Rabbit Driver Bot']]) {
      const item = node('div', 'rr-scorecard rr-scorecard-' + key);
      item.append(node('strong', '', name), node('span', 'rr-distance'), node('span', 'rr-points'));
      const meter = node('progress'); meter.max = FINISH; meter.value = 0;
      meter.setAttribute('aria-label', name + ' distance'); item.append(meter); scores.append(item);
    }
    currentWorld.append(h, scores);
    const status = node('p', 'rr-bot-status', botNote);
    status.setAttribute('role', 'status'); currentWorld.append(status);
    sync();
  }
  function sync() {
    if (!race) return;
    const data = { player: [race.player, race.score], opponent: [race.opponent, bot?.score || 0] };
    for (const [key, [distance, points]] of Object.entries(data)) {
      const score = screen.querySelector('.rr-scorecard-' + key);
      if (score) {
        score.querySelector('.rr-distance').textContent = distance + ' / 2,000 m';
        score.querySelector('.rr-points').textContent = points + ' points';
        score.querySelector('progress').value = distance;
      }
    }
    const hudScore = screen.querySelector('.rr-score');
    if (hudScore) hudScore.textContent = race.score + ' points';
    const status = screen.querySelector('.rr-bot-status');
    if (status) status.textContent = botNote;
    const enemy = screen.querySelector('[data-racer="opponent"]');
    if (enemy && shownOpponent !== race.opponent) {
      const from = shownOpponent;
      shownOpponent = race.opponent;
      opponentMovement?.cancel();
      opponentMovement = null;
      enemy.style.left = position(shownOpponent);
      enemy.dataset.distance = shownOpponent;
      if (!reduced() && enemy.animate) {
        enemy.classList.add('is-moving');
        const animation = enemy.animate(
          [{ left: position(from) }, { left: position(shownOpponent) }],
          { duration: 900, easing: 'cubic-bezier(.25,.6,.35,1)' }
        );
        opponentMovement = animation;
        animation.finished.then(() => {
          if (opponentMovement !== animation) return;
          enemy.classList.remove('is-moving');
          opponentMovement = null;
        }, () => {});
      }
    }
    const label = screen.querySelector('.rr-lane-opponent .rr-lane-label span');
    if (label) label.textContent = race.opponent + ' m';
  }
  function lane(name, character, distance, kind) {
    const section = node('section', 'rr-lane rr-lane-' + kind), label = node('div', 'rr-lane-label');
    label.append(node('strong', '', name), node('span', '', distance + ' m'));
    const roadway = node('div', 'rr-roadway'), vehicle = node('div', 'rr-vehicle');
    vehicle.dataset.racer = kind; vehicle.dataset.distance = distance;
    vehicle.style.left = position(distance); vehicle.append(art.car(character));
    roadway.append(vehicle); section.append(label, roadway); return section;
  }
  function renderTrack(title, copy, before = race.player) {
    const world = heading('Meadow Circuit', 'THE FOREST GRAND PRIX', race.phase);
    hud();
    const track = node('div', 'rr-track');
    const trackTop = node('div', 'rr-track-sky');
    trackTop.append(node('span', '', 'START'), node('span', '', 'FINISH · 2,000 m'));
    track.append(trackTop, lane(chosen().name + ' · You', chosen().id, before, 'player'),
      lane('Dash · Rabbit Driver Bot', 'dash', shownOpponent, 'opponent'), art.sprite('gate'));
    const status = node('section', 'rr-track-status');
    status.append(node('h2', '', title), node('p', '', copy));
    world.append(track, status);
    sync();
    return status;
  }
  function openQuestion() {
    if (paused || !race.openQuestion()) return;
    const index = race.completed, q = race.questions[index];
    botNote = 'Dash is thinking…';
    bot.challenge(index, d => {
      const moved = race.botMove(index, d.correct);
      botNote = d.correct ? 'Dash answered correctly and accelerated!' : 'Dash missed this checkpoint challenge.';
      return { score: moved && d.correct ? 100 : 0 };
    });
    const world = heading('Solve the next challenge', 'Take your time. Every answer is a chance to learn.', 'question');
    hud();
    const layout = node('div', 'rr-challenge-layout');
    const buddy = node('aside', 'rr-challenge-buddy');
    buddy.append(art.car(chosen().id), node('strong', '', chosen().name + ' is cheering you on!'),
      node('p', '', 'Get it right to unlock your next boost.'));
    const panel = node('section', 'rr-panel rr-question'), problem = node('h2', 'rr-problem', q.prompt),
      choices = node('div', 'rr-answers'), feedback = node('p', 'rr-feedback', 'Choose the right answer to race ahead.');
    feedback.setAttribute('role', 'status');
    panel.append(node('p', 'rr-question-number', 'CHALLENGE ' + (index + 1)));
    if (useSelected) {
      const title = node('p', 'rr-set-title', loadedSet.title); panel.append(title);
      if (loadedSet.language) panel.lang = loadedSet.language;
    }
    panel.append(problem);
    if (q.instructions) panel.append(node('p', 'rr-instructions', q.instructions));
    q.options.forEach((answer, i) => {
      const b = button('', () => submit(answer, b), 'rr-answer');
      b.append(node('span', 'rr-letter', String.fromCharCode(65 + i)), node('span', '', answer));
      b.setAttribute('aria-label', String.fromCharCode(65 + i) + ' · ' + answer);
      choices.append(b);
    });
    panel.append(choices, feedback); layout.append(buddy, panel); world.append(layout);
  }
  function expression(value) {
    screen.querySelectorAll('.rr-car[data-rabbit="' + selected + '"]').forEach(n => { n.dataset.expression = value; });
  }
  function submit(value, b) {
    if (paused) return;
    const result = race.submit(value);
    if (!result) return;
    const feedback = screen.querySelector('.rr-feedback');
    if (!result.correct) {
      screen.querySelectorAll('.rr-answers button').forEach(n => { n.disabled = true; });
      b.classList.add('is-incorrect'); b.setAttribute('aria-label', b.getAttribute('aria-label') + ' · Incorrect');
      expression('supportive'); fx.play('wrong');
      feedback.textContent = 'Good try! Dash gets this checkpoint. Your rabbit stays in place.';
      root.dataset.phase = 'feedback';
      bot.after(race.completed, () => {
        if (race.phase === 'finished') { showResults(); return; }
        race.miss();
        if (race.phase === 'finished') { showResults(); return; }
        feedback.textContent = 'Checkpoint complete. Loading the next challenge…';
        clock.schedule(700, openQuestion);
      });
      return;
    }
    root.dataset.phase = 'feedback';
    screen.querySelectorAll('.rr-answers button').forEach(n => { n.disabled = true; });
    b.classList.add('is-correct'); b.setAttribute('aria-label', b.getAttribute('aria-label') + ' · Correct');
    expression('happy'); fx.play('correct'); sync();
    feedback.textContent = 'Great job! Your ' + result.boost + ' m boost is ready.' +
      (race.questions[race.completed].explanation ? ' ' + race.questions[race.completed].explanation : '');
    clock.schedule(2000, animateRace);
  }
  function animateRace() {
    const result = race.beginRace();
    if (!result) return;
    const status = renderTrack('Rabbit boost!', 'You accelerated ' + result.boost + ' metres.', result.beforePlayer),
      vehicle = screen.querySelector('[data-racer="player"]');
    vehicle.classList.add('is-moving'); fx.play('boost');
    if (!reduced() && vehicle.animate)
      movement = vehicle.animate([{ left: position(result.beforePlayer) }, { left: position(race.player) }],
        { duration: 900, easing: 'cubic-bezier(.25,.6,.35,1)', fill: 'both' });
    clock.schedule(reduced() ? 0 : 950, () => {
      if (!race.finishRace()) return;
      vehicle.style.left = position(race.player); vehicle.classList.remove('is-moving');
      movement?.cancel(); movement = null;
      screen.querySelector('.rr-lane-player .rr-lane-label span').textContent = race.player + ' m';
      root.dataset.phase = race.phase;
      if (race.phase === 'finished') { showResults(); return; }
      status.append(node('p', '', 'Waiting for Dash to finish this turn…'));
      bot.after(race.completed - 1, () => {
        if (race.phase === 'finished') { showResults(); return; }
        status.replaceChildren(node('h2', '', 'Checkpoint complete'), node('p', '', 'Loading the next challenge…'));
        sync();
        clock.schedule(700, openQuestion);
      });
    });
  }
  function showResults() {
    if (!race.showResults()) return;
    clock.reset(); bot.dispose(); movement?.cancel(); opponentMovement?.cancel();
    movement = opponentMovement = null;
    const r = race.result(), outcome = r.winner === 'opponent' ? 'bot' : r.winner;
    const world = heading(outcome === 'tie' ? 'A racing tie!' : outcome === 'player' ? 'You win!' : 'Dash wins this race!',
      'Every question helped you learn. Great racing!');
    const panel = node('section', 'rr-panel rr-result-panel'), stats = node('dl', 'rr-results');
    const racer = art.car(chosen().id, 'happy'); racer.classList.add('rr-result-car'); world.append(racer);
    for (const [label, value] of [['Your distance', r.player + ' m'], ['Dash distance', r.opponent + ' m'],
      ['Your points', r.score], ['Dash points', bot.score], ['Completed checkpoints', r.completed + ' / ' + TOTAL], ['Retries', r.incorrect]]) {
      const item = node('div'); item.append(node('dt', '', label), node('dd', '', String(value))); stats.append(item);
    }
    const summary = QBPracticeResults.record({ game: 'rabbit-racing', difficulty: level, playerScore: r.score,
      botScore: bot.score, winner: outcome, completed: r.completed, total: TOTAL });
    const locallySaved = storeResult(summary), actions = node('div', 'rr-actions');
    actions.append(button('Retry', () => void start()), button('Exit', () => location.assign(library), 'rr-secondary'));
    const at = difficulties.findIndex(d => d[0] === level);
    if (at < 2) actions.append(button('Next Level', () => { level = difficulties[at + 1][0]; void start(); }));
    panel.append(node('h2', '', 'Race results'), stats);
    QBPracticeResults.attachStatus(panel, summary, accountOwner, locallySaved);
    panel.append(actions); world.append(panel); toolbar(false); fx.play('finish');
  }
  function pauseGame(exit = false) {
    if (!race || ['intro', 'results'].includes(race.phase) || paused) return;
    paused = true; clock.pause(); movement?.pause(); opponentMovement?.pause(); fx.pause();
    document.querySelector('#rr-exit-title').textContent = exit ? 'Leave this race?' : 'Race paused';
    document.querySelector('#rr-exit-copy').textContent = 'Both rabbits are paused. Resume to continue from the same position.';
    document.querySelector('#rr-keep').textContent = 'Resume';
    dialog.showModal(); root.classList.add('rr-confirming');
  }
  function resume() {
    if (!paused) return;
    paused = false; dialog.close(); root.classList.remove('rr-confirming');
    clock.resume(); movement?.play(); opponentMovement?.play(); fx.resume();
  }
  const pauseButton = button('Pause', () => pauseGame(), ''), restartButton = button('Restart', () => void start(), '');
  document.querySelector('.rr-toolbar>div').append(pauseButton, restartButton);
  document.querySelector('#rr-exit').onclick = () => pauseGame(true);
  document.querySelector('#rr-keep').onclick = resume;
  document.querySelector('#rr-leave').onclick = () => { cleanup(); delete root.dataset.phase; location.assign(library); };
  dialog.addEventListener('cancel', e => { e.preventDefault(); resume(); });
  const audio = document.querySelector('#rr-sound');
  function audioLabel() {
    audio.textContent = fx.supported ? fx.isEnabled() ? 'Sound on' : 'Sound off' : 'Sound unavailable';
    audio.setAttribute('aria-pressed', String(fx.supported && fx.isEnabled())); audio.disabled = !fx.supported;
  }
  audio.onclick = () => { fx.setEnabled(!fx.isEnabled()); audioLabel(); if (fx.isEnabled()) fx.play('select'); };
  audioLabel();
  function fullscreenLabel() {
    const expanded = document.fullscreenElement === root || root.classList.contains('rr-expanded');
    fullButton.textContent = expanded ? 'Normal screen' : 'Full screen';
    fullButton.setAttribute('aria-pressed', String(expanded));
    document.querySelector('#rr-view-status').textContent = expanded ? 'Full-screen view' : 'Normal view';
  }
  fullButton.onclick = async () => {
    if (document.fullscreenElement === root) await document.exitFullscreen();
    else if (root.classList.contains('rr-expanded')) root.classList.remove('rr-expanded');
    else {
      try { await root.requestFullscreen(); }
      catch { root.classList.add('rr-expanded'); }
    }
    fullscreenLabel();
  };
  document.addEventListener('fullscreenchange', fullscreenLabel);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !dialog.open && root.classList.contains('rr-expanded')) {
      root.classList.remove('rr-expanded'); fullscreenLabel(); fullButton.focus();
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
  window.addEventListener('pagehide', () => { cleanup(); fx.pause(); });
  window.addEventListener('pageshow', event => { if (event.persisted) intro(); });
  document.querySelector('#rr-source').textContent = 'Practice with Dash · Progress saves on this device. Sign in to save to your account.';
  intro();
})();
