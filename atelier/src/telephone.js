import * as THREE from 'three';
import {Appareil, boite, circuit, cylindre, ecran, maille, matiere, plaque, toile} from './outils.js';

const L = 7.3, H = 15.2;
export function creerTelephone() {
  const a = new Appareil();
  const titane = matiere('#b9b3a8', .32, .95), noir = matiere('#111314', .55, .2), acier = matiere('#cfd2d1', .28, 1);

  const verre = new THREE.Mesh(plaque(L - .12, H - .12, 1.12, .09, null, .03),
    new THREE.MeshStandardMaterial({color: '#dfeef0', roughness: .04, transparent: true, opacity: .13, depthWrite: false}));
  verre.position.z = .43;
  a.piece(verre, [0, 0, 5.4]);

  const dalleG = new THREE.Group(); dalleG.position.z = .34;
  maille(plaque(L - .16, H - .16, 1.1, .1, null, .03), noir, 0, 0, 0, dalleG);
  const e = ecran(L - .46, H - .46, .95); e.position.z = .062; dalleG.add(e);
  const ilot = new THREE.Mesh(plaque(1.95, .56, .27, .01, null, 0), new THREE.MeshBasicMaterial({color: 0x000000}));
  ilot.position.set(0, H / 2 - .78, .075); dalleG.add(ilot);
  a.piece(dalleG, [0, 0, 2.6]);

  const cadre = new THREE.Group();
  maille(plaque(L, H, 1.2, .82, [L - .5, H - .5, 1]), titane, 0, 0, 0, cadre);
  for (const [x, y, h] of [[-L / 2 - .02, 4.3, .8], [-L / 2 - .02, 2.7, 1.3], [-L / 2 - .02, 1, 1.3], [L / 2 + .02, 2.2, 2]]) maille(boite(.12, h, .32, .05), titane, x, y, 0, cadre);
  a.piece(cadre, [0, 0, 0]);

  const plan = maille(plaque(L - .55, H - .55, .95, .06, null, .02), matiere('#7f8483', .45, .85), 0, 0, .22);
  a.piece(plan, [0, 0, -2.4]);

  const batterie = new THREE.Group(); batterie.position.set(-1.05, -1.3, -.02);
  maille(boite(3.7, 8.6, .34, .18), noir, 0, 0, 0, batterie);
  const etiq = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 7.6), new THREE.MeshStandardMaterial({roughness: .8, map: toile(310, 760, (c, l, h) => {
    c.fillStyle = '#17191a'; c.fillRect(0, 0, l, h); c.fillStyle = '#e9e6dc'; c.font = '700 62px Anybody, sans-serif'; c.fillText('Li-ion', 24, 92);
    c.font = '22px sans-serif'; ['Rechargeable', 'Ne pas percer', 'Ne pas jeter au feu'].forEach((s, i) => c.fillText(s, 26, 150 + i * 34));
    c.strokeStyle = '#e9e6dc'; c.lineWidth = 5; c.strokeRect(26, 620, 90, 90); c.beginPath(); c.moveTo(26, 620); c.lineTo(116, 710); c.stroke();
  })}));
  etiq.position.z = -.175; etiq.rotation.y = Math.PI; batterie.add(etiq);
  const etiq2 = etiq.clone(); etiq2.position.z = .175; etiq2.rotation.y = 0; batterie.add(etiq2);
  a.piece(batterie, [-1.6, -.4, -5.2], .1);

  const carte = new THREE.Group(); carte.position.set(2.05, 1.1, -.02);
  maille(boite(2.1, 9.6, .16, .06), new THREE.MeshStandardMaterial({map: circuit(2.1, 9.6, '#143b34'), roughness: .5}), 0, 0, 0, carte);
  for (const [x, y, l, h] of [[0, 2.6, 1.5, 1.5], [-.2, .6, 1.2, 1.3], [.1, -1.3, 1.4, .9], [-.3, -3, .9, 1.4]]) for (const z of [.13, -.13]) maille(boite(l, h, .13, .05), y > 2 ? noir : acier, x, y, z, carte);
  a.piece(carte, [3.2, 1, -8.4], .16);

  const photo = new THREE.Group(); photo.position.set(-1.9, 5.3, -.12);
  maille(boite(3, 3, .4, .3), noir, 0, 0, 0, photo);
  for (const [x, y] of [[-.68, .68], [-.68, -.68], [.68, 0]]) {
    const o = maille(cylindre(.6, .5), acier, x, y, -.2, photo); o.rotation.x = Math.PI / 2;
    const v = maille(cylindre(.46, .52), new THREE.MeshStandardMaterial({color: '#0b1522', roughness: .05}), x, y, -.22, photo); v.rotation.x = Math.PI / 2;
    const v2 = maille(cylindre(.42, .5), acier, x, y, .1, photo); v2.rotation.x = Math.PI / 2;
  }
  a.piece(photo, [-.4, 2.4, -9.6], .22);

  const hp = maille(boite(2.6, 1.2, .36, .2), noir, 1.5, -6.2, 0); a.piece(hp, [1.6, -1.2, -5.6], .2);
  const taptic = maille(boite(2.7, .95, .34, .1), acier, -1.6, -6.4, 0); a.piece(taptic, [-.6, -1.8, -8], .24);

  const dos = new THREE.Group(); dos.position.z = -.42;
  maille(plaque(L - .1, H - .1, 1.14, .1, null, .03), matiere('#35524b', .38, .25), 0, 0, 0, dos);
  const bobine = new THREE.Group(); bobine.position.z = .08;
  for (let i = 0; i < 7; i++) maille(new THREE.TorusGeometry(1.35 + i * .13, .05, 8, 64), matiere('#c8743c', .3, .95), 0, -.4, 0, bobine);
  dos.add(bobine);
  a.piece(dos, [0, 0, -14]);
  const vis = [];
  for (const [x, y] of [[-3.1, 7], [3.1, 7], [-3.1, -7], [3.1, -7]]) {
    const v = maille(cylindre(.1, .5, 12), acier, x, y, 0); v.rotation.x = Math.PI / 2; a.piece(v, [0, 0, 4.4], .3); vis.push(v);
  }
  return Object.assign(a, {ecran: e, visee: new THREE.Vector3(0, 0, 0)});
}
