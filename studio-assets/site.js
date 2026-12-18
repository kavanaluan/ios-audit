(() => {
  const $ = selector => document.querySelector(selector);
  const nav = $('#nav');
  const menu = $('.menu');
  const games = $('.games');
  const dialog = $('dialog');
  const chinese = new WeakMap();
  const originalTitle = document.title;
  const english = () => document.documentElement.lang === 'en';

  function translate(root = document) {
    for (const node of root.querySelectorAll('[data-en], [data-label]')) {
      const label = node.hasAttribute('data-label');
      if (!chinese.has(node)) chinese.set(node, label ? node.getAttribute('aria-label') : node.textContent);
      const value = english() ? (label ? node.dataset.label : node.dataset.en) : chinese.get(node);
      if (label) node.setAttribute('aria-label', value);
      else node.textContent = value;
    }
  }

  function setLanguage(en) {
    document.documentElement.lang = en ? 'en' : 'zh-CN';
    document.title = en ? 'Wild Nomads | Indie Game Studio' : originalTitle;
    translate();
    $('output').textContent = '';
  }
  function setLayout(layout) {
    games.dataset.layout = layout;
    for (const item of document.querySelectorAll('[data-view]')) {
      item.setAttribute('aria-pressed', item.dataset.view === layout);
    }
  }
  // Both preferences are optional when storage is unavailable.
  const remember = (key, value) => {
    try { localStorage.setItem('nomads-' + key, value); } catch {}
  };
  try {
    if (localStorage.getItem('nomads-lang') === 'en') setLanguage(true);
    if (localStorage.getItem('nomads-layout') === 'list') setLayout('list');
  } catch {}

  $('.language').addEventListener('click', () => {
    setLanguage(!english());
    remember('lang', document.documentElement.lang);
  });
  for (const item of document.querySelectorAll('[data-view]')) {
    item.addEventListener('click', () => {
      setLayout(item.dataset.view);
      remember('layout', item.dataset.view);
    });
  }

  const setMenu = open => {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  };
  menu.addEventListener('click', event => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open && !event.detail) nav.firstElementChild.focus();
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('focusin', event => {
    if (!event.target.closest('.masthead')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  // The active link follows scrolling, including short pages where the footer
  // and the game library can be on screen at the same time.
  const updateNav = () => {
    const bottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    const active = bottom && scrollY > 0 ? '#about'
      : $('#games').getBoundingClientRect().top < innerHeight * .36 ? '#games' : '#top';
    for (const link of nav.children) {
      if (link.hash === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  window.addEventListener('scroll', updateNav, {passive:true});
  window.addEventListener('resize', updateNav);
  updateNav();

  games.addEventListener('click', event => {
    const button = event.target.closest('.how');
    if (!button) return;
    const game = button.closest('.game');
    $('#guide-title').textContent = game.querySelector('h3').textContent;
    $('#instructions').replaceChildren(game.querySelector('template').content.cloneNode(true));
    translate($('#instructions'));
    dialog.querySelector('a').href = game.querySelector('.launch').href;
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  $('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.querySelector('a').addEventListener('click', () => dialog.close());

  let clear;
  $('.copy').addEventListener('click', async () => {
    const email = $('.email a');
    try {
      await navigator.clipboard.writeText(email.textContent);
      $('output').textContent = english() ? 'Email copied' : '邮箱已复制';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(email);
      $('output').textContent = english() ? 'Selected. Copy the address.' : '已选中，请手动复制';
    }
    clearTimeout(clear);
    clear = setTimeout(() => { $('output').textContent = ''; }, 3000);
  });
  document.documentElement.classList.add('js');
})();
