(() => {
  const FOOTER_INTERACTIONS_ENABLED = false;
  const lockFooters = (scope = document) => {
    if (FOOTER_INTERACTIONS_ENABLED) return;
    scope.querySelectorAll?.('footer, qb-site-footer').forEach((footer) => {
      footer.dataset.qbFooterDisabled = 'true';
      footer.querySelectorAll('a, button').forEach((control) => {
        control.setAttribute('aria-disabled', 'true');
        control.setAttribute('tabindex', '-1');
      });
    });
  };
  document.addEventListener('click', (event) => {
    if (!FOOTER_INTERACTIONS_ENABLED && event.target.closest?.('footer, qb-site-footer')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  document.addEventListener('keydown', (event) => {
    if (!FOOTER_INTERACTIONS_ENABLED && (event.key === 'Enter' || event.key === ' ')
      && event.target.closest?.('footer, qb-site-footer')) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  lockFooters();
  new MutationObserver(() => lockFooters()).observe(document.documentElement, { childList: true, subtree: true });

  const mascot = `<svg viewBox="0 0 96 96" role="img" aria-label="Friendly lion mascot" xmlns="http://www.w3.org/2000/svg"><path d="M48 5 57 13 69 10 74 22 87 27 83 40 91 50 82 60 84 73 70 77 64 89 51 84 40 91 31 81 18 82 16 68 5 61 12 49 6 37 18 29 20 16 34 17z" fill="#ffd76a" stroke="#253247" stroke-width="4" stroke-linejoin="round"/><path d="M48 20c18 0 28 13 28 31S66 78 48 78 20 69 20 51s10-31 28-31Z" fill="#fff" stroke="#253247" stroke-width="3"/><path d="M34 48a4 5 0 1 0 0-10 4 5 0 0 0 0 10Zm28 0a4 5 0 1 0 0-10 4 5 0 0 0 0 10Z" fill="#253247"/><path d="M42 55q6-6 12 0l-6 6z" fill="#ff9a8b" stroke="#253247" stroke-width="2" stroke-linejoin="round"/><path d="M48 61q-7 8-13 1m13-1q7 8 13 1" fill="none" stroke="#253247" stroke-width="2.5" stroke-linecap="round"/><path d="M24 53h14m-14 7h15m33-7H58m14 7H57" stroke="#253247" stroke-width="1.8" stroke-linecap="round"/></svg>`;


  const selectedSet = new URLSearchParams(location.search).get('questionSet');
  function preserveSelectedSet(scope) {
    if (!selectedSet) return;
    scope.querySelectorAll('a[href]').forEach(link => {
      const target = new URL(link.getAttribute('href'), location.href);
      if (target.origin === location.origin && ['/02._qubix_explore_games_catalog/code.html', '/07._qubix_game_library_arena_selection/code.html'].includes(target.pathname)) {
        target.searchParams.set('questionSet', selectedSet);
        link.href = target.pathname + target.search + target.hash;
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => preserveSelectedSet(document), { once: true });
  else preserveSelectedSet(document);

  const adventureHome = '/01._qubix_public_homepage/code.html';
  const savedGames = '/07._qubix_game_library_arena_selection/code.html?view=saved';
  const menu = [
    ['Start Here', adventureHome],
    ['My Questions', '/explore-questions.html#question-sets'],
    ['Teacher Tools', '/teacher-tools/index.html'],
    ['Phonics &amp; More', [
      ['Step-by-Step Phonics', '🔤'],
      ['Advanced Phonics', '🔡'],
      ['CVC Practice', '🧩'],
      ['Sight Words Practice', '👁️'],
      ['Interactive Books', '📚'],
      ['Reading Comprehension', '📖'],
      ['Picture Dictionary', '🖼️'],
      ['Printable Worksheets', '🖨️']
    ]],
    ['Saved Games', savedGames],
    ['Students &amp; Groups', [
      ['Students &amp; Groups', '👥'],
      ['Assignments', '📋'],
      ['Analytics', '📊'],
      ['Rewards', '⭐']
    ]]
  ];
  const displayLabel = {
    'Start Here': 'Start\nHere',
    'My Questions': 'My\nQuestions',
    'Teacher Tools': 'Teacher\nTools',
    'Phonics & More': 'Phonics\n& More',
    'Saved Games': 'Saved\nGames',
    'Students & Groups': 'Students\n& Groups'
  };
  const khmerNavigation = {
    'Menu': 'ម៉ឺនុយ', 'Start Here': 'ចាប់ផ្ដើមនៅទីនេះ', 'My Questions': 'សំណួររបស់ខ្ញុំ',
    'Teacher Tools': 'ឧបករណ៍គ្រូបង្រៀន', 'Phonics & More': 'សូរសព្ទ និងច្រើនទៀត',
    'Saved Games': 'ហ្គេមដែលបានរក្សាទុក', 'Students & Groups': 'សិស្ស និងក្រុម',
    'Step-by-Step Phonics': 'រៀនសូរសព្ទតាមជំហាន', 'Advanced Phonics': 'សូរសព្ទកម្រិតខ្ពស់',
    'CVC Practice': 'ហាត់អានពាក្យ CVC', 'Sight Words Practice': 'ហាត់ស្គាល់ពាក្យដោយមើល',
    'Interactive Books': 'សៀវភៅអន្តរកម្ម', 'Reading Comprehension': 'ការអានយល់អត្ថន័យ',
    'Picture Dictionary': 'វចនានុក្រមរូបភាព', 'Printable Worksheets': 'សន្លឹកកិច្ចការសម្រាប់បោះពុម្ព',
    'Assignments': 'កិច្ចការ', 'Analytics': 'របាយការណ៍វិភាគ', 'Rewards': 'រង្វាន់',
    'Coming Soon': 'នឹងមកដល់ឆាប់ៗនេះ'
  };
  const footerConfig = {
    explore: [
      ['Classroom Games', null],
      ['Teacher Tools', null],
      ['Blog', null],
      ['Pricing', null]
    ],
    help: [
      ['Support', null],
      ['Refund', null]
    ],
    legal: [
      ['Privacy', null], ['Student Privacy', null], ['Security', null],
      ['Terms', null], ['Privacy Choices', null]
    ],
    community: null,
    contact: null
  };
  const footerText = {
    en: { intro: 'Playful English and Khmer learning for children and teachers.', safety: 'Safe, ad-free learning space', explore: 'Explore', help: 'Help', legal: 'Legal', contact: 'Contact Us', communityLink: 'Teacher Community', copyright: 'Qubix' },
    km: { intro: 'ការរៀនភាសាអង់គ្លេស និងខ្មែរដ៏រីករាយសម្រាប់កុមារ និងគ្រូបង្រៀន។', safety: 'កន្លែងរៀនមានសុវត្ថិភាព គ្មានការផ្សព្វផ្សាយ', explore: 'ស្វែងយល់', help: 'ជំនួយ', legal: 'ច្បាប់', contact: 'ទាក់ទងមកយើង', communityLink: 'សហគមន៍គ្រូបង្រៀន', copyright: 'Qubix' }
  };
  const footerList = items => items.map(([label, href]) => href
    ? `<a href="${href}">${label}</a>`
    : `<span class="qb-footer-unavailable" aria-disabled="true">${label}</span>`).join('');
  const footerActions = text => [
    footerConfig.community
      ? `<a class="qb-footer-community-action" href="${footerConfig.community}" target="_blank" rel="noopener noreferrer">${text.communityLink}</a>`
      : `<span class="qb-footer-community-action qb-footer-unavailable" aria-disabled="true">${text.communityLink}</span>`,
    footerConfig.contact
      ? `<a class="qb-footer-contact-action" href="${footerConfig.contact}">${text.contact}</a>`
      : `<span class="qb-footer-contact-action qb-footer-unavailable" aria-disabled="true">${text.contact}</span>`
  ].join('');

  class QBSiteFooter extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = this;
      root.innerHTML = `<link rel="stylesheet" href="/assets/qubix-design-system.css?v=footer-standard-1">
        <footer class="qb-footer"><div class="qb-footer-inner">
          <section class="qb-footer-brand"><p data-footer="intro"></p><span class="qb-footer-safety" data-footer="safety"></span></section>
          <nav class="qb-footer-links" aria-label="Explore"><h2 data-footer="explore"></h2><div data-footer-list="explore"></div></nav>
          <nav class="qb-footer-links" aria-label="Help"><h2 data-footer="help"></h2><div data-footer-list="help"></div></nav>
          <nav class="qb-footer-links" aria-label="Legal"><h2 data-footer="legal"></h2><div data-footer-list="legal"></div></nav>
          <section class="qb-footer-community"><div class="qb-footer-actions" data-footer-actions></div><p class="qb-footer-copyright">© <span data-footer-year></span> <span data-footer="copyright"></span></p></section>
        </div></footer>`;
      const translate = () => {
        const language = document.documentElement.lang === 'km' ? 'km' : 'en';
        const text = footerText[language];
        root.querySelectorAll('[data-footer]').forEach(node => { node.textContent = text[node.dataset.footer]; });
        root.querySelector('[data-footer-list="explore"]').innerHTML = footerList(footerConfig.explore);
        root.querySelector('[data-footer-list="help"]').innerHTML = footerList(footerConfig.help);
        root.querySelector('[data-footer-list="legal"]').innerHTML = footerList(footerConfig.legal);
        root.querySelector('[data-footer-actions]').innerHTML = footerActions(text);
        root.querySelector('[data-footer-year]').textContent = new Date().getFullYear();
      };
      translate();
      new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }
  customElements.define('qb-site-footer', QBSiteFooter);
  const selectionKeys = ['questionSet', 'questionSetId'];
  const locationMatches = (href) => {
    const target = new URL(href, location.origin);
    const current = new URL(location.href);
    if (target.pathname !== current.pathname) return false;
    if (target.hash !== current.hash) return false;
    for (const [key, value] of target.searchParams) {
      if (current.searchParams.get(key) !== value) return false;
    }
    return true;
  };

  function adventureItem([label, target], index) {
    const current = (href) => locationMatches(href) ? ' aria-current="page"' : '';
    if (typeof target === 'string') {
      return `<a class="qb-adventure-link" data-nav-item="${label}" href="${target}"${current(target)}><span data-adventure-label="${label}">${label}</span></a>`;
    }
    const selected = target.some(([, , route]) => route && locationMatches(route));
    const id = 'qb-adventure-drop-' + index;
    return `<div class="qb-adventure-group"${selected ? ' data-current' : ''}>
      <button class="qb-adventure-link qb-adventure-disclosure" data-nav-item="${label}" type="button" aria-expanded="false" aria-controls="${id}"${selected ? ' aria-current="page"' : ''}><span data-adventure-label="${label}">${label}</span><span class="qb-adventure-chevron" aria-hidden="true"></span></button>
      <ul class="qb-adventure-panel" id="${id}" inert>
        ${target.map(([name, icon, route]) => {
          const row = `<span class="qb-adventure-icon" aria-hidden="true">${icon}</span><span data-adventure-label="${name}">${name}</span>`;
          return route
            ? `<li><a class="qb-adventure-row" href="${route}"${current(route)}>${row}</a></li>`
            : `<li><span class="qb-adventure-row qb-adventure-unavailable">${row}<small data-adventure-label="Coming Soon">Coming Soon</small></span></li>`;
        }).join('')}
      </ul>
    </div>`;
  }

  function roundIsActive(root) {
    if (root.hasAttribute('data-round-active')) return root.dataset.roundActive === 'true';
    const stage = root.dataset.phase || root.dataset.view;
    return Boolean(stage && !['intro', 'setup', 'level', 'category', 'versus', 'results'].includes(stage));
  }

  function renderAdventureHeader(host) {
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <link rel="stylesheet" href="/assets/qubix-design-system.css?v=adventure-container-10">
      <header class="qb-header qb-adventure">
        <div class="qb-header-inner qb-adventure-inner">
          <a class="qb-brand" href="${adventureHome}" aria-label="Qubix home"><span class="qb-brand-mark"><img src="/assets/brand/qubix-owl-mark.svg" alt=""></span><span>Qubix</span></a>
          <button class="qb-button qb-button--plain qb-adventure-toggle" type="button" aria-expanded="false" aria-controls="qb-adventure-nav"><span data-adventure-label="Menu">Menu</span> <span aria-hidden="true">☰</span></button>
          <nav class="qb-adventure-nav" id="qb-adventure-nav" aria-label="Adventure navigation">
            ${menu.map(adventureItem).join('')}
          </nav>
          ${host.hasAttribute('utilities') ? '<slot name="tools"></slot>' : `<div class="qb-header-start qb-adventure-start">
            <button class="qb-button qb-button--mint qb-header-cta qb-start-trigger qb-adventure-cta" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="qb-adventure-start-menu">Get started <span aria-hidden="true">⌄</span></button>
            <div class="qb-start-menu" id="qb-adventure-start-menu" aria-label="Get started" hidden>
              <a href="/16._qubix_unified_sign_in_sign_up/code.html?next=student">Sign In</a>
              <a href="/16._qubix_unified_sign_in_sign_up/code.html?mode=signup">Sign Up</a>
            </div>
          </div>`}
        </div>
      </header>`;
    const nav = shadow.querySelector('nav');
    const header = shadow.querySelector('header');
    new ResizeObserver(() => {
      nav.style.setProperty('--qb-adventure-header-size', header.offsetHeight + 'px');
    }).observe(header);
    const toggle = shadow.querySelector('.qb-adventure-toggle');
    const startWrap = shadow.querySelector('.qb-adventure-start');
    const startButton = shadow.querySelector('.qb-adventure-cta');
    const startMenu = shadow.querySelector('#qb-adventure-start-menu');
    const menuQuery = matchMedia('(max-width: 56rem)');
    const rootSelector = host.getAttribute('game-root');
    const root = rootSelector && document.querySelector(rootSelector);
    const labels = [...shadow.querySelectorAll('[data-adventure-label]')];
    const compactLayout = () => menuQuery.matches || host.hasAttribute('round-active');
    function translate() {
      let language = document.documentElement.lang;
      if (!host.hasAttribute('utilities') && language !== 'km') {
        try { language = localStorage.getItem('qb-interactive-learning-kits.language') || language; } catch {}
      }
      host.lang = language === 'km' ? 'km' : 'en';
      for (const item of labels) {
        const label = item.dataset.adventureLabel;
        const stacked = item.parentElement.matches('.qb-adventure-link') && !compactLayout();
        item.textContent = host.lang === 'km' ? khmerNavigation[label] : (stacked ? displayLabel[label] : label);
      }
    }
    translate();
    new MutationObserver(translate).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    let current;

    const compact = compactLayout;
    const mobileOpen = () => toggle.getAttribute('aria-expanded') === 'true';
    const closeStartMenu = () => {
      if (!startMenu) return;
      startMenu.hidden = true;
      startButton?.setAttribute('aria-expanded', 'false');
    };
    startButton?.addEventListener('click', () => {
      const open = startButton.getAttribute('aria-expanded') !== 'true';
      startButton.setAttribute('aria-expanded', String(open));
      startMenu.hidden = !open;
      if (open) startMenu.querySelector('a')?.focus();
    });
    startMenu?.addEventListener('click', event => {
      if (event.target.closest('a')) closeStartMenu();
    });
    function closeDrop(restore = false) {
      if (!current) return;
      current.trigger.setAttribute('aria-expanded', 'false');
      current.panel.inert = true;
      delete current.group.dataset.open;
      if (restore) current.trigger.focus();
      current = null;
    }
    function setMenu(open, restore = false) {
      const isOpen = compact() && open;
      toggle.setAttribute('aria-expanded', String(isOpen));
      nav.toggleAttribute('data-open', isOpen);
      nav.inert = compact() && !isOpen;
      if (!isOpen) closeDrop();
      if (restore) toggle.focus();
    }
    function showDrop(trigger, focus) {
      const group = trigger.closest('.qb-adventure-group');
      const panel = group.querySelector('ul');
      if (current?.trigger !== trigger) {
        closeDrop();
        current = { trigger, panel, group };
        trigger.setAttribute('aria-expanded', 'true');
        panel.inert = false;
        group.dataset.open = '';
      }
      if (focus) {
        const links = panel.querySelectorAll('a');
        const next = links[focus === 'last' ? links.length - 1 : 0];
        requestAnimationFrame(() => {
          if (current?.trigger === trigger) next?.focus();
        });
      }
    }

    toggle.addEventListener('click', () => setMenu(!mobileOpen()));
    nav.addEventListener('click', (event) => {
      const trigger = event.target.closest('.qb-adventure-disclosure');
      if (trigger) {
        if (current?.trigger === trigger) closeDrop();
        else showDrop(trigger);
      } else if (event.target.closest('a')) {
        const link = event.target.closest('a');
        const restore = compact() && mobileOpen();
        if (current?.panel.contains(link) && !restore) current.trigger.focus();
        setMenu(false, restore);
      }
    });
    shadow.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && startMenu && !startMenu.hidden) {
        event.preventDefault();
        closeStartMenu();
        startButton?.focus();
        return;
      }
      if (event.key === 'Escape' && (current || mobileOpen())) {
        event.preventDefault();
        event.stopPropagation();
        if (current) closeDrop(true);
        else setMenu(false, true);
        return;
      }
      const trigger = event.target.closest('.qb-adventure-disclosure');
      if (trigger && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        showDrop(trigger, event.key === 'ArrowUp' ? 'last' : 'first');
        return;
      }
      if (!current?.panel.contains(event.target) || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
      const links = [...current.panel.querySelectorAll('a')];
      const index = links.indexOf(event.target);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1
        : (index + links.length + (event.key === 'ArrowDown' ? 1 : -1)) % links.length;
      event.preventDefault();
      links[next].focus();
    });
    shadow.addEventListener('focusout', (event) => {
      const focused = event.relatedTarget;
      if (current && !current.group.contains(focused)) closeDrop();
      if (!shadow.contains(focused) && mobileOpen()) setMenu(false);
    });
    document.addEventListener('pointerdown', (event) => {
      const path = event.composedPath();
      if (!path.includes(nav) && !path.includes(toggle)) setMenu(false);
      else if (current && !path.includes(current.group)) closeDrop();
      if (startWrap && !path.includes(startWrap)) closeStartMenu();
    });
    menuQuery.addEventListener('change', () => { translate(); setMenu(false); });
    document.addEventListener('fullscreenchange', () => { setMenu(false); closeStartMenu(); });
    window.addEventListener('pageshow', () => { setMenu(false); closeStartMenu(); });

    if (root) {
      const warn = (event) => {
        if (!roundIsActive(root)) return;
        event.preventDefault();
        event.returnValue = '';
      };
      const updateRound = () => {
        const active = roundIsActive(root);
        if (host.hasAttribute('round-active') !== active) {
          host.toggleAttribute('round-active', active);
          translate();
          setMenu(false);
        }
        if (active) window.addEventListener('beforeunload', warn);
        else window.removeEventListener('beforeunload', warn);
      };
      new MutationObserver(updateRound).observe(root, {
        attributes: true, attributeFilter: ['data-view', 'data-phase', 'data-round-active']
      });
      updateRound();
    }
    const chosen = new URLSearchParams(location.search);
    const library = shadow.querySelector('a[href="' + savedGames + '"]');
    const target = new URL(library.href);
    for (const key of selectionKeys) {
      if (chosen.has(key)) target.searchParams.set(key, chosen.get(key));
    }
    library.href = target.pathname + target.search;
    setMenu(false);
  }

  class QBSiteHeader extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      if (this.hasAttribute("adventure")) {
        renderAdventureHeader(this);
        return;
      }
      const current = this.getAttribute('current') || '';
      this.attachShadow({ mode: 'open' }).innerHTML = `
        <link rel="stylesheet" href="/assets/qubix-design-system.css?v=20261104-shell-links">
        <header class="qb-header">
          <div class="qb-header-inner">
            <a class="qb-brand" href="/index.html" aria-label="Qubix home"><span class="qb-brand-mark"><img src="/assets/brand/qubix-owl-mark.svg" alt=""></span><span>Qubix</span></a>
            <button class="qb-menu-toggle" type="button" aria-expanded="false" aria-controls="qb-site-nav">Menu <span aria-hidden="true">☰</span></button>
            <nav class="qb-nav" id="qb-site-nav" aria-label="Main navigation" data-open="false">
              <a href="/index.html" ${current === 'home' ? 'aria-current="page"' : ''}>Home</a>
              <a href="/01._qubix_public_homepage/code.html">Public homepage</a>
              <a href="/explore-questions.html" ${current === 'questions' ? 'aria-current="page"' : ''}>Explore questions</a>
              <a href="/07._qubix_game_library_arena_selection/code.html" ${['games', 'play'].includes(current) ? 'aria-current="page"' : ''}>Game library</a>
              <a href="/teacher-tools/index.html" ${current === 'teacher-tools' ? 'aria-current="page"' : ''}>Teacher tools</a>
              <a href="/18._qubix_user_profile_system_preferences/code.html">Settings</a>
            </nav>
            ${current === 'home' || current === 'teacher-tools' ? '' : ['questions', 'games', 'play'].includes(current) ? `
              <div class="qb-header-start">
                <button class="qb-button qb-button--mint qb-header-cta qb-start-trigger" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="qb-start-menu">Get Started <span aria-hidden="true">⌄</span></button>
                <div class="qb-start-menu" id="qb-start-menu" aria-label="Get started" hidden>
                  <a href="/16._qubix_unified_sign_in_sign_up/code.html?next=student">Sign In</a>
                  <a href="/16._qubix_unified_sign_in_sign_up/code.html?mode=signup">Sign Up</a>
                </div>
              </div>` : '<a class="qb-button qb-button--mint qb-header-cta" href="/explore-questions.html">Get started</a>'}
          </div>
        </header>`;
      preserveSelectedSet(this.shadowRoot);
      const menuButton = this.shadowRoot.querySelector('.qb-menu-toggle');
      const nav = this.shadowRoot.querySelector('.qb-nav');
      const startWrap = this.shadowRoot.querySelector('.qb-header-start');
      const startButton = this.shadowRoot.querySelector('.qb-start-trigger');
      const startMenu = this.shadowRoot.querySelector('.qb-start-menu');
      menuButton.addEventListener('click', () => {
        const open = menuButton.getAttribute('aria-expanded') !== 'true';
        menuButton.setAttribute('aria-expanded', String(open));
        nav.dataset.open = String(open);
      });
      if (startWrap && startButton && startMenu) {
        const closeStartMenu = () => {
          startMenu.hidden = true;
          startButton.setAttribute('aria-expanded', 'false');
        };
        startButton.addEventListener('click', () => {
          const open = startButton.getAttribute('aria-expanded') !== 'true';
          startButton.setAttribute('aria-expanded', String(open));
          startMenu.hidden = !open;
          if (open) startMenu.querySelector('a')?.focus();
        });
        startMenu.addEventListener('click', event => {
          if (event.target.closest('a')) closeStartMenu();
        });
        document.addEventListener('pointerdown', event => {
          if (!event.composedPath().includes(startWrap)) closeStartMenu();
        });
        startWrap.addEventListener('keydown', event => {
          if (event.key === 'Escape' && !startMenu.hidden) {
            closeStartMenu();
            startButton.focus();
          }
        });
      }
      nav.addEventListener('click', event => {
        if (event.target.closest('a')) {
          menuButton.setAttribute('aria-expanded', 'false');
          nav.dataset.open = 'false';
        }
      });
      this.shadowRoot.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.dataset.open === 'true') {
          nav.dataset.open = 'false';
          menuButton.setAttribute('aria-expanded', 'false');
          menuButton.focus();
        }
      });
    }
  }
  if (!customElements.get('qb-site-header')) customElements.define('qb-site-header', QBSiteHeader);

  class QBMascot extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      this.attachShadow({ mode: 'open' }).innerHTML = `<link rel="stylesheet" href="/assets/qubix-design-system.css?v=20261104-shell-links"><span class="qb-mascot">${mascot}</span>`;
      this.shadowRoot.querySelector("svg")?.setAttribute("aria-label", this.getAttribute("label") || "Friendly lion mascot");
    }
  }
  if (!customElements.get('qb-mascot')) customElements.define('qb-mascot', QBMascot);

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-qb-dialog]');
    if (trigger) document.getElementById(trigger.dataset.qbDialog)?.showModal();
    if (event.target.closest('[data-qb-dialog-close]')) event.target.closest('dialog')?.close();
    const toastTrigger = event.target.closest('[data-qb-toast]');
    if (toastTrigger) {
      const toast = document.getElementById(toastTrigger.dataset.qbToast);
      if (toast) { toast.hidden = false; window.setTimeout(() => { toast.hidden = true; }, 3200); }
    }
  });
})();
