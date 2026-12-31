import * as THREE from 'three';
import {Appareil, boite, circuit, cylindre, ecran, maille, matiere, plaque, toile} from './outils.js';

function ventilateur(r, couleur = '#1c1f20') {
  const g = new THREE.Group(), m = matiere(couleur, .5, .1);
  maille(plaque(r * 2.1, r * 2.1, .4, .6, [r * 1.96, r * 1.96, r * .97]), m, 0, 0, 0, g);
  const helice = new THREE.Group(); g.add(helice);
  const axe = maille(cylindre(r * .32, .5), m, 0, 0, 0, helice); axe.rotation.x = Math.PI / 2;
  for (let i = 0; i < 9; i++) {
    const bras = new THREE.Group(); bras.rotation.z = i / 9 * Math.PI * 2; helice.add(bras);
    const p = maille(boite(r * .38, r * .62, .07, .03), m, 0, r * .6, 0, bras); p.rotation.y = .6;
  }
  g.userData.helice = helice;
  return g;
}
export function creerPC() {
  const a = new Appareil();
  const coque = matiere('#dcdad2', .5, .05), noir = matiere('#17191a', .55, .15), acier = matiere('#c4c8c7', .3, .95), cuivre = matiere('#c8743c', .3, .95), jaune = matiere('#ff6a1f', .5);

  // Écran : trois couches, puis la coque et le pied.
  const y = 14.6, L = 31, H = 19.4;
  const face = new THREE.Group(); face.position.set(-6, y, .7);
  maille(plaque(L + 1.3, H + 1.3, .55, .5, [L, H, .1]), coque, 0, 0, .1, face);
  const e = ecran(L, H); e.position.z = .02; face.add(e);
  maille(boite(L + .2, H + .2, .14, .04), noir, 0, 0, -.08, face);
  a.piece(face, [0, 0, 5.2]);
  const diffuseur = maille(boite(L, H, .16, .05), matiere('#f3f6f4', .7, 0, {emissive: '#c9dcd8', emissiveIntensity: .35}), -6, y, .3);
  a.piece(diffuseur, [.8, .6, 1.2], .08);
  const alim = new THREE.Group(); alim.position.set(-6, y, -.1);
  maille(boite(15, 9, .2, .06), new THREE.MeshStandardMaterial({map: circuit(15, 9, '#1d5a3c', 91), roughness: .5}), 0, 0, 0, alim);
  for (const [x, yy, r, h] of [[-5, 2, .8, 1.1], [-3, 2.3, .6, .9], [3.5, -2, .9, 1.1]]) { const c = maille(cylindre(r, h), noir, x, yy, -h / 2, alim); c.rotation.x = Math.PI / 2; }
  maille(boite(3, 2.4, .5), acier, 2, 1.6, -.3, alim);
  a.piece(alim, [1.6, 2.6, -4.4], .14);
  const dos = new THREE.Group(); dos.position.set(-6, y, -.9);
  maille(plaque(L + 1.2, H + 1.2, .6, 1.4, null, .3), coque, 0, 0, 0, dos);
  a.piece(dos, [3, 4.4, -9.4], .05);
  const pied = new THREE.Group(); pied.position.set(-6, 0, -1.4);
  maille(boite(3.4, 11, 1, .3), coque, 0, 5.6, -.6, pied); maille(boite(13, .7, 9, .3), coque, 0, .36, .6, pied);
  a.piece(pied, [0, 0, -3.6]);

  // Clavier avec ses trois voyants.
  const clavier = new THREE.Group(); clavier.position.set(-6, .7, 11);
  maille(boite(25, 1, 8.4, .3), coque, 0, 0, 0, clavier);
  const touches = new THREE.Group(); clavier.add(touches);
  const n = 15 * 5, geo = boite(1.28, .6, 1.24, .14), T = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({roughness: .6}), n), M = new THREE.Matrix4(), C = new THREE.Color();
  for (let i = 0; i < n; i++) { const r = Math.floor(i / 15), k = i % 15; T.setMatrixAt(i, M.makeTranslation(-10.7 + k * 1.44, .75, -2.4 + r * 1.42)); T.setColorAt(i, C.set(i === 0 || i === 59 ? '#ff6a1f' : (k > 12 || (k < 1 && r)) ? '#a9b5ac' : '#f3f1ea')); }
  T.castShadow = T.receiveShadow = true; touches.add(T);
  const leds = [0, 1, 2].map(i => { const l = maille(boite(.5, .12, .22, .05), new THREE.MeshStandardMaterial({color: '#0d3a1f', emissive: '#53ff8a', emissiveIntensity: 0}), 10.2, .52, -3.7 + i * .5, clavier); l.castShadow = false; return l; });
  a.piece(clavier, [0, 0, 2.6]);

  // Tour ouverte, côté vitré vers la caméra.
  const X = 19, W = 21, HT = 22, P = 9;
  const caisse = new THREE.Group(); caisse.position.set(X, HT / 2 + .5, 0);
  const tole = matiere('#e7e4da', .5, .1);
  maille(boite(W, HT, .4, .12), tole, 0, 0, -P / 2, caisse); maille(boite(W, .4, P, .12), tole, 0, HT / 2, 0, caisse); maille(boite(W, .4, P, .12), tole, 0, -HT / 2, 0, caisse);
  maille(boite(.4, HT, P, .12), tole, -W / 2, 0, 0, caisse);
  a.piece(caisse, [0, 0, -2.6]);
  const mere = new THREE.Group(); mere.position.set(X - 2, HT / 2 + 2.4, -P / 2 + .6);
  maille(boite(14, 15, .24, .06), new THREE.MeshStandardMaterial({map: circuit(14, 15, '#17324a', 31), roughness: .5}), 0, 0, 0, mere);
  maille(boite(3.4, 3.4, .3, .06), acier, -.5, 3, .3, mere); maille(boite(12, .7, .5, .06), noir, 0, -2.4, .3, mere); maille(boite(12, .7, .5, .06), noir, 0, -5.4, .3, mere);
  maille(boite(2, 6, 1.4, .2), acier, -5.6, 3.4, .7, mere);
  a.piece(mere, [0, .6, 0], .1);
  const barrettes = new THREE.Group(); barrettes.position.set(X + 2.2, HT / 2 + 5.2, -P / 2 + 1.6);
  for (let i = 0; i < 4; i++) { maille(boite(.34, 6.4, 1.7, .06), i % 2 ? jaune : noir, i * .72, 0, 0, barrettes); }
  a.piece(barrettes, [1.6, 8.4, 2.4], .24);
  const radiateur = new THREE.Group(); radiateur.position.set(X - 2.5, HT / 2 + 5.4, -P / 2 + 3);
  for (let i = 0; i < 12; i++) maille(boite(4.6, .1, 3, .03), acier, 0, -2.2 + i * .4, 0, radiateur);
  for (const x of [-1.4, 0, 1.4]) maille(cylindre(.2, 5.4, 12), cuivre, x, 0, -.4, radiateur);
  const vr = ventilateur(2.3); vr.position.z = 1.9; radiateur.add(vr);
  a.piece(radiateur, [-1.4, 5, 7], .2);
  const gpu = new THREE.Group(); gpu.position.set(X - 1.4, HT / 2 - 1.2, -.6);
  maille(boite(15, 4.6, 2.2, .3), noir, 0, 0, 0, gpu); maille(boite(15.2, .5, 2.4, .1), jaune, 0, 2.2, 0, gpu);
  const vg = [-4, 3.4].map(x => { const v = ventilateur(2, '#2a2d2e'); v.position.set(x, -.1, 1.2); gpu.add(v); return v; });
  a.piece(gpu, [1.4, -.8, 9.5], .16);
  const bloc = new THREE.Group(); bloc.position.set(X - 4, 4.2, -.2);
  maille(boite(11, 5.6, 7.6, .25), noir, 0, 0, 0, bloc);
  const et = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.6), new THREE.MeshStandardMaterial({roughness: .8, map: toile(420, 216, (c, l, h) => { c.fillStyle = '#ff6a1f'; c.fillRect(0, 0, l, h); c.fillStyle = '#17191a'; c.font = '800 74px Anybody, sans-serif'; c.fillText('230 V~', 24, 100); c.font = '26px sans-serif'; c.fillText('Débrancher avant d’ouvrir', 26, 158); })}));
  et.position.set(0, 0, 3.82); bloc.add(et);
  a.piece(bloc, [-1, 0, 7.2], .26);
  const avant = new THREE.Group(); avant.position.set(X + W / 2, HT / 2 + .5, 0); avant.rotation.y = Math.PI / 2;
  maille(plaque(P, HT, .3, .4, null, .08), tole, 0, 0, 0, avant);
  const va = [-5.4, 0, 5.4].map(yy => { const v = ventilateur(2.3); v.position.set(0, yy, -.8); avant.add(v); return v; });
  a.piece(avant, [6.4, 0, 0], .06);
  const vitre = new THREE.Mesh(boite(W - .2, HT - .2, .2, .08), new THREE.MeshStandardMaterial({color: '#cfe4e0', roughness: .05, transparent: true, opacity: .14, depthWrite: false}));
  vitre.position.set(X, HT / 2 + .5, P / 2);
  a.piece(vitre, [3, 0, 14.5]);
  return Object.assign(a, {ecran: e, leds, helices: [vr, ...vg, ...va].map(v => v.userData.helice), clavier});
}
