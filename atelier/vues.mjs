// Images de repli (sans WebGL) et image de partage. Usage : node atelier/vues.mjs   (serveur sur 127.0.0.1:4321)
import {writeFileSync} from 'node:fs';
import {lancer, attendre} from './cdp.mjs';
const nav = await lancer(), base = 'http://127.0.0.1:4321/index.html?lang=fr';
let page = await nav.page(1200, 800);
await page.aller(base, 5000);
await page.js("document.head.insertAdjacentHTML('beforeend','<style>.barre,.poste-texte,.poste-scene::before,#reperes,#gravite{display:none!important}</style>')");
await attendre(9000);
for (const [nom, id] of [['tel', 'telephone'], ['pc', 'ordinateur'], ['web', 'borne']]) {
  await page.js(`(()=>{const s=document.getElementById('${id}');scrollTo({top:s.offsetTop+(s.offsetHeight-innerHeight)*.75,behavior:'instant'})})()`);
  await attendre(2500);
  writeFileSync(`assets/atelier/vue-${nom}.webp`, await page.image('webp', 82));
}
await page.fermer();
for (const [nom, l, h, mobile] of [['ouverture', 1600, 1000, false], ['ouverture-haute', 430, 932, true]]) {
  page = await nav.page(l, h, {mobile, reduit: true}); if (mobile) await page.taille(l, h, true, 2);
  await page.aller(base, 12000);
  await page.js("document.head.insertAdjacentHTML('beforeend','<style>.barre,.ouverture-texte,.ouverture::after,#reperes,#gravite{display:none!important}</style>')");
  await attendre(900);
  writeFileSync(`assets/atelier/${nom}.webp`, await page.image('webp', 80));
  await page.fermer();
}
page = await nav.page(1200, 630, {reduit: true});
await page.aller(base, 12000);
await page.js("document.head.insertAdjacentHTML('beforeend','<style>.barre{display:none!important}.ouverture-texte a,#reperes,#gravite{display:none!important}</style>')");
await attendre(800);
writeFileSync('og-image.png', await page.image('png'));
await nav.fin(); process.exit(0);
