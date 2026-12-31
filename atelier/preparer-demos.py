"""Adapte à la démo hébergée les interfaces copiées depuis leurs dépôts (à relancer après une nouvelle copie)."""
import json, re
from pathlib import Path
import qrcode
P = Path(__file__).parent.parent / 'projects'
def sub(f, *rs):
    p = P / f; s = p.read_text('utf8')
    for a, b in rs:
        if a in s: s = s.replace(a, b)
        elif b and b in s: pass
        else: print('absent', f, a[:60])
    p.write_text(s, 'utf8', newline='\n')
q = qrcode.QRCode(border=2); q.add_data('https://je-tu-il.github.io/'); q.make(); m = q.get_matrix(); n = len(m)
chemin = ''.join(f'M{x} {y}h1v1h-1z' for y, l in enumerate(m) for x, v in enumerate(l) if v)
sub('windrop/demo-local.js', ("'QR_ICI'", f"'<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {n} {n}\"><rect width=\"{n}\" height=\"{n}\" fill=\"#fff\"/><path d=\"{chemin}\"/></svg>'"))
sub('mp3-studio/demo-local.js', ("b.mode === 'artist' ? a : b.mode === 'album' ? l : b.mode === 'genre' ? propre(t.genre) || 'Sans genre' :", "b.mode === 'genre-artist' ? `${propre(t.genre) || 'Sans genre'}/${a}` : b.mode === 'year-album' ? `${propre(t.year) || 'Sans année'}/${l}` :"), ("=== 'skip'", "=== 'ignore'"))
s = (P / 'nogpt/app.js').read_text('utf8')
s = re.sub(r'\nif \("serviceWorker" in navigator.*', '', s)
if 'EXEMPLE' not in s:
    s = s.replace('\nrefresh();', '''
// Démo : un texte d'exemple rempli de tics, pour voir l'outil travailler tout de suite.
const EXEMPLE = "Dans un monde en constante évolution, il est important de souligner que le vélo joue un rôle crucial dans la mobilité urbaine. De plus, il offre une multitude d'avantages indéniables pour la santé et l'environnement. Par ailleurs, il convient de noter que les infrastructures cyclables se développent rapidement. En outre, elles permettent de plonger au cœur d'une ville plus apaisée — et plus humaine. En conclusion, le vélo s'impose comme une solution incontournable. N'hésitez pas à me demander si vous souhaitez approfondir un point.";
box.value = EXEMPLE;
refresh();''')
(P / 'nogpt/app.js').write_text(s, 'utf8', newline='\n')
sub('nogpt/index.html', ('<link rel="manifest" href="manifest.webmanifest">\n', ''))
s = (P / 'urbex/index.html').read_text('utf8')
s = s.replace("if (window.location.protocol.startsWith('http')) {", "if (false) { // démo hébergée : les lieux embarqués suffisent").replace('<a href="/api/export/gpx" download', '<a href="#" id="gpx" download="urbex_grand_est.gpx"')
s = re.sub(r"await fetch\(`/api/spots/\$\{selectedSpot\.id\}/review`, \{.*?\}\);\n", '', s, flags=re.S)
s = s.replace('triggerGeolocation(true);', "/* pas de demande de position sans clic */")
if "getElementById('gpx')" not in s:
    s = s.replace('</body>', '''<script>
document.getElementById('gpx').addEventListener('click', function () {
  const x = s => String(s).replace(/[<>&"]/g, c => '&#' + c.charCodeAt() + ';');
  const pts = window.URBEX_SPOTS_DATA.map(s => { const c = s.coordinates || s, la = c.lat ?? c.latitude, lo = c.lng ?? c.lon ?? c.longitude; return `<wpt lat="${la}" lon="${lo}"><name>${x(s.name)}</name></wpt>`; }).join('');
  this.href = URL.createObjectURL(new Blob([`<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Atlas Urbex" xmlns="http://www.topografix.com/GPX/1/1">${pts}</gpx>`], {type: 'application/gpx+xml'}));
});
</script>
</body>''')
(P / 'urbex/index.html').write_text(s, 'utf8', newline='\n')
# OptiContrat : aucun document n'est envoyé ; l'analyse affichée est celle des exemples fournis par l'application.
sub('opticontrat/index.html', ("const apiUrl = `https://", "throw new Error('Analyse d’exemple');\n                const apiUrl = `https://"))
# YggDex : mêmes écrans, avec un catalogue de contenus libres.
t = lambda i, nom, pc, cat, octets, h='', img='': {'id': i, 'name': nom, 'category_id': pc, 'parent_category_id': pc, 'category_name': cat, 'parent_category_name': cat, 'size': octets, 'size_formatted': f'{octets/1e9:.2f} Go' if octets > 1e9 else f'{octets/1e6:.0f} Mo', 'date_formatted': '', 'hash_info': h, 'magnet': f'magnet:?xt=urn:btih:{h}&dn={nom.replace(" ", "+")}' if h else '', 'seed': 0, 'leech': 0, 'image_url': img, 'torrent_url': ''}
W = 'https://upload.wikimedia.org/wikipedia/commons/thumb/'
L = [t(1, 'Big Buck Bunny 2008 1080p | Blender', 2145, 'Film', 276e6, 'dd8255ecdc7ca55fb0bbf81323d87062db1f6d1c'), t(2, 'Sintel 2010 720p | Blender', 2145, 'Film', 129e6, '08ada5a7a6183aae1e09d831df6748d566095a10'), t(3, 'Tears of Steel 2012 1080p | Blender', 2145, 'Film', 571e6, '209c8226b299b308beaf2b9cd3fb49212dbd13ec'), t(4, 'Cosmos Laundromat 2015 1080p | Blender', 2145, 'Film', 220e6, 'c9e15763f722f23e98a29decdfae341b98d53056'),
 t(5, 'La Nuit des morts-vivants 1968 | domaine public', 2145, 'Film', 1.4e9), t(6, 'Le Voyage dans la Lune 1902 | domaine public', 2145, 'Film', 310e6), t(7, 'Le Mécano de la General 1926 | domaine public', 2145, 'Film', 980e6),
 t(8, '0 A.D. | jeu libre', 2142, 'Jeu', 1.3e9), t(9, 'SuperTuxKart | jeu libre', 2142, 'Jeu', 720e6), t(10, 'The Battle for Wesnoth | jeu libre', 2142, 'Jeu', 640e6), t(11, 'Xonotic | jeu libre', 2142, 'Jeu', 1.2e9),
 t(12, 'Vingt mille lieues sous les mers - Jules Verne | domaine public', 2140, 'eBook', 3e6), t(13, 'Les Misérables - Victor Hugo | domaine public', 2140, 'eBook', 6e6), t(14, 'Les Fleurs du mal - Baudelaire | domaine public', 2140, 'eBook', 1e6),
 t(15, 'Open Goldberg Variations - Kimiko Ishizaka | CC0', 2139, 'Musique', 480e6), t(16, 'Musopen Chopin | domaine public', 2139, 'Musique', 1.9e9),
 t(17, 'Debian netinst amd64 | logiciel libre', 2144, 'Linux', 660e6), t(18, 'Ubuntu Desktop amd64 | logiciel libre', 2144, 'Linux', 5.9e9), t(19, 'LibreOffice | logiciel libre', 2144, 'Windows', 350e6), t(20, 'Blender | logiciel libre', 2144, 'Windows', 390e6), t(21, 'GIMP | logiciel libre', 2144, 'Windows', 330e6)]
(P / 'yggdex/demo_torrents.json').write_text(json.dumps(L, ensure_ascii=False), 'utf8')
s = (P / 'yggdex/index.html').read_text('utf8')
s = s.replace("const res = await fetch(`${localApiUrl}/api/stats`, { signal: controller.signal });", "throw new Error('démo');").replace('1 400 Top Torrents', '21 contenus libres').replace('1 400 Torrents', '21 contenus libres').replace('une sélection de 1 400 torrents populaires', '21 films, livres, jeux et logiciels libres')
s = s.replace('Ce site GitHub Pages est un catalogue web vitrine.', 'Cette démo ne contient que des œuvres libres ou du domaine public.').replace('href="studio.html"', 'href="../torrent-studio/index.html"').replace('href="studio.html?', 'href="../torrent-studio/index.html?').replace('`studio.html?', '`../torrent-studio/index.html?')
(P / 'yggdex/index.html').write_text(s, 'utf8', newline='\n')
