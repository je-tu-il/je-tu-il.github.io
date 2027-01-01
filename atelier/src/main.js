import {creerScene} from './scene.js';
import {TEXTES} from './textes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const etroit = () => matchMedia('(max-width: 820px)').matches;
const projets = (window.PROJECTS_DATA || []).filter(p => window.VITRINE[p.id]).map(p => ({...p, ...window.VITRINE[p.id]}));
const ordre = Object.keys(window.VITRINE);
projets.sort((a, b) => ordre.indexOf(a.id) - ordre.indexOf(b.id)).forEach(p => { p.case = Math.max(0, window.PLANCHE.indexOf(p.id)); });
const NOMBRES = {total: projets.length}; for (const p of projets) NOMBRES[p.appareil] = (NOMBRES[p.appareil] || 0) + 1;
const parId = new Map(projets.map(p => [p.id, p]));
const capture = p => `assets/captures/${p.id}.webp`;
const adresse = p => p.demo || p.runnableUrl;
let scene = null, langue = 'fr';

/* ---------- Langue : celle de l'adresse, puis le choix gardé, puis celle du navigateur ---------- */
function choisirLangue() {
  const voulue = new URLSearchParams(location.search).get('lang');
  if (voulue in TEXTES) return voulue;
  try { const g = localStorage.getItem('langue'); if (g in TEXTES) return g; } catch {}
  return /^fr\b/i.test(navigator.languages?.[0] || navigator.language || 'fr') ? 'fr' : 'en';
}
function traduire(l) {
  langue = window.LANGUE = l;
  const t = TEXTES[l];
  racine.lang = l; document.title = t.titre;
  for (const e of $$('[data-t]')) e.textContent = t[e.dataset.t].replace(/\{(\w+)\}/, (_, k) => NOMBRES[k]);
  for (const e of $$('[data-t-aria]')) e.setAttribute('aria-label', t[e.dataset.tAria]);
  const b = $('#langue'); b.textContent = l === 'fr' ? 'English' : 'Français'; b.lang = l === 'fr' ? 'en' : 'fr';
  document.dispatchEvent(new CustomEvent('langue', {detail: l}));
  scene?.dessinerVeilles(t);
  if (ouvert) remplirFiche(ouvert);
}

/* ---------- Le projet désigné : sur le présentoir ou dans la liste, c'est le même ---------- */
const etiquette = $('#etiquette');
let vise = null;
function designer(id) {
  if (id === vise) return;
  const avant = parId.get(vise), p = parId.get(id); vise = id;
  if (avant) { $(`.tiroir [data-projet="${avant.id}"]`)?.classList.remove('vise'); if (avant.appareil !== p?.appareil) scene?.montrer(avant.appareil, null); }
  scene?.survoler(id);
  if (p) { $(`.tiroir [data-projet="${id}"]`)?.classList.add('vise'); scene?.montrer(p.appareil, capture(p)); $('b', etiquette).textContent = p.nom; $('span', etiquette).textContent = p[langue]; }
  placerEtiquette();
}
function placerEtiquette() {
  const c = vise && !ouvert && scene?.cadreDe(vise);
  etiquette.classList.toggle('visible', !!c); if (!c) return;
  const l = etiquette.offsetWidth, h = etiquette.offsetHeight, x = Math.min(innerWidth - l - 12, Math.max(12, c.x - l / 2)), y = c.meuble - h - 18;
  etiquette.style.transform = `translate(${x | 0}px, ${Math.max(64, y) | 0}px)`;
}

/* ---------- Surprises cachées dans l'atelier ---------- */
const SURPRISES = ['canard', 'lampe', 'imprimante', 'cube', 'lettres', 'code'];
let trouvees = []; try { trouvees = JSON.parse(localStorage.getItem('surprises') || '[]').filter(s => SURPRISES.includes(s)); } catch {}
let minuterie;
function surprise(s) {
  scene.jouer(s); if (s.nom === 'canard') coin();
  const nom = s.nom === 'neon' ? 'lampe' : s.nom; if (trouvees.includes(nom)) return;
  trouvees.push(nom); try { localStorage.setItem('surprises', JSON.stringify(trouvees)); } catch {}
  const t = TEXTES[langue], b = $('#surprise'); $('b', b).textContent = t['s_' + nom];
  $('span', b).textContent = trouvees.length === SURPRISES.length ? t.surprisesToutes : t.surprises.replace('{a}', trouvees.length).replace('{b}', SURPRISES.length);
  if (trouvees.length === SURPRISES.length) scene.jouer({nom: 'code'});
  b.classList.add('visible'); clearTimeout(minuterie); minuterie = setTimeout(() => b.classList.remove('visible'), 4200);
}
function coin() {
  try {
    const a = coin.a ||= new AudioContext(), t = a.currentTime, o = a.createOscillator(), f = a.createBiquadFilter(), g = a.createGain(); a.resume();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(430, t); o.frequency.exponentialRampToValueAtTime(250, t + .16); f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 3;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(f).connect(g).connect(a.destination); o.start(t); o.stop(t + .22);
  } catch {}
}
const CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let rang = 0;
addEventListener('keydown', e => { rang = e.key === CODE[rang] ? rang + 1 : e.key === CODE[0] ? (rang === 2 ? 2 : 1) : 0; if (rang === CODE.length) { rang = 0; if (scene && !ouvert) surprise({nom: 'code'}); } });

/* ---------- Tiroirs : les projets de chaque appareil ---------- */
const caseDe = p => `${p.case % 9 / 8 * 100}% ${Math.floor(p.case / 9) / 8 * 100}%`;
for (const liste of $$('[data-tiroir]')) {
  for (const p of projets.filter(p => p.appareil === liste.dataset.tiroir)) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.projet = p.id;
    const i = document.createElement('i'); i.style.backgroundPosition = caseDe(p); b.append(i);
    b.append(p.nom); li.append(b); liste.append(li);
    const viser = () => { if (!ouvert && !etroit()) designer(p.id); }, lacher = () => { if (!ouvert && vise === p.id) designer(null); };
    b.addEventListener('pointerenter', viser); b.addEventListener('focus', viser);
    b.addEventListener('pointerleave', lacher); b.addEventListener('blur', lacher);
  }
}
document.addEventListener('click', e => {
  const c = e.target.closest?.('[data-projet]');
  if (!c || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault(); ouvrir(c.dataset.projet, c);
});

/* ---------- La démo dans son appareil ---------- */
const demo = $('#demo'), zone = $('#demoEcran');
let ouvert = null, retour = null, parHistorique = false;
const RAPPORT = {tel: 6.84 / 14.74, pc: 31 / 19.4, web: 17.6 / 12.2};
const creer = (balise, classe, texte) => { const e = document.createElement(balise); if (classe) e.className = classe; if (texte) e.textContent = texte; if (balise === 'button') e.type = 'button'; return e; };
const CROIX = 'M5 5l14 14M19 5L5 19', CARRE = 'M6 6h12v12H6z';
const svg = d => `<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;

function cadre(type) {
  if (etroit()) return {left: 0, top: 58, width: innerWidth, height: innerHeight - 58};
  const g = parseFloat(getComputedStyle($('.demo-fiche')).left) + 280 + 56, m = type === 'tel' ? 44 : type === 'pc' ? 54 : 70;
  const l = innerWidth - g - m, h = innerHeight - m * 2, r = RAPPORT[type];
  const height = Math.min(h, l / r), width = height * r;
  return {left: g + (l - width) / 2, top: (innerHeight - height) / 2, width, height};
}
function icone(p) {
  const b = creer('button', 'icone'), i = creer('i');
  i.style.backgroundPosition = caseDe(p);
  b.append(i, p.nom); b.addEventListener('click', () => changer(p.id)); return b;
}
function navigateur(p) {
  const f = creer('iframe');
  f.title = TEXTES[langue].demoDe + p.nom; f.allow = 'microphone; camera; fullscreen; clipboard-write; usb; accelerometer; gyroscope';
  f.src = adresse(p) + (adresse(p).startsWith('projects/demos/') ? `&lang=${langue}` : adresse(p).startsWith('projects/apps/') ? `?lang=${langue}` : '');
  f.addEventListener('load', () => { try { f.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) fermer(); }); } catch {} });
  return f;
}
function installer(p) {
  const r = cadre(p.appareil), t = TEXTES[langue];
  zone.dataset.type = p.appareil;
  Object.assign(zone.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px'});
  zone.replaceChildren();
  const base = etroit() ? r.width : {tel: 390, pc: 1240, web: 1180}[p.appareil], k = r.width / base, H = r.height / k;
  const poser = e => { Object.assign(e.style, {width: base + 'px', height: H + 'px', transform: k === 1 ? '' : `scale(${k})`}); zone.append(e); return e; };
  if (p.appareil === 'tel' && !etroit()) {
    const tel = poser(creer('div', 'tel')), etat = creer('div', 'tel-etat'), corps = creer('div', 'tel-corps'), bas = creer('button', 'tel-accueil'), bureau = creer('div', 'tel-bureau');
    etat.append(creer('span', '', new Date().toLocaleTimeString(langue, {hour: '2-digit', minute: '2-digit', hour12: false})));
    etat.insertAdjacentHTML('beforeend', '<svg width="26" height="13" viewBox="0 0 26 13" aria-hidden="true"><rect x=".5" y=".5" width="22" height="12" rx="3.5" fill="none" stroke="currentColor" opacity=".5"/><rect x="2" y="2" width="16" height="9" rx="2" fill="currentColor"/><path d="M24 4.5v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>');
    bas.setAttribute('aria-label', t.accueilTel);
    bas.addEventListener('click', () => { tel.classList.toggle('au-bureau'); if (tel.classList.contains('au-bureau')) $('.icone', bureau).focus(); });
    bureau.append(...projets.filter(q => q.appareil === 'tel').map(icone));
    const f = navigateur(p); corps.append(f, bureau); tel.append(etat, corps, bas);
    // La barre d'état prend la couleur de l'application.
    f.addEventListener('load', () => { try { const d0 = f.contentDocument, c = [d0.body, d0.documentElement].map(e => f.contentWindow.getComputedStyle(e)).map(s => /, 0\)$/.test(s.backgroundColor) ? s.backgroundImage.match(/rgb\([^)]+\)/g)?.pop() : s.backgroundColor).find(Boolean) || 'rgba(0, 0, 0, 0)'; if (!/, 0\)$/.test(c)) { tel.style.background = c; const [a, b, d] = c.match(/[\d.]+/g).map(Number); tel.style.color = a * .3 + b * .59 + d * .11 < 130 ? '#fff' : '#111'; } } catch {} });
  } else if (p.appareil === 'pc' && !etroit()) {
    const b = poser(creer('div', 'bureau')), ic = creer('div', 'bureau-icones'), barre = creer('div', 'tache'), heure = creer('time');
    ic.append(...projets.filter(q => q.appareil === 'pc').map(icone));
    const w = creer('div', 'fenetre'), tete = creer('div', 'fenetre-titre'), corps = creer('div', 'fenetre-corps');
    Object.assign(w.style, {left: '172px', top: '22px', width: base - 200 + 'px', height: H - 92 + 'px'});
    const max = creer('button'), ferme = creer('button'); max.innerHTML = svg(CARRE); ferme.innerHTML = svg(CROIX);
    max.setAttribute('aria-label', t.agrandir); ferme.setAttribute('aria-label', t.fermerFenetre);
    tete.append(creer('span', '', p.nom), max, ferme); corps.append(navigateur(p)); w.append(tete, corps);
    max.addEventListener('click', () => w.classList.toggle('plein'));
    const tache = creer('button', 'actif'), i = icone(p).firstChild; tache.append(i); tache.setAttribute('aria-label', p.nom);
    ferme.addEventListener('click', () => { w.hidden = true; tache.classList.remove('actif'); tache.focus(); });
    tache.addEventListener('click', () => { w.hidden = !w.hidden; tache.classList.toggle('actif', !w.hidden); });
    tete.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || w.classList.contains('plein')) return;
      const x = e.clientX / k - w.offsetLeft, y = e.clientY / k - w.offsetTop; tete.setPointerCapture(e.pointerId); corps.style.pointerEvents = 'none';
      const bouger = m => { w.style.left = Math.max(80 - w.offsetWidth, Math.min(base - 80, m.clientX / k - x)) + 'px'; w.style.top = Math.max(0, Math.min(H - 90, m.clientY / k - y)) + 'px'; };
      tete.addEventListener('pointermove', bouger); tete.addEventListener('lostpointercapture', () => { tete.removeEventListener('pointermove', bouger); corps.style.pointerEvents = ''; }, {once: true});
    });
    const d = new Date(); heure.append(d.toLocaleTimeString(langue, {hour: '2-digit', minute: '2-digit'}), creer('br'), d.toLocaleDateString(langue));
    barre.append(tache, heure); b.append(ic, w, barre);
  } else poser(navigateur(p));
  return r;
}
function remplirFiche(p) {
  const mot = Math.max(...p.nom.split(/[\s-]/).map(m => m.length));
  $('#demoNom').textContent = p.nom; $('#demoNom').style.setProperty('--corps', Math.min(2.5, 19.5 / mot).toFixed(2) + 'rem'); $('#demoPhrase').textContent = p[langue]; $('#demoTechno').textContent = p.techStack.join(', ');
  $('#demoPlein').href = adresse(p); $('#demoFiche').href = 'projects/project.html?id=' + encodeURIComponent(p.id);
  $('#demoGithub').href = p.githubUrl; $('#demoZip').href = p.downloadUrl;
}
function noterAdresse(id, remplacer) {
  if (location.protocol === 'file:') return;
  const u = new URL(location.href);
  id ? u.searchParams.set('projet', id) : u.searchParams.delete('projet');
  history[remplacer ? 'replaceState' : 'pushState']({projet: id}, '', u);
}
function ouvrir(id, source, sansHistorique) {
  const p = parId.get(id); if (!p) return;
  if (ouvert) return changer(id);
  ouvert = p; retour = source || document.activeElement;
  if (!sansHistorique) { noterAdresse(id); parHistorique = true; }
  designer(null); racine.style.cursor = '';
  remplirFiche(p); demo.showModal(); racine.classList.add('demo-ouverte'); $('#demoFermer').focus();
  const afficher = () => { if (ouvert !== p) return; installer(p); demo.classList.add('demo-prete'); };
  if (!scene) return afficher();
  scene.activer(true); scene.montrer(p.appareil, capture(p));
  if (p.appareil === 'web') scene.ecrireTitre(p.nom);
  scene.plonger(p.appareil, id, etroit() ? {left: 0, top: innerHeight * .2, width: innerWidth, height: innerWidth / RAPPORT[p.appareil]} : cadre(p.appareil), afficher);
}
function changer(id) {
  const p = parId.get(id); if (!p || p === ouvert && demo.classList.contains('demo-prete') && !$('.au-bureau', zone) && !$('.fenetre[hidden]', zone)) return;
  const avant = ouvert; ouvert = p; remplirFiche(p); noterAdresse(id, true);
  if (scene && avant.appareil !== p.appareil) {
    demo.classList.remove('demo-prete'); zone.replaceChildren();
    scene.remonter(() => { scene.montrer(avant.appareil, null); scene.montrer(p.appareil, capture(p)); if (p.appareil === 'web') scene.ecrireTitre(p.nom); scene.plonger(p.appareil, p.id, cadre(p.appareil), () => { if (ouvert === p) { installer(p); demo.classList.add('demo-prete'); } }); });
  } else { scene?.montrer(p.appareil, capture(p)); if (p.appareil === 'web') scene?.ecrireTitre(p.nom); installer(p); demo.classList.add('demo-prete'); }
}
function fermer(depuisHistorique) {
  if (!ouvert) return;
  const p = ouvert, y = scrollY; ouvert = null;
  demo.classList.remove('demo-prete'); zone.replaceChildren(); racine.classList.remove('demo-ouverte'); demo.close();
  if (depuisHistorique !== true) { if (parHistorique) history.back(); else noterAdresse(null, true); }
  parHistorique = false;
  // Revenir en arrière dans l'historique ramène le navigateur à l'ancre de l'adresse : on rétablit la position et le focus.
  const reprendre = () => { if (ouvert) return; scrollTo({top: y, behavior: 'instant'}); if (retour?.isConnected) retour.focus({preventScroll: true}); };
  reprendre(); addEventListener('popstate', () => { reprendre(); requestAnimationFrame(reprendre); }, {once: true, signal: AbortSignal.timeout(800)});
  scene?.montrer(p.appareil, null); if (p.appareil === 'web') scene?.ecrireTitre('JE-TU-IL');
  scene?.remonter(); suivre();
}
const voisin = d => { const l = projets.filter(p => p.appareil === ouvert.appareil), i = l.indexOf(ouvert); changer(l[(i + d + l.length) % l.length].id); };
$('#demoFermer').addEventListener('click', fermer);
$('#demoAvant').addEventListener('click', () => voisin(-1));
$('#demoApres').addEventListener('click', () => voisin(1));
demo.addEventListener('cancel', e => { e.preventDefault(); fermer(); });
addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('projet'); if (!id) fermer(true); else if (!ouvert) ouvrir(id, null, true); });

/* ---------- Défilement ---------- */
const postes = $$('.poste'), catalogue = $('#catalogue'), contact = $('#contact'), barre = $('.barre');
function tracer() {
  if (!scene) return;
  racine.classList.toggle('presentoirs', !etroit() && innerWidth / innerHeight >= .85);
  scene.dimensionner();
  const H = innerHeight, chemin = [{plan: 'ouverture', y: 0}, {plan: 'ouverture', y: H * .12}];
  for (const s of postes) {
    const t = s.dataset.poste, y = s.offsetTop, h = s.offsetHeight - H;
    // L'appareil se démonte au passage, puis se referme de face, en grand, pour le choix.
    chemin.push({plan: t + 'Ferme', y: y + h * .04}, {plan: t, y: y + h * .27, ouvert: t}, {plan: t, y: y + h * .33, ouvert: t}, {plan: t + 'Face', y: y + h * .6, face: t}, {plan: t + 'Face', y: y + h * .97, face: t});
  }
  const c = catalogue.offsetTop;
  chemin.push({plan: 'webFerme', y: c}, {plan: 'survol', y: c + H * 1.2}, {plan: 'survol', y: racine.scrollHeight});
  scene.etat.chemin = chemin; suivre();
}
function suivre() {
  const y = scrollY, H = innerHeight;
  for (const s of postes) { const h = s.offsetHeight - H, d = y - s.offsetTop; s.classList.toggle('arrive', d > h * .16 && d < h * .98); }
  const c = catalogue.getBoundingClientRect();
  barre.classList.toggle('claire', c.top < 40 && c.bottom > 40);
  const id = contact.getBoundingClientRect().top < H / 2 ? 'contact' : c.top < H / 2 ? 'catalogue' : postes.filter(s => s.getBoundingClientRect().top < H / 2).pop()?.id;
  for (const a of $$('nav a', barre)) a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  if (scene) { scene.activer(!!ouvert || !(c.top <= 0 && c.bottom >= H)); scene.defiler(y); }
}
addEventListener('scroll', suivre, {passive: true});
// Les liens du menu mènent au moment où l'appareil est ouvert, pas au début de la section.
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]'), s = a && $(a.hash || '#haut'); if (!s) return;
  e.preventDefault();
  const cible = s.classList.contains('poste') && scene ? s.offsetTop + (s.offsetHeight - innerHeight) * .75 : s.offsetTop;
  scrollTo({top: cible, behavior: reduit || Math.abs(cible - scrollY) > innerHeight * 6 ? 'auto' : 'smooth'});
  if (location.protocol !== 'file:') history.replaceState(history.state, '', a.hash);
  // Au clavier, la touche Tab continue dans la section atteinte.
  if (a.closest('nav') && !e.detail) { s.tabIndex = -1; s.focus({preventScroll: true}); }
  if (a.classList.contains('evitement')) $('#mainSearchInput').focus({preventScroll: true});
});
addEventListener('keydown', e => {
  if (ouvert || !((e.key === 'k' || e.key === 'f') && (e.ctrlKey || e.metaKey) || e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName))) return;
  e.preventDefault(); scrollTo({top: catalogue.offsetTop, behavior: 'auto'}); $('#mainSearchInput').focus({preventScroll: true});
});

$('#langue').addEventListener('click', () => { const l = langue === 'fr' ? 'en' : 'fr'; try { localStorage.setItem('langue', l); } catch {} traduire(l); });

/* ---------- Démarrage ---------- */
const lire = k => { try { return sessionStorage.getItem(k); } catch { return null; } };
async function demarrer() {
  traduire(choisirLangue());
  const p = new URLSearchParams(location.search);
  window.ATELIER = {scene, ouvrir, fermer};
  suivre();
  if (p.get('projet')) ouvrir(p.get('projet'), null, true);
  else if (location.hash.length > 1) $(`a[href="${CSS.escape(location.hash).replace('\\#', '#')}"]`)?.click();
  try {
    if (location.protocol === 'file:' || p.has('sans3d')) throw new Error('3D désactivée');
    const planche = new Image(); planche.src = 'assets/atelier/planche.webp?v=3';
    await Promise.all([planche.decode(), document.fonts.load('900 40px Anybody'), document.fonts.load('600 20px "Instrument Sans"')]);
    // La carte graphique peut mettre plusieurs secondes à préparer les matières : la page simple sert en attendant.
    const prete = creerScene({canvas: $('#scene'), projets, planche, cases: id => parId.get(id).case, reduit, mobile: etroit(), definition: +lire('definition'), surDefinition: d => { try { sessionStorage.setItem('definition', d); } catch {} }});
    const parlee = langue; prete.dessinerVeilles(TEXTES[langue]); prete.ecrireTitre('JE-TU-IL');
    await prete.preparer();
    while (ouvert) await new Promise(r => setTimeout(r, 300));
    const la = [$('#haut'), ...postes, catalogue, contact].filter(s => s.getBoundingClientRect().top < innerHeight / 2).pop() ?? $('#haut'), ecart = scrollY - la.offsetTop;
    scene = prete; if (langue !== parlee) scene.dessinerVeilles(TEXTES[langue]);
    racine.classList.add('en-3d');
    if (scrollY > 40) scrollTo({top: la.offsetTop + (la.classList.contains('poste') ? (la.offsetHeight - innerHeight) * .75 : ecart), behavior: 'instant'});
    tracer(); scene.etat.y = scrollY; if (scrollY < innerHeight / 2) scene.saluer();
    let l = innerWidth;
    addEventListener('resize', () => { if (etroit() && innerWidth === l) return; l = innerWidth; tracer(); if (ouvert) { const r = installer(ouvert); scene.recadrer(r); } });
    new ResizeObserver(() => tracer()).observe(catalogue);
    if (matchMedia('(hover: hover)').matches) {
      let x = -1, y = -1, cible = null, dernier = 0, surPiece = false;
      const libre = () => cible === document.body || cible?.closest?.('main') && !cible.closest('button, a, .nomenclature, .contact li');
      const regarder = () => {
        if (ouvert || cible?.closest?.('.tiroir')) return;
        const id = libre() ? scene.viser(x, y) : null;
        if (id || surPiece) designer(id);
        surPiece = !!id; racine.style.cursor = id || libre() && scene.fouiller(x, y) ? 'pointer' : '';
      };
      addEventListener('pointermove', e => { if (ouvert) return; x = e.clientX; y = e.clientY; cible = e.target; scene.pointer(x / innerWidth * 2 - 1, y / innerHeight * 2 - 1); regarder(); }, {passive: true});
      // Quand la scène bouge sous une souris immobile, la visée suit.
      scene.etat.apresImage = t => { if (ouvert) return; if (x >= 0 && t - dernier > 90) { dernier = t; cible = document.elementFromPoint(x, y); regarder(); } placerEtiquette(); };
      document.documentElement.addEventListener('pointerleave', () => { x = -1; designer(null); });
    }
    addEventListener('click', e => { if (ouvert || e.target.closest?.('a, button, input, dialog, .nomenclature')) return; const id = scene.viser(e.clientX, e.clientY); if (id) return ouvrir(id, $(`.tiroir [data-projet="${id}"]`)); const s = scene.fouiller(e.clientX, e.clientY); if (s) surprise(s); });
    $('#scene').addEventListener('webglcontextlost', () => { racine.classList.remove('en-3d'); racine.classList.add('sans-3d'); scene = null; });
  } catch (e) {
    scene = null; racine.classList.remove('en-3d'); racine.classList.add('sans-3d');
    if (!/désactivée/.test(e.message)) console.warn('Affichage sans 3D :', e.message);
  }
  window.ATELIER.scene = scene;
  suivre();
}
demarrer();
