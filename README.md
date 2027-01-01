# Portfolio de Jules Reymond

Le site publié sur [je-tu-il.github.io](https://je-tu-il.github.io) : 71 projets à essayer sans quitter la page.

![Le plan de travail en 3D](og-image.png)

Un plan de travail en 3D porte trois appareils qui se démontent au défilement : un iPhone, un PC et une borne d'arcade. Chaque projet est une pièce rangée sur le présentoir de son appareil. Un clic lance la démo dans l'appareil lui-même, sans changer de page.

| Téléphone | Ordinateur | Borne |
|---|---|---|
| ![](assets/atelier/vue-tel.webp) | ![](assets/atelier/vue-pc.webp) | ![](assets/atelier/vue-web.webp) |

- Français et anglais, selon la langue du navigateur ou `?lang=fr` / `?lang=en`.
- Les appareils vivent : le téléphone est à l'heure, ses icônes se lancent, le PC ouvre plusieurs fenêtres à la fois.
- Six surprises cachées dans l'atelier ; la dernière débloque un interrupteur de gravité.
- Recherche (`/` ou `Ctrl+K`) et filtres par catégorie.
- Lien direct vers une démo : `?projet=<identifiant>`.
- Sans WebGL, la page simple garde toutes les démos. `?sans3d` force cet affichage.
- Navigation au clavier et réglage système « réduire les animations » pris en charge.

## Lancer le site

Double-cliquer sur `Lancer_Projet.bat` (Python requis pour la scène 3D), ou :

```sh
python -m http.server 4321 --bind 127.0.0.1
```

## Où se trouve quoi

| Chemin | Contenu |
|---|---|
| `index.html`, `main.js` | Page et catalogue (recherche, filtres) |
| `atelier/src/` | Scène 3D, appareils, ouverture des démos |
| `assets/atelier/` | Fichiers construits, styles et images de l'atelier |
| `data/projects.json`, `.js` | Projets publics |
| `data/vitrine.js` | Nom court, appareil, phrase et démo de chaque projet |
| `data/planche.js` | Ordre des étiquettes dans `assets/atelier/planche.webp`, écrit par `atelier/captures.mjs` |
| `projects/demos/` | Démos reconstituées pour les applications qui ne tournent pas dans un navigateur |
| `projects/apps/` | Version web des applications mobiles, recopiée par `atelier/applis.mjs` |
| `projects/<nom>/` | Démos web des autres projets |

Les démos reconstituées utilisent des données fictives : aucun réseau scanné, aucun serveur contacté.

## Modifier

```sh
npm install          # three et esbuild
npm run construire   # atelier/src → assets/atelier/app.js
node --test tests/core.test.js tests/portfolio-enhancements.test.js
```

Pour ajouter un projet : une entrée dans `data/projects.json` et `data/projects.js`, une ligne dans `data/vitrine.js`, puis `node atelier/captures.mjs` (serveur lancé sur le port 4321) pour sa capture et son étiquette.
