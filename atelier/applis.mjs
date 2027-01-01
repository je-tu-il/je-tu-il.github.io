// Recopie la version web des applications mobiles dans projects/apps/<nom>/.
// Usage : node atelier/applis.mjs <dossier contenant les dépôts> [Nom ...]
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const [source, ...noms] = process.argv.slice(2);
const TOUTES = ['SplitTrip', 'FocusDopamine', 'SleepDrift', 'DoseGuard', 'CalcProUnit', 'CleanSwipe', 'MacroSnap', 'FactureFlash', 'SubRadar', 'QuitPuff'];
for (const nom of noms.length ? noms : TOUTES) {
  const bas = nom.toLowerCase(), de = `${source}/${nom}/`, vers = `projects/apps/${bas}/`; mkdirSync(vers, {recursive: true});
  for (const f of ['index.html', 'style.css', 'app.js', 'core.js', 'monetization.js']) {
    let t = readFileSync(de + f, 'utf8');
    if (f === 'index.html') t = t.replaceAll(/(?:\.\/)?app-icon\.png/g, `../../../assets/app-icons/${bas}.png`).replace(/<head>/i, '<head>\n<meta name="robots" content="noindex">\n<script src="../demo.js"></script>');
    // L'accueil en trois cartes est passé, et la langue suit le portfolio.
    else t = t.replace(/^(\s*)(onboarded|onboardingDone): false,/gm, '$1$2: true,').replace(/^(\s*)lang: 'fr',$/gm, "$1lang: /^fr/i.test(navigator.language) ? 'fr' : 'en',").replaceAll('app-icon.png', `../../../assets/app-icons/${bas}.png`);
    writeFileSync(vers + f, t);
  }
  console.log(nom);
}
