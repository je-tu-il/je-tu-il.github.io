import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const doux = v => { v = borne(v); return v * v * (3 - 2 * v); };
export const sortie = v => 1 - Math.pow(1 - borne(v), 3);
export const melange = (a, b, t) => a + (b - a) * t;

const memo = new Map();
// Le métal reflète une petite image peinte (matcap) ; le reste se contente d'un éclairage simple. Ni l'un ni l'autre ne coûte cher.
export const metaux = [];
let reflet;
function metalliser(couleur, options) {
  reflet ||= toile(256, 256, (c, l) => {
    const g = c.createLinearGradient(0, 0, 60, l); for (const [a, b] of [[0, '#fffdf4'], [.24, '#f4efe2'], [.34, '#a7b0ad'], [.5, '#4c5a57'], [.6, '#8b9793'], [.7, '#39443f'], [1, '#151b19']]) g.addColorStop(a, b);
    c.fillStyle = g; c.fillRect(0, 0, l, l); c.fillStyle = '#ffe9c4'; c.filter = 'blur(8px)'; c.fillRect(44, 52, 26, 90); c.fillStyle = '#9fe0cc'; c.fillRect(206, 110, 12, 80);
  });
  const m = new THREE.MeshMatcapMaterial({color: couleur, matcap: reflet, ...options}); m.userData.jour = m.color.clone(); metaux.push(m); return m;
}
export function matiere(couleur, rugosite = .5, metal = 0, options = {}) {
  const cle = [couleur, rugosite, metal, JSON.stringify(options)].join();
  if (!memo.has(cle)) memo.set(cle, metal > .5 ? metalliser(couleur, options) : new THREE.MeshLambertMaterial({color: couleur, ...options}));
  return memo.get(cle);
}
export function maille(geometrie, materiau, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(geometrie, materiau);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}
export const boite = (l, h, p, r = .12) => new RoundedBoxGeometry(l, h, p, 2, Math.min(r, l / 2.01, h / 2.01, p / 2.01));
export const cylindre = (r, h, n = 32, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);

export function tracerArrondi(chemin, l, h, r) {
  const x = -l / 2, y = -h / 2;
  chemin.moveTo(x + r, y); chemin.lineTo(x + l - r, y); chemin.quadraticCurveTo(x + l, y, x + l, y + r);
  chemin.lineTo(x + l, y + h - r); chemin.quadraticCurveTo(x + l, y + h, x + l - r, y + h);
  chemin.lineTo(x + r, y + h); chemin.quadraticCurveTo(x, y + h, x, y + h - r);
  chemin.lineTo(x, y + r); chemin.quadraticCurveTo(x, y, x + r, y);
  return chemin;
}
/** Plaque aux coins arrondis, creusée si `creux` est donné ([largeur, hauteur, rayon]). */
export function plaque(l, h, r, epaisseur, creux, biseau = .06) {
  const forme = tracerArrondi(new THREE.Shape(), l - biseau * 2, h - biseau * 2, r);
  if (creux) forme.holes.push(tracerArrondi(new THREE.Path(), creux[0], creux[1], creux[2]));
  const g = new THREE.ExtrudeGeometry(forme, {depth: Math.max(.01, epaisseur - biseau * 2), bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 2, curveSegments: 8});
  g.translate(0, 0, -(epaisseur - biseau * 2) / 2);
  return g;
}
/** Écran plat aux coins arrondis, dont les UV couvrent exactement l'image. */
export function dalle(l, h, r = 0) {
  if (!r) return new THREE.PlaneGeometry(l, h);
  const g = new THREE.ShapeGeometry(tracerArrondi(new THREE.Shape(), l, h, r), 12);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / l + .5, p.getY(i) / h + .5);
  return g;
}
export function toile(l, h, dessiner) {
  const c = document.createElement('canvas');
  c.width = l; c.height = h;
  // Dessin en mémoire ordinaire : l'envoi vers la carte graphique ne fait plus attendre la page.
  dessiner(c.getContext('2d', {willReadFrequently: true}), l, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
export function ecran(l, h, r) {
  const m = new THREE.Mesh(dalle(l, h, r), new THREE.MeshBasicMaterial({color: 0xffffff, toneMapped: false}));
  m.userData.taille = [l, h]; m.userData.libre = true;
  return m;
}
/** Réunit les mailles d'un groupe par matière : autant d'objets en moins à dessiner. `userData.libre` protège ce qui bouge ou change. */
export function fusionner(groupe) {
  groupe.updateMatrixWorld(true);
  const inverse = groupe.matrixWorld.clone().invert(), lots = new Map(), vieux = [];
  const voir = o => {
    if (o !== groupe && o.userData.libre) { if (o.isGroup) fusionner(o); return; }
    if (o.isMesh && !o.isInstancedMesh && o !== groupe) {
      const cle = o.material.uuid + o.castShadow + o.receiveShadow;
      if (!lots.has(cle)) lots.set(cle, []);
      lots.get(cle).push(o); vieux.push(o);
    }
    for (const e of o.children) voir(e);
  };
  voir(groupe);
  if (vieux.length < 2) return groupe;
  for (const lot of lots.values()) {
    const g = lot.map(o => { const c = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); return c.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inverse, o.matrixWorld)); });
    const m = new THREE.Mesh(mergeGeometries(g), lot[0].material);
    m.castShadow = lot[0].castShadow; m.receiveShadow = lot[0].receiveShadow; groupe.add(m);
  }
  for (const o of vieux) o.removeFromParent();
  return groupe;
}
/** Un appareil : des pièces, chacune avec sa position fermée et son écart une fois démonté. */
export class Appareil {
  constructor() { this.groupe = new THREE.Group(); this.pieces = []; }
  piece(objet, ecart, retard = 0, tour) {
    this.groupe.add(objet);
    this.pieces.push({objet, base: objet.position.clone(), ecart: new THREE.Vector3(...ecart), retard, tour, rot: objet.rotation.clone()});
    return objet;
  }
  alleger() { for (const p of this.pieces) if (p.objet.isGroup) fusionner(p.objet); return this; }
  eclater(t) {
    if (t === this.ouverture) return false;
    this.ouverture = t;
    for (const p of this.pieces) {
      const k = doux((t - p.retard) / (1 - p.retard || 1));
      p.objet.position.copy(p.base).addScaledVector(p.ecart, k);
      if (p.tour) p.objet.rotation.set(p.rot.x + p.tour[0] * k, p.rot.y + p.tour[1] * k, p.rot.z + p.tour[2] * k);
    }
    return true;
  }
}
export function circuit(l, h, fond = '#12402f', graine = 7) {
  let a = graine; const alea = () => (a = (a * 16807) % 2147483647) / 2147483647;
  return toile(512, Math.round(512 * h / l), (c, L, H) => {
    c.fillStyle = fond; c.fillRect(0, 0, L, H);
    c.strokeStyle = '#ffffff26'; c.lineWidth = 2;
    for (let i = 0; i < 70; i++) {
      let x = alea() * L, y = alea() * H; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 3; k++) { const d = 20 + alea() * 90, s = alea() < .5 ? -1 : 1; k % 2 ? y += d * s : x += d * s; c.lineTo(x, y); }
      c.stroke(); c.fillStyle = '#d9b36a'; c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill();
    }
    for (let i = 0; i < 90; i++) { c.fillStyle = alea() < .5 ? '#c9ccc8' : '#1a1a1a'; c.fillRect(alea() * L, alea() * H, 7, 4); }
  });
}
