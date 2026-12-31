"""Recopie dans projects/ la version actuelle des projets web qui ont évolué dans leur dépôt, puis adapte les chemins.
Usage : PYTHONIOENCODING=utf8 python atelier/rafraichir-demos.py"""
import re, shutil
from pathlib import Path
SITE = Path(__file__).resolve().parent.parent
PERSO = SITE.parent.parent
RETOUR = '  <script defer src="../../assets/portfolio-back.js?v=atelier-2" data-native-theme></script>\n'
COPIES = {
    'vochlea-like-demo': ('07_FINIT/Vochlea_Like_Demo', ['index.html']),
    'laps': ('07_FINIT/Laps', ['index.html', 'visualizer.html', 'app-icon.png']),
    'dicechess': ('07_FINIT/DiceChess/dist', None),
    'cv-module': ('03_WEB_ET_JEUX/CvModule/dist', None),
    'game-db': ('03_WEB_ET_JEUX/Game-DB', ['index.html', 'styles.css', 'catalog.js', 'app-icon.png', 'mega_boardgame_db_sample.json']),
    'lostcall': ('02_APPLICATIONS_MOBILES/LostCall', ['index.html', 'style.css', 'app.js', 'core.js', 'app-icon.png']),
}
for nom, (source, fichiers) in COPIES.items():
    src, dst = PERSO / source, SITE / 'projects' / nom
    shutil.rmtree(dst); dst.mkdir()
    if fichiers is None: shutil.copytree(src, dst, dirs_exist_ok=True)
    else:
        for f in fichiers: shutil.copy2(src / f, dst / f)
    for page in dst.glob('*.html'):
        t = page.read_text('utf8')
        if 'portfolio-back.js' not in t: t = t.replace('</head>', RETOUR + '</head>', 1)
        page.write_text(t, 'utf8', newline='\n')
def sub(chemin, avant, apres):
    for f in (SITE / 'projects').glob(chemin):
        t = f.read_text('utf8')
        if avant in t: f.write_text(t.replace(avant, apres), 'utf8', newline='\n'); return
    raise SystemExit(f'introuvable : {chemin} {avant!r}')
sub('dicechess/assets/*.js', '`/pieces/${', '`./pieces/${')
sub('laps/index.html', 'const pulse = (t * (1 + i * 0.15)) % 1;', 'const pulse = Math.abs(t * (1 + i * 0.15)) % 1;')
# DiceChess sait jouer à deux sur le même écran (mode « local »), mais son menu ne le propose pas : on ajoute l'entrée.
HOTE = '(0,Q.jsxs)(`button`,{type:`button`,className:`mode-card ${n===`online_host`?`hovered`:``}`'
LOCAL = '(0,Q.jsx)(`button`,{type:`button`,className:`mode-card`,onClick:()=>{e(`local`);_S.getState().rollDie(Math.floor(Math.random()*6))},children:(0,Q.jsxs)(`div`,{className:`mode-info`,children:[(0,Q.jsx)(`h2`,{className:`mode-name`,children:`Same screen`}),(0,Q.jsx)(`p`,{className:`mode-desc`,children:`Play both sides here, no connection needed`})]})}),'
sub('dicechess/assets/*.js', HOTE, LOCAL + HOTE)
sub('game-db/index.html', '</head>', '<style>@media(max-width:700px){body{overflow-x:clip}main *{min-width:0}input[type=file]{max-width:100%}}</style>\n</head>')
print('ok')
