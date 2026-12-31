(() => {
  if (window.top && window.top !== window) return;
  const STORAGE_KEY = 'portfolio.theme.v1';
  const CUSTOM_KEY = 'portfolio.theme.custom.v1';
  const EXCLUDED = /clock\s*of\s*(our|hour)|noeuds?\s*2|nœuds?\s*2/i;
  if (EXCLUDED.test(document.title) || EXCLUDED.test(location.pathname)) return;

  const PRESETS = {
    atelier:   { label: 'Atelier',   paper: '#ede7db', sheet: '#fffaf0', ink: '#1d221e', muted: '#5a6058', rule: '#cfc7b7', accent: '#315e79' },
    halloween: { label: 'Halloween', paper: '#16110f', sheet: '#231a16', ink: '#f7ead9', muted: '#cfa98c', rule: '#4f3527', accent: '#e86a17' },
    noel:      { label: 'Noël',      paper: '#eef5f0', sheet: '#ffffff', ink: '#14261c', muted: '#466151', rule: '#c3d9cb', accent: '#b22222' },
    nuit:      { label: 'Nuit',      paper: '#0e1116', sheet: '#171c24', ink: '#e7ecf3', muted: '#94a3b8', rule: '#2c3543', accent: '#5b9cf6' },
    printemps: { label: 'Printemps', paper: '#f5f1e6', sheet: '#fffdf7', ink: '#1f2b22', muted: '#5a6b5e', rule: '#d8d2be', accent: '#3d7a4a' },
  };

  function getCustom() {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { paper: '#1c1824', sheet: '#282233', ink: '#f2ecff', muted: '#b6a8d4', rule: '#463b5c', accent: '#c06cf5' };
  }

  function ensureStyleEl() {
    let style = document.getElementById('portfolio-dynamic-theme');
    if (!style) {
      style = document.createElement('style');
      style.id = 'portfolio-dynamic-theme';
      document.head.append(style);
    }
    return style;
  }

  function applyTheme(id, customColors) {
    const isCustom = id === 'custom';
    const valid = isCustom || Boolean(PRESETS[id]) ? id : 'atelier';
    const palette = isCustom ? (customColors || getCustom()) : PRESETS[valid];

    if (valid === 'atelier') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', valid);
    }

    try {
      localStorage.setItem(STORAGE_KEY, valid);
      if (isCustom && customColors) localStorage.setItem(CUSTOM_KEY, JSON.stringify(customColors));
    } catch {}

    const style = ensureStyleEl();
    if (valid === 'atelier') {
      style.textContent = `
        .theme-switcher { display:inline-flex; align-items:center; gap:.35rem; font:.78rem 'DM Mono', monospace; flex-wrap:wrap; }
        .theme-switcher select, .theme-switcher input[type="color"] { font:inherit; padding:.18rem .35rem; border:1px solid var(--rule,#ccc); background:var(--sheet,#fff); color:var(--ink,#111); cursor:pointer; }
      `;
    } else {
      style.textContent = `
        :root, :root[data-theme] {
          --paper: ${palette.paper} !important;
          --sheet: ${palette.sheet} !important;
          --ink: ${palette.ink} !important;
          --muted: ${palette.muted} !important;
          --rule: ${palette.rule} !important;
          --ink-color: ${palette.accent} !important;
        }
        html, body {
          background-color: ${palette.paper} !important;
          color: ${palette.ink} !important;
        }
        body header, body main, body section, body article, body aside, body nav,
        body .card, body .panel, body .inner-panel, body .inner-cover, body .project {
          background-color: ${palette.sheet} !important;
          color: ${palette.ink} !important;
          border-color: ${palette.rule} !important;
        }
        body h1, body h2, body h3, body h4, body p, body label, body span, body li, body th, body td {
          color: ${palette.ink};
        }
        body a { color: ${palette.accent} !important; }
        body input, body select, body textarea {
          background-color: ${palette.paper} !important;
          color: ${palette.ink} !important;
          border-color: ${palette.accent} !important;
        }
        body button, body .project-launch {
          background-color: ${palette.accent} !important;
          color: #ffffff !important;
          border-color: ${palette.accent} !important;
        }
        .theme-switcher { display:inline-flex; align-items:center; gap:.35rem; font:.78rem 'DM Mono', monospace; flex-wrap:wrap; }
        .theme-switcher select, .theme-switcher input[type="color"] { font:inherit; padding:.18rem .35rem; border:1px solid ${palette.rule}; background:${palette.sheet}; color:${palette.ink}; cursor:pointer; }
      `;
    }

    document.querySelectorAll('[data-theme-select]').forEach(sel => { sel.value = valid; });
    document.querySelectorAll('[data-theme-custom-controls]').forEach(box => { box.hidden = !isCustom; });
  }

  let saved = 'atelier';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'atelier'; } catch {}
  applyTheme(saved);

  function mountSwitcher() {
    if (document.querySelector('[data-theme-select]')) return;
    const wrap = document.createElement('div');
    wrap.className = 'theme-switcher';
    wrap.setAttribute('aria-label', 'Thème du portfolio');

    const label = document.createElement('label');
    label.textContent = 'Thème ';
    const select = document.createElement('select');
    select.setAttribute('data-theme-select', '');
    for (const [id, p] of Object.entries(PRESETS)) {
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = p.label;
      select.append(opt);
    }
    const customOpt = document.createElement('option');
    customOpt.value = 'custom';
    customOpt.textContent = 'Personnalisé';
    select.append(customOpt);
    select.value = saved;

    const customBox = document.createElement('span');
    customBox.setAttribute('data-theme-custom-controls', '');
    customBox.hidden = saved !== 'custom';
    customBox.style.cssText = 'display:inline-flex;align-items:center;gap:4px;';
    const cur = getCustom();
    const mkPicker = (key, title, val) => {
      const inp = document.createElement('input');
      inp.type = 'color';
      inp.title = title;
      inp.value = val;
      inp.style.cssText = 'width:24px;height:24px;padding:0;border:1px solid #888;';
      inp.addEventListener('input', () => {
        const next = getCustom();
        next[key] = inp.value;
        if (key === 'paper') next.rule = inp.value;
        applyTheme('custom', next);
      });
      return inp;
    };
    customBox.append(
      mkPicker('paper', 'Couleur de fond', cur.paper),
      mkPicker('sheet', 'Couleur des cartes', cur.sheet),
      mkPicker('ink', 'Couleur du texte', cur.ink),
      mkPicker('accent', 'Couleur d’accent', cur.accent)
    );

    select.addEventListener('change', () => applyTheme(select.value));
    label.append(select);
    wrap.append(label, customBox);

    const header = document.querySelector('header.masthead');
    if (header) {
      header.append(wrap);
    } else {
      wrap.style.cssText = 'position:fixed;right:12px;top:12px;z-index:2147483646;background:var(--sheet,#fff);color:var(--ink,#111);padding:4px 8px;border:1px solid var(--rule,#ccc);box-shadow:2px 2px 0 rgba(0,0,0,.15);';
      document.body.append(wrap);
    }
  }

  window.addEventListener('storage', e => {
    if (e.key === STORAGE_KEY || e.key === CUSTOM_KEY) {
      let next = 'atelier';
      try { next = localStorage.getItem(STORAGE_KEY) || 'atelier'; } catch {}
      applyTheme(next);
    }
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSwitcher);
  else mountSwitcher();

  window.PORTFOLIO_THEME = { applyTheme, presets: PRESETS };
})();
