/* Alien Spelling Shuttle: presentation controller. Question and bot rules stay shared. */
const root = document.querySelector('#alien-game');
const screen = document.querySelector('#mission-screen');
const dialog = document.querySelector('#mission-dialog');
const clock = new AlienMissionClock();
const {build, Round, categories} = AlienSpellingMission;
const levels = [
  ['easy', 'Space Rookie', 'Three-letter words', 'PLANET'],
  ['medium', 'Star Explorer', 'Four- and five-letter words', 'ROCKET'],
  ['hard', 'Galaxy Master', 'Six letters or more', 'GALAXY']
];
const categoryArt = {'Animals':'CAT', 'Fruits':'STRAWBERRY', 'Space':'PLANET', 'Everyday Objects':'BOOK'};
const selection = new URLSearchParams(location.search).get('questionSet');
const back = document.querySelector('#mission-back');
if (selection) back.search = new URLSearchParams({questionSet:selection});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let level = null, category = null, round, motion, audio, resumeTarget, bot = null,
  playerPosition = 0, accountOwner = null, session = 0, sound = true, speechAvailable = true;
try { sound = localStorage.getItem('qubix-alien-sound') !== 'off'; } catch {}
const pause = document.querySelector('#mission-pause');
const restart = document.querySelector('#mission-restart');
const exitButton = document.querySelector('#mission-exit');
const soundButton = document.querySelector('#mission-sound');
const full = document.querySelector('#mission-full');
const home = '/01._qubix_public_homepage/code.html';

function element(tag, text = '', cls = '') {
  const node = document.createElement(tag); node.textContent = text; node.className = cls; return node;
}
function button(label, action, cls = '') {
  const node = element('button', label, cls); node.type = 'button'; node.addEventListener('click', action); return node;
}
function active() { return Boolean(round && round.phase !== 'results'); }
function view(title, state, eyebrow = 'Alien Spelling Shuttle') {
  root.dataset.view = state;
  screen.replaceChildren(element('p', eyebrow, 'as-eyebrow'));
  const heading = element('h1', title); heading.tabIndex = -1; screen.append(heading);
  pause.hidden = restart.hidden = !active();
  heading.focus({preventScroll:true});
}
function actions(onBack, onNext, label = 'Continue', enabled = true) {
  const bar = element('div', '', 'alien-buttons as-actions');
  if (onBack) bar.append(button('Back', onBack, 'alien-secondary'));
  if (onNext) { const next = button(label, onNext, 'alien-primary'); next.disabled = !enabled; bar.append(next); }
  return bar;
}
function stop() {
  session++; bot?.dispose(); clock.cancel(); motion?.cancel(); motion = null;
  if (dialog.open) dialog.close();
  clock.resume(); root.classList.remove('alien-paused');
  window.QBCorrectConfetti?.clear(); window.speechSynthesis?.cancel();
}
function sourceNote() {
  const text = selection
    ? 'This race uses the built-in spelling bank. Your linked question-set selection is retained, but its questions are not loaded by this game.'
    : 'Ten reviewed words from the built-in spelling bank. Take your time; there is no answer timer.';
  screen.append(element('p', text, 'as-source-note'));
}
function intro() {
  stop(); round = null; view('Little words. Galactic adventures.', 'intro', 'Qubix · Space spelling academy');
  const hero = element('div', '', 'as-intro');
  const copy = element('section', '', 'as-intro-copy');
  copy.append(element('p', 'Spell a word. Power your shuttle. Race an alien friend across the galaxy.', 'as-lead'),
    element('p', '10 spelling challenges · Helpful retries · An independent Alien Bot', 'as-tags'),
    actions(null, selectLevel, 'Play Game'));
  const art = element('div', '', 'as-hero-art'); art.append(AlienArt.ship(), AlienArt.sprite('pilot'));
  hero.append(copy, art); screen.append(hero); sourceNote();
}
function choiceCard(title, description, illustration, selected, choose, badge) {
  const card = button('', choose, 'as-choice' + (selected ? ' is-selected' : ''));
  card.setAttribute('aria-pressed', String(selected)); card.setAttribute('aria-label', title);
  card.append(element('span', selected ? '✓' : '', 'as-check'), illustration, element('strong', title),
    element('span', description, 'as-choice-description'));
  if (badge) card.append(element('span', badge, 'as-choice-badge'));
  return card;
}
function selectLevel() {
  stop(); round = null; view('Choose your level', 'level', '01 · Flight academy');
  screen.append(element('p', 'Every explorer starts somewhere. Find your next adventure.', 'as-lead'));
  const grid = element('div', '', 'mission-grid as-level-grid');
  levels.forEach(([,title,description,word], index) => {
    grid.append(choiceCard(title, description, AlienArt.word(word, true), level === index, () => {
      level = index;
      if (!categories(levels[level][0]).includes(category)) category = null;
      selectLevel(); screen.querySelectorAll('.as-choice')[index].focus();
    }, 'Level ' + (index + 1) + ' · ' + ['Easy','Medium','Hard'][index]));
  });
  screen.append(grid, actions(intro, selectCategory, 'Continue', level !== null));
}
function selectCategory() {
  if (level === null) return selectLevel();
  view(levels[level][1] + ' · Choose a category', 'category', '02 · Mission destination');
  screen.append(element('p', 'Choose a real word collection for your ten-challenge race.', 'as-lead'));
  const grid = element('div', '', 'mission-grid as-category-grid');
  const available = categories(levels[level][0]);
  available.forEach(name => grid.append(choiceCard(name, '10 spelling challenges', AlienArt.word(categoryArt[name], true), category === name, () => {
    category = name; selectCategory();
    screen.querySelectorAll('.as-choice')[available.indexOf(name)].focus();
  })));
  const guide = element('div', '', 'as-category-guide'); guide.append(grid, AlienArt.sprite('pilot'));
  screen.append(guide, actions(selectLevel, competitorSetup, 'Continue', available.includes(category))); sourceNote();
}
function competitorSetup() {
  if (level === null || !categories(levels[level][0]).includes(category)) return selectCategory();
  view('Race against Alien Bot', 'versus', '03 · Meet your flight crew');
  screen.append(element('p', 'Ten spelling challenges. Correct answers power your shuttle; a retry gives a smaller boost. Alien Bot answers its own simulated questions.', 'as-lead'));
  const versus = element('div', '', 'as-versus');
  for (const rival of [false, true]) {
    const side = element('section', '', 'as-competitor');
    side.append(AlienArt.ship(rival), element('h2', rival ? 'Alien Bot' : 'You · Alien Pilot'),
      element('p', rival ? 'Your independent space rival' : 'Your spelling powers the journey'));
    versus.append(side); if (!rival) versus.append(element('strong', 'VS', 'as-vs'));
  }
  screen.append(versus, element('p', '10 challenges · ' + category + ' · ' + levels[level][1], 'as-mission-summary'), actions(selectCategory, start, 'Start Race'));
}
function updateHud() {
  if (!round) return;
  const player = screen.querySelector('[data-progress="player"]');
  const rival = screen.querySelector('[data-progress="bot"]');
  if (player) player.textContent = round.score + ' points · ' + playerPosition.toFixed(1) + ' / 10';
  if (rival) rival.textContent = (bot?.score || 0) + ' points · ' + (bot?.progress || 0) + ' / 10';
  for (const [name,value] of [['player',playerPosition], ['bot',bot?.progress || 0]]) {
    const meter = screen.querySelector('[data-meter="' + name + '"]'); if (meter) meter.value = value;
  }
  const rivalShip = screen.querySelector('.as-race-lane.as-bot-lane .as-spacecraft');
  if (rivalShip) rivalShip.style.left = 3 + (bot?.progress || 0) * 6.8 + '%';
}
function hud() {
  const bar = element('div', '', 'mission-hud');
  for (const name of ['player', 'bot']) {
    const item = element('div', '', 'as-progress-card');
    const value = element('span'); value.dataset.progress = name;
    const meter = element('progress'); meter.max = 10; meter.dataset.meter = name;
    meter.setAttribute('aria-label', name === 'player' ? 'Your race progress' : 'Alien Bot race progress');
    item.append(element('strong', name === 'player' ? 'You · Alien Pilot' : 'Alien Bot'), value, meter); bar.append(item);
  }
  screen.append(bar); updateHud();
}
function stage(position, from = position, launching = false) {
  const scene = element('div', '', 'as-race-scene' + (launching ? ' as-launching' : from !== position ? ' as-boosting' : ''));
  scene.setAttribute('role', 'group'); scene.setAttribute('aria-label', 'Space race: your shuttle and Alien Bot');
  const stars = element('div', '', 'as-speed-stars'); stars.setAttribute('aria-hidden', 'true');
  const planet = element('div', '', 'as-distant-planet'); planet.append(AlienArt.prop('planet'));
  const asteroid = AlienArt.prop('asteroids'); asteroid.classList.add('as-asteroid');
  scene.append(AlienArt.prop('nebula'), stars, planet, asteroid, AlienArt.prop('gate'), AlienArt.prop('station'), AlienArt.prop('moon'));
  for (const rival of [false,true]) {
    const lane = element('section', '', 'as-race-lane' + (rival ? ' as-bot-lane' : ''));
    lane.setAttribute('aria-label', rival ? 'Alien Bot lane' : 'Your lane');
    lane.append(element('strong', rival ? 'Alien Bot' : 'You', 'as-lane-label'));
    const ship = AlienArt.ship(rival);
    ship.style.left = 3 + (rival ? bot?.progress || 0 : position) * 6.8 + '%'; lane.append(ship);
    scene.append(lane);
    if (!rival && position !== from && !reduced.matches) {
      motion = ship.animate([{left:3 + from * 6.8 + '%'}, {left:3 + position * 6.8 + '%'}], {duration:1100,easing:'cubic-bezier(.2,.7,.3,1)'});
    }
  }
  scene.append(element('span', 'FINISH', 'as-finish')); screen.append(scene); return scene;
}
function start() {
  if (active()) return;
  if (level === null || !categories(levels[level][0]).includes(category)) return selectCategory();
  let questions;
  try {
    questions = build(levels[level][0], category);
    if (questions.length !== 10 || !questions.every(q => AlienArt.hasWord(q.word))) throw new Error('This collection needs ten reviewed picture clues.');
  } catch (error) { screen.append(element('p', error.message, 'as-error')); return; }
  stop(); prepareAudio(); accountOwner = QBPracticeResults.sessionOwner();
  round = new Round(questions); playerPosition = 0;
  bot = new QBCompetition.MatchBot({level:levels[level][0]}); bot.onChange = updateHud;
  view('Ready for launch?', 'countdown', '04 · All engines ready'); hud(); const scene = stage(0, 0, true);
  const count = element('div', '3', 'as-countdown'); count.setAttribute('role','status'); scene.append(count);
  const current = session; let number = 3;
  tone([330]);
  function tick() {
    if (current !== session) return;
    number--; count.textContent = number > 0 ? String(number) : 'GO!'; tone([number ? 440 : 660]);
    if (number > 0) clock.schedule(1000, tick);
    else clock.schedule(650, () => { round.phase = 'ready'; openQuestion(); });
  }
  clock.schedule(1000, tick);
}
function openQuestion() {
  if (!round.open()) return;
  bot.challenge(round.completed, d => ({score:d.correct ? 10 : 0, progress:d.correct ? 1 : 0}));
  const q = round.questions[round.completed];
  view('What is the correct spelling?', 'question', 'Challenge ' + (round.completed + 1) + ' of 10 · ' + category); hud();
  const layout = element('div', '', 'as-challenge-layout');
  const buddy = element('aside', '', 'as-buddy'); buddy.append(AlienArt.sprite('pilot'), element('p', 'You have got this. Take a look, then choose!'));
  const card = element('section', '', 'alien-panel mission-question');
  const picture = AlienArt.word(q.word); picture.classList.add('mission-picture');
  const instruction = element('p', 'Look at the picture. Choose its spelling.', 'as-instruction');
  const choices = element('div', '', 'alien-answers'); choices.setAttribute('role','group'); choices.setAttribute('aria-label','Answer choices');
  q.choices.forEach((choice,index) => {
    const answer = button('', () => submit(choice, answer), 'mission-answer');
    answer.append(element('span', String.fromCharCode(65 + index), 'as-answer-key'), element('span',choice));
    choices.append(answer);
  });
  const feedback = element('p', 'Use A–D or 1–4, or tap an answer.', 'mission-feedback'); feedback.id = 'mission-feedback'; feedback.setAttribute('role','status');
  card.append(picture, instruction);
  if (speechAvailable && window.speechSynthesis && window.SpeechSynthesisUtterance) {
    const speaker = button('Hear the word', () => speak(q.word), 'alien-secondary'); speaker.id='mission-speaker'; speaker.disabled = !sound; card.append(speaker);
  }
  card.append(choices, feedback); layout.append(buddy,card); screen.append(layout);
}
function react(kind) {
  const buddy = screen.querySelector('.as-buddy'); if (!buddy) return;
  buddy.querySelector('.as-sprite')?.replaceWith(AlienArt.sprite(kind));
  buddy.querySelector('p').textContent = kind === 'happy' ? 'Wonderful spelling! Let’s fly!' : 'No rush. Look closely and try again.';
}
function submit(choice, selected) {
  if (dialog.open || !round) return;
  const result = round.answer(choice); if (!result) return;
  window.speechSynthesis?.cancel(); const feedback = screen.querySelector('#mission-feedback');
  if (!result.correct) {
    selected.classList.add('wrong'); selected.setAttribute('aria-invalid', 'true');
    feedback.textContent = 'Good try! Look at the picture and listen to the word. Try another spelling.';
    react('thoughtful'); tone([330]); return;
  }
  screen.querySelectorAll('.mission-answer').forEach(answer => { answer.disabled = true; });
  selected.classList.remove('wrong'); selected.removeAttribute('aria-invalid'); selected.classList.add('correct');
  feedback.textContent = 'Good job! +' + result.points + ' points · ' + (round.missed ? 'Retry boost ready' : 'Full boost ready');
  react('happy'); updateHud(); tone([523,659,784]); speak('Good job');
  window.QBCorrectConfetti?.play(); clock.schedule(2000, travel);
}
function travel() {
  window.QBCorrectConfetti?.clear(); if (!round.travel()) return;
  const before = playerPosition; playerPosition += round.missed ? 0.5 : 1;
  view(round.missed ? 'A little boost. A big step!' : 'Spelling power. Full boost!', 'race', 'Checkpoint ' + round.completed + ' of 10'); hud(); stage(playerPosition,before);
  screen.append(element('p', round.completed === 10 ? 'Crossing the final checkpoint…' : 'Flying to your next spelling challenge…', 'as-mission-summary'));
  clock.schedule(reduced.matches ? 250 : 1150, () => bot.after(round.completed - 1, round.completed === 10 ? results : openQuestion));
}
function results() {
  if (!round || round.phase === 'results') return;
  round.phase = 'results'; const outcome = QBCompetition.winner(round.score, bot.score); bot.dispose();
  const summary = QBPracticeResults.record({game:'alien-spelling',difficulty:levels[level][0],playerScore:round.score,botScore:bot.score,winner:outcome,completed:10,total:10});
  const locallySaved = QBCompetition.storeResult(summary);
  view(outcome === 'tie' ? 'A galactic tie!' : outcome === 'player' ? 'You win the space race!' : 'Alien Bot wins the space race!', 'results', 'Mission complete · You explored the galaxy');
  const heroes = element('div', '', 'as-result-heroes'); heroes.append(AlienArt.ship(), AlienArt.sprite(outcome === 'bot' ? 'thoughtful' : 'happy'), AlienArt.ship(true)); screen.append(heroes);
  const panel = element('section', '', 'alien-panel as-results-panel');
  const metrics = element('dl', '', 'as-result-stats');
  for (const [title,value] of [['Challenges','10 / 10'],['First try',round.firstTry],['Corrected',10-round.firstTry],['Your score',round.score+' / 100'],['Your progress',playerPosition.toFixed(1)+' / 10'],['Alien Bot',bot.score+' points · '+bot.progress+' / 10']]) {
    const metric = element('div'); metric.append(element('dt',title),element('dd',String(value))); metrics.append(metric);
  }
  panel.append(metrics,element('p','Every word was a new adventure. Keep exploring!', 'as-instruction'));
  QBPracticeResults.attachStatus(panel,summary,accountOwner,locallySaved);
  panel.append(actions(null,selectLevel,'Retry'),button('Exit',()=>leave(), 'alien-secondary'));
  screen.append(panel); window.QBCorrectConfetti?.play(); tone([523,659,784]);
}
function prepareAudio() {
  if (!sound) return;
  try { const Audio = window.AudioContext || window.webkitAudioContext; if (!Audio) return; audio ??= new Audio(); audio.resume().catch(()=>{}); } catch {}
}
function tone(notes) {
  if (!sound || audio?.state !== 'running') return;
  notes.forEach((note,index) => {
    const oscillator = audio.createOscillator(), volume = audio.createGain(), time = audio.currentTime + index * .09;
    oscillator.frequency.value = note; volume.gain.setValueAtTime(.06,time); volume.gain.exponentialRampToValueAtTime(.001,time+.2);
    oscillator.connect(volume).connect(audio.destination); oscillator.start(time); oscillator.stop(time+.2);
  });
}
function speak(word) {
  if (!sound || !speechAvailable || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    speechSynthesis.cancel(); const speech = new SpeechSynthesisUtterance(word.toLowerCase()); speech.lang='en-US'; speech.rate=.8; speechSynthesis.speak(speech);
  } catch {
    speechAvailable = false;
    const speaker = screen.querySelector('#mission-speaker');
    if (speaker) { speaker.disabled = true; speaker.textContent = 'Pronunciation unavailable'; }
  }
}
function syncSound() {
  soundButton.textContent = sound ? 'Sound on' : 'Sound off'; soundButton.setAttribute('aria-pressed',String(sound));
  const speaker = screen.querySelector('#mission-speaker'); if (speaker) speaker.disabled = !sound || !speechAvailable;
}
function toggleSound() {
  sound = !sound; try { localStorage.setItem('qubix-alien-sound',sound ? 'on' : 'off'); } catch {}
  syncSound(); if (sound) prepareAudio(); else { window.speechSynthesis?.cancel(); audio?.suspend().catch(()=>{}); }
}
function showPause() {
  if (!active() || dialog.open) return;
  resumeTarget = document.activeElement; clock.pause(); bot?.pause(); motion?.pause(); window.speechSynthesis?.cancel(); window.QBCorrectConfetti?.clear();
  audio?.suspend().catch(()=>{}); root.classList.add('alien-paused'); dialog.showModal(); pauseMenu();
}
function pauseMenu() {
  document.querySelector('#pause-title').textContent = 'Mission paused';
  document.querySelector('#pause-actions').replaceChildren(button('Resume',()=>dialog.close()),button('Restart',()=>confirmAction('Restart this race?',restartRace)),button('Exit Game',()=>confirmAction('Leave this race?',leave)));
}
function restartRace() { stop(); round = null; start(); }
function confirmAction(title,action) {
  document.querySelector('#pause-title').textContent = title;
  document.querySelector('#pause-actions').replaceChildren(button('Cancel',pauseMenu),button('Confirm',action));
}
function leave() { stop(); round=null; delete root.dataset.view; location.assign(home); }
dialog.addEventListener('close',()=> {
  root.classList.remove('alien-paused'); clock.resume(); bot?.resume(); motion?.play(); if(sound) prepareAudio(); resumeTarget?.focus();
});
pause.addEventListener('click',showPause);
restart.addEventListener('click',()=>{showPause();confirmAction('Restart this race?',restartRace);});
exitButton.addEventListener('click',()=>{if(active()){showPause();confirmAction('Leave this race?',leave);}else leave();});
back.addEventListener('click',event=> {
  if (!active() || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault(); showPause(); confirmAction('Leave this race?',leave);
});
soundButton.addEventListener('click',toggleSound);
function syncFull() {
  const expanded = document.fullscreenElement === root || root.classList.contains('mission-expanded');
  full.textContent = expanded ? 'Normal screen' : 'Full screen'; full.setAttribute('aria-pressed',String(expanded));
}
full.addEventListener('click',async()=> {
  try {
    if(document.fullscreenElement === root) await document.exitFullscreen();
    else if(root.classList.contains('mission-expanded')) root.classList.remove('mission-expanded');
    else if(root.requestFullscreen) await root.requestFullscreen();
    else root.classList.add('mission-expanded');
  } catch { root.classList.add('mission-expanded'); }
  syncFull();
});
document.addEventListener('fullscreenchange',syncFull);
document.addEventListener('keydown',event=> {
  if(event.key === 'Escape' && root.classList.contains('mission-expanded') && !dialog.open) {root.classList.remove('mission-expanded');syncFull();return;}
  if(event.altKey || event.ctrlKey || event.metaKey || event.repeat || dialog.open || root.dataset.view !== 'question' || round?.phase !== 'question' || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
  const key = event.key.toLowerCase(), index = 'abcd'.indexOf(key) >= 0 ? 'abcd'.indexOf(key) : '1234'.indexOf(key);
  if(index >= 0) {event.preventDefault();screen.querySelectorAll('.mission-answer')[index]?.click();}
});
window.addEventListener('pagehide',stop);
window.addEventListener('pageshow',event=>{if(event.persisted)intro();});
syncSound(); intro();
