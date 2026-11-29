(() => {
  const STORAGE_KEY = 'portfolio.theme.v1';
  const THEMES = [
    {id: 'atelier', label: 'Atelier'},
    {id: 'halloween', label: 'Halloween'},
    {id: 'noel', label: 'Noël'},
    {id: 'nuit', label: 'Nuit'},
  ];
  const EXCLUDED = /clock\s*of\s*our|noeuds?\s*2|nœuds?\s*2/i;
  if (EXCLUDED.test(document.title) || EXCLUDED.test(location.pathname)) return;

  function applyTheme(id) {
    const valid = THEMES.some(t => t.id === id) ? id : 'atelier';
    if (valid === 'atelier') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', valid);
    try { localStorage.setItem(STORAGE_KEY, valid); } catch {}
    document.querySelectorAll('[data-theme-select]').forEach(sel => { sel.value = valid; });
  }

  let saved = 'atelier';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'atelier'; } catch {}
  applyTheme(saved);

  function mountSwitcher() {
    if (document.querySelector('[data-theme-select]')) return;
    const wrap = document.createElement('label');
    wrap.className = 'theme-switcher';
    wrap.setAttribute('aria-label', 'Thème du portfolio');
    const span = document.createElement('span');
    span.textContent = 'Thème ';
    const select = document.createElement('select');
    select.setAttribute('data-theme-select', '');
    for (const t of THEMES) {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.label;
      select.append(opt);
    }
    select.value = saved;
    select.addEventListener('change', () => applyTheme(select.value));
    wrap.append(span, select);

    const header = document.querySelector('header.masthead');
    if (header) header.append(wrap);
    else {
      wrap.style.cssText = 'position:fixed;right:12px;top:12px;z-index:9999;background:var(--sheet,#fff);color:var(--ink,#111);padding:4px 8px;border:1px solid var(--rule,#ccc);font:12px monospace;';
      document.body.append(wrap);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountSwitcher);
  else mountSwitcher();

  window.PORTFOLIO_THEME = {applyTheme, themes: THEMES};
})();
