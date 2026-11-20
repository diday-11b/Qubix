export { buildQuestions } from './questions.js?v=11';
import { recipeMatches, efficientPoints } from '../shared/mechanics.js';
export function mount(rt) {
  let round = null,
    selected = [],
    mistakes = 0,
    message = '',
    botView,
    botNote = 'Wizard Bot is reading its recipe.';
  const bases = { forest: 'Leaf 🍃', starlight: 'Star ⭐', ocean: 'Water 💧' },
    base = bases[rt.config.recipe] || bases.forest;
  return {
    botAction(d) {
      const brewed = d.correct && d.aim < 0.88;
      botNote = brewed
        ? 'Wizard Bot unlocked its ingredient and brewed a potion!'
        : 'Wizard Bot needs more practice with this recipe.';
      return { score: brewed ? 20 : 0, message: botNote };
    },
    update() {
      if (botView) botView.textContent = botNote;
    },
    render(area) {
      const { session: s, element: e } = rt,
        q = s.question;
      if (round !== q.id) {
        round = q.id;
        selected = [];
        mistakes = 0;
        message = '';
      }
      const panel = e('section', 'play-card');
      if (['question', 'feedback'].includes(s.phase)) {
        panel.append(
          e('h2', '', q.prompt),
          e('p', '', 'Answer this learning clue to unlock the word ingredient.')
        );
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
      const world = e('section', 'alchemy-world'),
        flask = e('div', 'alchemy-flask'),
        liquid = e('div', 'potion-liquid');
      liquid.style.height = (s.solved / s.total) * 100 + '%';
      flask.append(liquid, e('span', '', 'Recipe ' + (s.solved + 1) + ' / ' + s.total));
      world.append(flask);
      botView = e('p', 'wizard-action', botNote);
      world.append(botView);
      const required = [q.word, base],
        choices = [q.word, ...Object.values(bases)];
      panel.append(
        e('h2', '', 'Mix your ' + (rt.config.recipe || 'forest') + ' potion'),
        e('p', 'recipe-required', 'Recipe: ' + required.join(' + ')),
        e('p', '', 'Select exactly the two required ingredients, then mix.')
      );
      const ingredients = e('div', 'answer-grid');
      for (const value of choices) {
        const b = rt.button(
          value,
          () => {
            if (s.phase !== 'ready') return;
            selected = selected.includes(value)
              ? selected.filter((v) => v !== value)
              : [...selected, value];
            rt.paint();
          },
          'answer-button ingredient'
        );
        b.setAttribute('aria-pressed', String(selected.includes(value)));
        b.disabled = s.phase !== 'ready';
        ingredients.append(b);
      }
      const notice = e('p', '', message);
      notice.setAttribute('role', 'status');
      const mix = rt.button(
        'Mix potion',
        () => {
          if (s.phase !== 'ready') return;
          if (!recipeMatches(selected, required)) {
            mistakes++;
            message =
              'Not this combination. The recipe needs ' +
              required.join(' and ') +
              '. Remove extra ingredients and try again.';
            rt.paint();
            return;
          }
          const points = efficientPoints(20, s.attempts.get(q.id), mistakes);
          if (!rt.reward(points)) return;
          flask.classList.add('potion-mixing');
          liquid.style.height = (s.solved / s.total) * 100 + '%';
          notice.textContent = 'A successful potion! +' + points + ' points';
          rt.animate(1000, () => rt.next());
        },
        'qb-button qb-button--mint'
      );
      mix.disabled = s.phase !== 'ready';
      panel.append(ingredients, notice, mix);
      area.append(world, panel);
    }
  };
}
