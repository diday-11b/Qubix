export { buildQuestions } from './questions.js?v=11';
import { catchToy, efficientPoints } from '../shared/mechanics.js';
export function mount(rt) {
  let position = 50,
    round = null,
    note = '',
    claw,
    botView,
    botNote = 'Waiting for its first claw turn.';
  const icons = ['🧸', '🐧', '🦄', '🦕'],
    values = [10, 15, 20, 15],
    toys = icons.map((icon, i) => ({ icon, points: values[i], x: 12.5 + i * 25 }));
  const radius = { easy: 10, medium: 8, hard: 6 }[rt.config.difficulty];
  return {
    botAction(d) {
      if (!d.correct) {
        botNote = 'Bot missed its vocabulary question.';
        return { score: 0 };
      }
      const target = toys[Math.floor(d.aim * toys.length)],
        aim = target.x + (d.aim < 0.8 ? 0 : radius + 2),
        caught = catchToy(aim, toys, radius);
      botNote = caught
        ? 'Bot lowered its claw and caught ' + caught.icon + ' for ' + caught.points + ' points!'
        : 'Bot answered correctly but missed its catch.';
      return { score: caught?.points || 0, message: botNote };
    },
    update() {
      if (botView) botView.textContent = botNote;
    },
    render(area) {
      const { session: s, element: e } = rt,
        q = s.question;
      if (round !== q.id) {
        round = q.id;
        position = 50;
        note = '';
      }
      const panel = e('section', 'play-card');
      if (['question', 'feedback'].includes(s.phase)) {
        panel.append(e('h2', '', q.prompt), e('p', '', 'Answer correctly to activate the claw.'));
        rt.hint(panel, q);
        const answers = e('div', 'answer-grid');
        q.options.forEach((o, i) => {
          const b = rt.button(
            o.label,
            () => {
              if (rt.answer(o.value).accepted) rt.paint();
            },
            'answer-button answer-' + i
          );
          b.disabled = s.phase !== 'question';
          answers.append(b);
        });
        panel.append(answers);
        area.append(panel);
        return;
      }
      const world = e('section', 'claw-cabinet'),
        rail = e('div', 'claw-rail');
      claw = e('div', 'moving-claw', '⋂');
      claw.setAttribute('aria-hidden', 'true');
      claw.style.left = position + '%';
      rail.append(claw);
      const shelf = e('div', 'toy-shelf');
      for (const toy of toys) {
        const tile = e('div', 'toy-target');
        tile.append(e('span', 'claw-toy', toy.icon), e('strong', '', toy.points + ' points'));
        shelf.append(tile);
      }
      world.append(rail, shelf);
      botView = e('p', 'bot-claw-action', botNote);
      world.append(botView);
      panel.append(
        e('h2', '', 'Claw activated!'),
        e('p', '', 'Aim above a toy, then drop. Small toy 10 · medium 15 · special 20.')
      );
      const label = e('label', '', 'Claw position'),
        slider = e('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '100';
      slider.value = String(position);
      slider.setAttribute('aria-label', 'Claw position');
      slider.addEventListener('input', () => {
        if (s.phase !== 'ready') return;
        position = Number(slider.value);
        claw.style.left = position + '%';
      });
      label.append(slider);
      panel.append(label);
      const controls = e('div', 'play-tools');
      function move(delta) {
        if (s.phase !== 'ready') return;
        position = Math.max(0, Math.min(100, position + delta));
        slider.value = String(position);
        claw.style.left = position + '%';
      }
      const drop = rt.button(
        'Drop claw',
        () => {
          if (s.phase !== 'ready') return;
          const caught = catchToy(position, toys, radius);
          const points = caught ? efficientPoints(caught.points, s.attempts.get(q.id)) : 0;
          if (!rt.reward(points)) return;
          slider.disabled = true;
          claw.classList.add('claw-dropping');
          if (caught) {
            const tile = shelf.children[toys.indexOf(caught)];
            tile.classList.add('toy-grabbed');
            note = 'Caught ' + caught.icon + ' · ' + points + ' points!';
          } else note = 'The claw missed. Aim closer to a toy next round!';
          panel.append(e('p', '', note));
          rt.animate(1100, () => rt.next());
        },
        'qb-button qb-button--mint'
      );
      drop.disabled = s.phase !== 'ready';
      controls.append(
        rt.button('Move left', () => move(-5)),
        rt.button('Move right', () => move(5)),
        drop
      );
      panel.append(controls);
      area.append(world, panel);
    }
  };
}
