// Photographie chaque démo dans son format, puis compose la planche d'étiquettes.
// Usage : node atelier/captures.mjs [mot de l'identifiant ...]   (serveur sur 127.0.0.1:4321)
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {lancer, attendre} from './cdp.mjs';
const w = {}; new Function('window', readFileSync('data/vitrine.js', 'utf8') + readFileSync('data/projects.js', 'utf8'))(w);
const filtres = process.argv.slice(2), base = 'http://127.0.0.1:4321/';
const nav = await lancer(), FORMATS = {tel: [390, 844], pc: [1040, 650], web: [1040, 720]};
const scripts = JSON.parse(readFileSync('atelier/mises-en-scene.json', 'utf8'));
for (const p of w.PROJECTS_DATA) {
  const v = w.VITRINE[p.id], sortie = `assets/captures/${p.id}.webp`;
  if (filtres.length ? !filtres.some(f => p.id.includes(f)) : existsSync(sortie)) continue;
  const page = await nav.page(...FORMATS[v.appareil], {mobile: v.appareil === 'tel'});
  const url = v.demo || p.runnableUrl;
  await page.aller(/^https?:/.test(url) ? url : base + url, 3600);
  if (scripts[p.id]) { await page.js(scripts[p.id]); await attendre(1600); }
  writeFileSync(sortie, await page.image('webp', 80));
  console.log(v.nom, page.erreurs.slice(0, 3).join(' | '));
  await page.fermer();
}
const page = await nav.page(2304, 2304);
await page.aller(base + 'atelier/planche.html', 3500);
writeFileSync('assets/atelier/planche.webp', await page.image('webp', 84, {x: 0, y: 0, width: 2304, height: 2304}));
// L'ordre des cases voyage avec l'image : retirer un projet ne décale plus les autres étiquettes.
writeFileSync('data/planche.js', 'window.PLANCHE = ' + JSON.stringify(await page.js('ORDRE'), null, 1) + ';\n');
await nav.fin(); process.exit(0);
