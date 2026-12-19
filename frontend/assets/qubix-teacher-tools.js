(() => {
  'use strict';

  const path = '/teacher-tools/index.html';
  const loginPath = '/16._qubix_unified_sign_in_sign_up/code.html';
  const classesPath = '/17._qubix_classroom_student_roster_manager/code.html';
  const modes = new Map([
    ['superhero', { title: 'Superhero Attendance', theme: 'hero' }],
    ['penguin', { title: 'Penguin Wake-Up', theme: 'penguin' }],
    ['mood', { title: 'Mood Check-In', theme: 'mood' }]
  ]);
  const adventureCharacters = [
    'sky-guardian-01', 'magic-explorer-02', 'forest-adventurer-03', 'crystal-guardian-04',
    'space-explorer-05', 'adventure-knight-06', 'elemental-hero-07', 'treasure-explorer-08',
    'sky-guardian-09', 'sky-guardian-10', 'magic-explorer-11', 'forest-adventurer-12',
    'crystal-guardian-13', 'space-explorer-14', 'adventure-knight-15', 'elemental-hero-16',
    'treasure-explorer-17', 'sky-guardian-18', 'magic-explorer-19', 'forest-adventurer-20',
    'crystal-guardian-21', 'space-explorer-22', 'adventure-knight-23', 'elemental-hero-24',
    'treasure-explorer-25', 'sky-guardian-26', 'magic-explorer-27', 'forest-adventurer-28',
    'crystal-guardian-29', 'space-explorer-30'
  ].map((name) => '/assets/attendance-adventure/characters/' + name + '.png');
  const params = new URLSearchParams(location.search);
  const demoMode = params.get('demo') === '1';
  const tool = params.get('tool');
  const mode = modes.get(params.get('mode'));

  // Single source of truth for Teacher Tools rollout status.
  // Keep unavailable tools visible on the hub while preventing every launch path.
  const availability = Object.freeze({
    stars: false,
    attendance: true,
    noise: false,
    timer: false,
    'question-of-day': false,
    'cvc-worksheet': false,
    'behavior-races': false,
    'morning-checkin': false,
    'name-wheel': false,
    'student-grouper': false,
    'score-tracker': false,
    dice: false
  });

  if (!tool) {
    document.querySelectorAll('[data-tool-card]').forEach((card) => {
      const key = card.dataset.toolCard;
      if (availability[key] === true) return;
      card.classList.add('tt-tool-card--coming-soon');
      const existingComingSoon = card.querySelector('.tt-coming');
      if (existingComingSoon) existingComingSoon.textContent = 'Coming Soon';
      const launch = card.querySelector('a.qb-button');
      if (!launch) return;
      const comingSoon = document.createElement('span');
      comingSoon.className = 'tt-coming qb-type-button';
      comingSoon.textContent = 'Coming Soon';
      comingSoon.setAttribute('aria-disabled', 'true');
      launch.replaceWith(comingSoon);
    });
    return;
  }

  if (availability[tool] !== true) {
    window.location.replace(path);
    return;
  }

  if (!['stars', 'attendance', 'noise', 'timer'].includes(tool)) return;

  const attendance = tool === 'attendance';
  const $ = (id) => document.getElementById(id);
  if (tool === 'noise') {
    const panel = $('noise-panel');
    const scene = $('noise-scene');
    const theme = $('noise-theme');
    const threshold = $('noise-threshold');
    const thresholdValue = $('noise-threshold-value');
    const level = $('noise-level');
    const reading = $('noise-reading');
    const status = $('noise-status');
    const error = $('noise-error');
    const start = $('noise-start');
    const stop = $('noise-stop');
    const reset = $('noise-reset');
    const fullscreen = $('noise-fullscreen');
    let stream;
    let context;
    let analyser;
    let frame;
    let running = false;
    let smoothed = 0;

    panel.hidden = false;
    $('hub').hidden = true;
    $('tool-navigation').hidden = false;
    $('page-title').textContent = 'Classroom Noise Meter';
    document.title = 'Classroom Noise Meter | Qubix';

    function setError(message = '') {
      error.textContent = message;
      error.hidden = !message;
    }
    function updateThreshold() {
      thresholdValue.value = Math.round(Number(threshold.value) * 100) + '%';
    }
    function setScene(state, message) {
      scene.dataset.state = state;
      reading.textContent = message;
      status.textContent = state === 'loud' ? 'Too loud' : state === 'quiet' ? 'Nice and quiet' : 'Ready';
    }
    function paint() {
      if (!running || !analyser) return;
      const samples = new Uint8Array(analyser.fftSize);
      analyser.getByteTimeDomainData(samples);
      let sum = 0;
      for (const sample of samples) {
        const value = (sample - 128) / 128;
        sum += value * value;
      }
      const raw = Math.min(1, Math.sqrt(sum / samples.length) * 2.8);
      smoothed = smoothed * .82 + raw * .18;
      level.value = smoothed;
      setScene(smoothed >= Number(threshold.value) ? 'loud' : 'quiet', smoothed >= Number(threshold.value) ? 'Let’s bring the volume down' : 'The room is calm');
      frame = requestAnimationFrame(paint);
    }
    async function release() {
      if (frame) cancelAnimationFrame(frame);
      frame = undefined;
      running = false;
      analyser?.disconnect();
      analyser = undefined;
      stream?.getTracks().forEach((track) => track.stop());
      stream = undefined;
      if (context) await context.close().catch(() => {});
      context = undefined;
      start.disabled = false;
      stop.disabled = true;
    }
    async function startListening() {
      if (running) return;
      setError();
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Microphone access is not available in this browser.');
        status.textContent = 'Unavailable';
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        context = new (window.AudioContext || window.webkitAudioContext)();
        analyser = context.createAnalyser();
        analyser.fftSize = 1024;
        context.createMediaStreamSource(stream).connect(analyser);
        running = true;
        start.disabled = true;
        stop.disabled = false;
        smoothed = 0;
        setScene('quiet', 'Listening…');
        frame = requestAnimationFrame(paint);
      } catch (cause) {
        await release();
        status.textContent = 'Permission needed';
        setError(cause?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Allow access and try again.'
          : 'The microphone could not be started. Check the device and try again.');
      }
    }
    async function resetMeter() {
      await release();
      smoothed = 0;
      level.value = 0;
      setError();
      setScene('idle', 'Ready to listen');
    }
    theme.addEventListener('change', () => { scene.dataset.theme = theme.value; });
    threshold.addEventListener('input', updateThreshold);
    start.addEventListener('click', () => void startListening());
    stop.addEventListener('click', () => void release().then(() => setScene('idle', 'Microphone stopped')));
    reset.addEventListener('click', () => void resetMeter());
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await panel.requestFullscreen();
      } catch { setError('Full-screen mode is not available in this browser.'); }
    });
    window.addEventListener('pagehide', () => { void release(); }, { once: true });
    updateThreshold();
    return;
  }
  if (tool === 'timer') {
    const panel = $('timer-panel');
    const scene = $('timer-scene');
    const theme = $('timer-theme');
    const duration = $('timer-duration');
    const customField = $('timer-custom-field');
    const custom = $('timer-custom');
    const reading = $('timer-reading');
    const progress = $('timer-progress');
    const status = $('timer-status');
    const error = $('timer-error');
    const start = $('timer-start');
    const pause = $('timer-pause');
    const reset = $('timer-reset');
    const fullscreen = $('timer-fullscreen');
    let totalMs = 180000;
    let remainingMs = totalMs;
    let deadline = 0;
    let timerId;
    let running = false;
    let paused = false;
    let completionContext;

    panel.hidden = false;
    $('hub').hidden = true;
    $('tool-navigation').hidden = false;
    $('page-title').textContent = 'Classroom Timer';
    document.title = 'Classroom Timer | Qubix';

    function setError(message = '') {
      error.textContent = message;
      error.hidden = !message;
    }
    function format(ms) {
      const seconds = Math.max(0, Math.ceil(ms / 1000));
      return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
    }
    function render() {
      reading.textContent = format(remainingMs);
      reading.setAttribute('aria-label', format(remainingMs) + ' remaining');
      progress.max = totalMs;
      progress.value = remainingMs;
    }
    function setState(state, message) {
      scene.dataset.state = state;
      status.textContent = message;
    }
    function stopAudio() {
      if (completionContext) completionContext.close().catch(() => {});
      completionContext = undefined;
    }
    function completionSound() {
      stopAudio();
      try {
        completionContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = completionContext.createOscillator();
        const gain = completionContext.createGain();
        oscillator.frequency.setValueAtTime(523.25, completionContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(783.99, completionContext.currentTime + .22);
        gain.gain.setValueAtTime(.0001, completionContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(.12, completionContext.currentTime + .02);
        gain.gain.exponentialRampToValueAtTime(.0001, completionContext.currentTime + .42);
        oscillator.connect(gain).connect(completionContext.destination);
        oscillator.start();
        oscillator.stop(completionContext.currentTime + .45);
        window.setTimeout(stopAudio, 600);
      } catch { /* Audio is an enhancement; completion remains visible. */ }
    }
    function clearTimer() {
      if (timerId) window.clearTimeout(timerId);
      timerId = undefined;
    }
    function complete() {
      clearTimer();
      running = false;
      paused = false;
      remainingMs = 0;
      render();
      setState('complete', 'Time is up!');
      start.disabled = false;
      pause.disabled = true;
      completionSound();
    }
    function tick() {
      if (!running || paused) return;
      remainingMs = Math.max(0, deadline - performance.now());
      render();
      if (!remainingMs) return complete();
      timerId = window.setTimeout(tick, Math.min(250, remainingMs));
    }
    function startTimer() {
      if (running || !remainingMs) return;
      setError();
      running = true;
      paused = false;
      deadline = performance.now() + remainingMs;
      start.disabled = true;
      pause.disabled = false;
      duration.disabled = true;
      custom.disabled = true;
      setState('running', 'Counting down');
      tick();
    }
    function togglePause() {
      if (!running) return;
      if (paused) {
        paused = false;
        deadline = performance.now() + remainingMs;
        pause.textContent = 'Pause';
        setState('running', 'Counting down');
        tick();
      } else {
        remainingMs = Math.max(0, deadline - performance.now());
        paused = true;
        clearTimer();
        pause.textContent = 'Resume';
        setState('paused', 'Paused');
        render();
      }
    }
    function selectedDuration() {
      const value = duration.value === 'custom' ? Number(custom.value) * 60000 : Number(duration.value) * 1000;
      return Number.isFinite(value) ? Math.min(Math.max(value, 60000), 7200000) : 180000;
    }
    function resetTimer() {
      clearTimer();
      stopAudio();
      running = paused = false;
      totalMs = selectedDuration();
      remainingMs = totalMs;
      duration.disabled = false;
      custom.disabled = false;
      pause.disabled = true;
      pause.textContent = 'Pause';
      start.disabled = false;
      setError();
      render();
      setState('ready', 'Ready');
    }
    theme.addEventListener('change', () => { scene.dataset.theme = theme.value; });
    duration.addEventListener('change', () => { customField.hidden = duration.value !== 'custom'; resetTimer(); });
    custom.addEventListener('input', () => { if (!running) resetTimer(); });
    start.addEventListener('click', startTimer);
    pause.addEventListener('click', togglePause);
    reset.addEventListener('click', resetTimer);
    fullscreen.addEventListener('click', async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await panel.requestFullscreen();
      } catch { setError('Full-screen mode is not available in this browser.'); }
    });
    window.addEventListener('pagehide', () => { clearTimer(); stopAudio(); }, { once: true });
    resetTimer();
    return;
  }
  const board = $('board');
  const status = $('status');
  const classSelect = $('class-select');
  const dateInput = $('attendance-date');
  const dialog = $('tool-dialog');
  const api = window.QBSupabase;
  let classes = [];
  let classId = '';
  let date = '';
  let storageKey;
  let snapshot;
  let retry;
  let pendingDialog;
  let lastFlight;
  let busy = false;
  let adventureSound = true;
  let flightAudio;


  function toolUrl(nextMode) {
    const url = new URL(path, location.origin);
    url.searchParams.set('tool', tool);
    if (nextMode) url.searchParams.set('mode', nextMode);
    if (params.get('class')) url.searchParams.set('class', params.get('class'));
    if (attendance && params.get('date')) url.searchParams.set('date', params.get('date'));
    return url.pathname + url.search;
  }

  $('hub').hidden = true;
  $('tool-navigation').hidden = false;
  $('page-title').textContent = attendance ? (mode?.title ?? 'Attendance') : 'Star Chart';
  document.title = $('page-title').textContent + ' | Qubix';

  if (attendance && !mode) {
    document.body.classList.add('tt-attendance-selection');
    $('tool-navigation').querySelector('a').innerHTML = '← Teacher Tools <span class="tt-breadcrumb-separator" aria-hidden="true">›</span> <strong>Attendance</strong>';
    document.querySelector('.tt-hero-label').textContent = 'Choose a fun way to start your school day!';
    $('modes').hidden = false;
    for (const link of $('modes').querySelectorAll('[data-mode]')) link.href = toolUrl(link.dataset.mode);
    return;
  }

  const modeLink = $('change-mode');
  const fullscreen = $('attendance-fullscreen');
  const soundToggle = $('attendance-sound');
  const settingsToggle = $('attendance-settings');
  const todayButton = $('attendance-today');
  const calendarButton = $('attendance-calendar');
  const weatherBadge = $('attendance-weather');
  modeLink.hidden = !attendance;
  fullscreen.hidden = !attendance;
  soundToggle.hidden = !attendance;
  settingsToggle.hidden = !attendance;
  todayButton.hidden = !attendance;
  calendarButton.hidden = !attendance;
  weatherBadge.hidden = !attendance;
  modeLink.href = toolUrl();
  $('workspace').hidden = false;
  $('date-field').hidden = !attendance;
  document.body.classList.toggle('tt-adventure-active', attendance && mode?.theme === 'hero');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(text, handler, { color = 'plain', label, focusKey } = {}) {
    const control = element('button', 'qb-button qb-button--' + color, text);
    control.type = 'button';
    if (label) control.setAttribute('aria-label', label);
    if (focusKey) control.dataset.focusKey = focusKey;
    control.addEventListener('click', () => {
      if (control.getAttribute('aria-disabled') !== 'true') handler();
    });
    return control;
  }

  function setStatus(message = '', error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function setBusy(state) {
    busy = state;
    const blocked = busy || !!retry;
    classSelect.disabled = blocked || !classes.length;
    dateInput.disabled = blocked || !classes.length;
    $('retry').disabled = busy;
    $('refresh').disabled = busy;
    modeLink.setAttribute('aria-disabled', String(blocked));
    $('workspace').setAttribute('aria-busy', String(busy));
    for (const control of board.querySelectorAll('button')) {
      if (blocked) control.setAttribute('aria-disabled', 'true');
      else control.removeAttribute('aria-disabled');
    }
  }

  function setRecovery(run, refresh = false) {
    retry = run;
    $('recovery').hidden = !retry;
    $('refresh').hidden = !refresh;
  }

  modeLink.addEventListener('click', (event) => {
    if (busy || retry) event.preventDefault();
  });
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await (document.querySelector('.tt-adventure-scene') || $('workspace')).requestFullscreen();
    } catch { setStatus('Full-screen mode is not available in this browser.', true); }
  });
  soundToggle.addEventListener('click', () => {
    adventureSound = !adventureSound;
    soundToggle.setAttribute('aria-label', adventureSound ? 'Mute sound' : 'Turn sound on');
    soundToggle.setAttribute('aria-pressed', String(adventureSound));
    if (!adventureSound) flightAudio?.close().catch(() => {});
  });
  settingsToggle.addEventListener('click', () => {
    const filters = $('filters');
    if (!filters.querySelector('.tt-settings-top')) {
      const top = document.createElement('div');
      top.className = 'tt-settings-top';
      top.innerHTML = '<button type="button" class="qb-button qb-button--plain" data-settings-back>← Back to Board</button><button type="button" class="qb-button qb-button--yellow" data-settings-class>Class Setup</button><strong class="tt-settings-counter" data-settings-counter></strong><button type="button" class="qb-button qb-button--blue" data-settings-fullscreen aria-label="Fullscreen">⛶</button><button type="button" class="qb-button qb-button--plain" data-settings-close aria-label="Close">×</button>';
      filters.prepend(top);
      const lower = document.createElement('div');
      lower.className = 'tt-settings-lower';
      lower.innerHTML = '<span class="tt-settings-demo" data-settings-demo></span><button type="button" class="qb-button qb-button--mint" data-settings-sound>Sound On/Off</button><button type="button" class="qb-button qb-button--coral" data-settings-undo>Undo Last Check-In</button><span class="tt-settings-manage">Manage Attendance</span>';
      filters.append(lower);
      const close = () => { filters.hidden = true; settingsToggle.setAttribute('aria-expanded', 'false'); };
      top.querySelector('[data-settings-back]').addEventListener('click', close);
      top.querySelector('[data-settings-close]').addEventListener('click', close);
      top.querySelector('[data-settings-class]').addEventListener('click', () => classSelect.focus());
      top.querySelector('[data-settings-fullscreen]').addEventListener('click', () => fullscreen.click());
      lower.querySelector('[data-settings-sound]').addEventListener('click', () => soundToggle.click());
      lower.querySelector('[data-settings-undo]').addEventListener('click', () => {
        const present = snapshot?.students?.find((student) => student.status === 'present');
        if (present) correctRecord(present);
      });
    }
    const counter = filters.querySelector('[data-settings-counter]');
    const present = snapshot?.students?.filter((student) => student.status === 'present').length ?? 0;
    if (counter) counter.textContent = present + ' / ' + (snapshot?.students?.length ?? 0) + ' Checked In';
    const demo = filters.querySelector('[data-settings-demo]');
    if (demo) demo.textContent = demoMode ? 'Demo mode · changes stay local' : 'Connected classroom';
    const open = filters.hidden;
    filters.hidden = !open;
    settingsToggle.setAttribute('aria-expanded', String(open));
  });
  todayButton.addEventListener('click', () => {
    if (!attendance || busy || retry) return;
    dateInput.value = today();
    dateInput.dispatchEvent(new Event('change', { bubbles: true }));
  });
  calendarButton.addEventListener('click', () => {
    if (!attendance) return;
    if ($('filters').hidden) settingsToggle.click();
    dateInput.focus();
    try { dateInput.showPicker?.(); } catch { /* Native picker may be unavailable. */ }
  });

  function playAdventureWhoosh() {
    if (!attendance || mode?.theme !== 'hero' || !adventureSound) return;
    flightAudio?.close().catch(() => {});
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const now = context.currentTime;
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(420, now);
      oscillator.frequency.exponentialRampToValueAtTime(1150, now + .28);
      gain.gain.setValueAtTime(.0001, now);
      gain.gain.exponentialRampToValueAtTime(.16, now + .03);
      gain.gain.exponentialRampToValueAtTime(.0001, now + .48);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(now);
      oscillator.stop(now + .5);
      flightAudio = context;
      window.setTimeout(() => { context.close().catch(() => {}); if (flightAudio === context) flightAudio = undefined; }, 650);
    } catch { /* Audio is optional; attendance remains usable. */ }
  }
  $('retry').addEventListener('click', () => { if (!busy) void retry?.(); });
  $('refresh').addEventListener('click', () => { if (!busy) void loadBoard(); });

  function setLocation() {
    if (classId) params.set('class', classId); else params.delete('class');
    if (date) params.set('date', date); else params.delete('date');
    history.replaceState(null, '', path + '?' + params);
    modeLink.href = toolUrl();
  }

  function today() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }

  function dateLabel() {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'long', timeZone: 'UTC' })
      .format(new Date(date + 'T12:00:00Z'));
  }

  function storeClass() {
    try { sessionStorage.setItem(storageKey, classId); } catch { /* Storage can be disabled. */ }
  }

  function lastClass() {
    try { return sessionStorage.getItem(storageKey); } catch { return null; }
  }

  function moodKey(studentId) {
    return storageKey + '.' + classId + '.' + date + '.' + studentId + '.mood';
  }

  function readMood(studentId) {
    try { return JSON.parse(sessionStorage.getItem(moodKey(studentId))); } catch { return null; }
  }

  function storeMood(studentId, choice) {
    try {
      if (choice) sessionStorage.setItem(moodKey(studentId), JSON.stringify(choice));
      else sessionStorage.removeItem(moodKey(studentId));
    } catch { /* Storage can be disabled. */ }
  }

  function progress(value, max, label) {
    const bar = element('progress');
    bar.max = max;
    bar.value = Math.min(value, max);
    bar.setAttribute('aria-label', label);
    return bar;
  }

  function className() {
    return classes.find((entry) => entry.id === classId).name;
  }

  function showDialog(title, content, confirmLabel, submit, trigger) {
    $('dialog-title').textContent = title;
    $('dialog-content').replaceChildren(...content);
    $('dialog-confirm').textContent = confirmLabel;
    pendingDialog = { submit, trigger };
    dialog.showModal();
    dialog.querySelector('input, select, button:not(#dialog-cancel)')?.focus();
  }

  $('dialog-cancel').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    pendingDialog?.trigger?.focus();
    pendingDialog = null;
  });
  $('dialog-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if (busy || retry || !pendingDialog) return;
    const { submit, trigger } = pendingDialog;
    pendingDialog = null;
    dialog.close();
    trigger?.focus();
    submit();
  });

  function labeledSelect(label, choices, value = '') {
    const field = element('label', 'qb-field qb-type-label', label);
    const select = element('select', 'qb-select');
    for (const [key, text] of choices) select.add(new Option(text, key));
    select.value = value;
    field.append(select);
    return { field, select };
  }

  function correctRecord(student) {
    const choices = [['present', 'Present'], ['absent', 'Absent']];
    if (!snapshot.finalized) choices.push(['pending', 'Awaiting check-in']);
    const { field, select } = labeledSelect('Record status', choices, student.status);
    select.required = true;
    if (snapshot.finalized && student.status === 'pending') {
      select.prepend(new Option('Choose a status', ''));
      select.value = '';
    }
    showDialog('Correct record for ' + student.displayName, [field], 'Save correction',
      () => startSave(select.value, { target_students: [student.id] }), document.activeElement);
  }

  function avatar(student) {
    const icon = element('span', 'tt-avatar');
    icon.setAttribute('aria-hidden', 'true');
    const id = student.avatarId?.trim();
    if (id && /^\p{Extended_Pictographic}[\p{Extended_Pictographic}\u200d\ufe0f\p{Emoji_Modifier}]*$/u.test(id)) {
      icon.textContent = id;
    } else {
      const image = element('img');
      image.src = '/assets/brand/qubix-owl-mark.svg';
      image.alt = '';
      image.width = 45;
      image.height = 45;
      icon.append(image);
    }
    return icon;
  }

  function starBoard() {
    const { students, goal, total, milestonesConfigured } = snapshot;
    const summary = element('section', 'qb-card tt-summary');
    summary.append(
      element('h2', 'qb-type-section', className()),
      element('h3', 'qb-type-card', 'Class goal'),
      element('p', 'qb-type-body', goal ? total + ' of ' + goal + ' stars' : total + ' stars · No class goal set')
    );
    if (goal) summary.append(progress(total, goal, 'Progress toward the class goal'));
    const controls = element('div', 'tt-actions');
    controls.append(button(goal ? 'Edit goal' : 'Set goal', () => {
      const field = element('label', 'qb-field qb-type-label', 'Class goal in stars');
      const input = element('input', 'qb-input');
      Object.assign(input, { type: 'number', min: '1', max: '2147483647', step: '1', required: true, value: goal ?? '' });
      field.append(input);
      showDialog('Class goal for ' + className(), [field], 'Save goal', () => {
        startSave('goal', { goal_target: input.valueAsNumber });
      }, document.activeElement);
    }, { color: 'blue', focusKey: 'goal' }));
    if (students.length) {
      for (const [action, title, verb, color] of [
        ['award_all', 'Award All', 'Award one star to each of', 'mint'],
        ['remove_all', 'Remove All', 'Remove one star from each learner with a star among', 'coral']
      ]) {
        controls.append(button(title, () => {
          const ids = students.map((student) => student.id).sort();
          showDialog(title + ' · ' + className(),
            [element('p', 'qb-type-body', verb + ' the ' + students.length + ' learners in this class.')],
            title, () => startSave(action, { target_students: ids }), document.activeElement);
        }, { color, focusKey: action }));
      }
    }
    summary.append(controls);
    board.append(summary);
    if (!students.length) {
      board.append(element('p', 'qb-type-body', 'This class has no learners yet.'));
      return;
    }

    const rows = element('ul');
    for (const student of students) {
      const row = element('li', 'qb-card tt-student-row');
      const person = element('div', 'tt-student-info');
      const details = element('div', 'tt-student-details');
      const name = element('h3', 'qb-type-card', student.displayName);
      if (student.language === 'km') name.lang = 'km';
      details.append(name, element('p', 'qb-type-body', student.stars + (student.stars === 1 ? ' star' : ' stars')));
      if (student.nextMilestone) {
        const { title, target } = student.nextMilestone;
        details.append(
          element('p', 'qb-type-description', title + ' · ' + Math.min(student.stars, target) + ' of ' + target + ' stars'),
          progress(student.stars, target, student.displayName + ' progress toward ' + title)
        );
      } else if (milestonesConfigured) {
        details.append(element('p', 'qb-type-description', 'All active milestones unlocked.'));
      }
      if (student.stickers.length) {
        details.append(element('p', 'qb-type-description',
          student.stickers.map(({ icon, title }) => icon + ' ' + title).join(' · ')));
      }
      person.append(avatar(student), details);
      const actions = element('div', 'tt-actions');
      const minus = button('−1', () => startSave('remove', { target_students: [student.id] }),
        { label: 'Remove one star from ' + student.displayName, focusKey: 'remove:' + student.id });
      minus.disabled = student.stars === 0;
      actions.append(minus,
        button('+1', () => startSave('award', { target_students: [student.id] }),
          { color: 'mint', label: 'Award one star to ' + student.displayName, focusKey: 'award:' + student.id }));
      row.append(person, actions);
      rows.append(row);
    }
    if (!milestonesConfigured) board.append(element('p', 'qb-type-description', 'No sticker milestones are configured.'));
    board.append(rows);
  }

  function attendanceBoard() {
    const { students, finalized } = snapshot;
    const labels = { present: 'Present', absent: 'Absent', pending: 'Awaiting check-in' };
    const counts = { present: 0, absent: 0, pending: 0 };
    for (const student of students) counts[student.status] += 1;
    const isAdventure = mode.theme === 'hero';
    const heading = isAdventure ? element('section', 'tt-adventure-scene') : element('section', 'qb-card tt-summary');
    if (isAdventure) {
      heading.id = 'adventure-scene';
      const toolbar = element('div', 'tt-adventure-toolbar');
      const counter = element('strong', 'tt-adventure-counter', counts.present + ' / ' + students.length + ' Checked In');
      counter.setAttribute('role', 'status');
      counter.setAttribute('aria-live', 'polite');
      toolbar.append(counter);
      heading.append(toolbar);
    } else {
      heading.append(element('h2', 'qb-type-section', className()),
        element('p', 'qb-type-body', dateLabel() + (finalized ? ' · Finalized' : ' · Check-in open')),
        element('p', 'qb-type-body', counts.present + ' present · ' + counts.pending + ' awaiting check-in · ' + counts.absent + ' absent'));
    }
    if (!isAdventure && students.length && !finalized) {
      const controls = element('div', 'tt-actions');
      controls.append(button('Finalize attendance', () => {
        showDialog('Finalize attendance for ' + className(), [
          element('p', 'qb-type-body', dateLabel() + ' · Mark the ' + counts.pending +
            ' learners awaiting check-in as absent. You can correct records afterward.')
        ], 'Finalize attendance', () => startSave('finalize'), document.activeElement);
      }, { color: 'blue', focusKey: 'finalize' }));
      heading.append(controls);
    }
    board.append(heading);
    if (!students.length) {
      board.append(element('p', 'qb-type-body', 'This class has no learners for this date.'));
      return;
    }

    const records = element('ul', 'tt-records');
    if (isAdventure) records.dataset.adventure = 'true';
    for (const [studentIndex, student] of students.entries()) {
      const item = element('li', 'qb-card tt-record');
      item.dataset.state = student.status;
      const theme = mode.theme;
      let icon;
      if (theme === 'hero' && student.status === 'pending') {
        icon = element('img', 'tt-adventure-character');
        icon.src = adventureCharacters[studentIndex % adventureCharacters.length];
        icon.alt = '';
        icon.width = 180;
        icon.height = 180;
        icon.decoding = 'async';
        icon.setAttribute('aria-hidden', 'true');
      } else {
        icon = element('span', theme === 'hero' ? 'tt-adventure-character tt-adventure-placeholder' : 'tt-character tt-' + theme);
        icon.setAttribute('aria-hidden', 'true');
      }
      if (theme === 'penguin' && student.status === 'present') icon.classList.add('tt-awake');
      if (theme === 'mood' && student.status === 'present') {
        const face = readMood(student.id);
        if (face) {
          icon.dataset.eyes = face.eyes;
          icon.dataset.mouth = face.mouth;
          icon.title = face.mood;
        }
      }
      if (lastFlight === student.id) icon.classList.add('tt-flying');
      const name = element('span', 'tt-student-details', student.displayName);
      if (theme === 'hero') name.classList.add('tt-adventure-name');
      if (student.language === 'km') name.lang = 'km';
      const eligible = student.activeMember && student.status === 'pending' && !finalized;
      const tile = eligible
        ? button('', () => studentCheckIn(student), { color: 'blue', label: 'Check in ' + student.displayName, focusKey: 'check:' + student.id })
        : element('div', 'tt-student-info');
      tile.classList.add('tt-check-in');
      tile.append(icon);
      tile.append(name);
      item.append(tile);
      if (!isAdventure) item.append(element('small', 'qb-type-caption', labels[student.status] + (student.activeMember ? '' : ' · Former learner')));
      if (!isAdventure) item.append(button('Correct record', () => correctRecord(student),
        { label: 'Correct record for ' + student.displayName, focusKey: 'correct:' + student.id }));
      records.append(item);
    }
    if (isAdventure) {
      heading.append(records);
      let corrections = $('adventure-corrections');
      if (!corrections) {
        corrections = element('div', 'tt-adventure-corrections');
        corrections.id = 'adventure-corrections';
        $('filters').append(corrections);
      }
      corrections.replaceChildren(element('h2', 'qb-type-card', 'Attendance corrections'));
      for (const student of students) corrections.append(button('Correct ' + student.displayName, () => correctRecord(student),
        { label: 'Correct record for ' + student.displayName, focusKey: 'correct:' + student.id }));
    } else board.append(records);
    lastFlight = undefined;
  }

  function studentCheckIn(student) {
    const checkIn = (face) => startSave('check_in', { target_students: [student.id] }, face);
    if (mode.theme !== 'mood') {
      playAdventureWhoosh();
      checkIn();
      return;
    }

    const moods = [['', 'Choose a mood'], ['happy', 'Happy'], ['calm', 'Calm'], ['tired', 'Tired'], ['sad', 'Sad'], ['worried', 'Worried']];
    const { field: moodField, select: mood } = labeledSelect('How do you feel?', moods);
    const { field: eyesField, select: eyes } = labeledSelect('Eyes',
      [['round', 'Round'], ['wide', 'Wide'], ['sleepy', 'Sleepy']], 'round');
    const { field: mouthField, select: mouth } = labeledSelect('Mouth',
      [['smile', 'Smile'], ['flat', 'Straight'], ['frown', 'Frown']], 'smile');
    const face = element('span', 'tt-character tt-mood');
    face.setAttribute('aria-hidden', 'true');
    mood.required = true;
    mood.addEventListener('change', () => {
      eyes.value = mood.value === 'tired' ? 'sleepy' : (mood.value === 'worried' ? 'wide' : 'round');
      mouth.value = ['sad', 'worried'].includes(mood.value) ? 'frown' : (mood.value === 'happy' ? 'smile' : 'flat');
      updateFace();
    });
    function updateFace() {
      face.dataset.eyes = eyes.value;
      face.dataset.mouth = mouth.value;
    }
    eyes.addEventListener('change', updateFace);
    mouth.addEventListener('change', updateFace);
    showDialog(student.displayName + ' · Mood Check-In', [face, moodField, eyesField, mouthField],
      'Confirm check-in', () => checkIn({ mood: mood.selectedOptions[0].text, eyes: eyes.value, mouth: mouth.value }), document.activeElement);
  }

  function renderBoard(focusKey) {
    board.replaceChildren();
    board.hidden = !snapshot;
    if (!snapshot) return;
    if (attendance) attendanceBoard(); else starBoard();
    if (focusKey) {
      const match = [...board.querySelectorAll('[data-focus-key]')].find((control) => control.dataset.focusKey === focusKey);
      if (match && !match.disabled) match.focus();
      else {
        const related = focusKey.startsWith('check:') ? 'correct:' + focusKey.slice(6)
          : focusKey.startsWith('remove:') ? 'award:' + focusKey.slice(7) : '';
        const fallback = [...board.querySelectorAll('[data-focus-key]')].find((control) => control.dataset.focusKey === related);
        (fallback || classSelect).focus();
      }
    }
  }

  async function save(request, focusKey, face) {
    setRecovery(null);
    setBusy(true);
    setStatus('Saving…');
    try {
      snapshot = await api.saveTeacherTool(request);
      if (face) storeMood(request.target_students[0], face);
      if (attendance && ['pending', 'absent'].includes(request.action)) storeMood(request.target_students[0], null);
      if (request.action === 'check_in' && mode.theme === 'hero') lastFlight = request.target_students[0];
      setStatus(request.action === 'check_in' ? 'Checked in.' : 'Changes saved.');
      setBusy(false);
      renderBoard(focusKey);
    } catch (error) {
      setStatus(error?.code === '42501' || error?.code === '22023'
        ? error.message : 'The save could not be confirmed. Retry or reload the saved state.', true);
      setRecovery(() => save(request, focusKey, face), true);
      setBusy(false);
      $('retry').focus();
    }
  }

  function startSave(action, change = {}, face) {
    if (busy || retry) return;
    const request = { target_class: classId, change_id: crypto.randomUUID(), action, class_day: attendance ? date : null, ...change };
    if (demoMode) {
      const ids = new Set(request.target_students || []);
      if (attendance && request.action === 'finalize') snapshot.students.forEach((student) => { if (student.status === 'pending') student.status = 'absent'; });
      if (request.action === 'check_in') snapshot.students.forEach((student) => { if (ids.has(student.id)) student.status = 'present'; });
      if (request.action === 'absent' || request.action === 'pending') snapshot.students.forEach((student) => { if (ids.has(student.id)) student.status = request.action; });
      if (!attendance && request.action === 'award') snapshot.students.forEach((student) => { if (ids.has(student.id)) student.stars += 1; });
      if (!attendance && request.action === 'remove') snapshot.students.forEach((student) => { if (ids.has(student.id)) student.stars = Math.max(0, student.stars - 1); });
      if (request.action === 'check_in' && attendance && request.target_students?.[0]) lastFlight = request.target_students[0];
      setStatus('Demo updated locally.');
      renderBoard(request.action === 'check_in' ? 'check:' + request.target_students[0] : undefined);
      return;
    }
    void save(request, document.activeElement?.dataset.focusKey, face);
  }

  async function loadBoard() {
    setRecovery(null);
    snapshot = undefined;
    renderBoard();
    if (!classId) {
      setStatus('Select a class to continue.');
      setBusy(false);
      return;
    }
    setBusy(true);
    setStatus('Loading ' + className() + '…');
    try {
      snapshot = await api.getTeacherTool(classId, attendance ? date : null);
      setStatus();
      renderBoard();
    } catch (error) {
      setStatus(error?.code === '42501' ? error.message : 'Could not load this class. Try again.', true);
      setRecovery(loadBoard);
    } finally {
      setBusy(false);
    }
  }

  async function init() {
    setRecovery(null);
    setBusy(true);
    setStatus('Loading your classes…');
    try {
      if (demoMode) {
        classes = [{ id: 'demo-class', name: 'Demo Adventure Class' }];
        classId = 'demo-class';
        date = attendance ? (params.get('date') || today()) : '';
        storageKey = 'qb.teacher-tools.demo.' + tool;
        classSelect.add(new Option(classes[0].name, classes[0].id));
        classSelect.value = classId;
        if (attendance) { dateInput.value = date; dateInput.hidden = false; }
        $('filters').hidden = attendance && mode?.theme === 'hero';
        snapshot = { finalized: false, goal: 20, total: 0, milestonesConfigured: true, students: Array.from({ length: 10 }, (_, index) => ({ id: 'demo-' + index, displayName: ['Alex', 'Amelia', 'Ben', 'Chloe', 'Daniel', 'Ella', 'Finn', 'Grace', 'Hana', 'Isaac'][index], language: 'en', activeMember: true, status: 'pending', stars: 0, stickers: [], nextMilestone: null })) };
        if (!attendance) snapshot.students.forEach((student, index) => { student.stars = index % 4; });
        setLocation();
        setStatus('Demo mode · changes stay local to this browser.');
        renderBoard();
        return;
      }
      if (!api?.configured) throw new Error('Classroom data is unavailable. Check the Qubix connection and retry.');
      const session = await api.getSession();
      if (!session) {
        const next = attendance ? 'attendance-' + params.get('mode') : 'star-chart';
        $('workspace').hidden = false;
  $('workspace').classList.toggle('tt-adventure-workspace', attendance && mode?.theme === 'hero');
        $('filters').hidden = true;
        const demoParams = new URLSearchParams(location.search);
        demoParams.set('demo', '1');
        window.QBAccessScreen?.render($('workspace'), {
          title: attendance ? (mode?.title ?? 'Attendance') : 'Star Chart',
          subtitle: attendance
            ? 'Sign in with a teacher account to manage attendance for your class.'
            : 'Sign in with a teacher account to award and review classroom stars.',
          next,
          login: loginPath,
          demoSupported: attendance,
          demoHref: path + '?' + demoParams.toString()
        });
        return;
      }
      const profile = await api.getProfile(session.user.id);
      if (profile?.role !== 'teacher') {
        setStatus('Sign in with a teacher account to use this tool.', true);
        return;
      }
      storageKey = 'qb.teacher-tools.' + session.user.id + '.' + tool;
      ({ classes } = await api.getTeacherClassroom());
      if (!classes.length) {
        const link = element('a', '', 'Open Classes');
        link.href = classesPath;
        setStatus('No classes available. ');
        status.append(link);
        return;
      }
      const resume = params.get('class') || lastClass();
      classId = classes.some((entry) => entry.id === resume) ? resume : '';
      for (const entry of classes) classSelect.add(new Option(entry.name, entry.id));
      classSelect.value = classId;
      if (attendance) {
        dateInput.value = params.get('date') || today();
        date = dateInput.value || today();
        dateInput.value = date;
      }
      $('filters').hidden = attendance && mode?.theme === 'hero';
      setLocation();
      await loadBoard();
    } catch {
      setStatus('Your classes could not be loaded. Check your connection and retry.', true);
      setRecovery(init);
    } finally {
      setBusy(false);
    }
  }

  classSelect.addEventListener('change', () => {
    classId = classSelect.value;
    storeClass();
    setLocation();
    void loadBoard();
  });
  dateInput.addEventListener('change', () => {
    if (!dateInput.value) {
      dateInput.value = date;
      return;
    }
    date = dateInput.value;
    setLocation();
    void loadBoard();
  });
  void init();
})();
