import {creerScene} from './scene.js';
import {TEXTES} from './textes.js';
import {BASE, RAPPORT, creerEcran, heure, navigateur} from './ecrans.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const etroit = () => matchMedia('(max-width: 820px), (max-aspect-ratio: 17/20)').matches;
const projets = (window.PROJECTS_DATA || []).filter(p => window.VITRINE[p.id]).map(p => ({...p, ...window.VITRINE[p.id]}));
const ordre = Object.keys(window.VITRINE);
projets.sort((a, b) => ordre.indexOf(a.id) - ordre.indexOf(b.id)).forEach(p => { p.case = Math.max(0, window.PLANCHE.indexOf(p.id)); });
const NOMBRES = {total: projets.length}; for (const p of projets) NOMBRES[p.appareil] = (NOMBRES[p.appareil] || 0) + 1;
const parId = new Map(projets.map(p => [p.id, p]));
const capture = p => `assets/captures/${p.id}.webp`;
const adresse = p => p.demo || p.runnableUrl;
let scene = null, langue = 'fr';
const ecrans = {}; // les trois écrans vivants, posés derrière l'image de la scène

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
  scene?.dessinerVeilles(t, heure(l)); for (const e of Object.values(ecrans)) { e.actualiser(); panneau(e.type); }
  if (ouvert) remplirFiche(ouvert);
}

/* ---------- Le projet désigné : sur le présentoir ou dans la liste, c'est le même ---------- */
const etiquette = $('#etiquette');
let vise = null;
function designer(id) {
  if (id === vise) return;
  const avant = parId.get(vise), p = parId.get(id); vise = id;
  if (avant) { $(`.tiroir [data-projet="${avant.id}"]`)?.classList.remove('vise'); if (avant.appareil !== p?.appareil) apercevoir(avant.appareil, null); }
  scene?.survoler(id);
  if (p) { $(`.tiroir [data-projet="${id}"]`)?.classList.add('vise'); apercevoir(p.appareil, p); $('b', etiquette).textContent = p.nom; $('span', etiquette).textContent = p[langue]; }
  placerEtiquette();
}
/** Survoler une pièce montre sa capture sur l'écran, sauf si une application y tourne déjà. */
const apercevoir = (type, p) => { const a = ecrans[type]?.devant || p; scene?.montrer(type, a ? capture(a) : null); };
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
  const gagne = nom === 'code' || trouvees.length === SURPRISES.length;
  if (gagne) { scene.jouer({nom: 'code'}); $('span', b).textContent += ' ' + t.graviteGagnee; montrerGravite(); }
  // Sans clavier, pas de code à taper : les cinq autres surprises suffisent.
  else if (trouvees.length === 5 && !matchMedia('(hover: hover)').matches) setTimeout(() => scene && surprise({nom: 'code'}), 3200);
  b.classList.add('visible'); clearTimeout(minuterie); minuterie = setTimeout(() => b.classList.remove('visible'), 4200);
}
/* L'interrupteur gagné avec la surprise de la gravité : il reste d'une visite à l'autre, mais la page s'ouvre toujours les pieds sur terre. */
const gravite = $('#gravite');
function montrerGravite() { gravite.hidden = !scene || !trouvees.includes('code'); gravite.setAttribute('aria-checked', String(!scene?.etat.graveCible)); }
gravite.addEventListener('click', () => { if (!scene) return; scene.jouer({nom: 'code', objet: scene.etat.graveCible ? 0 : 1}); montrerGravite(); });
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
  e.preventDefault(); ouvrir(c.dataset.projet, c, false, !e.detail);
});

/* ---------- La démo dans son appareil ---------- */
const demo = $('#demo'), zone = $('#demoEcran');
let ouvert = null, retour = null, parHistorique = false;
function cadre(type) {
  if (etroit()) return {left: 0, top: 58, width: innerWidth, height: innerHeight - 58};
  const g = parseFloat(getComputedStyle($('.demo-fiche')).left) + 280 + 56, m = type === 'tel' ? 44 : type === 'pc' ? 54 : 70;
  const l = innerWidth - g - m, h = innerHeight - m * 2, r = RAPPORT[type];
  const height = Math.min(h, l / r), width = height * r;
  return {left: g + (l - width) / 2, top: (innerHeight - height) / 2, width, height};
}
let ecranDemo = null;
const contexte = (lancer, quand, echap) => ({projets, adresse, caseDe, langue: () => langue, t: () => TEXTES[langue], lancer, quand, echap});
function installer(p) {
  const r = cadre(p.appareil);
  zone.dataset.type = p.appareil;
  Object.assign(zone.style, {left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px'});
  if (etroit()) { ecranDemo = null; zone.replaceChildren(navigateur(p, contexte(changer, null, fermer))); return r; }
  if (ecranDemo?.type !== p.appareil || !ecranDemo.el.isConnected) { ecranDemo = creerEcran(p.appareil, contexte(changer, () => {}, fermer)); zone.replaceChildren(ecranDemo.el); }
  ecranDemo.caler({left: 0, top: 0, width: r.width}); ecranDemo.ouvrir(p);
  return r;
}
const vider = () => { ecranDemo = null; zone.replaceChildren(); };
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
const enPlace = () => scene && racine.classList.contains('presentoirs');
function ouvrir(id, source, sansHistorique, clavier) {
  const p = parId.get(id); if (!p) return;
  if (!ouvert && enPlace()) return lancer(p, source, clavier);
  if (ouvert) return changer(id);
  ouvert = p; retour = source || document.activeElement;
  if (!sansHistorique) { noterAdresse(id); parHistorique = true; }
  designer(null); racine.style.cursor = '';
  remplirFiche(p); demo.showModal(); racine.classList.add('demo-ouverte'); $('#demoFermer').focus();
  const afficher = () => { if (ouvert !== p) return; installer(p); demo.classList.add('demo-prete'); };
  if (!scene) return afficher();
  scene.activer(true); scene.montrer(p.appareil, capture(p));
  if (p.appareil === 'web') scene.ecrireTitre(p.nom);
  scene.plonger(p.appareil, etroit() ? {left: 0, top: innerHeight * .2, width: innerWidth, height: innerWidth / RAPPORT[p.appareil]} : cadre(p.appareil), afficher);
}
function changer(id) {
  const p = parId.get(id); if (!p) return;
  if (p === ouvert && demo.classList.contains('demo-prete')) return void ecranDemo?.ouvrir(p);
  const avant = ouvert; ouvert = p; remplirFiche(p); noterAdresse(id, true);
  if (scene && avant.appareil !== p.appareil) {
    demo.classList.remove('demo-prete'); vider();
    scene.remonter(() => { scene.montrer(avant.appareil, null); scene.montrer(p.appareil, capture(p)); if (p.appareil === 'web') scene.ecrireTitre(p.nom); scene.plonger(p.appareil, cadre(p.appareil), () => { if (ouvert === p) { installer(p); demo.classList.add('demo-prete'); } }); });
  } else { scene?.montrer(p.appareil, capture(p)); if (p.appareil === 'web') scene?.ecrireTitre(p.nom); installer(p); demo.classList.add('demo-prete'); }
}
function fermer(depuisHistorique) {
  if (!ouvert) return;
  const p = ouvert, y = scrollY; ouvert = null;
  demo.classList.remove('demo-prete'); vider(); racine.classList.remove('demo-ouverte'); demo.close();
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
addEventListener('popstate', () => { const id = new URLSearchParams(location.search).get('projet'); if (!id) fermer(true); else if (!ouvert && !scene) ouvrir(id, null, true); });

/* ---------- Une application dans son appareil : rien d'autre ne change à l'écran ---------- */
let agrandi = null, depart = null;
const poste = type => $(`.poste[data-poste="${type}"]`);
const faceDe = type => { const s = poste(type); return s.offsetTop + (s.offsetHeight - innerHeight) * .75; };
const devantNous = type => scene?.etat.face[type] > .9 && scrollY >= poste(type).offsetTop + (poste(type).offsetHeight - innerHeight) * .6;
function lancer(p, source, clavier) {
  const type = p.appareil;
  if (!devantNous(type)) { depart = source?.closest?.('#catalogue') ? {y: scrollY, source, type} : null; scrollTo({top: faceDe(type), behavior: 'instant'}); suivre(); }
  designer(null); ecrans[type].ouvrir(p);
  if (clavier) $('.appli-fermer', poste(type)).focus({preventScroll: true});
}
function fermerApp(type, clavier) {
  if (agrandi) agrandir(null);
  const p = ecrans[type].devant; ecrans[type].fermer();
  // Parti de la liste complète, on y revient.
  if (depart?.type === type && !ecrans[type].devant) { const {y, source} = depart; depart = null; scrollTo({top: y, behavior: 'instant'}); source.focus({preventScroll: true}); }
  else if (clavier && p && !ecrans[type].devant) $(`.tiroir [data-projet="${p.id}"]`)?.focus({preventScroll: true});
}
function agrandir(type) {
  if (type === agrandi) return;
  agrandi = type; racine.classList.toggle('agrandi', !!type); if (type) { const r = cadreGrand(type); agrandir.y = scrollY; scene.plonger(type, r); } else scene.remonter();
  for (const t in ecrans) panneau(t);
}
function cadreGrand(type) {
  const texte = $('.poste-texte', poste(type)).getBoundingClientRect(), g = texte.right + 24, l = innerWidth - 58 - g, h = innerHeight - 84 - (type === 'tel' ? 22 : type === 'pc' ? 44 : 60), width = Math.min(l, h * RAPPORT[type]), height = width / RAPPORT[type];
  return {left: g + (l - width) / 2, top: 74 + (h - height) / 2, width, height};
}
/** À la place du titre de la section : ce qu'est l'application ouverte, ses liens, de quoi l'agrandir ou la fermer. */
function panneau(type) {
  const p = ecrans[type].devant, s = poste(type), a = $('.appli', s), t = TEXTES[langue];
  s.classList.toggle('lancee', !!p); a.hidden = !p; if (!p) return;
  const nom = $('h3', a), mot = Math.max(...p.nom.split(/[\s-]/).map(m => m.length)); nom.textContent = p.nom; nom.style.setProperty('--corps', Math.min(2.1, 17 / mot).toFixed(2) + 'rem');
  $('.appli-phrase', a).textContent = p[langue]; $('.appli-techno', a).textContent = p.techStack.join(', ');
  const [plein, fiche, git, zip] = $$('.appli-liens a', a); plein.href = adresse(p); fiche.href = 'projects/project.html?id=' + encodeURIComponent(p.id); git.href = p.githubUrl; zip.href = p.downloadUrl;
  plein.textContent = t.plein; fiche.textContent = t.fiche; zip.textContent = t.zip; $('.appli-fermer', a).textContent = t.fermerApp; $('.appli-grand', a).textContent = agrandi === type ? t.petit : t.grand;
}
function changement(type) {
  const e = ecrans[type], p = e.devant;
  if (!p && agrandi === type) agrandir(null);
  panneau(type); scene.montrer(type, p ? capture(p) : null); if (type === 'web') scene.ecrireTitre(p ? p.nom : 'JE-TU-IL');
  scene.sortir(Object.values(ecrans).flatMap(e => e.ouverts));
  for (const b of $$('.tiroir button', poste(type))) b.toggleAttribute('aria-current', e.ouverts.includes(b.dataset.projet));
  if (!ouvert) noterAdresse(p?.id, true);
}
function poserEcrans() {
  for (const s of postes) {
    const type = s.dataset.poste, e = ecrans[type] = creerEcran(type, contexte((id, b) => ouvrir(id, b), () => changement(type), () => agrandi ? agrandir(null) : fermerApp(type)));
    e.caler({left: 0, top: 64, width: innerWidth * (type === 'tel' ? .2 : .6)}); e.el.inert = true; $('#ecrans').append(e.el);
    const a = document.createElement('div'); a.className = 'appli'; a.hidden = true;
    a.innerHTML = '<h3></h3><p class="appli-phrase"></p><p class="appli-techno"></p><div class="appli-gestes"><button type="button" class="appli-grand"></button><button type="button" class="appli-fermer"></button></div><ul class="appli-liens"><li><a target="_blank" rel="noopener"></a></li><li><a></a></li><li><a rel="noopener">GitHub</a></li><li><a></a></li></ul>';
    $('.poste-texte', s).prepend(a);
    $('.appli-fermer', a).addEventListener('click', e => fermerApp(type, !e.detail)); $('.appli-grand', a).addEventListener('click', () => agrandir(agrandi === type ? null : type));
  }
  setTimeout(() => $('#ecrans').classList.add('prets'), 1200);
  let la = null, minute = heure(langue);
  // À chaque image : l'écran de l'appareil de face suit sa dalle au pixel près. La valeur rendue dit quelle dalle percer.
  scene.etat.surFace = (type, r) => {
    if (type !== la) { la = type; for (const k in ecrans) { ecrans[k].el.classList.toggle('la', k === type); ecrans[k].el.inert = k !== type; } }
    if (!type) return null;
    ecrans[type].caler(r); const v = parId.get(vise);
    return v?.appareil === type && !ecrans[type].devant ? null : type;
  };
  setInterval(() => { const h = heure(langue); if (h === minute || document.hidden) return; minute = h; for (const k in ecrans) ecrans[k].actualiser(); scene?.dessinerVeilles(TEXTES[langue], h, ['tel', 'pc']); }, 1000);
}
addEventListener('keydown', e => { if (e.key !== 'Escape' || ouvert || !scene) return; if (agrandi) return agrandir(null); const type = Object.keys(ecrans).find(t => devantNous(t) && ecrans[t].devant); if (type) fermerApp(type, true); });

/* ---------- Repères : chaque appareil se choisit dès la vue d'ensemble ---------- */
const reperes = new Map($$('#reperes a').map(a => [a.dataset.repere, a]));
let pointe = null;
function pointer(type) { if (type !== pointe) { reperes.get(pointe)?.classList.remove('vise'); pointe = type; reperes.get(type)?.classList.add('vise'); } }
function placerReperes() {
  const vu = !ouvert && scrollY < innerHeight * .4; $('#reperes').classList.toggle('visible', vu); if (!vu) return;
  // Sur un téléphone, l'iPhone et la borne sont hors champ : leur repère reste au bord.
  const bord = etroit() ? 50 : 70;
  for (const {type, x, y} of scene.reperes()) reperes.get(type).style.transform = `translate(${Math.min(innerWidth - bord, Math.max(bord, x)).toFixed(1)}px, ${Math.max(112, y - 8).toFixed(1)}px) translate(-50%, -100%)`;
}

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
  if (agrandi && Math.abs(scrollY - agrandir.y) > 50) agrandir(null);
  const y = scrollY, H = innerHeight;
  for (const s of postes) { const h = s.offsetHeight - H, d = y - s.offsetTop; s.classList.toggle('arrive', d > h * .16 && d < h * .98); }
  const c = catalogue.getBoundingClientRect();
  barre.classList.toggle('claire', c.top < 40 && c.bottom > 40); racine.classList.toggle('au-catalogue', c.top < innerHeight * .6 && c.bottom > innerHeight * .5);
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
  window.ATELIER = {scene, ouvrir, fermer, ecrans, agrandir, fermerApp};
  suivre();
  const large = !etroit() && innerWidth / innerHeight >= .85, voulu = parId.has(p.get('projet')) && p.get('projet'), attendre3d = large && !p.has('sans3d') && location.protocol !== 'file:';
  if (voulu && !attendre3d) ouvrir(voulu, null, true);
  else if (location.hash.length > 1) $(`a[href="${CSS.escape(location.hash).replace('\\#', '#')}"]`)?.click();
  try {
    if (location.protocol === 'file:' || p.has('sans3d')) throw new Error('3D désactivée');
    const planche = new Image(); planche.src = 'assets/atelier/planche.webp?v=3';
    await Promise.all([planche.decode(), document.fonts.load('900 40px Anybody'), document.fonts.load('600 20px "Instrument Sans"')]);
    // La carte graphique peut mettre plusieurs secondes à préparer les matières : la page simple sert en attendant.
    const prete = creerScene({canvas: $('#scene'), projets, planche, cases: id => parId.get(id).case, reduit, mobile: etroit(), definition: +lire('definition'), surDefinition: d => { try { sessionStorage.setItem('definition', d); } catch {} }});
    const parlee = langue; prete.dessinerVeilles(TEXTES[langue], heure(langue)); prete.ecrireTitre('JE-TU-IL');
    await prete.preparer();
    while (ouvert) await new Promise(r => setTimeout(r, 300));
    const la = [$('#haut'), ...postes, catalogue, contact].filter(s => s.getBoundingClientRect().top < innerHeight / 2).pop() ?? $('#haut'), ecart = scrollY - la.offsetTop;
    scene = prete; if (langue !== parlee) scene.dessinerVeilles(TEXTES[langue], heure(langue));
    poserEcrans(); montrerGravite();
    racine.classList.add('en-3d');
    if (scrollY > 40) scrollTo({top: la.offsetTop + (la.classList.contains('poste') ? (la.offsetHeight - innerHeight) * .75 : ecart), behavior: 'instant'});
    tracer(); scene.etat.y = scrollY; if (scrollY < innerHeight / 2) scene.saluer();
    if (voulu && attendre3d) ouvrir(voulu, null, true);
    let l = innerWidth;
    addEventListener('resize', () => { if (etroit() && innerWidth === l) return; l = innerWidth; if (agrandi) agrandir(null); tracer(); if (ouvert) { const r = installer(ouvert); scene.recadrer(r); } });
    new ResizeObserver(() => tracer()).observe(catalogue);
    if (matchMedia('(hover: hover)').matches) {
      let x = -1, y = -1, cible = null, dernier = 0, surPiece = false;
      const couche = $('#ecrans'), dansEcran = () => cible?.closest?.('#ecrans') && cible.tagName !== 'IFRAME';
      const libre = () => cible === document.body || cible === racine || cible?.closest?.('main') && !cible.closest('button, a, .nomenclature, .contact li');
      const regarder = () => {
        if (ouvert || cible?.closest?.('.tiroir')) return;
        // Une pièce qui flotte devant l'écran passe avant l'icône qu'elle cache.
        const id = !agrandi && (libre() || scene.etat.grave && dansEcran()) ? scene.viser(x, y) : null; couche.classList.toggle('traverse', !!id);
        const objet = !id && !agrandi && libre() ? scene.fouiller(x, y) : null; pointer(objet?.type);
        if (id || surPiece) designer(id);
        surPiece = !!id; racine.style.cursor = id || objet ? 'pointer' : '';
      };
      addEventListener('pointermove', e => { if (ouvert) return; x = e.clientX; y = e.clientY; cible = e.target; scene.pointer(x / innerWidth * 2 - 1, y / innerHeight * 2 - 1); regarder(); }, {passive: true});
      // Quand la scène bouge sous une souris immobile, la visée suit.
      scene.etat.apresImage = t => { if (ouvert) return; if (x >= 0 && t - dernier > 90) { dernier = t; cible = document.elementFromPoint(x, y); regarder(); } placerEtiquette(); placerReperes(); };
      document.documentElement.addEventListener('pointerleave', () => { x = -1; designer(null); });
    }
    else scene.etat.apresImage = placerReperes;
    addEventListener('click', e => { if (ouvert || agrandi || e.target.closest?.('#ecrans') || e.target.closest?.('a, button, input, dialog, .nomenclature')) return; const id = scene.viser(e.clientX, e.clientY); if (id) return ouvrir(id, $(`.tiroir [data-projet="${id}"]`)); const s = scene.fouiller(e.clientX, e.clientY); if (s?.nom === 'appareil') $(`nav a[href="#${poste(s.type).id}"]`).click(); else if (s) surprise(s); });
    $('#scene').addEventListener('webglcontextlost', () => { racine.classList.remove('en-3d'); racine.classList.add('sans-3d'); scene = null; montrerGravite(); });
  } catch (e) {
    if (voulu && attendre3d && !ouvert) ouvrir(voulu, null, true);
    scene = null; racine.classList.remove('en-3d'); racine.classList.add('sans-3d');
    if (!/désactivée/.test(e.message)) console.warn('Affichage sans 3D :', e.message);
  }
  window.ATELIER.scene = scene;
  suivre();
}
demarrer();
