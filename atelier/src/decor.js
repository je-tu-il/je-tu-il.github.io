// Le fond de l'atelier : mur à outils, étagères, imprimante 3D, établi.
// Tout est éclairé une fois pour toutes dans les couleurs des sommets : un seul objet à dessiner, sans calcul de lumière.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {toile} from './outils.js';

const MUR = -100, CLE = new THREE.Vector3(-.42, .78, .5).normalize();
// Trois halos de lampe sur le mur, derrière chaque appareil.
const HALOS = [[-120, 34, 62], [-4, 36, 62], [84, 38, 62]];
const halo = (x, y, z) => { let s = .36; for (const [a, b, r] of HALOS) s += .8 * Math.exp(-((x - a) ** 2 + (y - b) ** 2 * 1.5 + ((z - MUR) * .5) ** 2) / (r * r)); return Math.min(1.15, s); };

/** Accumule des volumes simples et cuit leur lumière. */
class Cuisson {
  constructor(local) { this.g = []; this.local = local; }
  ajouter(geo, x, y, z, couleur, rot = [0, 0, 0], ombre = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)));
    if (ombre) { // Ombre portée peinte sur le mur, décalée vers le bas à droite.
      const o = g.clone(), p = o.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + ombre * .55, p.getY(i) - ombre * .8, MUR + .12);
      this.peindre(o, '#0b2a2c', true); (this.mur || this).g.push(o);
    }
    this.peindre(g, couleur); this.g.push(g);
    return this;
  }
  peindre(g, couleur, plat) {
    const c = new THREE.Color(couleur), p = g.attributes.position, n = g.attributes.normal, t = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const d = plat ? .8 : .42 + .62 * Math.max(0, n.getX(i) * CLE.x + n.getY(i) * CLE.y + n.getZ(i) * CLE.z) + .12 * n.getY(i);
      const k = d * (this.local ? 1 : halo(p.getX(i), p.getY(i), p.getZ(i)));
      t.set([c.r * k, c.g * k * .98, c.b * k * .93], i * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(t, 3));
  }
  boite(l, h, p, x, y, z, c, rot, o) { return this.ajouter(new THREE.BoxGeometry(l, h, p), x, y, z, c, rot, o); }
  tube(r, h, x, y, z, c, rot, o, r2 = r, n = 20) { return this.ajouter(new THREE.CylinderGeometry(r, r2, h, n), x, y, z, c, rot, o); }
  anneau(r, e, x, y, z, c, rot, o, arc = 7) { return this.ajouter(new THREE.TorusGeometry(r, e, 8, 28, Math.min(arc, Math.PI * 2)), x, y, z, c, rot, o); }
  boule(r, x, y, z, c, ech = [1, 1, 1]) { return this.ajouter(new THREE.SphereGeometry(r, 20, 14).scale(...ech), x, y, z, c); }
  forme(points, e, x, y, z, c, rot, o) { return this.ajouter(new THREE.ExtrudeGeometry(new THREE.Shape(points.map(p => new THREE.Vector2(...p))), {depth: e, bevelEnabled: false}), x, y, z, c, rot, o); }
  fin(matiere) { const m = new THREE.Mesh(mergeGeometries(this.g), matiere); this.g = null; return m; }
}

const Z90 = [0, 0, Math.PI / 2], X90 = [Math.PI / 2, 0, 0];
const ROUGE = '#d8402c', ORANGE = '#ff6a1f', JAUNE = '#ffd23e', CREME = '#ece7d8', NOIR = '#1c2223', ACIER = '#aeb8b8', BOIS = '#b0783f', BLEU = '#2f7f9f', VERT = '#2f9a6e';

export function creerDecor({scene, anisotropie}) {
  const peint = new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}), groupe = new THREE.Group(); scene.add(groupe);
  let k = new Cuisson(); const fond = k, volants = [];
  /** Un objet à part, pour qu'il puisse s'envoler : même lumière cuite, son ombre reste au mur. */
  const libre = (dessiner, haut) => {
    k = new Cuisson(); k.mur = fond; dessiner(); const m = k.fin(peint); k = fond; m.geometry.computeBoundingBox();
    const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()); m.geometry.translate(-c.x, -c.y, -c.z); m.position.copy(c); groupe.add(m); volants.push({m, c, haut, i: volants.length * 1.7 + 1});
  };

  /* ---------- Le mur : panneau perforé ---------- */
  const trous = toile(128, 128, (c, l) => { c.fillStyle = '#fff'; c.fillRect(0, 0, l, l); c.fillStyle = '#12333a'; c.beginPath(); c.arc(64, 64, 13, 0, 7); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 4; });
  trous.wrapS = trous.wrapT = THREE.RepeatWrapping; trous.repeat.set(640 / 5, 150 / 5); trous.anisotropy = anisotropie;
  const murG = new THREE.PlaneGeometry(640, 150, 96, 24), p = murG.attributes.position, coul = new Float32Array(p.count * 3), teinte = new THREE.Color('#25646c');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 75, v = halo(p.getX(i), y, MUR) * (1 - .55 * Math.max(0, (y - 70) / 80)); coul.set([teinte.r * v, teinte.g * v, teinte.b * v], i * 3); }
  murG.setAttribute('color', new THREE.BufferAttribute(coul, 3));
  const mur = new THREE.Mesh(murG, new THREE.MeshBasicMaterial({map: trous, vertexColors: true})); mur.position.set(0, 74, MUR); groupe.add(mur);
  k.boite(640, 3, 2.4, 0, .5, MUR + 1.2, '#6b452a');

  /* ---------- Étagères et leur contenu ---------- */
  const etagere = (x, y, l, z = MUR + 9) => { k.boite(l, 1.4, 18, x, y, z, BOIS, undefined, 3); for (const s of [-1, 1]) { k.boite(1, 9, 1, x + s * (l / 2 - 6), y - 5, MUR + 1, NOIR); k.boite(1, 1, 13, x + s * (l / 2 - 6), y - 1.4, MUR + 7, NOIR); } };
  etagere(-172, 50, 84); etagere(-82, 40, 56); etagere(104, 46, 60);
  // Bobines de filament : tranche vers nous.
  const bobine = (x, y, c, z = MUR + 10, r = 8) => { for (const s of [-1, 1]) k.tube(r, .5, x + s * 2.6, y + r, z, NOIR, Z90, 0, r, 28); k.tube(r * .86, 4.8, x, y + r, z, c, Z90, 0, r * .86, 28); };
  [[-205, '#e8e4d6'], [-198, ORANGE], [-191, BLEU], [-184, JAUNE], [-177, VERT], [-170, ROUGE]].forEach(([x, c]) => bobine(x, 50.7, c));
  // Livres, un peu de travers au bout.
  let x = -106; [[3.4, 14, ROUGE], [2.6, 15.5, CREME], [4, 13, BLEU], [2.2, 16, JAUNE], [3, 14.6, '#235548'], [3.6, 12.6, ORANGE], [2.4, 15, CREME]].forEach(([l, h, c], i) => { const u = x; x += l + .15; libre(() => { k.boite(l, h, 11, u + l / 2, 40.7 + h / 2, MUR + 8, c); k.boite(l + .05, 1, 11.1, u + l / 2, 40.7 + h * .78, MUR + 8, i % 2 ? NOIR : CREME); }, 4 + i % 3 * 3); });
  k.boite(2.6, 15, 11, x + 2.6, 47.6, MUR + 8, VERT, [0, 0, .22]);
  // Cactus.
  libre(() => { k.tube(4, 6, -68, 43.8, MUR + 9, '#c96a3c', undefined, 0, 3); k.boule(3.6, -68, 51, MUR + 9, '#3f9a5c', [1, 1.5, 1]); k.boule(1.7, -64.2, 52, MUR + 9, '#3f9a5c', [1, 1.5, 1]); k.boule(.9, -68, 56.6, MUR + 9.4, '#ff8fa0'); }, 7);
  // Casiers à vis.
  for (let i = 0; i < 12; i++) { const a = i % 4, b = i / 4 | 0; k.boite(7, 4.6, 12, 82 + a * 7.6, 49.4 + b * 5.2, MUR + 9, NOIR); k.boite(6.2, 3.8, .6, 82 + a * 7.6, 49.4 + b * 5.2, MUR + 15.2, [ORANGE, JAUNE, CREME, BLEU, CREME, ORANGE, CREME, JAUNE, BLEU, CREME, ORANGE, CREME][i]); k.boite(2, .6, .8, 82 + a * 7.6, 48.6 + b * 5.2, MUR + 15.8, NOIR); }

  /* ---------- Outils au mur ---------- */
  const cle = (x, y, t) => { k.boite(t * .16, t, .9, x, y, MUR + 1.4, ACIER, undefined, 1.6); k.anneau(t * .15, t * .07, x, y - t / 2, MUR + 1.4, ACIER, undefined, 1.6); k.anneau(t * .17, t * .075, x, y + t / 2 + t * .1, MUR + 1.4, ACIER, [0, 0, Math.PI * .72], 1.6, Math.PI * 1.56); };
  [18, 16, 14, 12, 10.4, 9].forEach((t, i) => libre(() => cle(-38 + i * 6, 42 - t / 2 + 9, t), 4));
  // Marteau, tournevis, pince, scie.
  libre(() => { k.boite(2, 23, 1.6, 145, 36, MUR + 2, BOIS, undefined, 2); k.boite(11, 4, 3.6, 144.4, 48.6, MUR + 2.4, NOIR, undefined, 2); }, 5);
  [[156, ROUGE, 9], [161, JAUNE, 11], [166, ORANGE, 8], [171, BLEU, 12]].forEach(([a, c, t]) => libre(() => { k.tube(1.5, 8, a, 47, MUR + 2.4, c, undefined, 1.8, 1.2, 8); k.tube(.42, t, a, 43 - t / 2, MUR + 2.4, ACIER, undefined, 1.8, .42, 8); }, 5));
  libre(() => { k.forme([[0, 0], [30, 2], [30, 9], [0, 12]], .3, 30, 62, MUR + 1, ACIER, [0, 0, -.04], 1.6); k.boite(10, 13, 2, 26, 68, MUR + 1.6, BOIS, [0, 0, .16], 1.6); k.boite(4.6, 6, 2.2, 26, 68, MUR + 1.7, '#22555c', [0, 0, .16]); }, 3);
  // Règle, rouleau d'adhésif, casque.
  k.boite(60, 3.4, .4, -10, 60, MUR + .9, JAUNE, undefined, 1.2); for (let i = 0; i < 30; i++) k.boite(.24, i % 5 ? 1 : 1.9, .1, -39 + i * 2, 61.2 - (i % 5 ? 0 : .4), MUR + 1.16, NOIR);
  libre(() => { k.anneau(4.4, 1.4, 50, 46, MUR + 2.4, '#3a8fb0', undefined, 2); }, 6); libre(() => { k.anneau(4, 1.2, 62, 47, MUR + 2.4, NOIR, undefined, 2); }, 3);
  libre(() => { k.anneau(8, .8, 54, 30, MUR + 3, NOIR, undefined, 2, Math.PI); for (const s of [-1, 1]) k.tube(3.4, 3, 54 + s * 8, 28, MUR + 3, ORANGE, Z90, 2); }, 5);

  /* ---------- Posés au fond de l'établi ---------- */
  // Oscilloscope.
  k.boite(30, 17, 14, -46, 9.5, -82, CREME); k.boite(17, 12.6, .6, -51.6, 10.2, -74.8, NOIR);
  for (let i = 0; i < 6; i++) k.tube(1.3, 1.4, -39 + (i % 3) * 3.6, 13.4 - (i / 3 | 0) * 4.2, -74.6, i === 1 ? ORANGE : NOIR, X90, 0, 1.3, 14);
  for (let i = 0; i < 3; i++) k.tube(.9, 1.6, -39 + i * 3.6, 4, -74.4, ACIER, X90, 0, .9, 12);
  // Station de soudage : bloc, ressort, fer.
  k.boite(14, 10, 13, 34, 5.5, -84, BLEU); k.boite(8, 3.4, .5, 33, 7.4, -77.4, '#0a1a1c'); k.tube(1.6, 1, 38, 2.9, -77.2, NOIR, X90, 0, 1.6, 16);
  k.boite(9, 1, 7, 48, .5, -80, NOIR); for (let i = 0; i < 7; i++) k.anneau(1.9 + i * .08, .2, 48, 4 + i * 1.1, -80 + i * .55, ACIER, [Math.PI / 2 - .46, 0, 0]); k.tube(.95, 9, 48, 15, -74.8, ORANGE, [.46, 0, 0], 0, .7, 12); k.boite(4, 1.3, 3, 50, 1.4, -76, JAUNE);
  // Mug, crayons, pile de boîtes.
  libre(() => { k.tube(4, 9, 64, 4.5, -72, ROUGE, undefined, 0, 3.7, 28); k.tube(3.5, .2, 64, 9, -72, '#3a2014', undefined, 0, 3.5, 28); k.anneau(2.5, .6, 68.6, 4.8, -72, ROUGE); }, 15);
  libre(() => { k.tube(3.6, 9, -24, 4.5, -76, '#235548', undefined, 0, 3.6, 20); [[-25, .12, JAUNE], [-23, -.1, ORANGE], [-24, .02, CREME], [-22.6, -.2, BLEU]].forEach(([a, r, c]) => k.tube(.45, 15, a, 11, -76, c, [r * .6, 0, r], 0, .45, 6)); }, 17);
  libre(() => { k.boite(26, 14, 17, 128, 7, -80, '#b98a57'); k.boite(3, 14.1, 17.1, 128, 7, -80, '#d9c08f'); }, 8); libre(() => { k.boite(20, 11, 15, 127, 19.5, -81, '#a87845', [0, .18, 0]); }, 18);
  // Cailloux de briques, à gauche.
  [[-92, -76, ROUGE], [-88, -72, JAUNE], [-95, -70, BLEU]].forEach(([a, z, c], i) => libre(() => { const r = [0, i * .7, 0]; k.boite(6.4, 3.8, 3.2, a, 1.9, z, c, r); for (let j = 0; j < 4; j++) { const u = -2.4 + j * 1.6; k.tube(.5, .5, a + u * Math.cos(r[1]), 4, z - u * Math.sin(r[1]), c, undefined, 0, .5, 10); } }, 10 + i * 5));

  /* ---------- Imprimante 3D ---------- */
  const PX = -130, PZ = -74;
  k.boite(42, 5, 36, PX, 3.5, PZ, NOIR); k.boite(12, 3.4, .5, PX + 11, 4, PZ + 18.1, '#123c46'); k.tube(1.3, .8, PX + 1, 4, PZ + 18.2, ORANGE, X90, 0, 1.3, 16);
  for (const s of [-1, 1]) k.boite(2.6, 44, 2.6, PX + s * 20, 26, PZ - 4, ACIER); k.boite(44, 2.6, 2.6, PX, 48.6, PZ - 4, ACIER); k.boite(26, 1, 26, PX, 8.6, PZ, '#31393a'); k.boite(24, .3, 24, PX, 9.3, PZ, '#c29a3a');
  bobine(PX + 10, 50, ORANGE, PZ - 4, 7.4);

  /* ---------- Lampe d'architecte ---------- */
  const LX = 44, LZ = -58; // entre le PC et la borne
  k.tube(7, 1.6, LX, .8, LZ, NOIR, undefined, 0, 7.4, 28);
  const bras = (x1, y1, x2, y2, c) => k.boite(1.1, Math.hypot(x2 - x1, y2 - y1), 1.1, (x1 + x2) / 2, (y1 + y2) / 2, LZ, c, [0, 0, -Math.atan2(x2 - x1, y2 - y1)]);
  bras(LX, 1, LX + 10, 30, ROUGE); bras(LX + 10, 30, LX - 7, 53, ROUGE); k.boule(1.6, LX + 10, 30, LZ, NOIR); k.boule(1.4, LX, 2, LZ, NOIR);
  k.ajouter(new THREE.CylinderGeometry(2, 7, 9, 28, 1, true), LX - 10, 51, LZ + 1, ROUGE, [.3, 0, -.5]); k.boule(2.2, LX - 8, 55, LZ, ROUGE);
  const fixe = k.fin(peint); groupe.add(fixe);
  const ampoule = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({color: '#fff0c0'})); ampoule.position.set(LX - 11.4, 48, LZ + 2); groupe.add(ampoule);

  /* ---------- Plans au mur ---------- */
  const bleu = toile(1024, 700, (c, l, h) => {
    c.fillStyle = '#1b4f86'; c.fillRect(0, 0, l, h); c.strokeStyle = '#ffffff1f'; c.lineWidth = 1; for (let i = 0; i < 40; i++) { c.strokeRect(i * 28, -1, 28, h + 2); c.strokeRect(-1, i * 28, l + 2, 28); }
    c.strokeStyle = '#e8f3ff'; c.lineWidth = 4; c.strokeRect(24, 24, l - 48, h - 48);
    for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(90 + i * 62, 110 + i * 20, 150, 330, 26); c.stroke(); } c.beginPath(); c.roundRect(300, 192, 46, 46, 10); c.stroke();
    c.strokeRect(520, 130, 250, 160); c.strokeRect(535, 145, 220, 130); c.beginPath(); c.moveTo(620, 290); c.lineTo(610, 330); c.lineTo(680, 330); c.lineTo(670, 290); c.stroke(); c.strokeRect(795, 130, 90, 200); c.beginPath(); c.arc(840, 190, 30, 0, 7); c.arc(840, 262, 30, 0, 7); c.stroke();
    c.beginPath(); [[560, 620], [560, 380], [690, 380], [690, 420], [660, 430], [670, 500], [720, 520], [720, 620]].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.stroke();
    c.lineWidth = 2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(90, 490); c.lineTo(426, 490); c.moveTo(770, 380); c.lineTo(770, 620); c.stroke(); c.setLineDash([]);
    c.fillStyle = '#e8f3ff'; c.font = '700 40px Anybody, sans-serif'; c.fillText('JE-TU-IL', 90, 600); c.font = '500 24px "Instrument Sans", sans-serif'; c.fillText('tel. / pc / borne', 90, 634);
  });
  const plan = new THREE.Mesh(new THREE.PlaneGeometry(40, 27), new THREE.MeshBasicMaterial({map: bleu, color: '#cfd6d4'})); plan.position.set(-82, 72, MUR + .5); plan.rotation.z = -.02; groupe.add(plan);

  /* ---------- Horloge à l'heure du visiteur ---------- */
  const horloge = new Cuisson(true), aig = (l, e, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(e, l, .3).translate(0, l * .4, 0), new THREE.MeshBasicMaterial({color: c})); m.position.set(86, 84, MUR + 3.2); groupe.add(m); return m; };
  horloge.tube(11, 2, 86, 84, MUR + 1.4, NOIR, X90, 0, 11, 40); horloge.tube(9.8, .4, 86, 84, MUR + 2.6, CREME, X90, 0, 9.8, 40);
  for (let i = 0; i < 12; i++) horloge.boite(.6, i % 3 ? 1.2 : 2.2, .2, 86 + Math.sin(i * Math.PI / 6) * 8.2, 84 + Math.cos(i * Math.PI / 6) * 8.2, MUR + 2.9, NOIR, [0, 0, -i * Math.PI / 6]);
  groupe.add(horloge.fin(peint));
  const hh = aig(5.4, .9, NOIR), mm = aig(8, .6, ROUGE);

  /* ---------- Néon ---------- */
  const DESSIN = ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'];
  const tubes = [], halos = []; DESSIN.forEach((l, j) => [...l].forEach((v, i) => { if (v === '1') tubes.push(new THREE.BoxGeometry(1.9, 1.9, 1).translate((i - 5) * 2.2, (3.5 - j) * 2.2, 0)); }));
  const neon = new THREE.Mesh(mergeGeometries(tubes), new THREE.MeshBasicMaterial({color: '#7df2c4'})); neon.position.set(17, 44, MUR + 3); groupe.add(neon);
  const lueurT = toile(128, 128, (c, l) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#777'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, l, l); });
  const lueur = (x, y, z, l, h, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({map: lueurT, color: c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false})); m.position.set(x, y, z); groupe.add(m); return m; };
  const halNeon = lueur(17, 44, MUR + .6, 70, 62, '#1c8a68');

  /* ---------- Trace de l'oscilloscope ---------- */
  const onde = toile(512, 128, (c, l, h) => { c.fillStyle = '#062019'; c.fillRect(0, 0, l, h); c.strokeStyle = '#1f6b52'; for (let i = 0; i <= 8; i++) { c.strokeRect(i * 64, -1, 64, h + 2); c.strokeRect(-1, i * 32, l + 2, 32); } c.strokeStyle = '#63ffb0'; c.lineWidth = 5; c.beginPath(); for (let i = -8; i <= l + 8; i += 4) { const a = i / l * Math.PI * 2; c.lineTo(i, h / 2 - Math.sin(a * 3) * 34 - Math.sin(a * 7) * 11); } c.stroke(); });
  onde.wrapS = THREE.RepeatWrapping; const scope = new THREE.Mesh(new THREE.PlaneGeometry(15.4, 11), new THREE.MeshBasicMaterial({map: onde})); scope.position.set(-51.6, 10.2, -74.4); groupe.add(scope);

  /* ---------- Ce qui bouge : canard, cube, impression ---------- */
  const mobile = (dessiner, x, y, z) => { const c = new Cuisson(true); dessiner(c); const m = c.fin(peint); m.position.set(x, y, z); groupe.add(m); return m; };
  const canard = mobile(c => { c.boule(4, 0, 3.4, 0, '#ffd21f', [1, .8, 1.25]); c.boule(2.7, 0, 8, 1.6, '#ffd21f'); c.boule(1.3, 0, 7.4, 4.6, '#ff7a1a', [1.2, .5, 1]); c.boule(1.6, 0, 5, -4.6, '#ffd21f', [.9, .9, 1]); for (const s of [-1, 1]) { c.boule(.5, s * 1.25, 8.8, 3.7, '#111'); c.boule(1.9, s * 3.4, 3.8, -.6, '#f5bd12', [.5, .8, 1.3]); } }, 66, 0, -4);
  canard.rotation.y = -.35;
  const cube = new THREE.Group(); cube.position.set(-37, 3.4, 14); cube.rotation.y = .5; groupe.add(cube);
  const FACES = ['#d8402c', '#ff6a1f', '#f4f1e6', '#ffd23e', '#2f9a6e', '#2f6fbf'];
  const etages = [0, 1, 2].map(j => { const m = mobile(c => { let a = 11 + j; const al = () => FACES[(a = a * 16807 % 2147483647) % 6]; for (let i = 0; i < 3; i++) for (let l = 0; l < 3; l++) { const X = (i - 1) * 2.1, Z = (l - 1) * 2.1; c.boite(2.06, 2.06, 2.06, X, 0, Z, '#151819'); for (const s of [-1, 1]) { if (X * s > 1) c.boite(.1, 1.7, 1.7, X + s * 1.04, 0, Z, al()); if (Z * s > 1) c.boite(1.7, 1.7, .1, X, 0, Z + s * 1.04, al()); } if (j === 2) c.boite(1.7, .1, 1.7, X, 1.04, Z, al()); } }, 0, (j - 1) * 2.1, 0); cube.add(m); return m; });
  // La pièce imprimée : un vase torsadé, coupé à la hauteur déjà posée.
  const COUCHES = 48, COTES = 42, pv = [], point = (j, i) => { const z = j / COUCHES, a = i / COTES * Math.PI * 2, r = (5.2 + Math.cos(a * 6) * .9) * (.78 + .42 * Math.sin(z * 2.9 + .2)), b = a + z * 1.5; return [Math.cos(b) * r, z * 17, Math.sin(b) * r]; };
  for (let j = 0; j < COUCHES; j++) for (let i = 0; i < COTES; i++) pv.push(...point(j, i), ...point(j + 1, i), ...point(j + 1, i + 1), ...point(j, i), ...point(j + 1, i + 1), ...point(j, i + 1));
  const vaseG = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); vaseG.computeVertexNormals();
  const cv = new Cuisson(true); cv.peindre(vaseG, ORANGE);
  const vase = new THREE.Mesh(vaseG, peint); vase.position.set(PX, 9.4, PZ + 2); groupe.add(vase);
  const chariot = mobile(c => { c.boite(44, 2.4, 3, 0, 3, -3, NOIR); }, PX, 16, PZ);
  const tete = mobile(c => { c.boite(6, 7, 5, 0, 4.4, 1, '#31393a'); c.boite(6.1, 1.6, 5.1, 0, 6.4, 1, ORANGE); c.tube(1.2, 1.6, 0, .6, 2, '#d8a13a', undefined, 0, .3, 12); }, PX, 16, PZ);

  /* ---------- Zones cliquables, plus larges que les objets ---------- */
  const zone = (nom, l, h, p, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, p)); m.position.set(x, y, z); m.updateMatrixWorld(); m.userData.nom = nom; return m; };
  const zones = [zone('canard', 11, 13, 14, 66, 6, -4), zone('cube', 10, 9, 10, -37, 4, 14), zone('lampe', 28, 24, 18, LX - 6, 50, LZ), zone('lampe', 14, 46, 8, LX + 3, 22, LZ), zone('imprimante', 46, 58, 38, PX, 29, PZ), zone('neon', 26, 20, 6, 17, 44, MUR + 3)];

  const nuitMat = [peint, mur.material, plan.material], base = nuitMat.map(m => m.color.clone()), NUIT = new THREE.Color('#31405f'), c0 = new THREE.Color();
  let envol = 0, posee = .42, cible = .42, debut = {};
  const anim = (nom, t, duree) => { const d = debut[nom]; if (d == null) return -1; const v = (t - d) / duree; if (v >= 1) { delete debut[nom]; return -1; } return Math.max(0, v); };
  return {
    groupe, zones, lampe: [LX - 10, 49, LZ],
    /** Sur un écran en hauteur, le canard et le cube se rapprochent du centre pour rester visibles. */
    cadrer(portrait) { canard.position.x = zones[0].position.x = portrait ? 19 : 66; canard.position.z = zones[0].position.z = portrait ? 2 : -4; cube.position.x = zones[1].position.x = portrait ? -19 : -37; cube.position.z = zones[1].position.z = portrait ? 4 : 14; for (const z of zones) z.updateMatrixWorld(); },
    jouer(nom, t) { debut[nom] = t; if (nom === 'imprimante') { posee = 0; cible = 1; } },
    /** Retourne vrai tant qu'un objet bouge. */
    animer(t, dt, nuit, reduit, ap = 0) {
      let vif = false; const s = reduit ? 0 : t / 1000;
      if (ap || envol) for (const {m, c, haut, i} of volants) {
        m.position.set(c.x + ap * 2.4 * Math.sin(s * .31 + i * 2), c.y + ap * (haut + 1.8 * Math.sin(s * .5 + i)), c.z + ap * (7 + 5 * Math.sin(i * 3) + 1.5 * Math.sin(s * .4 + i)));
        m.rotation.set(ap * (.35 * Math.sin(i * 5) + .14 * Math.sin(s * .43 + i)), ap * (.5 * Math.sin(i * 2) + .2 * Math.sin(s * .33 + i * 2)), ap * (.6 * Math.cos(i * 4) + .16 * Math.sin(s * .38 + i * 3)));
      }
      envol = ap;
      nuitMat.forEach((m, i) => m.color.copy(base[i]).lerp(c0.copy(base[i]).multiply(NUIT), nuit));
      ampoule.material.color.set('#fff0c0').multiplyScalar(1 - .8 * nuit);
      neon.material.color.set('#54b892').lerp(c0.set('#c8ffe9'), nuit); halNeon.material.color.set('#0f4a38').lerp(c0.set('#39e0a8'), nuit);
      const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; mm.rotation.z = -m / 60 * Math.PI * 2; hh.rotation.z = -(d.getHours() % 12 + m / 60) / 12 * Math.PI * 2;
      if (!reduit) onde.offset.x = t / 2600 % 1;
      const c = anim('canard', t, 900); if (c >= 0) { vif = true; canard.position.y = reduit ? 0 : Math.abs(Math.sin(c * Math.PI * 2)) * 11 * (1 - c); canard.rotation.y = -.35 + (reduit ? 0 : c * c * (3 - 2 * c) * Math.PI * 2); canard.scale.y = 1 + (reduit ? 0 : Math.sin(c * Math.PI * 6) * .14 * (1 - c)); } else { canard.position.y = 0; canard.rotation.y = -.35; canard.scale.y = 1; }
      const q = anim('cube', t, 1500); if (q >= 0) { vif = true; const s = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); }; etages[2].rotation.y = s(q * 3) * Math.PI / 2; etages[0].rotation.y = -s(q * 3 - 1) * Math.PI / 2; cube.rotation.y = .5 + s(q * 3 - 1.8) * Math.PI / 2; cube.position.y = 3.4 + Math.sin(q * Math.PI) * 5; } else { etages[0].rotation.y = etages[2].rotation.y = 0; cube.rotation.y = .5; cube.position.y = 3.4; }
      if (ap) { canard.position.y += ap * (19 + 2.5 * Math.sin(s * .6)); canard.rotation.y += ap * 1.4 * Math.sin(s * .21); canard.rotation.z = ap * .4 * Math.sin(s * .5); cube.position.y += ap * (17 + 2.5 * Math.sin(s * .5 + 2)); cube.rotation.y += ap * 1.5 * Math.sin(s * .17); } else canard.rotation.z = 0;
      cube.rotation.x = ap * .6 * Math.sin(s * .4 + 1);
      if (posee < cible) { vif = true; posee = reduit ? cible : Math.min(cible, posee + dt / 4.2); }
      const y = 9.4 + 17 * posee; vaseG.setDrawRange(0, Math.round(COUCHES * posee) * COTES * 6); chariot.position.y = tete.position.y = y + .2;
      tete.position.x = PX + (vif && posee < cible ? Math.sin(t / 55) * 5 : posee >= 1 ? 15 : 3); tete.position.z = PZ + (vif && posee < cible ? Math.cos(t / 90) * 3 : 0);
      return vif;
    },
  };
}
