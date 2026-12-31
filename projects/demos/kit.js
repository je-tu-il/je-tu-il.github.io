/* Outils communs des démos. ?d=<nom> charge <nom>.js, ?lang=fr|en choisit la langue. */
const params = new URLSearchParams(location.search);
const LANG = params.get('lang') === 'en' || !params.get('lang') && !/^fr/i.test(navigator.language) ? 'en' : 'fr';
const T = (fr, en) => LANG === 'fr' ? fr : en;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const REDUIT = matchMedia('(prefers-reduced-motion: reduce)').matches;
const attendre = ms => new Promise(r => setTimeout(r, ms));
const hasard = (a, b) => a + Math.random() * (b - a), tirer = l => l[Math.floor(Math.random() * l.length)];
const heure = (d = new Date()) => d.toLocaleTimeString(LANG, {hour: '2-digit', minute: '2-digit', hour12: false});
const nombre = (n, d = 0) => n.toLocaleString(LANG, {minimumFractionDigits: d, maximumFractionDigits: d});
const css = t => document.head.append(Object.assign(document.createElement('style'), {textContent: t}));
/* Clics délégués : data-a="nom" appelle actions.nom(élément, événement) */
const actions = {};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) actions[b.dataset.a]?.(b, e); });
document.addEventListener('input', e => { const b = e.target.closest('[data-i]'); if (b) actions[b.dataset.i]?.(b, e); });
document.addEventListener('submit', e => { e.preventDefault(); actions[e.target.dataset.s]?.(e.target, e); });
const icone = (d, t = 24) => `<svg viewBox="0 0 24 24" width="${t}" height="${t}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  croix: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', fleche: 'M9 5l7 7-7 7', retour: 'M15 5l-7 7 7 7', cadenas: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', copie: 'M9 9h11v11H9zM5 15H4V4h11v1', oeil: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 9.500a2.5 2.5 0 1 0 .01 0', reglage: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', cle: 'M14 10a4 4 0 1 0-3 3l1 1h2v2h2v2h3v-3z', coeur: 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11', etoile: 'M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z', calendrier: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', micro: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3M5 11a7 7 0 0 0 14 0M12 18v3', lunettes: 'M3 9l2 0a4 4 0 1 0 5 3h4a4 4 0 1 0 5-3h2', note: 'M6 3h9l4 4v14H6zM9 11h7M9 15h7', pile: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5', outil: 'M14 6a4 4 0 0 0 5 5l-8 8a2 2 0 0 1-3-3l8-8zM14 6l2-2 3 0-2 2 1 2 2 1 1-1', lecture: 'M7 4v16l13-8z', pause: 'M8 5v14M16 5v14', prec: 'M18 5v14l-10-7zM6 5v14', suiv: 'M6 5v14l10-7zM18 5v14', loupe: 'M11 4a7 7 0 1 0 .01 0M16 16l5 5', stop: 'M6 6h12v12H6z', echecs: 'M8 21h8M9 18h6l-1-6h2l-1-3H9L8 12h2zM12 4v5M10 6h4', grille: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', poubelle: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', partage: 'M12 15V3M8 7l4-4 4 4M5 12v9h14v-9',
};
const ic = (n, t) => icone(I[n], t);
/* Rend une vue en gardant la position de défilement de <main> */
function rendre(html, cible = app) { const m = $('main', cible), y = m?.scrollTop || 0, v = m?.dataset.v; cible.innerHTML = html; const n = $('main', cible); if (n && v !== undefined && n.dataset.v === v) n.scrollTop = y; }
function toast(t) { $('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.textContent = t; ($('.ios') || app).append(e); setTimeout(() => e.remove(), 2200); }
function feuille(titre, html) {
  fermerFeuille(); const avant = document.activeElement, v = document.createElement('div'); v.className = 'voile';
  v.innerHTML = `<div class="feuille" role="dialog" aria-modal="true" aria-label="${esc(titre)}"><div class="feuille-tete"><h2>${esc(titre)}</h2><button class="lien" data-a="fermerFeuille">${T('Fermer', 'Close')}</button></div>${html}</div>`;
  v.addEventListener('click', e => { if (e.target === v) fermerFeuille(); }); v._avant = avant;
  ($('.ios') || app).append(v); $('.feuille button', v).focus({preventScroll: true}); return v;
}
function fermerFeuille() { const v = $('.voile'); if (!v) return false; v.remove(); if (v._avant?.isConnected) v._avant.focus({preventScroll: true}); return true; }
actions.fermerFeuille = fermerFeuille;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && fermerFeuille()) e.preventDefault(); });
const onglets = (liste, actif) => `<nav class="onglets" aria-label="${T('Navigation', 'Navigation')}">${liste.map(([id, i, t]) => `<button data-a="onglet" data-v="${id}" ${id === actif ? 'aria-current="page"' : ''}>${ic(i)}<span>${t}</span></button>`).join('')}</nav>`;
document.documentElement.lang = LANG;
const nomDemo = (params.get('d') || '').replace(/[^a-z0-9-]/g, '');
document.body.append(Object.assign(document.createElement('script'), {src: nomDemo + '.js', onerror: () => { app.innerHTML = `<p style="padding:40px">${T('Démo introuvable.', 'Demo not found.')}</p>`; }}));
