// Les écrans vivants : un téléphone, un bureau à fenêtres, une borne. De vraies pages, à l'heure, dont chaque icône se lance.
export const RAPPORT = {tel: 6.84 / 14.74, pc: 31 / 19.4, web: 17.6 / 12.2};
export const BASE = {tel: 390, pc: 1100, web: 1180};
export const heure = langue => new Date().toLocaleTimeString(langue, {hour: '2-digit', minute: '2-digit', hour12: false});

const creer = (balise, classe, texte) => { const e = document.createElement(balise); if (classe) e.className = classe; if (texte) e.textContent = texte; if (balise === 'button') e.type = 'button'; return e; };
const svg = d => `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
const CROIX = 'M5 5l14 14M19 5L5 19', CARRE = 'M6 6h12v12H6z', TIRET = 'M5 12h14';

/** La molette reste dans l'application : sans cela, arriver en bas d'une liste ferait partir la page entière. */
function retenirMolette(w) {
  w.addEventListener('wheel', e => {
    if (e.ctrlKey || e.defaultPrevented) return;
    const racine = w.document.scrollingElement, axe = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? ['scrollTop', 'scrollHeight', 'clientHeight', 'overflowY', e.deltaY] : ['scrollLeft', 'scrollWidth', 'clientWidth', 'overflowX', e.deltaX];
    for (let n = e.target; n?.nodeType === 1; n = n.parentElement) {
      const [pos, tout, vu, o, d] = axe;
      if (n !== racine && !/auto|scroll/.test(w.getComputedStyle(n)[o])) continue;
      if (d < 0 ? n[pos] > 0 : n[pos] + n[vu] < n[tout] - 1) return;
    }
    e.preventDefault();
  }, {passive: false});
}
/** `c` : projets, adresse(p), caseDe(p), langue(), t(), lancer(id), quand(), echap(). */
export function navigateur(p, c) {
  const f = creer('iframe'), a = c.adresse(p), l = c.langue();
  f.title = c.t().demoDe + p.nom; f.allow = 'microphone; camera; fullscreen; clipboard-write; usb; accelerometer; gyroscope';
  f.src = a + (a.startsWith('projects/demos/') ? `&lang=${l}` : a.startsWith('projects/apps/') ? `?lang=${l}` : '');
  f.addEventListener('load', () => {
    try {
      const w = f.contentWindow; w.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) c.echap(); }); retenirMolette(w);
      if (!document.activeElement?.matches(':focus-visible')) w.focus();
    } catch {}
  });
  return f;
}
function icone(p, c) {
  const b = creer('button', 'icone'), i = creer('i'); i.style.backgroundPosition = c.caseDe(p);
  b.dataset.app = p.id; b.append(i, creer('span', '', p.nom)); b.addEventListener('click', () => c.lancer(p.id, b)); return b;
}

function telephone(c) {
  const el = creer('div', 'tel'), etat = creer('div', 'tel-etat'), temps = creer('time'), corps = creer('div', 'tel-corps'), bureau = creer('div', 'tel-bureau'), bas = creer('button', 'tel-accueil');
  etat.append(temps); etat.insertAdjacentHTML('beforeend', '<svg width="26" height="13" viewBox="0 0 26 13" aria-hidden="true"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="16" height="9" rx="2" fill="currentColor"/><path d="M24 4.5v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>');
  const liste = c.projets.filter(p => p.appareil === 'tel'); bureau.append(...liste.map(p => icone(p, c)));
  el.append(bureau, etat, corps, bas);
  let app = null;
  const teinter = f => { try { const d = f.contentDocument, s = [d.body, d.documentElement].map(e => f.contentWindow.getComputedStyle(e)).map(s => /, 0\)$/.test(s.backgroundColor) ? s.backgroundImage.match(/rgb\([^)]+\)/g)?.pop() : s.backgroundColor).find(Boolean); if (!s || /, 0\)$/.test(s)) return; el.style.background = s; const [a, b, e] = s.match(/[\d.]+/g).map(Number); el.style.color = a * .3 + b * .59 + e * .11 < 130 ? '#fff' : '#111'; } catch {} };
  const moi = {
    el, get devant() { return app; }, get ouverts() { return app ? [app.id] : []; },
    ouvrir(p) {
      if (app === p) return; app = p;
      const f = navigateur(p, c), i = liste.indexOf(p); f.addEventListener('load', () => teinter(f));
      el.style.background = '#fff'; el.style.color = '#111';
      el.style.setProperty('--ox', 64 + i % 4 * 87 + 'px'); el.style.setProperty('--oy', 83 + (i / 4 | 0) * 117 + 'px');
      corps.replaceChildren(f); el.classList.add('en-app'); bureau.inert = true; c.quand();
    },
    fermer() { if (!app) return; app = null; corps.replaceChildren(); el.classList.remove('en-app'); el.style.background = el.style.color = ''; bureau.inert = false; c.quand(); },
    actualiser() { temps.textContent = heure(c.langue()); bas.setAttribute('aria-label', c.t().accueilTel); },
  };
  bas.addEventListener('click', () => moi.fermer());
  return moi;
}

function ordinateur(c) {
  const el = creer('div', 'bureau'), icones = creer('div', 'bureau-icones'), barre = creer('div', 'tache'), menu = creer('button', 'menu'), temps = creer('time'), L = BASE.pc, H = L / RAPPORT.pc, FOND = 44;
  icones.append(...c.projets.filter(p => p.appareil === 'pc').map(p => icone(p, c)));
  menu.innerHTML = '<svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true"><path d="M1 1h9v9H1zM12 1h9v9h-9zM1 12h9v9H1zM12 12h9v9h-9z" fill="currentColor"/></svg>';
  barre.append(menu, temps); el.append(icones, barre);
  const ouvertes = new Map(); let plan = 1, rang = 0, devant = null;
  const echelle = () => el.getBoundingClientRect().width / L || 1;
  function activer(f) {
    devant = f || null; if (f) { f.w.hidden = false; f.w.style.zIndex = ++plan; }
    for (const o of ouvertes.values()) { o.w.classList.toggle('devant', o === f); o.tache.classList.toggle('actif', o === f); }
    c.quand();
  }
  const suivante = () => [...ouvertes.values()].filter(o => !o.w.hidden).sort((a, b) => b.w.style.zIndex - a.w.style.zIndex)[0];
  function fermerFenetre(f) { f.w.remove(); f.tache.remove(); ouvertes.delete(f.p.id); activer(suivante()); }
  function creerFenetre(p) {
    const w = creer('div', 'fenetre'), tete = creer('div', 'fenetre-titre'), corps = creer('div', 'fenetre-corps'), coin = creer('div', 'fenetre-coin'), voile = creer('div', 'fenetre-voile');
    const [mini, maxi, ferme] = [TIRET, CARRE, CROIX].map(d => { const b = creer('button'); b.innerHTML = svg(d); return b; });
    const n = rang++ % 4, tache = creer('button'), i = creer('i'); i.style.backgroundPosition = c.caseDe(p); tache.append(i); tache.setAttribute('aria-label', p.nom); tache.title = p.nom;
    Object.assign(w.style, {left: 128 + n * 30 + 'px', top: 12 + n * 26 + 'px', width: L - 236 + 'px', height: H - FOND - 102 + 'px'});
    w.setAttribute('role', 'group'); w.setAttribute('aria-label', p.nom);
    tete.append(creer('span', '', p.nom), mini, maxi, ferme); corps.append(navigateur(p, c), voile); w.append(tete, corps, coin); el.insertBefore(w, barre); barre.insertBefore(tache, temps);
    const f = {p, w, tache, boutons: [mini, maxi, ferme]}; ouvertes.set(p.id, f);
    const plein = v => { w.classList.remove('gauche', 'droite'); w.classList.toggle('plein', v); };
    w.addEventListener('pointerdown', () => { if (devant !== f) activer(f); });
    mini.addEventListener('click', e => { e.stopPropagation(); w.hidden = true; activer(suivante()); });
    maxi.addEventListener('click', () => plein(!w.classList.contains('plein')));
    ferme.addEventListener('click', () => fermerFenetre(f));
    tete.addEventListener('dblclick', e => { if (!e.target.closest('button')) plein(!w.classList.contains('plein')); });
    tache.addEventListener('click', () => { if (devant === f) { w.hidden = true; activer(suivante()); } else activer(f); });
    // Déplacer par le titre, redimensionner par le coin. Lâcher contre un bord range la fenêtre sur une moitié d'écran, en haut en plein écran.
    const tirer = (poignee, bouger, fin) => poignee.addEventListener('pointerdown', e => {
      if (e.button || e.target.closest('button')) return;
      const k = echelle(), r = el.getBoundingClientRect(), x0 = e.clientX, y0 = e.clientY, d = [w.offsetLeft, w.offsetTop, w.offsetWidth, w.offsetHeight]; let loin = false;
      poignee.setPointerCapture(e.pointerId); el.classList.add('tire');
      const suivre = m => { const dx = (m.clientX - x0) / k, dy = (m.clientY - y0) / k; if (!loin && Math.hypot(dx, dy) < 5) return; loin = true; bouger(d, dx, dy, (m.clientX - r.left) / k); };
      poignee.addEventListener('pointermove', suivre);
      poignee.addEventListener('lostpointercapture', m => { poignee.removeEventListener('pointermove', suivre); el.classList.remove('tire'); if (loin) fin?.((m.clientX - r.left) / k, (m.clientY - r.top) / k); }, {once: true});
    });
    tirer(tete, (d, dx, dy, x) => {
      if (w.matches('.plein, .gauche, .droite')) { w.classList.remove('plein', 'gauche', 'droite'); d[0] = x - dx - w.offsetWidth / 2; d[1] = 0; }
      w.style.left = Math.max(90 - w.offsetWidth, Math.min(L - 90, d[0] + dx)) + 'px'; w.style.top = Math.max(0, Math.min(H - FOND - 36, d[1] + dy)) + 'px';
    }, (x, y) => { if (y < 6) plein(true); else if (x < 14) w.classList.add('gauche'); else if (x > L - 14) w.classList.add('droite'); });
    tirer(coin, (d, dx, dy) => { w.style.width = Math.max(340, Math.min(L, d[2] + dx)) + 'px'; w.style.height = Math.max(240, Math.min(H - FOND, d[3] + dy)) + 'px'; });
    moi.actualiser(); return f;
  }
  menu.addEventListener('click', () => { const vues = [...ouvertes.values()].filter(o => !o.w.hidden); if (vues.length) { for (const o of vues) o.w.hidden = true; activer(null); } else { for (const o of ouvertes.values()) o.w.hidden = false; activer(suivante()); } });
  const moi = {
    el, get devant() { return devant?.p || null; }, get ouverts() { return [...ouvertes.keys()]; },
    ouvrir(p) { activer(ouvertes.get(p.id) || creerFenetre(p)); },
    fermer() { if (devant) fermerFenetre(devant); },
    actualiser() {
      const d = new Date(), t = c.t(), l = c.langue(); temps.replaceChildren(heure(l), creer('br'), d.toLocaleDateString(l)); menu.setAttribute('aria-label', t.voirBureau); menu.title = t.voirBureau;
      for (const {boutons} of ouvertes.values()) [t.reduireFenetre, t.agrandir, t.fermerFenetre].forEach((m, i) => boutons[i].setAttribute('aria-label', m));
    },
  };
  return moi;
}

function arcade(c) {
  const el = creer('div', 'arcade'), menu = creer('div', 'arcade-menu'), nb = creer('b'), texte = creer('span'), grille = creer('div', 'arcade-grille'), corps = creer('div', 'arcade-corps');
  const liste = c.projets.filter(p => p.appareil === 'web'); nb.textContent = liste.length; grille.append(...liste.map(p => icone(p, c))); menu.append(nb, texte, grille); el.append(menu, corps);
  let app = null;
  return {
    el, get devant() { return app; }, get ouverts() { return app ? [app.id] : []; },
    ouvrir(p) { if (app === p) return; app = p; corps.replaceChildren(navigateur(p, c)); el.classList.add('en-app'); menu.inert = true; c.quand(); },
    fermer() { if (!app) return; app = null; corps.replaceChildren(); el.classList.remove('en-app'); menu.inert = false; c.quand(); },
    actualiser() { texte.textContent = c.t().projetsWeb; },
  };
}

export function creerEcran(type, c) {
  const e = {tel: telephone, pc: ordinateur, web: arcade}[type](c);
  e.type = type; e.el.classList.add('vivant'); e.el.style.width = BASE[type] + 'px'; e.el.style.height = BASE[type] / RAPPORT[type] + 'px'; e.actualiser();
  /** Cale l'écran sur un rectangle de la page, sans jamais le recomposer. */
  e.caler = r => { const t = `translate(${r.left}px, ${r.top}px) scale(${r.width / BASE[type]})`; if (t !== e.cale) e.el.style.transform = e.cale = t; };
  return e;
}
