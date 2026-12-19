/* Short synthesized game effects; no speech, downloads or animation library. */
(function (global) {
  'use strict';
  let context, enabled = true;
  try { enabled = localStorage.getItem('qubix.rabbit.sound') !== 'off'; } catch {}
  const supported = Boolean(global.AudioContext || global.webkitAudioContext);
  function resume() {
    if (!enabled || !supported) return;
    try {
      context ??= new (global.AudioContext || global.webkitAudioContext)();
      void context.resume().catch(() => {});
    } catch {}
  }
  function setEnabled(value) {
    enabled = Boolean(value);
    try { localStorage.setItem('qubix.rabbit.sound', enabled ? 'on' : 'off'); } catch {}
    if (enabled) resume(); else void context?.suspend().catch(() => {});
  }
  function play(kind) {
    if (!enabled || !context || context.state !== 'running') return;
    const notes = { select: [480, 640], tick: [360], go: [520, 740, 960],
      correct: [523, 659, 784], wrong: [330, 294], boost: [140, 210, 320],
      finish: [523, 659, 784, 1046] }[kind] || [480];
    try {
      notes.forEach((frequency, index) => {
        const osc = context.createOscillator(), gain = context.createGain();
        const at = context.currentTime + index * 0.075;
        osc.type = kind === 'boost' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(frequency, at);
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.07, at + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
        osc.connect(gain); gain.connect(context.destination);
        osc.start(at); osc.stop(at + 0.18);
        osc.onended = () => { osc.disconnect(); gain.disconnect(); };
      });
    } catch {}
  }
  global.RabbitRaceSound = Object.freeze({
    resume, play, setEnabled, supported,
    isEnabled: () => enabled,
    pause: () => { void context?.suspend().catch(() => {}); }
  });
})(window);

