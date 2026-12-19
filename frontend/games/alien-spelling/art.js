/* Original generated atlases. Native DOM overlays remain independently animated. */
(function(global) {
  'use strict';
  const sheets = [
    ['words-animals', 'CAT|DOG|FOX|BAT|RAT|COW|PIG|HEN|ANT|BEE|BEAR|LION|WOLF|FROG|DUCK|HORSE|SHEEP|TIGER|ZEBRA|MOUSE'],
    ['words-nature', 'RABBIT|TURTLE|MONKEY|DONKEY|PARROT|PENGUIN|DOLPHIN|GORILLA|GIRAFFE|ELEPHANT|ORANGE|BANANA|CHERRY|COCONUT|PINEAPPLE|STRAWBERRY|BLUEBERRY|WATERMELON|AVOCADO|PEACHES'],
    ['words-objects-space', 'BOOK|CHAIR|CLOCK|PHONE|SPOON|BRUSH|RULER|PLATE|SHOE|KNIFE|PLANET|ROCKET|SATELLITE|TELESCOPE|GALAXY|ASTRONAUT|CRESCENT|FULL MOON|FLYING SAUCER|SHOOTING STAR']
  ];
  const words = new Map();
  sheets.forEach(([sheet, names]) => names.split('|').forEach((word, index) => words.set(word, {sheet,index})));
  function word(word, decorative = false) {
    const asset = words.get(word);
    if (!asset) throw new Error('Missing reviewed picture clue: ' + word);
    const node = document.createElement('span');
    node.className = 'as-word-art'; node.dataset.word = word;
    node.style.backgroundImage = 'url("/games/alien-spelling/assets/' + asset.sheet + '.webp")';
    node.style.backgroundPosition = (asset.index % 5 * 25) + '% ' + (Math.floor(asset.index / 5) / 3 * 100) + '%';
    if (decorative) node.setAttribute('aria-hidden', 'true');
    else { node.setAttribute('role', 'img'); node.setAttribute('aria-label', 'Picture clue: ' + word.toLowerCase()); }
    return node;
  }
  function sprite(kind) {
    const node = document.createElement('span');
    node.className = 'as-sprite as-' + kind;
    node.setAttribute('aria-hidden', 'true');
    return node;
  }
  function ship(bot = false) {
    const node = document.createElement('div');
    node.className = 'as-spacecraft' + (bot ? ' as-rival' : '');
    node.setAttribute('aria-hidden', 'true');
    const engine = document.createElement('span'); engine.className = 'as-thruster';
    node.append(engine, sprite(bot ? 'bot-ship' : 'player-ship'));
    return node;
  }
  function prop(kind) {
    const positions = {planet:'0 0', moon:'50% 0', asteroids:'100% 0', gate:'0 100%', station:'50% 100%', nebula:'100% 100%'};
    if (!positions[kind]) throw new Error('Unknown space prop');
    const node = document.createElement('span'); node.className = 'as-prop as-prop-' + kind;
    node.style.backgroundPosition = positions[kind]; node.setAttribute('aria-hidden','true'); return node;
  }
  global.AlienArt = Object.freeze({word, sprite, ship, prop, hasWord: value => words.has(value)});
})(window);
