export { buildQuestions } from '../shared/content/arithmetic.js?v=11';
import { efficientPoints } from '../shared/mechanics.js';
export function mount(rt) {
  let botView,
    botNote = 'Math Bot is studying its balloons.';
  return {
    botAction(d) {
      botNote = d.correct
        ? '🎈 Pop! Math Bot chose its correct balloon.'
        : '🎈 Math Bot chose an incorrect balloon this turn.';
      return { score: d.correct ? 20 : 0, message: botNote };
    },
    update() {
      if (botView) botView.textContent = botNote;
    },
    render(area) {
      const { session: s, element: e } = rt,
        q = s.question,
        panel = e('section', 'play-card');
      panel.append(
        e('h2', '', q.prompt),
        e(
          'p',
          '',
          'Pop the correct answer. The thinking timer gives a small speed bonus; it never stops you from trying again.'
        )
      );
      rt.hint(panel, q);
      area.append(panel);
      const sky = e('section', 'balloon-sky');
      sky.setAttribute('aria-label', 'Four answer balloons');
      q.options.forEach((o, i) => {
        const b = rt.button(
          o.label,
          () => {
            const r = rt.answer(o.value);
            if (!r.accepted) return;
            if (!r.correct) {
              rt.paint();
              return;
            }
            const points = efficientPoints(rt.seconds > 0 ? 20 : 10, s.attempts.get(q.id));
            if (!rt.reward(points)) return;
            b.classList.add('balloon-popped');
            rt.animate(650, () => rt.next());
          },
          'number-balloon balloon-' + i
        );
        b.setAttribute('aria-label', 'Pop ' + o.label);
        b.disabled = s.phase !== 'question';
        b.style.setProperty('--delay', -i * 0.7 + 's');
        sky.append(b);
      });
      botView = e('p', 'bot-balloon-action', botNote);
      area.append(
        sky,
        botView,
        e('p', 'collection-count', 'Your balloons popped ' + s.solved + ' / ' + s.total)
      );
    }
  };
}
