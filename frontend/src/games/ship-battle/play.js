export { buildQuestions } from './questions.js?v=11';
export function mount(rt) {
  let open = false,
    attacking = false,
    playerHealth = 100,
    botHealth = 100,
    playerBar,
    botBar,
    playerValue,
    botValue,
    playerShip,
    enemyShip,
    battleWorld;
  const damage = { easy: 15, medium: 20, hard: 25, advanced: 25 }[rt.config.difficulty] || 15;
  function updateHealth() {
    if (!playerBar) return;
    playerBar.value = playerHealth;
    botBar.value = botHealth;
    playerValue.textContent = 'You · ' + playerHealth + ' health';
    botValue.textContent = 'Enemy Ship Bot · ' + botHealth + ' health';
  }
  return {
    shouldEnd: () => playerHealth === 0 || botHealth === 0,
    matchValues: () => [playerHealth, botHealth],
    resultDetails: () => [
      ['Your remaining health', playerHealth],
      ['Enemy health', botHealth]
    ],
    botAction() {
      // The competitor only attacks after the player's explicit wrong answer.
      return { score: 0 };
    },
    onWrong() {
      if (attacking || !playerHealth) return;
      playerHealth = Math.max(0, playerHealth - damage);
      rt.playEffect?.('impact');
      battleWorld?.classList.add('enemy-firing');
      playerShip?.classList.add('battle-hit');
      updateHealth();
      rt.animate(800, () => battleWorld?.classList.remove('enemy-firing'));
    },
    update() {
      updateHealth();
    },
    render(area) {
      const { element: e, session: s } = rt,
        q = s.question,
        world = e('section', 'battle-ships');
      battleWorld = world;
      for (const [who, icon, hp] of [
        ['You', '🚢', playerHealth],
        ['Enemy Ship Bot', '⛵', botHealth]
      ]) {
        const ship = e('div', 'battle-ship'),
          art = e('img', 'battle-ship-art');
        art.src = '/assets/game-art/ocean-captain-ship.svg';
        art.alt = who === 'You' ? 'Your chosen ship' : 'Enemy bot ship';
        art.dataset.color = who === 'You' ? rt.config.shipColor : 'enemy';
        ship.append(art);
        const label = e('strong', '', who + ' · ' + hp + ' health'),
          meter = e('progress');
        meter.max = 100;
        meter.value = hp;
        meter.setAttribute('aria-label', who + ' health');
        ship.append(label, meter);
        world.append(ship);
        if (who === 'You') {
          playerBar = meter;
          playerValue = label;
          playerShip = ship;
        } else {
          botBar = meter;
          botValue = label;
          enemyShip = ship;
        }
      }
      world.append(e('span', 'battle-projectile'));
      area.append(world);
      const panel = e('section', 'play-card');
      if (open && ['question', 'feedback'].includes(s.phase)) {
        panel.append(e('h2', '', q.prompt));
        rt.hint(panel, q);
        const answers = e('div', 'answer-grid');
        q.options.forEach((o, i) => {
          const b = rt.button(
            o.label,
            () => {
              const r = rt.answer(o.value);
              if (r.accepted && r.correct) open = false;
              rt.paint();
            },
            'answer-button answer-' + i
          );
          b.disabled = s.phase !== 'question';
          answers.append(b);
        });
        panel.append(answers);
      } else {
        panel.append(
          e('h2', '', s.phase === 'ready' ? 'Attack unlocked!' : 'Prepare for the next question'),
          e(
            'p',
            '',
            'Choose one answer. Correct answers fire your cannon; a miss lets the enemy attack.'
          )
        );
        if (s.phase === 'question')
          panel.append(
            rt.button(
              'Open question',
              () => {
                open = true;
                rt.paint();
              },
              'qb-button qb-button--blue'
            )
          );
        if (s.phase === 'ready' && !attacking) {
          attacking = true;
          const hit = damage;
          if (rt.reward(hit)) {
            botHealth = Math.max(0, botHealth - hit);
            rt.playEffect?.('cannon');
            battleWorld?.classList.add('player-firing');
            enemyShip?.classList.add('battle-hit');
            updateHealth();
            rt.animate(800, () => {
              rt.playEffect?.('splash');
              battleWorld?.classList.remove('player-firing');
              attacking = false;
              open = false;
              rt.next();
            });
          } else attacking = false;
        }
      }
      area.append(panel);
    }
  };
}
