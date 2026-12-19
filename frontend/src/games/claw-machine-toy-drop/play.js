export { buildQuestions } from './questions.js?v=11';
import { catchToy, efficientPoints } from '../shared/mechanics.js';

const art = {
  cabinet: new URL('./assets/claw-cabinet.png', import.meta.url).href,
  claw: new URL('./assets/claw-mechanism.png', import.meta.url).href,
  plush: new URL('./assets/plush-star-bear.png', import.meta.url).href
};

export function mount(rt) {
  let position = 50, round = null, note = '', clawRig, botRig, botView;
  let botNote = 'Waiting for its first claw turn.';
  const sequenceTokens = { player: 0, competitor: 0 };
  const values = [10, 15, 20, 15];
  const toys = values.map((points, i) => ({ points, x: 12.5 + i * 25, color: i }));
  const radius = { easy: 10, medium: 8, hard: 6 }[rt.config.difficulty];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function image(src, className, alt = '') {
    const node = document.createElement('img');
    node.src = src; node.className = className; node.alt = alt; node.decoding = 'async';
    return node;
  }
  function wait(ms, token, actor) {
    return new Promise(resolve => window.setTimeout(() => resolve(token === sequenceTokens[actor]), reduced ? 0 : ms));
  }
  async function animateClaw(rig, target, caught, actor) {
    const token = ++sequenceTokens[actor], stage = rig?.closest('.claw-cabinet');
    if (!rig || !stage) return false;
    stage.dataset.actor = actor; rig.classList.remove('is-opening', 'is-closing', 'is-lifting', 'is-dropping'); rig.style.left = position + '%';
    rt.playEffect?.('motor');
    await wait(250, token, actor); if (token !== sequenceTokens[actor]) return false;
    rig.style.left = target + '%'; await wait(500, token, actor); if (token !== sequenceTokens[actor]) return false;
    rig.classList.add('is-dropping'); await wait(650, token, actor); if (token !== sequenceTokens[actor]) return false;
    if (caught) {
      rt.playEffect?.('impact');
      rig.classList.add('is-closing');
      const carry = image(art.plush, 'carried-toy', 'Collected plush toy'); rig.append(carry);
      stage.querySelector('[data-toy="' + caught.color + '"]')?.classList.add('is-hidden');
      await wait(330, token, actor); if (token !== sequenceTokens[actor]) return false;
      rig.classList.remove('is-dropping'); rig.classList.add('is-lifting'); await wait(650, token, actor); if (token !== sequenceTokens[actor]) return false;
      rig.classList.remove('is-lifting'); rig.style.left = '88%'; await wait(600, token, actor); if (token !== sequenceTokens[actor]) return false;
      rt.playEffect?.('splash');
      carry.classList.add('is-released'); await wait(500, token, actor); carry.remove(); return true;
    }
    rig.classList.remove('is-dropping'); rig.classList.add('is-opening'); await wait(400, token, actor); return token === sequenceTokens[actor];
  }
  function buildCabinet(e, actor) {
    const world = e('section', 'claw-cabinet'); world.dataset.actor = actor;
    world.append(image(art.cabinet, 'claw-machine-art', actor === 'player' ? 'Player claw machine' : 'Competitor claw machine'));
    const chamber = e('div', 'claw-chamber'), rail = e('div', 'claw-rail');
    const rig = e('div', actor === 'player' ? 'claw-rig' : 'claw-rig bot-claw-rig');
    rig.append(e('span', 'claw-cable'), image(art.claw, 'claw-art', actor === 'player' ? 'Player claw' : 'Competitor claw')); rail.append(rig);
    const shelf = e('div', 'toy-shelf');
    toys.forEach(toy => { const tile = e('div', 'toy-target'); tile.dataset.toy = String(toy.color); tile.append(image(art.plush, 'claw-toy', 'Plush prize'), e('strong', '', toy.points + ' points')); shelf.append(tile); });
    chamber.append(rail, shelf); world.append(chamber); return { world, rig, shelf };
  }
  return {
    dispose() { sequenceTokens.player++; sequenceTokens.competitor++; },
    botAction(d) {
      if (!d.correct) { botNote = 'The competitor missed this turn.'; return { score: 0 }; }
      const target = toys[Math.floor(d.aim * toys.length)], aim = target.x + (d.aim < 0.8 ? 0 : radius + 2), caught = catchToy(aim, toys, radius);
      botNote = 'Competitor claw is collecting a prize…';
      void animateClaw(botRig, aim, caught, 'competitor').then(() => { botNote = caught ? 'Competitor collected ' + caught.points + ' points.' : 'Competitor missed the prize.'; if (botView) botView.textContent = botNote; });
      return { score: caught?.points || 0, message: botNote };
    },
    onWrong() {
      const target = toys[Math.floor(Math.random() * toys.length)]; botNote = 'Wrong answer — the competitor claw is moving.'; if (botView) botView.textContent = botNote;
      void animateClaw(botRig, target.x, target, 'competitor').then(completed => {
        if (completed && rt.session.resolveWrong()) rt.next();
      });
    },
    update() { if (botView) botView.textContent = botNote; },
    render(area) {
      const { session: s, element: e } = rt, q = s.question;
      if (round !== q.id) { round = q.id; position = 50; note = ''; sequenceTokens.player++; sequenceTokens.competitor++; }
      const panel = e('section', 'play-card');
      if (['question', 'feedback'].includes(s.phase)) {
        panel.append(e('h2', '', q.prompt), e('p', '', 'Answer correctly to activate your claw.')); rt.hint(panel, q);
        const answers = e('div', 'answer-grid');
        q.options.forEach((o, i) => { const b = rt.button(o.label, () => { const result = rt.answer(o.value); if (result.accepted) rt.paint(); }, 'answer-button answer-' + i); b.disabled = s.phase !== 'question'; answers.append(b); });
        panel.append(answers); area.append(panel); return;
      }
      const battlefield = e('div', 'claw-battlefield'), player = buildCabinet(e, 'player'), competitor = buildCabinet(e, 'competitor');
      clawRig = player.rig; botRig = competitor.rig; battlefield.append(player.world, competitor.world);
      botView = e('p', 'bot-claw-action', botNote); battlefield.append(botView);
      panel.append(e('h2', '', 'Claw activated!'), e('p', '', 'Aim above a prize, then drop to collect it.'));
      const label = e('label', '', 'Claw position'), slider = e('input'); slider.type = 'range'; slider.min = '0'; slider.max = '100'; slider.value = String(position); slider.setAttribute('aria-label', 'Claw position');
      slider.addEventListener('input', () => { if (s.phase === 'ready') { position = Number(slider.value); clawRig.style.left = position + '%'; } }); label.append(slider); panel.append(label);
      const controls = e('div', 'play-tools'), move = delta => { if (s.phase !== 'ready') return; position = Math.max(0, Math.min(100, position + delta)); slider.value = String(position); clawRig.style.left = position + '%'; };
      const drop = rt.button('Drop claw', async () => {
        if (s.phase !== 'ready') return; slider.disabled = true; controls.querySelectorAll('button').forEach(button => { button.disabled = true; });
        const caught = catchToy(position, toys, radius), points = caught ? efficientPoints(caught.points, s.attempts.get(q.id)) : 0, completed = await animateClaw(clawRig, position, caught, 'player');
        if (!completed) return; if (caught && rt.reward(points)) { rt.playEffect?.('success'); note = 'Collected a plush prize · +' + points + ' points!'; } else note = 'The claw missed. Try a closer aim next round.';
        panel.append(e('p', 'claw-result', note)); rt.animate(700, () => rt.next());
      }, 'qb-button qb-button--mint');
      controls.append(rt.button('Move left', () => move(-5)), rt.button('Move right', () => move(5)), drop); panel.append(controls); area.append(battlefield, panel);
    }
  };
}
