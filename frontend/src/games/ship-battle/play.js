export { buildQuestions } from './questions.js?v=11';
export function mount(rt) {
  let open = false,
    playerHealth = 100,
    botHealth = 100,
    playerBar,
    botBar,
    playerValue,
    botValue,
    playerShip,
    enemyShip;
  const damage = { easy: 15, medium: 20, hard: 25, advanced: 25 }[rt.config.difficulty] || 15;
  return {
    shouldEnd: () => playerHealth === 0 || botHealth === 0,
    matchValues: () => [playerHealth, botHealth],
    resultDetails: () => [
      ['Your remaining health', playerHealth],
      ['Enemy health', botHealth]
    ],
    botAction(d) {
      if (!d.correct || !botHealth) return { score: 0 };
      playerHealth = Math.max(0, playerHealth - damage);
      playerShip?.classList.add('battle-hit');
      return { score: damage };
    },
    update() {
      if (playerBar) {
        playerBar.value = playerHealth;
        botBar.value = botHealth;
        playerValue.textContent = 'You · ' + playerHealth + ' health';
        botValue.textContent = 'Enemy Ship Bot · ' + botHealth + ' health';
      }
    },
    render(area) {
      const { element: e, session: s } = rt,
        q = s.question,
        world = e('section', 'battle-ships');
      for (const [who, icon, hp] of [
        ['You', '🚢', playerHealth],
        ['Enemy Ship Bot', '⛵', botHealth]
      ]) {
        const ship = e('div', 'battle-ship'),
          art = e('img', 'battle-ship-art');
        art.src = '/src/games/ship-battle/assets/captain-ship.svg';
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
            'Correct answers unlock your cannon. Retries reduce attack strength by 3, down to a minimum of 5. Both ships use the same base damage.'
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
        if (s.phase === 'ready')
          panel.append(
            rt.button(
              'Attack enemy ship',
              () => {
                const hit = Math.max(5, damage - 3 * ((s.attempts.get(q.id) || 1) - 1));
                if (!rt.reward(hit)) return;
                botHealth = Math.max(0, botHealth - hit);
                rt.paint();
                enemyShip.classList.add('battle-hit');
                rt.animate(800, () => {
                  open = false;
                  rt.next();
                });
              },
              'qb-button qb-button--mint'
            )
          );
      }
      area.append(panel);
    }
  };
}
