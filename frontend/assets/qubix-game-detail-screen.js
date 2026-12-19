/* Backward-compatible routes for previously bookmarked game previews. */
(function (global) {
  'use strict';
  const supported = new Set([
    'ship-battle',
    'alien-spelling',
    'claw-machine-toy-drop',
    'potion-lab-alchemy',
    'balloon-pop-math-sprint'
  ]);
  function render(gameKey) {
    if (!supported.has(gameKey)) return false;
    const params = new URLSearchParams(global.location.search);
    params.delete('ui');
    params.set('game', gameKey);
    const route = gameKey === 'alien-spelling' ? '/games/alien-spelling/' : '/games/';
    global.location.replace(route + '?' + params);
    return true;
  }
  global.QBGameDetailScreen = Object.freeze({ render, renderStandalone: render });
})(window);
