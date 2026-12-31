import * as THREE from 'three';
import lettres from './lettres.json';
import {boite, borne, cylindre, doux, maille, matiere, melange, plaque, toile} from './outils.js';
import {creerTelephone} from './telephone.js';
import {creerPC} from './pc.js';
import {creerBorne} from './borne-arcade.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FOND = '#0a3a30';
export const POSTES = {tel: V(-72, 0, -30), pc: V(0, 0, -34), web: V(78, 0, -34)};
// Rangement des pièces au tapis : colonnes, pas, départ devant l'appareil.
const CASIERS = {tel: {col: 5, pas: [5.2, 6.2], z: 9, x: 13}, pc: {col: 7, pas: [7.2, 8.4], z: 21, x: 2}, web: {col: 9, pas: [6.3, 8.2], z: 20, x: 0}};

export function creerScene({canvas, projets, planche, reduit, mobile}) {
  const rendu = new THREE.WebGLRenderer({canvas, antialias: true, powerPreference: 'high-performance'});
  rendu.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 1.75));
  rendu.debug.checkShaderErrors = false;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.06;
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FOND);
  scene.fog = new THREE.Fog(FOND, 190, 460);
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 700);

  // Un atelier de panneaux lumineux, uniquement pour les reflets.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#12241f');
  for (const [l, h, x, y, z, c, i] of [[9, 5, 0, 8, 2, '#fff1d8', 9], [3, 9, -9, 3, 3, '#d8fff0', 3.2], [2, 8, 9, 2, 4, '#ffd9b0', 5], [12, 1, 0, 2, 10, '#ffffff', 2.2]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide}));
    p.position.set(x, y, z); p.lookAt(0, 0, 0); studio.add(p);
  }
  const pmrem = new THREE.PMREMGenerator(rendu);
  scene.environment = pmrem.fromScene(studio, .03).texture;
  scene.environmentIntensity = .42;
  pmrem.dispose();
  scene.add(new THREE.HemisphereLight('#cfeee2', '#0d4033', .34));
  // Une lampe d'atelier : son cône suit l'appareil regardé, le reste du plan de travail reste dans l'ombre.
  const lampe = new THREE.SpotLight('#ffe3bd', 3.3, 0, .5, .75, 0);
  lampe.castShadow = true;
  lampe.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
  lampe.shadow.radius = 5; lampe.shadow.bias = -.0004; lampe.shadow.normalBias = mobile ? .3 : .1; lampe.shadow.camera.near = 20; lampe.shadow.camera.far = 900;
  scene.add(lampe, lampe.target);

  // Le tapis de découpe : 1 carreau = 1 cm, un trait fort tous les 5.
  const TX = 260, TZ = 170;
  const grille = toile(1000, 1000, (c, l) => {
    c.fillStyle = '#0b5a46'; c.fillRect(0, 0, l, l);
    for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? '#ffffff08' : '#0000000d'; c.fillRect(Math.random() * l, Math.random() * l, 2, 2); }
    for (let i = 0; i <= 20; i++) { const p = i * l / 20; c.fillStyle = i % 5 ? '#dff5c21c' : '#dff5c270'; const e = i % 5 ? 1.5 : 3; c.fillRect(p - e / 2, 0, e, l); c.fillRect(0, p - e / 2, l, e); }
  });
  grille.wrapS = grille.wrapT = THREE.RepeatWrapping; grille.repeat.set(TX / 20, TZ / 20); grille.anisotropy = 16;
  const tapisG = plaque(TX, TZ, 4, 1, null, .15);
  const uv = tapisG.attributes.uv, po = tapisG.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / TX + .5, po.getY(i) / TZ + .5);
  const tapis = new THREE.Mesh(tapisG, new THREE.MeshStandardMaterial({map: grille, roughness: .82, metalness: 0}));
  tapis.rotation.x = -Math.PI / 2; tapis.position.set(0, -.5, 0); tapis.receiveShadow = true; scene.add(tapis);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({color: '#0a382e', roughness: 1, envMapIntensity: 0}));
  table.rotation.x = -Math.PI / 2; table.position.y = -1.05; table.receiveShadow = true; scene.add(table);

  // Le nom, imprimé en 3D : les couches se voient sur la tranche et le dessus.
  const couches = toile(8, 64, (c, l, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#444'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#444'); c.fillStyle = g; c.fillRect(0, 0, l, h); });
  couches.colorSpace = THREE.NoColorSpace; couches.wrapS = couches.wrapT = THREE.RepeatWrapping; couches.repeat.set(.02, 4.5);
  const remplissage = couches.clone(); remplissage.repeat.set(.02, 2.2); remplissage.rotation = Math.PI / 4; remplissage.needsUpdate = true;
  const pla = [new THREE.MeshStandardMaterial({color: '#ff5208', roughness: .5, bumpMap: remplissage, bumpScale: .5}), new THREE.MeshStandardMaterial({color: '#f4560f', roughness: .5, bumpMap: couches, bumpScale: 1.6})];
  const nom = new THREE.Group(); scene.add(nom);
  const jeux = {};
  // Le plus grand contour donne le sens des pleins ; les contours inverses sont les creux.
  function enFormes(chemin) {
    const liste = chemin.subPaths.filter(c => c.curves.length).map(c => ({c, aire: THREE.ShapeUtils.area(c.getPoints())})).sort((a, b) => Math.abs(b.aire) - Math.abs(a.aire));
    const pleins = [];
    for (const {c, aire} of liste) {
      if (Math.sign(aire) === Math.sign(liste[0].aire)) { const f = new THREE.Shape(); f.curves = c.curves; pleins.push(f); }
      else pleins[0].holes.push(c);
    }
    return pleins;
  }
  function composer(variante) {
    if (jeux[variante]) return jeux[variante];
    const {em, lettres: jeu} = lettres[variante], groupe = new THREE.Group();
    const etroit = variante === 'etroit', taille = etroit ? 27 : 42, k = taille / em;
    ['JULES', 'REYMOND'].forEach((mot, ligne) => {
      let x = 0; const rang = new THREE.Group();
      for (const c of mot) {
        const chemin = new THREE.ShapePath();
        for (const [o, p] of jeu[c].c) {
          const q = p.map(pt => [pt[0] * k, pt[1] * k]);
          if (o === 'm') chemin.moveTo(...q[0]);
          else if (o === 'l') chemin.lineTo(...q[0]);
          else if (o === 'q') for (let j = 0; j < q.length - 1; j++) {
            // TrueType : entre deux points de contrôle, le point d'ancrage est leur milieu.
            const fin = j === q.length - 2 ? q[j + 1] : [(q[j][0] + q[j + 1][0]) / 2, (q[j][1] + q[j + 1][1]) / 2];
            chemin.quadraticCurveTo(...q[j], ...fin);
          }
        }
        const g = new THREE.ExtrudeGeometry(enFormes(chemin), {depth: 3.4 / (etroit ? 1 : .6), bevelEnabled: true, bevelSize: .16, bevelThickness: .22, bevelSegments: 3, curveSegments: 14});
        const m = maille(g, pla, x, 0, 0, rang); m.receiveShadow = false; m.userData.retard = (ligne * 5 + rang.children.length) * .05;
        x += jeu[c].a * k + (etroit ? .5 : .7);
      }
      rang.userData.largeur = x;
      rang.rotation.x = -Math.PI / 2;
      if (etroit) rang.position.set(-x / 2, 0, ligne * 24);
      groupe.add(rang);
    });
    if (!etroit) { const [a, b] = groupe.children, e = 9, t = a.userData.largeur + e + b.userData.largeur; a.position.x = -t / 2; b.position.x = -t / 2 + a.userData.largeur + e; groupe.userData.largeur = t; }
    groupe.position.set(0, .1, etroit ? 34 : 52); if (!etroit) groupe.scale.setScalar(158 / groupe.userData.largeur); else groupe.scale.setScalar(.54);
    nom.add(groupe);
    return jeux[variante] = groupe;
  }

  // Outils posés autour.
  const acier = matiere('#cfd2d1', .25, 1), orange = matiere('#ff6a1f', .45), noir = matiere('#17191a', .6);
  const tournevis = new THREE.Group();
  for (const [r, h, y, m, n] of [[1.3, 9, 0, orange, 6], [.9, 1.4, 5, noir, 24], [.32, 11, 11, acier, 16], [.18, .9, 16.8, acier, 4]]) maille(cylindre(r, h, n), m, 0, y, 0, tournevis);
  tournevis.rotation.set(Math.PI / 2, 0, -.55, 'YXZ'); tournevis.rotation.y = .5; tournevis.position.set(-36, 1.3, 2); scene.add(tournevis);
  const pince = new THREE.Group();
  for (const s of [-1, 1]) { const b = maille(boite(.7, .22, 14, .08), acier, s * .55, .4, 0, pince); b.rotation.y = s * .075; }
  pince.rotation.y = -.8; pince.position.set(41, 0, -4); scene.add(pince);
  const bobine = new THREE.Group();
  for (const y of [.3, 6.1]) maille(plaque(18, 18, 8.8, .5, [5, 5, 2.4]), noir, 0, y, 0, bobine).rotation.x = Math.PI / 2;
  maille(cylindre(7.6, 5.4, 64), new THREE.MeshStandardMaterial({color: '#ff5f14', roughness: .42, bumpMap: couches, bumpScale: 2}), 0, 3.2, 0, bobine);
  bobine.position.set(112, 0, 22); scene.add(bobine);
  const coupelle = maille(cylindre(5.4, 1.4, 48, 4.8), acier, -112, .7, 16); scene.add(coupelle);
  const vis = new THREE.InstancedMesh(cylindre(.34, 1.1, 6), acier, 26), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion();
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = i < 18 ? Math.sqrt(i) * .95 : 7 + i % 5 * 2; Q.setFromEuler(new THREE.Euler(1.4, a, .3)); vis.setMatrixAt(i, M4.compose(V(-112 + Math.cos(a) * r, i < 18 ? 1.7 : .35, 16 + Math.sin(a) * r), Q, V(1, 1, 1))); }
  vis.castShadow = true; scene.add(vis);

  // Les trois appareils.
  const appareils = {tel: creerTelephone(), pc: creerPC(), web: creerBorne()};
  for (const [k, a] of Object.entries(appareils)) { a.groupe.position.copy(POSTES[k]); scene.add(a.groupe); }
  appareils.web.groupe.rotation.y = -.12; appareils.pc.groupe.position.x -= 4;

  // Un projet = une pièce rangée au tapis : tuile d'app, disquette ou cartouche.
  const atlas = new THREE.Texture(planche); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 8; atlas.needsUpdate = true;
  const N = 8, pieces = [];
  const formes = {
    tel: {corps: plaque(4.3, 4.3, 1, .7, null, .1), face: [4, 4], y: .4, couleurs: ['#f1efe4']},
    pc: {corps: plaque(6, 6, .25, .5, null, .08), face: [4.9, 4.9], y: .3, couleurs: ['#17191a', '#ffd23e', '#ff6a1f', '#dcdad2', '#2b6f8f']},
    web: {corps: plaque(5.2, 6.4, .35, 1, null, .12), face: [4.6, 4.6], y: .55, couleurs: ['#3b403f', '#ff6a1f', '#dcdad2', '#ffd23e']},
  };
  const groupes = {};
  for (const [type, f] of Object.entries(formes)) {
    const liste = projets.filter(p => p.appareil === type), {col, pas, z, x} = CASIERS[type];
    const corps = new THREE.InstancedMesh(f.corps, new THREE.MeshStandardMaterial({roughness: .5}), liste.length);
    const geoFace = new THREE.PlaneGeometry(...f.face), rects = new Float32Array(liste.length * 2);
    const matFace = new THREE.MeshStandardMaterial({map: atlas, roughness: .55});
    matFace.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCase;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (uv + aCase) / ${N.toFixed(1)};`);
    };
    const faces = new THREE.InstancedMesh(geoFace, matFace, liste.length);
    liste.forEach((p, i) => {
      rects[i * 2] = p.case % N; rects[i * 2 + 1] = N - 1 - Math.floor(p.case / N);
      corps.setColorAt(i, new THREE.Color(f.couleurs[(i * 7 + (i / 3 | 0)) % f.couleurs.length]));
      const rang = Math.floor(i / col), cc = i % col, enRang = Math.min(col, liste.length - rang * col);
      const home = POSTES[type].clone().add(V(x + (cc - (type === 'tel' ? (col - 1) / 2 : (enRang - 1) / 2)) * pas[0], f.y, z + rang * pas[1]));
      pieces.push({projet: p, type, i, corps, faces, home, leve: 0, cible: 0, tour: (Math.sin(i * 12.9) * .04), dy: type === 'web' ? .55 : 0});
    });
    geoFace.setAttribute('aCase', new THREE.InstancedBufferAttribute(rects, 2));
    corps.castShadow = corps.receiveShadow = faces.receiveShadow = true;
    corps.frustumCulled = faces.frustumCulled = false;
    corps.userData.type = type; scene.add(corps, faces); groupes[type] = {corps, faces};
  }
  const parId = new Map(pieces.map(p => [p.projet.id, p]));
  const e1 = new THREE.Euler(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), un = V(1, 1, 1), haut = V(0, 0, 0);
  const epaisseur = {tel: .36, pc: .26, web: .51};
  function placer(p) {
    const k = doux(p.leve);
    e1.set(-Math.PI / 2 + k * .85, 0, p.tour * (1 - k)); q1.setFromEuler(e1);
    haut.copy(p.home); haut.y += k * 5.4; haut.z += k * 1.4;
    p.corps.setMatrixAt(p.i, M4.compose(haut, q1, un));
    const d = V(0, p.dy, epaisseur[p.type]).applyQuaternion(q1);
    p.faces.setMatrixAt(p.i, M4.compose(haut.clone().add(d), q1, un));
    p.corps.instanceMatrix.needsUpdate = p.faces.instanceMatrix.needsUpdate = true;
  }
  pieces.forEach(placer);
  for (const g of Object.values(groupes)) g.corps.computeBoundingSphere();

  // Écrans : une veille dessinée, ou la capture du projet survolé.
  const chargeur = new THREE.TextureLoader(), veilles = {}, captures = new Map();
  function poser(type, texture) { const m = appareils[type].ecran.material; m.map = texture; m.needsUpdate = true; demander(); }
  function montrer(type, url) {
    appareils[type].voulu = url;
    if (!url) return poser(type, veilles[type]);
    if (captures.has(url)) return poser(type, captures.get(url));
    chargeur.load(url, t => {
      t.colorSpace = THREE.SRGBColorSpace; captures.set(url, t);
      const [l, h] = appareils[type].ecran.userData.taille, rI = t.image.width / t.image.height, rE = l / h;
      if (rI > rE) { t.repeat.x = rE / rI; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = rI / rE; t.offset.y = 1 - t.repeat.y; }
      if (appareils[type].voulu === url) poser(type, t);
    });
  }
  const cellule = (c, p, x, y, t) => { const s = planche.width / N; c.drawImage(planche, p.case % N * s, Math.floor(p.case / N) * s, s, s, x, y, t, t); };
  function dessinerVeilles(txt) {
    const de = t => projets.filter(p => p.appareil === t);
    for (const v of Object.values(veilles)) v.dispose();
    veilles.tel = toile(780, 1690, (c, l, h) => {
      c.fillStyle = '#ffd23e'; c.fillRect(0, 0, l, h); c.fillStyle = '#ff6a1f'; c.beginPath(); c.arc(l * .78, h * .87, 520, 0, 7); c.fill(); c.fillStyle = '#0f6a54'; c.beginPath(); c.arc(l * .1, h * 1.02, 420, 0, 7); c.fill();
      c.fillStyle = '#17231f'; c.font = '700 40px "Instrument Sans", sans-serif'; c.fillText('9:41', 90, 92);
      de('tel').forEach((p, i) => { const x = 62 + i % 4 * 174, y = 200 + Math.floor(i / 4) * 236; c.save(); c.beginPath(); c.roundRect(x, y, 134, 134, 32); c.clip(); cellule(c, p, x, y, 134); c.restore(); c.textAlign = 'center'; c.font = '600 23px "Instrument Sans", sans-serif'; c.fillStyle = '#17231f'; c.fillText(p.nom.slice(0, 13), x + 67, y + 172); c.textAlign = 'left'; });
    });
    veilles.pc = toile(1600, 1000, (c, l, h) => {
      c.fillStyle = '#2b6f8f'; c.fillRect(0, 0, l, h); c.fillStyle = '#ffd23e'; c.beginPath(); c.arc(l * .72, h * .95, 380, 0, 7); c.fill(); c.fillStyle = '#ff6a1f'; c.fillRect(0, h * .78, l, h * .22);
      de('pc').forEach((p, i) => { const x = 40 + Math.floor(i / 5) * 160, y = 34 + i % 5 * 178; cellule(c, p, x + 20, y, 100); c.textAlign = 'center'; c.font = '600 21px "Instrument Sans", sans-serif'; c.fillStyle = '#fff'; c.fillText(p.nom, x + 70, y + 130); });
      c.fillStyle = '#f1f4f2'; c.fillRect(0, h - 62, l, 62); c.fillStyle = '#2b6f8f'; for (const [x, y] of [[0, 0], [17, 0], [0, 17], [17, 17]]) c.fillRect(l / 2 - 16 + x, h - 47 + y, 15, 15);
    });
    veilles.web = toile(1200, 832, (c, l, h) => {
      c.fillStyle = '#0b2a24'; c.fillRect(0, 0, l, h); c.textAlign = 'center';
      c.fillStyle = '#ffd23e'; c.font = '900 150px Anybody, sans-serif'; c.fillText('27', l / 2, 250); c.fillStyle = '#fffdf2'; c.font = '800 74px Anybody, sans-serif'; c.fillText(txt.projetsWeb, l / 2, 350);
      de('web').forEach((p, i) => cellule(c, p, 78 + i % 9 * 118, 440 + Math.floor(i / 9) * 118, 104));
      c.fillStyle = '#00000030'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, l, 2);
    });
    for (const t of Object.keys(veilles)) if (!appareils[t].voulu) poser(t, veilles[t]);
  }

  // Plans de caméra. dx, dy : décalage de l'image en fraction de fenêtre, pour laisser la place au texte.
  let portrait = false, larg = 1, haute = 1;
  const plan = (o, p, l, fov, dx = 0, dy = 0, rayon = 48, c = [0, 0, 8]) => ({p: o.clone().add(V(...p)), l: o.clone().add(V(...l)), fov, dx, dy, rayon, c: o.clone().add(V(...c))});
  const O = V(0, 0, 0);
  function plans() {
    const {tel, pc, web} = POSTES;
    return portrait ? {
      ouverture: plan(O, [0, 205, 120], [0, 0, 22], 36, 0, .03, 125, [0, 0, 10]), survol: plan(O, [0, 300, 190], [0, 0, 0], 44, 0, .16, 150, [0, 0, 0]),
      telFerme: plan(tel, [5, 34, 62], [3, 3, 2], 34, 0, .16, 34), tel: plan(tel, [32, 20, 50], [1, 10, -2], 36, 0, .2, 36),
      pcFerme: plan(pc, [-2, 40, 96], [0, 9, 2], 38, 0, .16, 50), pc: plan(pc, [28, 40, 108], [4, 13, 2], 44, 0, .2, 50),
      webFerme: plan(web, [2, 44, 92], [0, 16, 0], 36, 0, .16, 48), web: plan(web, [36, 38, 104], [0, 20, 0], 42, 0, .2, 48),
    } : {
      ouverture: plan(O, [0, 128, 178], [0, 0, 6], 32, 0, .02, 125, [0, 0, 10]), survol: plan(O, [0, 210, 190], [0, 0, 0], 38, 0, .2, 135, [0, 0, 0]),
      telFerme: plan(tel, [8, 30, 60], [8, 3, 4], 32, .19, 0, 32, [8, 0, 6]), tel: plan(tel, [34, 17, 46], [3, 7.6, -1], 33, .2, 0, 32, [6, 0, 4]),
      pcFerme: plan(pc, [-10, 40, 96], [3, 8, 6], 32, .17, 0, 46), pc: plan(pc, [30, 40, 96], [6, 11, 5], 35, .19, 0, 46, [6, 0, 6]),
      webFerme: plan(web, [-8, 44, 94], [0, 14, 6], 32, .17, 0, 44), web: plan(web, [42, 38, 92], [0, 17.5, 4], 36, .19, 0, 44, [2, 0, 6]),
    };
  }
  let P = plans();
  const courant = {p: V(0, 0, 0), l: V(0, 0, 0), c: V(0, 0, 0), fov: 32, dx: 0, dy: 0, rayon: 60};
  function entre(a, b, t, s) { s.p.lerpVectors(a.p, b.p, t); s.l.lerpVectors(a.l, b.l, t); if (a.c && b.c) { s.c.lerpVectors(a.c, b.c, t); s.rayon = melange(a.rayon, b.rayon, t); } for (const k of ['fov', 'dx', 'dy']) s[k] = melange(a[k], b[k], t); return s; }

  /** Plan de face : la dalle de l'appareil recouvre exactement le rectangle `r` de la page. */
  const c0 = V(0, 0, 0), n0 = V(0, 0, 0), q0 = new THREE.Quaternion();
  function planFace(type, r) {
    const e = appareils[type].ecran, [, h] = e.userData.taille;
    e.updateWorldMatrix(true, false); e.getWorldPosition(c0); e.getWorldQuaternion(q0); n0.set(0, 0, 1).applyQuaternion(q0);
    const fov = 28, d = h * haute / r.height / (2 * Math.tan(fov * Math.PI / 360));
    return {p: c0.clone().addScaledVector(n0, d), l: c0.clone(), fov, dx: (r.left + r.width / 2) / larg - .5, dy: .5 - (r.top + r.height / 2) / haute, exact: n0.clone()};
  }

  // État piloté de l'extérieur.
  const etat = {chemin: [{plan: 'ouverture', y: 0}], y: 0, yCible: 0, demonte: {tel: 0, pc: 0, web: 0}, leve: 0, entree: reduit ? 1 : 0, focus: null, foc: 0, focCible: 0, souris: [0, 0], s: [0, 0], survole: null, actif: true};
  let enMarche = false, dernier = 0, eveil = 0;
  function demander(duree = 900) { eveil = Math.max(eveil, performance.now() + duree); if (!enMarche && etat.actif) { enMarche = true; dernier = performance.now(); requestAnimationFrame(image); } }

  // Qualité : si la machine peine pendant un mouvement, la définition baisse d'un cran.
  let lentes = 0, vues = 0;
  function mesurer(ms) {
    if (ms > 300) return;
    vues++; if (ms > 24) lentes++;
    if (vues < 45) return;
    const d = rendu.getPixelRatio();
    if (lentes > 24 && d > .75) { rendu.setPixelRatio(Math.max(.75, d * .82)); rendu.setSize(larg, haute, false); }
    vues = lentes = 0;
  }

  function image(t) {
    if (t > dernier) mesurer(t - dernier);
    const dt = Math.max(0, Math.min(.05, (t - dernier) / 1000)); dernier = t;
    if (!etat.actif) { enMarche = false; return; }
    const suivre = (a, b, v) => reduit ? b : Math.abs(b - a) < 1e-4 ? b : a + (b - a) * (1 - Math.exp(-v * dt));
    etat.y = suivre(etat.y, etat.yCible, 5.5);
    etat.entree = Math.min(1, etat.entree + dt / 1.5);
    etat.foc = reduit ? etat.focCible : borne(etat.foc + Math.sign(etat.focCible - etat.foc) * dt / 1.05);
    etat.s[0] = suivre(etat.s[0], etat.souris[0], 4); etat.s[1] = suivre(etat.s[1], etat.souris[1], 4);

    // Position sur le chemin
    const C = etat.chemin; let i = 0;
    while (i < C.length - 2 && etat.y >= C[i + 1].y) i++;
    const A = C[i], B = C[Math.min(i + 1, C.length - 1)];
    let k = B.y > A.y ? borne((etat.y - A.y) / (B.y - A.y)) : 0;
    if (reduit) k = Math.round(k);
    k = doux(k);
    entre(P[A.plan], P[B.plan], k, courant);
    for (const type of ['tel', 'pc', 'web']) etat.demonte[type] = melange(A.ouvert === type ? 1 : 0, B.ouvert === type ? 1 : 0, k);
    const lev = n => n === 'telFerme' ? .35 : n === 'tel' ? 1 : n === 'pcFerme' ? .5 : 0;
    etat.leve = melange(lev(A.plan), lev(B.plan), k);

    const f = doux(etat.foc), type = etat.focus?.type;
    const tel = appareils.tel.groupe, L = Math.max(doux(etat.leve), type === 'tel' ? f : 0);
    tel.position.set(POSTES.tel.x - 2, melange(.62, 9.6, L), POSTES.tel.z + 1);
    tel.rotation.set(melange(-Math.PI / 2, -.1, L), melange(0, type === 'tel' ? melange(-.38, 0, f) : -.38, L), melange(.22, 0, L));
    for (const t2 of ['tel', 'pc', 'web']) appareils[t2].eclater(etat.demonte[t2] * (type === t2 ? 1 - f : 1));
    if (!reduit) for (const h of appareils.pc.helices) h.rotation.z -= dt * 7 * etat.demonte.pc;
    const morse = Math.floor(t / 240);
    appareils.pc.leds.forEach((l, j) => l.material.emissiveIntensity = reduit ? 1.4 : (morse + j) % 3 ? .1 : 2.6);

    for (const p of pieces) {
      p.cible = etat.survole === p.projet.id && !etat.focus ? 1 : 0;
      if (p.leve !== p.cible) { p.leve = reduit ? p.cible : borne(p.leve + Math.sign(p.cible - p.leve) * dt * 4.5); placer(p); demander(300); }
    }
    // Entrée : les lettres tombent et se posent, une à une.
    if (nomActif) for (const rang of nomActif.children) for (const m of rang.children) { const e = borne((etat.entree * 1.7 - m.userData.retard) / .7), z = 1 - e; m.position.z = z * z * 46; m.rotation.x = z * z * .5; }

    if (f && etat.focus) { scene.updateMatrixWorld(); entre(courant, planFace(type, etat.focus.rect), f, courant); }
    camera.fov = courant.fov; camera.aspect = larg / haute;
    camera.position.copy(courant.p);
    const pa = (1 - f) * (reduit ? 0 : 1), dist = courant.p.distanceTo(courant.l);
    camera.position.x += etat.s[0] * dist * .035 * pa; camera.position.y -= etat.s[1] * dist * .022 * pa;
    camera.up.set(0, 1, 0); camera.lookAt(courant.l);
    if (f > .999) camera.quaternion.copy(q0);
    camera.setViewOffset(larg, haute, -courant.dx * larg, courant.dy * haute, larg, haute);
    lampe.target.position.copy(courant.c ?? courant.l); lampe.target.position.y = 4;
    const rayonLampe = melange(courant.rayon ?? 60, type === 'tel' ? 34 : 46, etat.focus ? f : 0), haut2 = rayonLampe * 2.6 + 40;
    lampe.position.copy(lampe.target.position).add(V(-haut2 * .42, haut2, haut2 * .34));
    lampe.angle = Math.atan(rayonLampe * 1.25 / (haut2 * 1.13));
    rendu.render(scene, camera);

    const bouge = Math.abs(etat.y - etat.yCible) > .2 || etat.entree < 1 || (etat.foc !== etat.focCible) || Math.abs(etat.s[0] - etat.souris[0]) + Math.abs(etat.s[1] - etat.souris[1]) > .002;
    if (etat.foc === etat.focCible) etat.finFocus?.();
    if (bouge || t < eveil) requestAnimationFrame(image); else enMarche = false;
  }

  let nomActif;
  function dimensionner() {
    larg = innerWidth; haute = canvas.clientHeight || innerHeight; portrait = larg / haute < .85;
    rendu.setSize(larg, haute, false); P = plans();
    for (const g of nom.children) g.visible = false;
    nomActif = composer(portrait ? 'etroit' : 'large'); nomActif.visible = true;
    // Le nom et les trois appareils tiennent dans la largeur, quel que soit le format.
    if (!portrait) for (const n of ['ouverture', 'survol']) P[n].fov = borne(P[n].fov * Math.max(1, 1.6 / (larg / haute)), 30, 52);
    demander();
  }

  const rayon = new THREE.Raycaster(), pt = new THREE.Vector2();
  function viser(x, y) {
    pt.set(x / larg * 2 - 1, 1 - y / haute * 2); rayon.setFromCamera(pt, camera);
    const [t] = rayon.intersectObjects(Object.values(groupes).map(g => g.corps), false);
    return t ? pieces.find(p => p.corps === t.object && p.i === t.instanceId)?.projet.id : null;
  }
  function ecranDe(id) { const p = parId.get(id), v = p.home.clone(); v.y += 5; v.project(camera); return [(v.x + 1) / 2 * larg, (1 - v.y) / 2 * haute]; }

  async function preparer() {
    dimensionner(); etat.actif = false;
    await rendu.compileAsync(scene, camera);
    // Première image complète, hors champ compris : textures et ombres sont envoyées maintenant plutôt qu'en plein défilement.
    const coupes = []; scene.traverse(o => { if (o.frustumCulled) { coupes.push(o); o.frustumCulled = false; } });
    etat.actif = true; dernier = performance.now(); image(dernier);
    for (const o of coupes) o.frustumCulled = true;
  }

  return {
    preparer, etat, demander, dimensionner, viser, ecranDe, montrer, dessinerVeilles, appareils, rendu, camera,
    ecrireTitre: t => { appareils.web.ecrireTitre(t); demander(); },
    survoler(id) { if (etat.survole !== id) { etat.survole = id; demander(700); } },
    defiler(y, sec) { etat.yCible = y; if (sec) etat.y = y; demander(); },
    pointer(x, y) { etat.souris = [x, y]; demander(400); },
    plonger(type, id, rect, fin) { etat.focus = {type, id, rect}; etat.focCible = 1; etat.finFocus = () => { etat.finFocus = null; fin?.(); }; demander(1500); },
    recadrer(rect) { if (etat.focus) { etat.focus.rect = rect; demander(); } },
    remonter(fin) { etat.focCible = 0; etat.finFocus = () => { etat.finFocus = null; etat.focus = null; fin?.(); }; demander(1500); },
    activer(v) { if (etat.actif !== v) { etat.actif = v; if (v) demander(); } },
  };
}
