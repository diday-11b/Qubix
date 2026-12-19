import { isAvailable } from './shared/availability.js?v=11';
import { renderSettings } from './shared/settings.js?v=11';
import { findGame } from './registry.js?v=13';
import { loadSelection, gameHref } from './shared/question-selection.js?v=11';
import { renderCatalog } from './catalog.js?v=14';
import { renderIntroduction } from './shared/introduction.js?v=11';
import { element, link } from './shared/dom.js?v=11';

const root = document.querySelector('#game-app');
const standaloneAliases = new Set(['ship-battle', 'wheel-spin-carnival', 'alien-spelling', 'balloon-pop-math-sprint']);

async function renderRoute(params) {
  const slug = params.get('game');
  if (standaloneAliases.has(slug)) {
    const query = new URLSearchParams(params);
    query.delete('game');
    query.delete('view');
    location.replace('/games/' + slug + '/' + (query.toString() ? '?' + query : ''));
    return;
  }

  const selection = await loadSelection(location.search);
  if (!slug) {
    renderCatalog(root, selection);
    return;
  }

  const game = findGame(slug);
  if (!game) {
    document.title = 'Game not found — Qubix';
    root.replaceChildren(
      element('h1', '', 'Game not found'),
      element('p', '', 'Choose a game from the library.'),
      link('← Games to explore', gameHref(null, selection))
    );
    return;
  }
  if (!isAvailable(game)) {
    document.title = game.title + ' — Coming Soon';
    root.replaceChildren(
      element('h1', '', game.title),
      element('p', '', 'Coming Soon'),
      link('← Games to explore', gameHref(null, selection))
    );
    return;
  }

  const view = params.get('view');
  if (!view) renderIntroduction(root, game, selection);
  else if (view === 'settings' && game.settings) renderSettings(root, game, selection);
  else if (view === 'play' && game.gameplay) {
    try {
      const { startGame } = await import('./shared/play.js?v=11');
      await startGame(root, game, selection);
    } catch {
      document.title = 'Game unavailable — Qubix';
      const notice = element('p', '', 'The game could not start. Review your settings to try again.');
      notice.setAttribute('role', 'alert');
      root.replaceChildren(
        element('h1', '', 'Game unavailable'),
        notice,
        link('Review Game Settings', gameHref(game.slug, selection, 'settings'))
      );
    }
  } else {
    document.title = 'Screen unavailable — Qubix';
    root.replaceChildren(
      element('h1', '', 'This screen is not available'),
      link('Back to Introduction', gameHref(game.slug, selection))
    );
  }
}

try {
  await renderRoute(new URLSearchParams(location.search));
} catch {
  const message = element('p', '', 'We could not load the game library. Please try again.');
  message.setAttribute('role', 'alert');
  const retry = element('button', 'qb-button', 'Try again');
  retry.type = 'button';
  retry.addEventListener('click', () => location.reload());
  root.replaceChildren(
    element('h1', '', 'Let’s try that again'),
    message,
    retry,
    link('Back to questions', '/questions/#question-sets')
  );
} finally {
  root.removeAttribute('aria-busy');
}

window.addEventListener('popstate', () => location.reload());
