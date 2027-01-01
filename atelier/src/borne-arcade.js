import * as THREE from 'three';
import {Appareil, boite, circuit, cylindre, ecran, maille, matiere, plaque, toile} from './outils.js';

const facettes = g => { g = g.toNonIndexed(); g.computeVertexNormals(); return g; };
export function creerBorne() {
  const a = new Appareil();
  const bois = matiere('#ff6a1f', .55), interieur = matiere('#8a5a34', .8), noir = matiere('#17191a', .6, .1), acier = matiere('#c4c8c7', .3, .95), jaune = matiere('#ffd23e', .45), creme = matiere('#f1efe4', .5), rouge = matiere('#e5322d', .3);
  const W = 20;

  // Profil des flancs : le dessin classique d'une borne.
  const profil = new THREE.Shape([[-7, 0], [7, 0], [7, 11], [9.6, 14], [9.6, 15.6], [5, 17.6], [3.4, 31], [7.4, 32.6], [7.4, 38], [-7, 38]].map(p => new THREE.Vector2(...p)));
  const flancG = new THREE.ExtrudeGeometry(profil, {depth: .8, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 2});
  const bande = points => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(p => new THREE.Vector2(...p))), {depth: .02, bevelEnabled: false});
  const bandeG = bande([[-7, 6], [7, 6], [7, 9], [-7, 24]]);
  const bande2 = bande([[-7, 25.4], [4, 13.8], [4, 17.4], [-7, 31]]);
  for (const s of [-1, 1]) {
    const f = new THREE.Group(); f.position.x = s * W / 2 + (s > 0 ? 0 : -.8);
    const m = maille(flancG, bois, 0, 0, 0, f); m.rotation.y = -Math.PI / 2; m.position.x = .8;
    for (const [g, mt] of [[bandeG, matiere('#0b4f40', .6)], [bande2, matiere('#ffd23e', .6)]]) {
      const b = new THREE.Mesh(g, mt); b.rotation.y = -Math.PI / 2; b.position.x = s > 0 ? .97 : -.17; f.add(b);
    }
    a.piece(f, [s * 9.5, 0, s > 0 ? -1 : 1], 0, [0, s * -.18, 0]);
  }
  const fronton = new THREE.Group(); fronton.position.set(0, 35.2, 7);
  maille(boite(W, 5.2, .5, .12), noir, 0, 0, 0, fronton);
  const titre = new THREE.Mesh(new THREE.PlaneGeometry(W - .8, 4.5), new THREE.MeshBasicMaterial({toneMapped: false})); titre.position.z = .27; titre.userData.libre = true; fronton.add(titre);
  maille(boite(W, .5, 7, .1), noir, 0, 2.6, -3.4, fronton);
  const neon = maille(cylindre(.4, W - 3, 16), new THREE.MeshBasicMaterial({color: '#fff6da'}), 0, 0, -1.4, fronton); neon.rotation.z = Math.PI / 2;
  a.piece(fronton, [0, 4.4, 2], .08);

  // Tube cathodique : l'écran, puis la cloche et la bobine.
  const LE = 17.6, HE = 12.2, tube = new THREE.Group(); tube.position.set(0, 24.3, 3.4); tube.rotation.x = -.11;
  const e = ecran(LE, HE, .5); e.position.z = .5; tube.add(e);
  maille(plaque(W - .2, HE + 1.5, .3, .6, [LE, HE, .5]), noir, 0, 0, .3, tube);
  a.piece(tube, [0, 0, 5.4], .05);
  const cloche = new THREE.Group(); cloche.position.set(0, 24.3, 2.6);
  const c1 = maille(facettes(cylindre(2.2, 6.4, 4, 10.2).rotateY(Math.PI / 4)), matiere('#3c4443', .35, .3), 0, 0, -3.2, cloche); c1.rotation.x = -Math.PI / 2; c1.scale.set(1.05, 1, .74);
  const b1 = maille(new THREE.TorusGeometry(1.9, .75, 14, 40), matiere('#c8743c', .32, .9), 0, 0, -6.4, cloche);
  const col = maille(cylindre(1, 4.4), matiere('#dfe7e4', .15, .1), 0, 0, -8, cloche); col.rotation.x = Math.PI / 2;
  a.piece(cloche, [1, 1.4, -4.4], .12);

  const pupitre = new THREE.Group(); pupitre.position.set(0, 16.4, 7); pupitre.rotation.x = .3;
  maille(boite(W, .7, 6.4, .2), creme, 0, 0, 0, pupitre);
  const manche = new THREE.Group(); manche.position.set(-5.6, .4, 0); maille(cylindre(1.2, .25), noir, 0, 0, 0, manche); maille(cylindre(.22, 1.3, 16), acier, 0, .7, 0, manche); maille(new THREE.SphereGeometry(.95, 32, 20), rouge, 0, 1.7, 0, manche); pupitre.add(manche);
  [[0, -.9, rouge], [2.7, -1.3, jaune], [5.4, -.9, rouge], [0, 1.6, jaune], [2.7, 1.2, rouge], [5.4, 1.6, jaune]].forEach(([x, z, m]) => { maille(cylindre(1.02, .3), noir, x, .4, z, pupitre); maille(cylindre(.78, .5), m, x, .6, z, pupitre); });
  a.piece(pupitre, [0, -.6, 9.4], .1);

  const porte = new THREE.Group(); porte.position.set(0, 7.2, 6.6);
  maille(boite(W, 13.4, .7, .1), bois, 0, 0, 0, porte); maille(boite(8, 7, .5, .2), noir, 0, -1, .4, porte);
  for (const x of [-1.8, 1.8]) { maille(boite(1.7, 2.4, .4, .15), acier, x, .4, .7, porte); maille(boite(.16, 1.3, .1, .04), noir, x, .5, .94, porte); }
  a.piece(porte, [0, -1.2, 6], .18);
  const elec = new THREE.Group(); elec.position.set(0, 5.5, -1);
  maille(boite(15, 9, .3, .06), new THREE.MeshLambertMaterial({map: circuit(15, 9, '#1c5a3c', 53)}), 0, 0, 0, elec);
  for (const [x, y] of [[-4, 2], [0, 2], [4, 2], [-4, -1.4], [0, -1.4], [4, -1.4]]) maille(boite(2.8, 1.1, .5, .06), noir, x, y, .35, elec);
  a.piece(elec, [0, 0, -.4], .1);
  const fond = maille(boite(W, 37.4, .6, .1), interieur, 0, 18.9, -6.7); a.piece(fond, [3, 0, -11]);
  const socle = maille(boite(W, .8, 13.6, .1), noir, 0, .4, 0); a.piece(socle, [0, 0, 0]);
  const toit = maille(boite(W, .6, 14, .1), bois, 0, 38, 0); a.piece(toit, [0, 8.4, -3], .14);

  a.ecrireTitre = texte => {
    titre.material.map?.dispose();
    titre.material.map = toile(1024, 240, (c, l, h) => {
      c.fillStyle = '#ffd23e'; c.fillRect(0, 0, l, h);
      c.fillStyle = '#ff6a1f'; for (let i = -2; i < 12; i++) { c.beginPath(); c.moveTo(i * 110, h); c.lineTo(i * 110 + 50, h); c.lineTo(i * 110 + 210, 0); c.lineTo(i * 110 + 160, 0); c.fill(); }
      let t = 150; c.textAlign = 'center'; c.textBaseline = 'middle';
      do { c.font = `900 ${t}px Anybody, sans-serif`; t -= 6; } while (c.measureText(texte).width > l - 80 && t > 40);
      c.lineJoin = 'round'; c.lineWidth = 26; c.strokeStyle = '#0b3d33'; c.strokeText(texte, l / 2, h / 2 + 8); c.fillStyle = '#fffdf2'; c.fillText(texte, l / 2, h / 2 + 8);
    });
    titre.material.needsUpdate = true;
  };
  return Object.assign(a.alleger(), {ecran: e, manche});
}
