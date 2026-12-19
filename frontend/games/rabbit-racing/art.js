/* Original layered Rabbit Racing artwork. No state or scoring lives here. */
(function (global) {
  'use strict';
  const skins = ['clover', 'poppy', 'luna', 'dash'];
  function sprite(kind, extra = '') {
    const n = document.createElement('span');
    n.className = 'rr-scenery rr-' + kind + (extra ? ' ' + extra : '');
    n.setAttribute('aria-hidden', 'true');
    return n;
  }
  function car(id, expression = 'neutral') {
    const index = Math.max(0, skins.indexOf(id));
    const n = document.createElement('div');
    n.className = 'rr-car';
    n.dataset.rabbit = skins[index];
    n.dataset.expression = expression;
    n.setAttribute('aria-hidden', 'true');
    n.style.setProperty('--skin-x', index * 100 / 3 + '%');
    n.style.setProperty('--skin-y', index * 100 / 3 + '%');
    n.innerHTML = '<span class="rr-car-shadow"></span><span class="rr-suspension"><span class="rr-driver"></span><span class="rr-chassis"></span></span><span class="rr-wheel rr-wheel-rear"></span><span class="rr-wheel rr-wheel-front"></span><span class="rr-speed"></span>';
    n.append(sprite('dust'));
    return n;
  }
  function world(kind = 'forest') {
    const n = document.createElement('section');
    n.className = 'rr-world rr-world-' + kind;
    const decor = document.createElement('div');
    decor.className = 'rr-world-decor';
    decor.setAttribute('aria-hidden', 'true');
    if (kind !== 'garage') {
      decor.append(sprite('mountains'), sprite('cloud'), sprite('cloud', 'rr-cloud-far'), sprite('tree'), sprite('tree', 'rr-tree-right'), sprite('flag'), sprite('fence'));
      for (let i = 0; i < 5; i++) {
        const p = document.createElement('i');
        p.className = 'rr-mote'; p.style.setProperty('--i', i); decor.append(p);
      }
    }
    n.append(decor);
    return n;
  }
  global.RabbitRaceArt = Object.freeze({ car, world, sprite });
})(window);


