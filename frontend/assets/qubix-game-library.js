(function () {
  'use strict';
  const main = document.querySelector('main');
  if (!main) return;

  document.body.classList.add('qb-catalog-loading', 'qb-catalog-app');

  const categories = [
    ['alphabet_learning', 'Alphabet Learning'],
    ['phonics', 'Phonics'],
    ['spelling', 'Spelling'],
    ['vocabulary', 'Vocabulary'],
    ['picture_games', 'Picture Games'],
    ['memory_games', 'Memory Games'],
    ['matching', 'Matching'],
    ['quizzes', 'Quizzes'],
    ['flashcards', 'Flashcards'],
    ['reading', 'Reading'],
    ['math', 'Math'],
    ['khmer', 'Khmer'],
    ['other', 'Other']
  ];
  const categoryNames = new Map(categories);
  const fallbackIcons = {
    alphabet_learning: '🔤',
    phonics: '🔤',
    spelling: '🚀',
    vocabulary: '📚',
    reading: '📖',
    matching: '🧩',
    quizzes: '❓',
    flashcards: '🃏',
    math: '🔢',
    khmer: '🇰🇭',
    other: '🎮'
  };
  const engineNames = {
    picture_guessing: 'Picture guessing',
    multiple_choice: 'Multiple-choice quiz',
    matching_pairs: 'Matching pairs',
    flashcards: 'Flashcards'
  };
  const homepageScreenGames = [
    {
      slug: 'rabbit-racing',
      title: 'Rabbit Racing',
      short_description:
        'Race Dash the Rabbit Driver Bot. Correct answers give boosts; friendly retries keep you learning.',
      category: 'math',
      language: 'en',
      game_type: 'solo',
      thumbnail_url: '/assets/game-art/rabbit-racing-cover.webp',
      route: '/games/rabbit-racing/?ui=20261104-rabbit-racing-v1',
      homepageScreen: true
    },
    {
      slug: 'ship-battle',
      title: 'Ship Battle',
      short_description: 'Read, listen, and guide your ship through a word challenge.',
      category: 'phonics',
      language: 'dual',
      thumbnail_url: '/assets/game-art/ship-battle-cover.webp',
      route: '/games/ship-battle/',
      homepageScreen: true
    },
    {
      slug: 'alien-spelling',
      title: 'Alien Spelling Shuttle',
      short_description:
        'Choose the correct spelling from four answers to power a shuttle through ten galaxy checkpoints against an Alien Bot.',
      category: 'spelling',
      language: 'en',
      thumbnail_url: '/assets/game-art/alien-spelling-cover.webp',
      route: '/games/alien-spelling/',
      homepageScreen: true
    },
    {
      slug: 'wheel-spin-carnival',
      thumbnail_url: '/assets/game-art/wheel-spin-carnival-cover.webp',
      title: 'Wheel Spin Carnival',
      short_description: 'Add group members and spin the wheel to select a name at random.',
      category: 'other',
      language: 'en',
      icon: '🎡',
      route: '/games/wheel-spin-carnival/',
      homepageScreen: true
    },
    {
      slug: 'claw-machine-toy-drop',
      thumbnail_url: '/assets/game-art/claw-machine-toy-drop-cover.webp',
      title: 'Claw Machine Toy Drop',
      short_description: 'Guide the arcade claw to collect plush toys by matching sight words.',
      category: 'vocabulary',
      language: 'en',
      icon: '🕹️',
      route: '/games/?game=claw-machine-toy-drop',
      homepageScreen: true
    },
    {
      slug: 'potion-lab-alchemy',
      thumbnail_url: '/assets/game-art/potion-lab-alchemy-cover.webp',
      title: 'Potion Lab Alchemy',
      short_description:
        'Mix colorful ingredients by matching science terms, animal habitats, and definitions.',
      category: 'matching',
      language: 'en',
      icon: '🧪',
      route: '/games/?game=potion-lab-alchemy',
      homepageScreen: true
    },
    {
      slug: 'balloon-pop-math-sprint',
      thumbnail_url: '/assets/game-art/balloon-pop-math-sprint-cover.webp',
      title: 'Balloon Pop Math Sprint',
      short_description: 'Solve sums and pop the matching balloons. Answer sooner for bonus points.',
      category: 'math',
      language: 'en',
      icon: '🎈',
      route: '/games/?game=balloon-pop-math-sprint',
      homepageScreen: true
    }
  ];
  const filters = { search: '', category: '', language: '', age: '', difficulty: '', gameType: '' };
  // Compatibility catalog for the numbered library route. Keep this release
  // gate aligned with the canonical availability registry: these games remain
  // visible with their artwork but cannot launch during the client preview.
  const unavailableGameSlugs = new Set(['claw-machine-toy-drop', 'potion-lab-alchemy']);
  let games = [];
  let gameView = new URLSearchParams(window.location.search).get('view') === 'saved' ? 'saved' : 'all';
  const savedGamesKey = 'qb-game-library.saved';
  const savedGames = new Set();
  try {
    const stored = JSON.parse(localStorage.getItem(savedGamesKey) || '[]');
    if (Array.isArray(stored)) stored.filter((value) => typeof value === 'string').forEach((value) => savedGames.add(value));
  } catch { /* A blocked local store should not prevent the public catalog from loading. */ }
  const gameKey = (game) => String(game.slug || game.id || game.route || '');
  function persistSavedGames() {
    try { localStorage.setItem(savedGamesKey, JSON.stringify([...savedGames])); } catch { /* Storage is optional for public browsing. */ }
  }
  function setSaveFeedback(message) {
    const feedback = document.getElementById('qb-catalog-save-feedback');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.hidden = false;
    clearTimeout(setSaveFeedback.timer);
    setSaveFeedback.timer = setTimeout(() => { feedback.hidden = true; }, 1800);
  }

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className)
      node.className = className
        .split(' ')
        .map(
          (name) =>
            ({
              'qb-practice-steps': 'journey',
              'qb-practice-step-number': 'journey-icon',
              'qb-practice-step-badge': 'step-number',
              'qb-practice-arrow': 'journey-arrow',
              'qb-catalog-hero': 'page-title',
              'qb-practice-prompt': 'subtitle',
              'qb-catalog-search-row': 'search-row',
              'qb-catalog-search': 'search',
              'qb-catalog-filter-button': 'filter-toggle',
              'qb-catalog-tabs': 'collection-tabs',
              'qb-catalog-tab': 'collection-tab',
              'qb-catalog-tab-icon': 'collection-icon',
              'qb-catalog-tab-label': 'collection-name',
              'qb-catalog-community': 'community',
              'qb-catalog-community-icon': 'community-icon',
              'qb-catalog-community-copy': 'community-copy',
              'qb-catalog-shelf-heading': 'list-heading',
              'qb-catalog-section-hint': 'selected-count',
              'qb-catalog-grid': 'question-grid',
              'qb-game-card': 'question-card',
              'qb-live-pill': 'card-kind',
              'qb-game-meta': 'card-tags',
              'qb-catalog-play': 'card-action card-action--play'
            })[name] || name
        )
        .join(' ');
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  };
  const option = (select, value, text) => {
    const item = el('option', '', text);
    item.value = value;
    select.append(item);
  };
  const root = () => {
    main.replaceChildren();
    main.className = 'page-wrap';
  };
  const empty = (message, error) =>
    el('div', `qb-game-empty${error ? ' qb-game-error' : ''}`, message);

  function buildPage() {
    root();
    const steps = el('nav', 'qb-practice-steps');
    steps.setAttribute('aria-label', 'Practice steps');
    const makePracticeStep = (tag, label, number, symbol) => {
      const step = el(tag, 'qb-practice-step');
      const tile = el('span', 'qb-practice-step-number');
      tile.setAttribute('aria-hidden', 'true');
      tile.append(
        el('span', 'qb-practice-step-badge', String(number)),
        el('span', 'qb-practice-step-symbol', symbol)
      );
      const text = el('span', 'qb-practice-step-label');
      if (number === 1)
        text.append(
          document.createTextNode('Pick or create'),
          document.createElement('br'),
          document.createTextNode('questions')
        );
      else text.textContent = label;
      step.append(tile, text);
      return step;
    };
    const step1 = makePracticeStep('a', 'Pick or create questions', 1, '▱');
    step1.href = '/explore-questions.html#question-sets';
    const arrow = el('span', 'qb-practice-arrow', '›');
    arrow.setAttribute('aria-hidden', 'true');
    const step2 = makePracticeStep('a', 'Choose a game', 2, '♧');
    step2.href = '/07._qubix_game_library_arena_selection/code.html';
    step2.setAttribute('aria-current', 'step');
    const arrow2 = el('span', 'qb-practice-arrow', '›');
    arrow2.setAttribute('aria-hidden', 'true');
    const step3 = makePracticeStep('span', 'Play!', 3, '▷');
    step3.classList.add('journey-step');
    step3.setAttribute('aria-disabled', 'true');
    steps.append(step1, arrow, step2, arrow2, step3);
    main.append(steps);

    const hero = el('section', 'qb-catalog-hero');
    hero.append(el('h1', '', 'Choose a Game!'));
    const chosenSet = new URLSearchParams(window.location.search).get('questionSet');
    hero.append(
      el(
        'p',
        'qb-practice-prompt',
        chosenSet ? `⭐ Questions: ${chosenSet}` : '🎮 PICK A GAME TO START PLAYING!'
      )
    );

    main.append(hero);

    const searchRow = el('div', 'qb-catalog-search-row');
    searchRow.classList.add('qb-catalog-search-row');
    const searchInput = document.createElement('input');
    searchInput.className = 'search qb-catalog-search';
    searchInput.type = 'search';
    searchInput.id = 'qb-filter-search';
    searchInput.name = 'search';
    searchInput.placeholder = 'Search games...';
    searchInput.autocomplete = 'off';
    searchInput.setAttribute('aria-label', 'Search games');
    searchInput.addEventListener('input', () => {
      filters.search = searchInput.value;
      renderGames();
    });
    searchRow.append(searchInput);

    const form = el('form', 'qb-catalog-filters');
    form.setAttribute('role', 'search');
    form.addEventListener('submit', (event) => event.preventDefault());
    const addField = (labelText, name, values, placeholder) => {
      const wrap = el('div', 'qb-catalog-field');
      const label = el('label', '', labelText);
      label.htmlFor = `qb-filter-${name}`;
      let input;
      if (name === 'search') {
        input = document.createElement('input');
        input.type = 'search';
        input.placeholder = placeholder;
        input.autocomplete = 'off';
      } else {
        input = document.createElement('select');
        option(
          input,
          '',
          name === 'category'
            ? 'All categories'
            : name === 'language'
              ? 'Any language'
              : name === 'age'
                ? 'Any age'
                : name === 'difficulty'
                  ? 'Any difficulty'
                  : 'Any game type'
        );
        values.forEach(([value, text]) => option(input, value, text));
      }
      input.id = `qb-filter-${name}`;
      input.name = name;
      input.addEventListener(name === 'search' ? 'input' : 'change', () => {
        filters[name] = input.value;
        renderGames();
      });
      wrap.append(label, input);
      form.append(wrap);
    };
    addField('Learning category', 'category', categories, '');
    addField(
      'Language',
      'language',
      [
        ['en', 'English'],
        ['km', 'Khmer']
      ],
      ''
    );
    addField(
      'Age range',
      'age',
      [
        ['4-5', 'Ages 4–5'],
        ['6-7', 'Ages 6–7'],
        ['4-7', 'Ages 4–7']
      ],
      ''
    );
    addField(
      'Difficulty',
      'difficulty',
      [
        ['beginner', 'Beginner'],
        ['easy', 'Easy'],
        ['medium', 'Medium'],
        ['advanced', 'Advanced']
      ],
      ''
    );
    addField(
      'Game type',
      'gameType',
      [
        ['solo', 'Solo'],
        ['classroom', 'Classroom'],
        ['multiplayer', 'Multiplayer']
      ],
      ''
    );
    const filterPanel = el('div', 'qb-filter-panel');
    filterPanel.dataset.open = 'false';
    const filterSummary = el('button', 'qb-catalog-filter-button', 'Filters');
    filterSummary.classList.add('qb-catalog-filter-button');
    filterSummary.type = 'button';
    filterSummary.setAttribute('aria-expanded', 'false');
    const filterIcon = el('span', 'qb-filter-icon', '☰');
    filterIcon.setAttribute('aria-hidden', 'true');
    filterSummary.prepend(filterIcon);
    const setFilterOpen = (open) => {
      filterPanel.dataset.open = String(open);
      filterSummary.setAttribute('aria-expanded', String(open));
      form.hidden = !open;
    };
    filterSummary.addEventListener('click', () => setFilterOpen(filterPanel.dataset.open !== 'true'));
    form.hidden = true;
    const filterFooter = el('div', 'qb-catalog-filter-footer');
    const clearFilters = el('button', 'qb-catalog-filter-clear', 'Clear filters');
    clearFilters.type = 'button';
    clearFilters.addEventListener('click', () => {
      Object.keys(filters).forEach((key) => { filters[key] = ''; });
      searchInput.value = '';
      form.reset();
      renderGames();
    });
    const applyFilters = el('button', 'qb-catalog-filter-apply', 'Apply filters');
    applyFilters.type = 'button';
    applyFilters.addEventListener('click', () => {
      renderGames();
      setFilterOpen(false);
      filterSummary.focus();
    });
    filterFooter.append(clearFilters, applyFilters);
    form.append(filterFooter);
    // Keep the trigger and panel as sibling grid items. Nesting the form under
    // the state wrapper lets legacy details-era rules negotiate the open layout.
    filterPanel.append(filterSummary);
    searchRow.append(filterPanel, form);
    main.append(searchRow);

    const tabs = el('div', 'qb-catalog-tabs');
    tabs.setAttribute('role', 'group');
    tabs.setAttribute('aria-label', 'Game categories');
    [
      ['all', '🎮', 'All Games'],
      ['literacy', '📖', 'Literacy Games'],
      ['more', '⭐', 'Math & More']
    ].forEach(([view, icon, label]) => {
      const button = el('button', 'qb-catalog-tab');
      button.type = 'button';
      button.dataset.view = view;
      button.setAttribute('aria-pressed', String(view === gameView));
      button.append(
        el('span', 'qb-catalog-tab-icon', icon),
        el('span', 'qb-catalog-tab-label', label)
      );
      button.addEventListener('click', () => {
        gameView = view;
        tabs
          .querySelectorAll('.collection-tab')
          .forEach((tab) =>
            tab.setAttribute('aria-pressed', String(tab.dataset.view === gameView))
          );
        renderGames();
      });
      tabs.append(button);
    });
    main.append(tabs);
    if (gameView === 'saved') {
      searchRow.hidden = true;
      tabs.hidden = true;
      hero.querySelector('h1').textContent = 'Saved Games';
      hero.querySelector('.subtitle').textContent = 'YOUR SAVED GAMES';
    }
    const community = el('aside', 'qb-catalog-community');
    community.append(el('span', 'qb-catalog-community-icon', '🎮'));
    const communityCopy = el('span', 'qb-catalog-community-copy');
    communityCopy.append(
      el('strong', '', 'PICK YOUR NEXT ADVENTURE'),
      el('small', '', 'Choose your adventure settings before you play.')
    );
    community.append(communityCopy);
    main.append(community);
    const saveFeedback = el('p', 'qb-catalog-save-feedback', '');
    saveFeedback.id = 'qb-catalog-save-feedback';
    saveFeedback.setAttribute('role', 'status');
    saveFeedback.setAttribute('aria-live', 'polite');
    saveFeedback.hidden = true;
    main.append(saveFeedback);

    const resultBar = el('div', 'qb-catalog-results');
    const count = el('p', 'qb-catalog-count', '');
    count.id = 'qb-catalog-count';
    count.setAttribute('aria-live', 'polite');
    resultBar.append(count);
    const shelf = el('section', 'qb-catalog-shelf');
    shelf.setAttribute('aria-label', 'Published games');
    const shelfHeading = el('div', 'qb-catalog-shelf-heading');
    shelfHeading.append(
      el('h2', '', 'GAMES TO EXPLORE'),
      el('span', 'qb-catalog-section-hint', 'CHOOSE A GAME TO BEGIN')
    );
    shelf.append(shelfHeading);
    shelf.append(resultBar);
    const grid = el('div', 'qb-catalog-grid');
    grid.id = 'qb-catalog-grid';
    shelf.append(grid);
    main.append(shelf);
  }

  function matches(game) {
    if (gameView === 'saved' && !savedGames.has(gameKey(game))) return false;
    const literacyCategories = [
      'alphabet_learning',
      'phonics',
      'spelling',
      'vocabulary',
      'reading'
    ];
    if (gameView === 'literacy' && !literacyCategories.includes(game.category)) return false;
    if (gameView === 'more' && literacyCategories.includes(game.category)) return false;
    const term = filters.search.trim().toLocaleLowerCase();
    const languageName =
      { en: 'english en', km: 'khmer khm', dual: 'english khmer bilingual' }[game.language] || '';
    const engineName = engineNames[game.engine_type] || '';
    if (
      term &&
      ![
        game.title,
        game.short_description,
        categoryNames.get(game.category),
        game.language,
        languageName,
        game.difficulty,
        game.game_type,
        engineName
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase()
        .includes(term)
    )
      return false;
    if (filters.category && game.category !== filters.category) return false;
    if (filters.language && ![filters.language, 'dual'].includes(game.language)) return false;
    if (filters.difficulty && game.difficulty !== filters.difficulty) return false;
    if (filters.gameType && game.game_type !== filters.gameType) return false;
    if (filters.age) {
      const [min, max] = filters.age.split('-').map(Number);
      if (game.min_age == null || game.max_age == null || game.max_age < min || game.min_age > max)
        return false;
    }
    return true;
  }

  function withQuestionSet(route) {
    const chosen = new URLSearchParams(location.search).get('questionSet');
    const destination = new URL(route, location.origin);
    destination.searchParams.set(
      'ui',
      destination.pathname.startsWith('/games/rabbit-racing')
        ? '20261105-rabbit-ui-r2'
        : '20261105-main-flow'
    );
    if (chosen) destination.searchParams.set('questionSet', chosen);
    return destination.pathname + destination.search + destination.hash;
  }
  function gamePlayHref(game) {
    if (unavailableGameSlugs.has(game?.slug)) return '';
    if (
      game.homepageScreen &&
      typeof game.route === 'string' &&
      game.route.startsWith('/') &&
      !game.route.includes('..')
    )
      return withQuestionSet(game.route);
    if (engineNames[game.engine_type] && game.id)
      return withQuestionSet(`/game-player.html?activity_id=${encodeURIComponent(game.id)}`);
    if (typeof game.route === 'string' && game.route.startsWith('/') && !game.route.includes('..'))
      return withQuestionSet(game.route);
    return '';
  }

  function gameCard(game) {
    const card = el('article', 'qb-game-card');
    card.dataset.slug = game.slug || '';
    const art = el('div', 'qb-game-art');
    const saved = savedGames.has(gameKey(game));
    const saveButton = el('button', 'qb-game-save');
    saveButton.type = 'button';
    saveButton.setAttribute('aria-pressed', String(saved));
    saveButton.setAttribute('aria-label', `${saved ? 'Remove' : 'Save'} ${game.title || 'game'} ${saved ? 'from' : 'to'} Saved Games`);
    saveButton.title = saved ? 'Remove from Saved Games' : 'Save to Saved Games';
    saveButton.innerHTML = '<span aria-hidden="true">♥</span>';
    saveButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const key = gameKey(game);
      const nextSaved = !savedGames.has(key);
      if (nextSaved) savedGames.add(key); else savedGames.delete(key);
      persistSavedGames();
      setSaveFeedback(nextSaved ? `${game.title || 'Game'} saved.` : `${game.title || 'Game'} removed.`);
      renderGames();
    });
    art.append(saveButton);
    const fallback = el('span', '', game.icon || fallbackIcons[game.category] || '🎮');
    fallback.setAttribute('aria-hidden', 'true');
    art.append(fallback);
    const localArt = {
      'ship-battle': '/assets/game-art/ship-battle-cover.webp',
      'alien-spelling': '/assets/game-art/alien-spelling-cover.webp'
    }[game.slug];
    const artwork = window.QBGameThumbnails?.[game.slug] || game.thumbnail_url || localArt;
    const playHref = gamePlayHref(game);
    if (artwork) {
      const image = document.createElement('img');
      image.src = artwork;
      image.alt = '';
      image.className = artwork.endsWith('.svg') ? 'qb-game-illustration' : '';
      image.loading = 'lazy';
      image.addEventListener('load', () => fallback.remove(), { once: true });
      image.addEventListener('error', () => image.remove(), { once: true });
      if (playHref) {
        const thumbnailLink = el('a', 'qb-game-art-link');
        thumbnailLink.href = playHref;
        thumbnailLink.setAttribute(
          'aria-label',
          `${game.title || 'Game'}: ${engineNames[game.engine_type] ? 'play' : 'open game'}`
        );
        thumbnailLink.append(image);
        art.append(thumbnailLink);
      } else art.append(image);
    } else if (playHref) {
      const thumbnailLink = el('a', 'qb-game-art-link');
      thumbnailLink.href = playHref;
      thumbnailLink.setAttribute('aria-label', `${game.title || 'Game'}: open game`);
      art.append(thumbnailLink);
    }
    const content = el('div', 'qb-game-content');
    content.append(el('span', 'qb-live-pill', categoryNames.get(game.category) || 'Learning game'));
    content.append(el('h3', '', game.title || 'Learning game'));
    content.append(el('p', '', game.short_description || 'Explore this learning activity.'));
    const meta = el('div', 'qb-game-meta');
    const language = { en: 'English', km: 'Khmer', dual: 'English + Khmer' }[game.language];
    meta.append(el('span', '', language || 'Language not listed'));
    if (engineNames[game.engine_type]) meta.append(el('span', '', engineNames[game.engine_type]));
    if (game.min_age != null && game.max_age != null)
      meta.append(el('span', '', `Ages ${game.min_age}–${game.max_age}`));
    else if (game.min_age != null) meta.append(el('span', '', `Ages ${game.min_age}+`));
    else if (game.max_age != null) meta.append(el('span', '', `Up to age ${game.max_age}`));
    if (game.difficulty)
      meta.append(el('span', '', game.difficulty[0].toUpperCase() + game.difficulty.slice(1)));
    if (game.duration_minutes != null) meta.append(el('span', '', `${game.duration_minutes} min`));
    if (game.game_type)
      meta.append(
        el(
          'span',
          '',
          { solo: 'Solo', classroom: 'Classroom', multiplayer: 'Multiplayer' }[game.game_type]
        )
      );
    content.append(meta);
    if (playHref) {
      const play = el('a', 'card-action catalog-play-now', 'Play Now');
      play.href = playHref;
      content.append(play);
    } else {
      const unavailable = el('button', 'card-action catalog-coming-soon', 'Coming Soon');
      unavailable.type = 'button';
      unavailable.disabled = true;
      content.append(unavailable);
    }
    card.append(art, content);
    return card;
  }

  function renderGames() {
    const grid = document.getElementById('qb-catalog-grid');
    const count = document.getElementById('qb-catalog-count');
    if (!grid || !count) return;
    document.getElementById('qb-library-more-note')?.remove();
    const filtered = games.filter(matches);
    const firstTen = filtered.slice(0, 10);
    count.textContent =
      filtered.length > 10
        ? `Showing the first 10 of ${filtered.length} games`
        : `${firstTen.length} ${firstTen.length === 1 ? 'game' : 'games'}`;
    grid.replaceChildren();
    if (!filtered.length) {
      const state = empty(
        gameView === 'saved'
          ? 'No saved games yet. Tap a heart to keep a game here.'
          : games.length
          ? 'No games match those filters. Try changing or clearing a filter.'
          : 'No published games are available to this account yet.'
      );
      if (gameView === 'saved') {
        const explore = el('a', 'qb-button qb-button--blue', 'Explore Games');
        explore.href = '/07._qubix_game_library_arena_selection/code.html';
        state.append(explore);
      }
      grid.append(state);
      return;
    }
    grid.append(...firstTen.map(gameCard));
    if (
      games.length > 0 &&
      games.length <= 10 &&
      !filters.search &&
      !filters.category &&
      !filters.language &&
      !filters.age &&
      !filters.difficulty &&
      !filters.gameType &&
      gameView === 'all'
    ) {
      const note = el(
        'p',
        'qb-game-coming-note',
        'More adventures will appear here as new activities are published.'
      );
      note.id = 'qb-library-more-note';
      grid.after(note);
    }
  }

  function includeHomepageScreens(publishedGames = []) {
    const bySlug = new Map(homepageScreenGames.map((game) => [game.slug, game]));
    for (const published of publishedGames) {
      const featured = bySlug.get(published.slug);
      bySlug.set(
        published.slug,
        featured
          ? { ...published, ...featured, id: published.id, engine_type: published.engine_type }
          : published
      );
    }
    return Array.from(bySlug.values());
  }

  function showHomepageScreens(message) {
    games = homepageScreenGames;
    renderGames();
    const grid = document.getElementById('qb-catalog-grid');
    document.getElementById('qb-homepage-screens-note')?.remove();
    const notice = el('p', 'qb-game-coming-note', message);
    notice.id = 'qb-homepage-screens-note';
    grid.after(notice);
  }

  async function load() {
    buildPage();
    const grid = document.getElementById('qb-catalog-grid');
    grid.setAttribute('aria-busy', 'true');
    games = homepageScreenGames;
    renderGames();
    // Saved Games is a local public view. Render the canonical built-in catalog
    // directly so an account-library response cannot hide locally saved cards.
    if (gameView === 'saved') {
      games = homepageScreenGames;
      renderGames();
      return;
    }
    try {
      if (!window.QBSupabase?.configured) {
        showHomepageScreens(
          'The published game library is not connected yet. These existing activities are ready to explore.'
        );
        return;
      }
      const result = await QBSupabase.getGameLibrary();
      if (!result.authenticated) {
        if (result.authorized) {
          games = includeHomepageScreens(
            Array.from(new Map(result.games.map((game) => [game.id, game])).values())
          );
          renderGames();
          return;
        }
        throw new Error('The public game list is unavailable.');
      }
      if (!result.authorized) {
        root();
        main.append(
          empty(
            'We couldn’t confirm this account’s library access. Please sign in again or contact your administrator.',
            true
          )
        );
        return;
      }
      const accountLink = document.querySelector('.qb-library-header #qb-catalog-account');
      if (accountLink) {
        accountLink.hidden = false;
        document.getElementById('qb-start-wrap')?.setAttribute('hidden', '');
        accountLink.addEventListener('click', async (event) => {
          event.preventDefault();
          try {
            await QBSupabase.signOut();
            location.assign('/16._qubix_unified_sign_in_sign_up/code.html');
          } catch (error) {
            root();
            main.append(empty(error?.message || 'Sign out failed. Please try again.', true));
          }
        });
      }
      games = includeHomepageScreens(
        Array.from(new Map(result.games.map((game) => [game.id, game])).values())
      );
      renderGames();
    } catch (error) {
      const missingPublicCatalog = /get_public_game_library|schema cache/i.test(
        error?.message || ''
      );
      const message = missingPublicCatalog
        ? 'We’re getting the public game shelf ready. Please try again shortly.'
        : error && error.message
          ? `We couldn’t load the game library: ${error.message}`
          : 'We couldn’t load the game library. Please try again.';
      showHomepageScreens(`${message} The existing homepage activities are still available below.`);
      // Keep the catalog error state informational. Recovery is available by
      // refreshing or revisiting the library, so do not add a standalone
      // retry control to the page.
      document.getElementById('qb-library-retry')?.remove();
    } finally {
      document.body.classList.remove('qb-catalog-loading');
      main.removeAttribute('aria-busy');
      document.querySelector('#qb-catalog-grid')?.removeAttribute('aria-busy');
    }
  }

  load();
  document.addEventListener('click', (event) => {
    const panel = document.querySelector('.qb-filter-panel');
    if (panel?.dataset.open !== 'true' || panel.contains(event.target)) return;
    panel.querySelector('.qb-catalog-filter-button')?.click();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const panel = document.querySelector('.qb-filter-panel');
    if (panel?.dataset.open !== 'true') return;
    panel.querySelector('.qb-catalog-filter-button')?.click();
  });
})();
