import * as THREE from 'three';
import lettres from './lettres.json';
import {boite, borne, cylindre, doux, fusionner, maille, matiere, melange, metaux, plaque, toile} from './outils.js';
import {creerTelephone} from './telephone.js';
import {creerPC} from './pc.js';
import {creerBorne} from './borne-arcade.js';
import {creerDecor} from './decor.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FOND = '#0a2f2c';
export const POSTES = {tel: V(-72, 0, -30), pc: V(0, 0, -34), web: V(78, 0, -34)};
// Présentoirs : colonnes, puis largeur et centre à l'écran quand ils sont posés sur l'établi (fractions de la fenêtre).
const PRESENTOIRS = {tel: {col: 12, l: .56, u: .7}, pc: {col: 9, l: .52, u: .69}, web: {col: 15, l: .6, u: .68}};
const ORDRE = ['tel', 'pc', 'web'];

// Ombres douces en 5 lectures au lieu de 17, tournées d'un pixel à l'autre : même rendu, bien moins de travail pour la carte graphique.
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture2DCompare\( shadowMap, shadowCoord\.xy \+ vec2\( dx0, dy0 \)[\s\S]*?\* \( 1\.0 \/ 17\.0 \);/, `
  float tour = 6.2832 * fract( 52.9829 * fract( dot( gl_FragCoord.xy, vec2( .06711, .00584 ) ) ) );
  vec2 e1 = vec2( cos( tour ), sin( tour ) ) * texelSize * shadowRadius, e2 = vec2( -e1.y, e1.x );
  shadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + e1, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy - e1 * .7, shadowCoord.z )
    + texture2DCompare( shadowMap, shadowCoord.xy + e2 * .85, shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy - e2 * .5, shadowCoord.z ) ) * .2;`);

export function creerScene({canvas, projets, planche, cases, reduit, mobile, definition, surDefinition}) {
  const rendu = new THREE.WebGLRenderer({canvas, antialias: true, alpha: true, powerPreference: 'high-performance'});
  rendu.setPixelRatio(Math.min(devicePixelRatio, 1.5, definition || 9));
  rendu.debug.checkShaderErrors = false;
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  rendu.toneMappingExposure = 1.06;
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFShadowMap;
  rendu.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FOND);
  scene.fog = new THREE.Fog(FOND, 170, 560);
  const camera = new THREE.PerspectiveCamera(32, 1, 1, 700);

  const ciel = new THREE.HemisphereLight('#d8eee6', '#41584a', 1.1); scene.add(ciel);
  // Une lampe d'atelier : son cône suit l'appareil regardé, le reste du plan de travail reste dans l'ombre.
  const lampe = new THREE.SpotLight('#ffe3bd', 3.3, 0, .5, .75, 0);
  lampe.castShadow = true;
  lampe.shadow.mapSize.setScalar(1024);
  lampe.shadow.radius = 2.2; lampe.shadow.bias = -.0004; lampe.shadow.normalBias = .25; lampe.shadow.camera.near = 20; lampe.shadow.camera.far = 900;
  scene.add(lampe, lampe.target);

  // Le tapis de découpe : 1 carreau = 1 cm, un trait fort tous les 5.
  const TX = 250, TZ = 130;
  const grille = toile(1000, 1000, (c, l) => {
    c.fillStyle = '#107458'; c.fillRect(0, 0, l, l);
    for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? '#ffffff08' : '#0000000d'; c.fillRect(Math.random() * l, Math.random() * l, 2, 2); }
    for (let i = 0; i <= 20; i++) { const p = i * l / 20; c.fillStyle = i % 5 ? '#dff5c21c' : '#dff5c270'; const e = i % 5 ? 1.5 : 3; c.fillRect(p - e / 2, 0, e, l); c.fillRect(0, p - e / 2, l, e); }
  });
  grille.wrapS = grille.wrapT = THREE.RepeatWrapping; grille.repeat.set(TX / 20, TZ / 20); grille.anisotropy = 6;
  const tapisG = plaque(TX, TZ, 4, 1, null, .15);
  const uv = tapisG.attributes.uv, po = tapisG.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / TX + .5, po.getY(i) / TZ + .5);
  const tapis = new THREE.Mesh(tapisG, new THREE.MeshLambertMaterial({map: grille}));
  tapis.rotation.x = -Math.PI / 2; tapis.position.set(4, -.5, 5); tapis.receiveShadow = true; scene.add(tapis);
  // L'établi : des planches de noyer.
  const planches = toile(1024, 1024, (c, l) => {
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ['#6a4529', '#5e3c23', '#714b2d', '#64402a', '#6d4627', '#593820', '#74502f', '#623f25'][i]; c.fillRect(0, i * 128, l, 128);
      for (let j = 0; j < 46; j++) { c.strokeStyle = j % 3 ? '#2a15081f' : '#ffcf9a14'; c.lineWidth = 1 + Math.random() * 2; const y = i * 128 + Math.random() * 128, a = Math.random() * 9; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(l * .3, y + a, l * .6, y - a, l, y); c.stroke(); }
      c.fillStyle = '#24130899'; c.fillRect(0, i * 128, l, 3); c.fillRect((i * 389) % l, i * 128, 3, 128);
    }
  });
  planches.wrapS = planches.wrapT = THREE.RepeatWrapping; planches.repeat.set(1000 / 170, 700 / 110); planches.anisotropy = 6;
  const table = new THREE.Mesh(new THREE.PlaneGeometry(1000, 700), new THREE.MeshLambertMaterial({map: planches}));
  table.rotation.x = -Math.PI / 2; table.position.set(0, -1.05, 250); table.receiveShadow = true; scene.add(table);
  const decor = creerDecor({scene, anisotropie: 6});

  // Le nom, imprimé en 3D : les couches se voient sur la tranche et le dessus.
  const couches = toile(8, 64, (c, l, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#a8a8a8'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#a8a8a8'); c.fillStyle = g; c.fillRect(0, 0, l, h); });
  couches.wrapS = couches.wrapT = THREE.RepeatWrapping; couches.repeat.set(.02, 4.5);
  const remplissage = couches.clone(); remplissage.repeat.set(.02, 2.2); remplissage.rotation = Math.PI / 4; remplissage.needsUpdate = true;
  const pla = [new THREE.MeshLambertMaterial({color: '#ff6412', map: remplissage}), new THREE.MeshLambertMaterial({color: '#f4560f', map: couches})];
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
        const g = new THREE.ExtrudeGeometry(enFormes(chemin), {depth: 3.4 / (etroit ? 1 : .6), bevelEnabled: true, bevelSize: .16, bevelThickness: .22, bevelSegments: 2, curveSegments: 10});
        const m = maille(g, pla, x, 0, 0, rang); m.userData.retard = (ligne * 5 + rang.children.length) * .05;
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
  tournevis.rotation.set(Math.PI / 2, 0, -.55, 'YXZ'); tournevis.rotation.y = .5; tournevis.position.set(-40, 1.3, 33); scene.add(fusionner(tournevis));
  const pince = new THREE.Group();
  for (const s of [-1, 1]) { const b = maille(boite(.7, .22, 14, .08), acier, s * .55, .4, 0, pince); b.rotation.y = s * .075; }
  pince.rotation.y = -.8; pince.position.set(40, 0, 32); scene.add(fusionner(pince));
  const bobine = new THREE.Group();
  for (const y of [.3, 6.1]) maille(plaque(18, 18, 8.8, .5, [5, 5, 2.4]), noir, 0, y, 0, bobine).rotation.x = Math.PI / 2;
  maille(cylindre(7.6, 5.4, 64), new THREE.MeshLambertMaterial({color: '#ff5f14', map: couches}), 0, 3.2, 0, bobine);
  bobine.position.set(112, 0, 52); scene.add(fusionner(bobine));
  const coupelle = maille(cylindre(5.4, 1.4, 48, 4.8), acier, -114, .7, 30); scene.add(coupelle);
  const vis = new THREE.Group(), visG = cylindre(.34, 1.1, 6), M4 = new THREE.Matrix4();
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = i < 18 ? Math.sqrt(i) * .95 : 7 + i % 5 * 2; maille(visG, acier, -114 + Math.cos(a) * r, i < 18 ? 1.7 : .35, 30 + Math.sin(a) * r, vis).rotation.set(1.4, a, .3); }
  scene.add(fusionner(vis));

  // Les trois appareils.
  const appareils = {tel: creerTelephone(), pc: creerPC(), web: creerBorne()};
  for (const [k, a] of Object.entries(appareils)) { a.groupe.position.copy(POSTES[k]); scene.add(a.groupe); }
  appareils.web.groupe.rotation.y = -.12; appareils.pc.groupe.position.x -= 4;
  // Le téléphone tient debout sur un socle imprimé.
  appareils.tel.groupe.position.set(POSTES.tel.x - 2, 9.6, POSTES.tel.z + 1); appareils.tel.groupe.rotation.set(-.1, -.38, 0, 'YXZ');
  const socle = new THREE.Group(); maille(boite(7.4, 1, 6.4, .3), pla[1], 0, .5, 0, socle); maille(boite(5.6, 1.4, 2.6, .3), pla[1], 0, 1.3, .2, socle); maille(boite(5.6, 1.5, .5, .2), pla[1], 0, 1.75, 1.25, socle);
  socle.position.set(POSTES.tel.x - 2, 0, POSTES.tel.z + 1.4); socle.rotation.y = -.38; scene.add(fusionner(socle));
  // Une dalle « percée » laisse voir la page placée derrière l'image : c'est elle qui vit quand l'appareil est de face.
  const percee = new THREE.MeshBasicMaterial({color: 0, transparent: true, opacity: 0, blending: THREE.NoBlending, toneMapped: false, fog: false}); let trou = null;
  for (const a of Object.values(appareils)) { a.dalle = a.ecran.material; a.pose = {p: a.groupe.position.clone(), r: a.groupe.rotation.clone()}; }
  function percer(type) { if (type === trou) return; if (trou) appareils[trou].ecran.material = appareils[trou].dalle; trou = type; if (type) appareils[type].ecran.material = percee; }

  // Un projet = une pièce sur un présentoir incliné face à la caméra : tuile d'app, disquette ou cartouche.
  const atlas = new THREE.Texture(planche); atlas.colorSpace = THREE.SRGBColorSpace; atlas.anisotropy = 4; atlas.needsUpdate = true;
  const N = 9, pieces = [];
  const formes = {
    tel: {corps: plaque(4.3, 4.3, 1, .7, null, .1), t: [4.3, 4.3], face: [4, 4], avant: .36, couleurs: ['#f1efe4']},
    pc: {corps: plaque(6, 6, .25, .5, null, .08), t: [6, 6], face: [4.9, 4.9], avant: .26, couleurs: ['#17191a', '#ffd23e', '#ff6a1f', '#dcdad2', '#2b6f8f']},
    web: {corps: plaque(5.2, 6.4, .35, 1, null, .12), t: [5.2, 6.4], face: [4.6, 4.6], avant: .51, dy: .55, couleurs: ['#3b403f', '#ff6a1f', '#dcdad2', '#ffd23e']},
  };
  const groupes = {}, boisClair = new THREE.MeshLambertMaterial({color: '#c9965c'}), boisSombre = new THREE.MeshLambertMaterial({color: '#8d5f34'});
  for (const [type, f] of Object.entries(formes)) {
    const liste = projets.filter(p => p.appareil === type), {col} = PRESENTOIRS[type], rangs = Math.ceil(liste.length / col);
    const pas = [f.t[0] * 1.14, f.t[1] * 1.14], L = pas[0] * col + .9, H = pas[1] * rangs + .9, g = new THREE.Group();
    const meuble = new THREE.Group();
    maille(boite(L, H, .7, .25), boisClair, 0, H / 2, -.75, meuble);
    for (let r = 0; r < rangs; r++) maille(boite(L, .5, 1.5, .15), boisSombre, 0, H - .45 - (r + 1) * pas[1] + .02, 0, meuble);
    for (const s of [-1, 1]) { const q = maille(boite(.8, H * .8, .6, .15), boisSombre, s * L * .36, H * .36, -H * .22, meuble); q.rotation.x = .62; }
    g.add(fusionner(meuble));
    const corps = new THREE.InstancedMesh(f.corps, new THREE.MeshLambertMaterial(), liste.length);
    const geoFace = new THREE.PlaneGeometry(...f.face), rects = new Float32Array(liste.length * 2);
    const matFace = new THREE.MeshBasicMaterial({map: atlas, color: '#dcdcd6'});
    matFace.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aCase;').replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = (uv + aCase) / ${N.toFixed(1)};`);
    };
    const faces = new THREE.InstancedMesh(geoFace, matFace, liste.length);
    liste.forEach((p, i) => {
      const n = cases(p.id); rects[i * 2] = n % N; rects[i * 2 + 1] = N - 1 - Math.floor(n / N);
      corps.setColorAt(i, new THREE.Color(f.couleurs[(i * 7 + (i / 3 | 0)) % f.couleurs.length]));
      const r = Math.floor(i / col), c = i % col;
      pieces.push({projet: p, type, i, r, rangs, corps, faces, groupe: g, f, pas, home: V((c - (col - 1) / 2) * pas[0], H - .45 - (r + .5) * pas[1] + .14, f.avant * .2), leve: 0, cible: 0, vol: 0, grave: 0, tour: Math.sin(i * 12.9)});
    });
    geoFace.setAttribute('aCase', new THREE.InstancedBufferAttribute(rects, 2));
    corps.castShadow = corps.receiveShadow = true;
    corps.frustumCulled = faces.frustumCulled = false;
    g.add(corps, faces); scene.add(g); groupes[type] = {corps, faces, g, L, H, pas, col, liste};
  }
  const parId = new Map(pieces.map(p => [p.projet.id, p]));
  const e1 = new THREE.Euler(), q1 = new THREE.Quaternion(), un = V(1, 1, 1), haut = V(0, 0, 0), dec = V(0, 0, 0), but = V(0, 0, 0);
  /** La pièce visée avance et grossit sur place : son centre ne bouge pas, la souris reste dessus. */
  let horloge = 0;
  function placer(p) {
    const k = doux(p.leve), v = doux(p.vol), ap = p.grave;
    let s = 1 + k * .2;
    haut.copy(p.home); haut.z += k * 1.1;
    e1.set(0, 0, 0);
    // Sans gravité : chaque pièce dérive près de sa case, et se redresse quand on la désigne.
    if (ap) {
      const d = horloge / 1000, i = p.i, [u, v2] = p.pas, a = ap * (1 - .85 * k);
      haut.x += ap * u * (.2 * p.tour + .07 * Math.sin(d * .5 + i)); haut.y += ap * v2 * (.3 + .4 * (p.rangs - 1 - p.r) + .42 * Math.cos(i * 2.9) + .12 * Math.sin(d * .7 + i * 2.1)); haut.z += ap * (2.4 + 1.9 * Math.sin(i * 2.4) + k * 3);
      e1.set(a * (.36 * p.tour + .14 * Math.sin(d * .6 + i)), a * (.38 * Math.cos(i * 1.3) + .18 * Math.sin(d * .45 + i * 3)), a * (.3 * Math.sin(i * 5.1) + .16 * Math.cos(d * .5 + i)));
    }
    if (v) { but.copy(fente[p.type]); p.groupe.worldToLocal(appareils[p.type].groupe.localToWorld(but)); haut.lerp(but, v); haut.y += Math.sin(v * Math.PI) * 7; s *= (1 - .8 * v) / (1 + 0 * v); e1.y += v * Math.PI * 2; if (p.vol > .97) s = .0001; }
    q1.setFromEuler(e1); un.setScalar(s);
    p.corps.setMatrixAt(p.i, M4.compose(haut, q1, un));
    dec.set(0, p.f.dy || 0, p.f.avant).multiplyScalar(s).applyQuaternion(q1).add(haut);
    p.faces.setMatrixAt(p.i, M4.compose(dec, q1, un));
    p.corps.instanceMatrix.needsUpdate = p.faces.instanceMatrix.needsUpdate = true;
  }
  // Où va la pièce choisie : l'écran du téléphone, la façade de la tour, le monnayeur de la borne.
  const fente = {tel: V(0, 0, 1), pc: V(22, 16, 6), web: V(0, 8, 8)};

  // Écrans : une veille dessinée, ou la capture du projet survolé.
  const chargeur = new THREE.ImageBitmapLoader().setOptions({imageOrientation: 'flipY', premultiplyAlpha: 'none'}), veilles = {}, captures = new Map();
  function poser(type, texture) { const m = appareils[type].dalle; if (!m.map) m.needsUpdate = true; m.map = texture; demander(); }
  function montrer(type, url) {
    appareils[type].voulu = url;
    if (!url) return poser(type, veilles[type]);
    if (captures.has(url)) return poser(type, captures.get(url));
    chargeur.load(url, img => {
      if (type === 'tel') {
        // La capture commence sous la barre d'état : on la descend, et sa couleur du haut remplit la bande.
        const c = document.createElement('canvas'), x = c.getContext('2d'), b = Math.round(img.height * .057); c.width = img.width; c.height = img.height;
        x.drawImage(img, 8, img.height - 3, 1, 1, 0, 0, c.width, c.height); x.drawImage(img, 0, -b); img = c;
      }
      const t = new THREE.Texture(img); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; captures.set(url, t);
      const [l, h] = appareils[type].ecran.userData.taille, rI = img.width / img.height, rE = l / h;
      if (rI > rE) { t.repeat.x = rE / rI; t.offset.x = (1 - t.repeat.x) / 2; } else { t.repeat.y = rI / rE; t.offset.y = 1 - t.repeat.y; }
      if (appareils[type].voulu === url) poser(type, t);
    });
  }
  const cellule = (c, p, x, y, t) => { const s = planche.width / N; const n = cases(p.id); c.drawImage(planche, n % N * s, Math.floor(n / N) * s, s, s, x, y, t, t); };
  const de = t => projets.filter(p => p.appareil === t);
  function dessinerVeilles(txt, heure, types = ORDRE) {
    for (const t of types) { const vieille = veilles[t]; veilles[t] = peindre[t](txt, heure); vieille?.dispose(); if (!appareils[t].voulu) poser(t, veilles[t]); }
  }
  const peindre = {
    tel: (txt, heure) => toile(780, 1690, (c, l, h) => {
      c.fillStyle = '#ffd23e'; c.fillRect(0, 0, l, h); c.fillStyle = '#ff6a1f'; c.beginPath(); c.arc(l * .78, h * .87, 520, 0, 7); c.fill(); c.fillStyle = '#0f6a54'; c.beginPath(); c.arc(l * .1, h * 1.02, 420, 0, 7); c.fill();
      c.fillStyle = '#17231f'; c.font = '700 40px "Instrument Sans", sans-serif'; c.fillText(heure, 90, 92);
      de('tel').forEach((p, i) => { const x = 62 + i % 4 * 174, y = 200 + Math.floor(i / 4) * 236; c.save(); c.beginPath(); c.roundRect(x, y, 134, 134, 32); c.clip(); cellule(c, p, x, y, 134); c.restore(); c.textAlign = 'center'; c.font = '600 23px "Instrument Sans", sans-serif'; c.fillStyle = '#17231f'; c.fillText(p.nom.slice(0, 13), x + 67, y + 172); c.textAlign = 'left'; });
    }),
    pc: (txt, heure) => toile(1600, 1000, (c, l, h) => {
      c.fillStyle = '#2b6f8f'; c.fillRect(0, 0, l, h); c.fillStyle = '#ffd23e'; c.beginPath(); c.arc(l * .72, h * .95, 380, 0, 7); c.fill(); c.fillStyle = '#ff6a1f'; c.fillRect(0, h * .78, l, h * .22);
      de('pc').forEach((p, i) => { const x = 40 + Math.floor(i / 5) * 160, y = 34 + i % 5 * 178; cellule(c, p, x + 20, y, 100); c.textAlign = 'center'; c.font = '600 21px "Instrument Sans", sans-serif'; c.fillStyle = '#fff'; c.fillText(p.nom, x + 70, y + 130, 150); });
      c.fillStyle = '#f1f4f2'; c.fillRect(0, h - 62, l, 62); c.fillStyle = '#2b6f8f'; for (const [x, y] of [[0, 0], [17, 0], [0, 17], [17, 17]]) c.fillRect(l / 2 - 16 + x, h - 47 + y, 15, 15);
      c.fillStyle = '#17231f'; c.font = '500 18px "Instrument Sans", sans-serif'; c.textAlign = 'right'; c.fillText(heure, l - 24, h - 36); c.fillText(new Date().toLocaleDateString(document.documentElement.lang), l - 24, h - 13);
    }),
    web: txt => toile(1200, 832, (c, l, h) => {
      c.fillStyle = '#0b2a24'; c.fillRect(0, 0, l, h); c.textAlign = 'center';
      c.fillStyle = '#ffd23e'; c.font = '900 150px Anybody, sans-serif'; c.fillText(de('web').length, l / 2, 250); c.fillStyle = '#fffdf2'; c.font = '800 74px Anybody, sans-serif'; c.fillText(txt.projetsWeb, l / 2, 350);
      de('web').forEach((p, i) => cellule(c, p, 76 + i % 10 * 106, 440 + Math.floor(i / 10) * 106, 96));
      c.fillStyle = '#00000030'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, l, 2);
    }),
  };

  // Plans de caméra. dx, dy : décalage de l'image en fraction de fenêtre, pour laisser la place au texte.
  let portrait = false, larg = 1, haute = 1;
  const plan = (o, p, l, fov, dx = 0, dy = 0, rayon = 48, c = [0, 0, 8]) => ({p: o.clone().add(V(...p)), l: o.clone().add(V(...l)), fov, dx, dy, rayon, c: o.clone().add(V(...c))});
  const O = V(0, 0, 0);
  function plans() {
    const {tel, pc, web} = POSTES;
    return portrait ? {
      ouverture: plan(O, [0, 138, 190], [0, 0, 8], 38, 0, .05, 125, [0, 0, 10]), survol: plan(O, [0, 300, 190], [0, 0, 0], 44, 0, .16, 150, [0, 0, 0]),
      telFerme: plan(tel, [5, 34, 62], [3, 3, 2], 34, 0, .16, 34), tel: plan(tel, [32, 20, 50], [1, 10, -2], 36, 0, .2, 36),
      pcFerme: plan(pc, [-2, 40, 96], [0, 9, 2], 38, 0, .16, 50), pc: plan(pc, [28, 40, 108], [4, 13, 2], 44, 0, .2, 50),
      webFerme: plan(web, [2, 44, 92], [0, 16, 0], 36, 0, .16, 48), web: plan(web, [36, 38, 104], [0, 20, 0], 42, 0, .2, 48),
    } : PAYSAGE();
  }
  const PAYSAGE = () => {
    const {tel, pc, web} = POSTES;
    return {
      ouverture: plan(O, [0, 92, 196], [0, 12, 0], 33, 0, 0, 125, [0, 0, 6]), survol: plan(O, [0, 150, 200], [0, 0, -20], 38, 0, .16, 135, [0, 0, 0]),
      telFerme: plan(tel, [10, 32, 66], [7, 4, 2], 33, .19, .06, 34, [8, 0, 8]), tel: plan(tel, [25, 16, 40], [1, 8.6, -1], 34, .09, .05, 36, [10, 0, 8]),
      pcFerme: plan(pc, [-10, 42, 112], [3, 9, 4], 33, .17, .06, 50), pc: plan(pc, [28, 34, 94], [4, 13, 2], 35, .13, .06, 52, [8, 0, 12]),
      webFerme: plan(web, [-8, 44, 112], [0, 16, 2], 33, .17, .06, 48), web: plan(web, [34, 34, 88], [0, 20, 0], 36, .13, .05, 50, [6, 0, 12]),
    };
  };
  // Chaque présentoir est posé là où il tombe bien à l'écran quand l'appareil est ouvert, et tourné vers la caméra.
  const SOL = {tel: plan(POSTES.tel, [34, 19, 52], [3, 7.6, -1], 34, .2, .13), pc: plan(POSTES.pc, [32, 40, 114], [6, 12, 2], 35, .19, .1), web: plan(POSTES.web, [42, 38, 108], [0, 19, 0], 36, .19, .1)};
  for (const [type, {l, u}] of Object.entries(PRESENTOIRS)) {
    const {g, L} = groupes[type], p = SOL[type], av = p.l.clone().sub(p.p).normalize(), dr = av.clone().cross(V(0, 1, 0)).normalize(), ht = dr.clone().cross(av), th = Math.tan(p.fov * Math.PI / 360);
    const d = av.clone().addScaledVector(dr, (2 * (u - p.dx) - 1) * th * 1.6).addScaledVector(ht, (1 - 2 * (.965 + p.dy)) * th), t = -p.p.y / d.y;
    g.position.copy(p.p).addScaledVector(d, t); g.scale.setScalar(2 * th * 1.6 * t * l / L);
    g.rotation.set(-.5, Math.atan2(p.p.x - g.position.x, p.p.z - g.position.z), 0, 'YXZ'); g.userData.sol = {p: g.position.clone(), q: g.quaternion.clone(), s: g.scale.x}; g.updateMatrixWorld(true);
  }
  pieces.forEach(placer);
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

  // Le plan de travail de chaque poste : l'appareil refermé, de face, aussi grand que possible, et son présentoir centré dessous.
  function plansDeFace() {
    flotter(0, 0);
    for (const type of ORDRE) {
      appareils[type].eclater(0); appareils[type].groupe.updateMatrixWorld(true);
      const [lE, hE] = appareils[type].ecran.userData.taille, r = lE / hE, {g, L, H, pas, col} = groupes[type], pos = POSTES[type];
      let R, c = 0;
      if (portrait) {
        const l = type === 'tel' ? Math.min(larg * .74, haute * .86 * r) : Math.min(larg * (type === 'pc' ? .93 : .8), haute * .4 * r), h = l / r, y = type === 'tel' ? 84 : Math.max(type === 'pc' ? 84 : 112, haute * .3 - h / 2);
        R = {left: larg > haute ? larg * .72 - l / 2 : (larg - l) / 2, top: larg > haute ? 64 : y, width: l, height: h};
      } else {
        // Une case mesure une fraction de la hauteur ; le présentoir ne dépasse jamais la largeur de la fenêtre.
        c = Math.min(haute * (type === 'pc' ? .108 : .098), larg * .95 / (L / pas[0]), 140);
        const bas = H / pas[0] * c + 20, haut = type === 'web' ? 92 : type === 'pc' ? 80 : 64, marge = Math.max(18, larg * .034), texte = Math.max(190, Math.min(290, larg * .215));
        const libre = haute - haut - bas - (type === 'tel' ? 26 : 34), droite = larg - Math.max(marge * .7, 58), gauche = marge + texte + (type === 'tel' ? 0 : 22);
        const h = Math.min(libre, (droite - gauche) / r), l = h * r, x = type === 'tel' ? Math.max(gauche, (larg - l) / 2) : Math.min(Math.max(gauche, (larg - l) / 2), droite - l);
        R = {left: x, top: haut + (libre - h) / 2, width: l, height: h};
      }
      const f = planFace(type, R); f.c = pos.clone().add(V(type === 'tel' ? -4 : 0, 0, 12)); f.rayon = type === 'tel' ? 36 : 52; P[type + 'Face'] = f;
      if (portrait) continue;
      const th = Math.tan(f.fov * Math.PI / 360), dz = f.p.distanceTo(f.l) * .5, u = 2 * th * dz / haute, s = c * u / pas[0], dr = V(1, 0, 0).applyQuaternion(q0), ht = V(0, 1, 0).applyQuaternion(q0), y = haute - 14;
      g.userData.face = {
        p: f.p.clone().addScaledVector(n0, -dz).addScaledVector(dr, (larg * (.5 - .5 - f.dx)) * u).addScaledVector(ht, (haute * (.5 - f.dy) - y) * u),
        q: q0.clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -.1)), s, H: H * s,
      };
    }
  }
  const montee = V(0, 0, 0);
  /** Le présentoir va de l'établi (0) au premier plan (1) ; il descend hors du cadre quand une démo s'ouvre. */
  function tendre(type, k, sortie) {
    const {g} = groupes[type], {sol, face, cle} = g.userData, n = k.toFixed(4) + sortie.toFixed(4) + (face?.s ?? 0); const fl = etat.grave * (1 - k); if (!face || n === cle && !fl) return false;
    g.userData.cle = n; g.position.lerpVectors(sol.p, face.p, k); g.position.y += Math.sin(k * Math.PI) * 4; g.quaternion.slerpQuaternions(sol.q, face.q, k); g.scale.setScalar(melange(sol.s, face.s, k));
    if (sortie) g.position.addScaledVector(montee.set(0, 1, 0).applyQuaternion(g.quaternion), -sortie * face.H * 1.5);
    if (fl) { const d = horloge / 1000, i = ORDRE.indexOf(type) * 2 + 1; g.position.y += doux(fl) * (7 + Math.sin(d * .5 + i) * 1.6); g.rotateZ(doux(fl) * (.1 * Math.sin(i * 2) + .05 * Math.sin(d * .4 + i))); g.rotateX(doux(fl) * .07 * Math.sin(d * .45 + i * 2)); }
    g.updateMatrixWorld(true); return n !== cle;
  }
  /** Sans gravité, tout l'atelier décolle ; l'appareil regardé redescend se mettre de face. */
  const volants = [[tournevis, 20], [pince, 16], [bobine, 15], [coupelle, 11], [vis, 17]].map(([o, h], i) => ({o, h, i: i + 3.3, p: o.position.clone(), r: o.rotation.clone()}));
  function flotter(ap, d) {
    ORDRE.forEach((type, i) => {
      const {groupe: o, pose} = appareils[type], a = ap * (1 - borne(etat.demonte[type] + etat.face[type] + (etat.focus?.type === type ? doux(etat.foc) : 0))), n = i * 2.3 + 1;
      o.position.copy(pose.p); o.rotation.copy(pose.r); if (!a) return;
      o.position.y += a * ([9, 7, 8][i] + 1.8 * Math.sin(d * .5 + n)); o.position.x += a * 1.4 * Math.sin(d * .34 + n * 2);
      o.rotation.x += a * (.1 * Math.sin(n * 3) + .05 * Math.sin(d * .42 + n)); o.rotation.y += a * .12 * Math.sin(d * .3 + n); o.rotation.z += a * (.11 * Math.cos(n * 2) + .05 * Math.sin(d * .37 + n * 3));
    });
    for (const {o, h, i, p, r} of volants) {
      o.position.copy(p); o.rotation.copy(r); if (!ap) continue;
      o.position.y += ap * (h + 2.4 * Math.sin(d * .55 + i * 2)); o.position.z += ap * 3 * Math.sin(d * .3 + i); o.rotation.x += ap * (.7 * Math.sin(i) + .2 * Math.sin(d * .4 + i)); o.rotation.y += ap * 1.3 * Math.sin(d * .16 + i); o.rotation.z += ap * .5 * Math.sin(d * .35 + i * 3);
    }
  }

  // État piloté de l'extérieur.
  const etat = {chemin: [{plan: 'ouverture', y: 0}], y: 0, yCible: 0, demonte: {tel: 0, pc: 0, web: 0}, face: {tel: 0, pc: 0, web: 0}, entree: 1, focus: null, foc: 0, focCible: 0, souris: [0, 0], s: [0, 0], survole: null, actif: true, sortis: new Set(), nuit: 0, nuitCible: 0, grave: 0, graveCible: 0};
  let enMarche = false, dernier = 0, eveil = 0;
  function demander(duree = 900) { eveil = Math.max(eveil, performance.now() + duree); if (!enMarche && etat.actif) { enMarche = true; dernier = performance.now(); requestAnimationFrame(image); } }

  // Qualité : si la machine peine pendant un mouvement, la définition baisse d'un cran.
  let lentes = 0, vues = 0;
  function mesurer(ms) {
    if (ms > 300) return;
    vues++; if (ms > 23) lentes++;
    if (vues < 30) return;
    const d = rendu.getPixelRatio();
    if (lentes > 20 && d > .7) { rendu.setPixelRatio(Math.max(.7, d * .82)); rendu.setSize(larg, haute, false); surDefinition?.(rendu.getPixelRatio()); }
    vues = lentes = 0;
  }

  let derive = false, moitie = false;
  function image(t) {
    // Quand seules les pièces dérivent, une image sur deux suffit.
    if (derive && t >= eveil && (moitie = !moitie)) return void requestAnimationFrame(image);
    if (t > dernier && !derive) mesurer(t - dernier);
    const dt = Math.max(0, Math.min(.05, (t - dernier) / 1000)); dernier = t;
    if (!etat.actif) { enMarche = false; return; }
    const suivre = (a, b, v) => reduit ? b : Math.abs(b - a) < 1e-4 ? b : a + (b - a) * (1 - Math.exp(-v * dt));
    etat.y = suivre(etat.y, etat.yCible, 9);
    etat.entree = Math.min(1, etat.entree + dt / 1.5);
    etat.foc = reduit ? etat.focCible : borne(etat.foc + Math.sign(etat.focCible - etat.foc) * dt / .85);
    etat.s[0] = suivre(etat.s[0], etat.souris[0], 4); etat.s[1] = suivre(etat.s[1], etat.souris[1], 4);

    // Position sur le chemin
    const C = etat.chemin; let i = 0;
    while (i < C.length - 2 && etat.y >= C[i + 1].y) i++;
    const A = C[i], B = C[Math.min(i + 1, C.length - 1)];
    let k = B.y > A.y ? borne((etat.y - A.y) / (B.y - A.y)) : 0;
    if (reduit) k = Math.round(k);
    k = doux(k);
    entre(P[A.plan], P[B.plan], k, courant);
    for (const type of ['tel', 'pc', 'web']) { etat.demonte[type] = melange(A.ouvert === type ? 1 : 0, B.ouvert === type ? 1 : 0, k); etat.face[type] = melange(A.face === type ? 1 : 0, B.face === type ? 1 : 0, k); }
    const f = doux(etat.foc), type = etat.focus?.type;
    let change = false;
    for (const t2 of ['tel', 'pc', 'web']) change = appareils[t2].eclater(etat.demonte[t2] * (type === t2 ? 1 - f : 1)) || change;
    if (!reduit) for (const h of appareils.pc.helices) h.rotation.z -= dt * 7 * etat.demonte.pc * 1.4;
    const morse = Math.floor(t / 240);
    appareils.pc.leds.forEach((l, j) => l.material.emissiveIntensity = reduit ? 1.4 : (morse + j) % 3 ? .1 : 2.6);

    horloge = reduit ? 0 : t; const vole = etat.grave !== etat.graveCible; if (vole) { etat.grave = reduit ? etat.graveCible : borne(etat.grave + Math.sign(etat.graveCible - etat.grave) * dt / 1.6); change = true; }
    const ap = doux(etat.grave); if (ap || vole) flotter(ap, horloge / 1000);
    if (!portrait) for (const p of pieces) {
      p.cible = etat.survole === p.projet.id && !etat.focus ? 1 : 0;
      const but2 = etat.sortis.has(p.projet.id) ? 1 : 0, vol = reduit ? but2 : p.vol === but2 ? but2 : borne(p.vol + Math.sign(but2 - p.vol) * dt * 2.1);
      if (ap && p.leve === p.cible && p.vol === vol && p.grave === ap) { if (etat.face[p.type] > .01 || etat.y < haute) placer(p); } else if (p.leve !== p.cible || p.vol !== vol || p.grave !== ap) { p.leve = reduit ? p.cible : borne(p.leve + Math.sign(p.cible - p.leve) * dt * 8); p.vol = vol; p.grave = ap; placer(p); demander(300); change = true; }
    }
    if (!portrait) for (const t2 of ORDRE) change = tendre(t2, doux(type === t2 ? Math.max(etat.face[t2], f) : etat.face[t2]), t2 === type ? borne(f * 2.4 - 1.1) : 0) || change;
    const vif = decor.animer(t, dt, etat.nuit, reduit, ap) || ap > 0;
    if (etat.nuit !== etat.nuitCible) { etat.nuit = reduit ? etat.nuitCible : borne(etat.nuit + Math.sign(etat.nuitCible - etat.nuit) * dt * 3.5); demander(200); }
    lampe.intensity = 3.3 * (1 - .9 * etat.nuit); ciel.intensity = 1.1 - .6 * etat.nuit; for (const m of metaux) m.color.copy(m.userData.jour).multiplyScalar(1 - .72 * etat.nuit); scene.fog.color.copy(teinteJour).lerp(teinteNuit, etat.nuit); scene.background.copy(scene.fog.color);
    // Entrée : les lettres tombent et se posent, une à une.
    if (nomActif && (etat.entree < 1 || sauts.size || ap && etat.y < haute * 1.6 || nomSale)) {
      change ||= etat.entree < 1 || sauts.size > 0 || vole || !ap; nomSale = etat.entree < 1 || sauts.size > 0;
      for (const rang of nomActif.children) for (const m of rang.children) {
        const e = borne((etat.entree * 1.7 - m.userData.retard) / .7), z = 1 - e, j = sauts.has(m) ? borne((t - sauts.get(m)) / 800) : 0; if (j >= 1) sauts.delete(m);
        const d = horloge / 1000, w = m.position.x; m.position.z = z * z * 46 + Math.sin(j * Math.PI) * (reduit ? 0 : 16) + ap * (19 + 11 * Math.sin(w) + 2.4 * Math.sin(d * .8 + w)); m.rotation.x = z * z * .5 + ap * (.5 * Math.sin(w * 3) + .16 * Math.sin(d * .6 + w)); m.rotation.y = ap * .34 * Math.sin(d * .5 + w * 2);
      }
    }

    if (f && etat.focus) { scene.updateMatrixWorld(); entre(courant, planFace(type, etat.focus.rect), f, courant); }
    for (const t2 of ORDRE) if (appareils[t2].verre) appareils[t2].verre.material.opacity = .13 * (1 - Math.max(etat.face[t2], type === t2 ? f : 0));
    camera.fov = courant.fov; camera.aspect = larg / haute;
    camera.position.copy(courant.p);
    const pa = (1 - f) * (reduit ? 0 : 1 - Math.max(.9 * Math.max(...Object.values(etat.demonte)), ...Object.values(etat.face))), dist = courant.p.distanceTo(courant.l);
    camera.position.x += etat.s[0] * dist * .035 * pa; camera.position.y -= etat.s[1] * dist * .022 * pa;
    camera.up.set(0, 1, 0); camera.lookAt(courant.l);
    if (f > .999) camera.quaternion.copy(q0);
    camera.setViewOffset(larg, haute, -courant.dx * larg, courant.dy * haute, larg, haute);
    const deFace = ORDRE.find(t2 => etat.face[t2] === 1 && (!portrait || larg >= 600 || t2 === 'tel')) || null;
    percer(etat.surFace?.(deFace, deFace && cadreEcran(deFace)) ?? null);
    lampe.target.position.copy(courant.c ?? courant.l); lampe.target.position.y = 4;
    const rayonLampe = melange(courant.rayon ?? 60, type === 'tel' ? 34 : 46, etat.focus ? f : 0), haut2 = rayonLampe * 2.6 + 40;
    lampe.position.copy(lampe.target.position).add(V(-haut2 * .42, haut2, haut2 * .34));
    lampe.angle = Math.atan(rayonLampe * 1.25 / (haut2 * 1.13));
    // Les ombres ne sont recalculées que si quelque chose a bougé, une image sur deux pendant un mouvement.
    const depl = Math.abs(lampe.target.position.x - ombre.x) + Math.abs(lampe.target.position.z - ombre.z) + Math.abs(rayonLampe - ombre.y);
    // Une dérive lente se contente d'ombres rafraîchies dix fois par seconde.
    sale = sale || change || depl > .02; if (ap && ++lent % 3 === 0) rendu.shadowMap.needsUpdate = true;
    if (sale && (++pair % 2 || !enMarche)) { rendu.shadowMap.needsUpdate = true; ombre.set(lampe.target.position.x, rayonLampe, lampe.target.position.z); sale = change; }
    rendu.render(scene, camera);
    etat.apresImage?.(t);

    const bouge = sale || sauts.size || Math.abs(etat.y - etat.yCible) > .2 || etat.entree < 1 || (etat.foc !== etat.focCible) || Math.abs(etat.s[0] - etat.souris[0]) + Math.abs(etat.s[1] - etat.souris[1]) > .002;
    if (etat.foc === etat.focCible) etat.finFocus?.();
    derive = vif && !bouge && t >= eveil;
    if (bouge || vif || t < eveil) requestAnimationFrame(image); else enMarche = false;
  }

  let nomActif, nomSale = true, sale = true, pair = 0, lent = 0;
  const sauts = new Map(), ombre = V(0, 0, 0), teinteJour = new THREE.Color(FOND), teinteNuit = new THREE.Color('#050d16');
  function dimensionner() {
    larg = innerWidth; haute = canvas.clientHeight || innerHeight; portrait = larg / haute < .85 || larg <= 820;
    rendu.setSize(larg, haute, false); P = plans();
    for (const g of nom.children) g.visible = false;
    nomActif = composer(portrait ? 'etroit' : 'large'); nomActif.visible = true;
    // Le nom et les trois appareils tiennent dans la largeur, quel que soit le format.
    if (!portrait) for (const n in P) P[n].fov = borne(P[n].fov * Math.max(1, 1.6 / (larg / haute)), 30, 52);
    plansDeFace(); zones();
    for (const {g} of Object.values(groupes)) { g.visible = !portrait; g.userData.cle = ''; }
    decor.cadrer(portrait);
    sale = nomSale = true;
    demander();
  }

  /** Le rectangle de la dalle à l'écran, quand l'appareil est exactement de face. */
  const coinA = V(0, 0, 0), coinB = V(0, 0, 0);
  function cadreEcran(type) {
    const e = appareils[type].ecran, [l, h] = e.userData.taille; e.updateWorldMatrix(true, false); camera.updateMatrixWorld();
    coinA.set(-l / 2, h / 2, 0).applyMatrix4(e.matrixWorld).project(camera); coinB.set(l / 2, -h / 2, 0).applyMatrix4(e.matrixWorld).project(camera);
    return {left: (coinA.x + 1) / 2 * larg, top: (1 - coinA.y) / 2 * haute, width: (coinB.x - coinA.x) / 2 * larg, height: (coinA.y - coinB.y) / 2 * haute};
  }

  // Ce qui est visé. Les cases du présentoir sont fixes et jointives ; la pièce déjà levée est testée d'abord, à sa taille réelle.
  const rayon = new THREE.Raycaster(), pt = new THREE.Vector2(), rL = new THREE.Ray(), inv = new THREE.Matrix4(), coup = V(0, 0, 0), plat = new THREE.Plane(V(0, 0, 1), 0);
  function lancerRayon(x, y) { pt.set(x / larg * 2 - 1, 1 - y / haute * 2); camera.updateMatrixWorld(); rayon.setFromCamera(pt, camera); }
  function toucher(type, z) { const {g} = groupes[type]; rL.copy(rayon.ray).applyMatrix4(inv.copy(g.matrixWorld).invert()); plat.constant = -z; return rL.intersectPlane(plat, coup); }
  function viser(x, y) {
    const type = !portrait && ORDRE.find(t => etat.face[t] > .5); if (!type) return null;
    lancerRayon(x, y);
    const a = etat.survole && parId.get(etat.survole);
    if (etat.grave) {
      // Les pièces flottent : on vise leur place du moment, la plus proche d'abord, avec un peu de marge.
      let mieux = null, loin = 1e9;
      for (const p of pieces) {
        if (p.type !== type || p.vol > .3) continue;
        p.corps.getMatrixAt(p.i, M4); inv.multiplyMatrices(p.groupe.matrixWorld, M4); const ech = inv.getMaxScaleOnAxis(); rL.copy(rayon.ray).applyMatrix4(inv.invert()); plat.constant = -p.f.avant;
        if (!rL.intersectPlane(plat, coup) || Math.abs(coup.x) > p.f.t[0] * .56 || Math.abs(coup.y) > p.f.t[1] * .56) continue;
        const d = coup.distanceTo(rL.origin) * ech * (p === a ? .8 : 1); if (d < loin) { loin = d; mieux = p; }
      }
      return mieux?.projet.id ?? null;
    }
    if (a && a.type === type && !etat.sortis.has(a.projet.id) && toucher(type, a.home.z + 1.1 + a.f.avant) && Math.abs(coup.x - a.home.x) < a.f.t[0] * .6 && Math.abs(coup.y - a.home.y) < a.f.t[1] * .6) return a.projet.id;
    {
      const {H, pas, col, liste} = groupes[type]; if (!toucher(type, .4)) return null;
      const c = Math.floor(coup.x / pas[0] + col / 2), r = Math.floor((H - .45 - coup.y) / pas[1]), i = r * col + c;
      if (c >= 0 && c < col && r >= 0 && i < liste.length && !etat.sortis.has(liste[i].id)) return liste[i].id;
    }
    return null;
  }
  // Vus de loin, un appareil et son présentoir ne font qu'une cible : elle mène à sa section.
  const cibles = [];
  function zones() {
    cibles.length = 0;
    for (const type of ORDRE) for (const o of [appareils[type].groupe, groupes[type].g]) {
      if (portrait && o === groupes[type].g) continue;
      const b = new THREE.Box3(); if (o === groupes[type].g) { const {L, H, g} = groupes[type], {sol} = g.userData; b.set(V(-L / 2, 0, -1), V(L / 2, H, 1)).applyMatrix4(new THREE.Matrix4().compose(sol.p, sol.q, V(sol.s, sol.s, sol.s))); } else b.setFromObject(o);
      const t = b.getSize(V(0, 0, 0)), m = new THREE.Mesh(new THREE.BoxGeometry(t.x, t.y, t.z)); b.getCenter(m.position); m.updateMatrixWorld(); m.userData = {nom: 'appareil', type, haut: V(m.position.x, b.max.y, m.position.z), premier: o === appareils[type].groupe}; cibles.push(m);
    }
  }
  const deLoin = () => ORDRE.every(t => etat.face[t] < .01 && etat.demonte[t] < .01);
  /** Où poser l'étiquette de chaque appareil dans la vue d'ensemble. */
  function reperes() {
    return cibles.filter(m => m.userData.premier).map(({userData: {type, haut: h}}) => { const v = coinA.copy(h); v.y += appareils[type].groupe.position.y - appareils[type].pose.p.y; v.project(camera); return {type, x: (v.x + 1) / 2 * larg, y: (1 - v.y) / 2 * haute}; });
  }
  /** Les surprises : un objet du décor ou une lettre du nom ; et, de loin, les appareils. */
  function fouiller(x, y) {
    lancerRayon(x, y);
    const l = nomActif && rayon.intersectObject(nomActif, true)[0]; if (l) return {nom: 'lettres', objet: l.object};
    const [z] = rayon.intersectObjects(deLoin() ? [...decor.zones, ...cibles] : decor.zones, false); return z ? {nom: z.object.userData.nom, type: z.object.userData.type} : null;
  }
  /** Une vague sur les lettres, à l'arrivée de la 3D. */
  function saluer() { if (reduit) return; let i = 0; const t = performance.now() + 250; for (const rang of nomActif.children) for (const m of rang.children) sauts.set(m, t + i++ * 55); demander(1800); }
  function jouer({nom, objet}) {
    const t = performance.now();
    if (nom === 'lettres') sauts.set(objet, t); else if (nom === 'lampe' || nom === 'neon') etat.nuitCible = etat.nuitCible ? 0 : 1; else if (nom === 'code') etat.graveCible = objet ?? 1; else decor.jouer(nom, t);
    demander(nom === 'imprimante' ? 4600 : 1700);
  }
  /** Cadre à l'écran de la pièce : haut, bas et milieu. */
  function cadreDe(id) {
    const p = parId.get(id); if (!p || portrait) return null;
    if (etat.grave) {
      p.corps.getMatrixAt(p.i, M4); const c = V(0, 0, p.f.avant).applyMatrix4(M4), h = p.f.t[1] * .57, [a, b] = [1, -1].map(s => c.clone().add(V(0, s * h, 0)).applyMatrix4(p.groupe.matrixWorld).project(camera)), haut = (1 - a.y) / 2 * haute;
      return {x: (a.x + b.x + 2) / 4 * larg, haut, bas: (1 - b.y) / 2 * haute, meuble: haut};
    }
    const {H} = groupes[p.type], m = V(0, H + .6, 0).applyMatrix4(p.groupe.matrixWorld).project(camera), a = V(p.home.x, p.home.y + p.f.t[1] * .57, p.home.z + 1.4).applyMatrix4(p.groupe.matrixWorld).project(camera), b = V(p.home.x, p.home.y - p.f.t[1] * .57, p.home.z + 1.4).applyMatrix4(p.groupe.matrixWorld).project(camera);
    return {x: (a.x + 1) / 2 * larg, haut: (1 - a.y) / 2 * haute, bas: (1 - b.y) / 2 * haute, meuble: (1 - m.y) / 2 * haute};
  }

  async function preparer() {
    dimensionner(); etat.actif = false;
    await rendu.compileAsync(scene, camera);
    // Première image complète, hors champ compris : textures et ombres sont envoyées maintenant plutôt qu'en plein défilement.
    const coupes = []; scene.traverse(o => { if (o.frustumCulled) { coupes.push(o); o.frustumCulled = false; } });
    etat.actif = true; rendu.shadowMap.needsUpdate = true; dernier = performance.now(); image(dernier);
    for (const o of coupes) o.frustumCulled = true;
  }

  return {
    preparer, etat, demander, dimensionner, viser, montrer, dessinerVeilles, reperes, deLoin, appareils, rendu, camera, scene, fouiller, jouer, saluer, cadreDe, pieces,
    ecrireTitre: t => { appareils.web.ecrireTitre(t); demander(); },
    survoler(id) { if (etat.survole !== id) { etat.survole = id; demander(700); } },
    defiler(y, sec) { etat.yCible = y; if (sec) etat.y = y; demander(); },
    pointer(x, y) { etat.souris = [x, y]; demander(400); },
    sortir(ids) { etat.sortis = new Set(ids); demander(); },
    plonger(type, rect, fin) { etat.focus = {type, rect}; etat.focCible = 1; etat.finFocus = () => { etat.finFocus = null; fin?.(); }; demander(1500); },
    recadrer(rect) { if (etat.focus) { etat.focus.rect = rect; demander(); } },
    remonter(fin) { etat.focCible = 0; etat.finFocus = () => { etat.finFocus = null; etat.focus = null; fin?.(); }; demander(1500); },
    activer(v) { if (etat.actif !== v) { etat.actif = v; if (v) demander(); } },
  };
}
