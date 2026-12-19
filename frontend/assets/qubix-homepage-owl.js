(() => {
  'use strict';
  const hero = document.querySelector('.lp-owl-hero');
  if (!hero || !window.lottie) return;
  const container = hero.querySelector('.lp-owl-animation');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let player;
  let ready = false;
  function sync() {
    if (!ready) return;
    if (reduced.matches) player.goToAndStop(0, true);
    else if (document.hidden) player.pause();
    else player.play();
  }
  function fallback() {
    ready = false;
    delete hero.dataset.owlReady;
    player?.destroy();
  }
  try {
    player = window.lottie.loadAnimation({
      container, renderer: 'svg', loop: true, autoplay: false,
      path: '/assets/animations/qubix-homepage-owl.json',
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
    });
    player.addEventListener('DOMLoaded', () => {
      ready = true;
      hero.dataset.owlReady = 'true';
      sync();
    });
    player.addEventListener('data_failed', fallback);
    player.addEventListener('error', fallback);
  } catch { fallback(); return; }
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
