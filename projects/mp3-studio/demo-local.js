/* Démo : remplace le serveur Node local par un dossier en mémoire. Les règles de nettoyage et de renommage restent celles de l'application. */
(() => {
  const pochette = (a, b, n) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="${a}"/>${Array.from({length: 7}, (_, i) => `<circle cx="${n * 40 % 300}" cy="${300 - n * 25}" r="${40 + i * 38}" fill="none" stroke="${b}" stroke-width="10" opacity="${1 - i * .12}"/>`).join('')}</svg>`);
  const T = (rel, filename, title, artist, album, track, genre, year, c) => ({rel, filename, title, artist, album, track, genre, year, c});
  let pistes = [
    T('', '01_tapis_de_decoupe_FINAL(2).mp3', 'tapis de decoupe', 'demo 1', 'Atelier', '1', 'Pop', '2024', ['#0b5a46', '#ff6a1f', 2]),
    T('', 'lampe orange - copie.mp3', 'Lampe orange', 'Demo 1', 'Atelier', '2', 'pop', '2024', ['#0b5a46', '#ff6a1f', 2]),
    T('', 'track03.mp3', '', '', 'Atelier', '3', '', '', null),
    T('Piano', 'nocturne-prise4.mp3', 'Nocturne (prise 4)', 'Demo 2', 'Croquis au piano', '1', 'Classique', '2023', ['#22304f', '#e6c07b', 6]),
    T('Piano', 'nocturne-prise7.mp3', 'Nocturne (prise 7)', 'Demo 2', 'Croquis au piano', '2', 'Classical', '2023', ['#22304f', '#e6c07b', 6]),
    T('Vrac', 'AUD-0142.mp3', '', '', '', '', '', '', null),
  ].map((t, i) => ({...t, size: 151266 + i * 900}));
  const RACINE = 'C:\\Musique';
  const voir = (t, i) => ({id: i + 1, filename: t.filename, fullPath: [RACINE, ...t.rel.split('/').filter(Boolean), t.filename].join('\\'), relFolder: t.rel, title: t.title || t.filename.replace(/\.mp3$/i, ''), artist: t.artist, album: t.album, track: t.track, genre: t.genre, year: t.year, size: t.size, mtimeMs: Date.now(), hasCover: !!t.c || !!t.cover, coverMime: 'image/svg+xml', coverHash: t.cover ? 'c' + t.cover.length : t.c ? t.c.join('') : 'none', cover: t.cover || (t.c ? pochette(...t.c) : 'default-cover.svg')});
  const trouver = p => pistes.findIndex((t, i) => voir(t, i).fullPath === p), propre = s => String(s || '').replace(/[<>:"/\\|?*]/g, '').trim();
  const api = {
    'pick-folder': () => ({supported: true, folder: RACINE}),
    list: () => ({folder: RACINE, subfolders: [...new Set(pistes.map(t => t.rel).filter(Boolean))].sort(), tracks: pistes.map(voir)}),
    'save-tags': b => { const i = trouver(b.fullPath), t = pistes[i]; Object.assign(t, b.tags); if (b.coverAction === 'delete' || b.coverAction === 'remove') t.c = t.cover = null; if (b.coverDataUrl) t.cover = b.coverDataUrl; return {success: true, track: voir(t, i)}; },
    rename: b => {
      let ok = 0, non = 0;
      for (const p of b.files) {
        const t = pistes[trouver(p)]; if (!t) continue;
        const v = {track: String(t.track || '').padStart(2, '0'), artist: t.artist || 'Inconnu', title: t.title || t.filename.replace(/\.mp3$/i, ''), album: t.album || 'Inconnu', genre: t.genre, year: t.year};
        let nom = propre(b.pattern.replace(/\{(\w+)\}/g, (m, k) => v[k.toLowerCase()] ?? m)) || 'Sans titre', essai = nom, n = 2;
        while (pistes.some(x => x !== t && x.rel === t.rel && x.filename === essai + '.mp3')) { if (b.conflictRule === 'ignore') { essai = null; break; } essai = `${nom} (${n++})`; }
        if (essai) { t.filename = essai + '.mp3'; ok++; } else non++;
      }
      return {total: b.files.length, succeeded: ok, skipped: non, failed: 0};
    },
    organize: b => { let ok = 0; for (const p of b.files) { const t = pistes[trouver(p)]; if (!t) continue; const a = propre(t.artist) || 'Artiste inconnu', l = propre(t.album) || 'Album inconnu'; t.rel = b.mode === 'genre-artist' ? `${propre(t.genre) || 'Sans genre'}/${a}` : b.mode === 'year-album' ? `${propre(t.year) || 'Sans année'}/${l}` : `${a}/${l}`; ok++; } return {total: b.files.length, succeeded: ok}; },
  };
  const vrai = window.fetch;
  window.fetch = (u, o = {}) => {
    const m = String(u).match(/^\/api\/([\w-]+)/); if (!m || !api[m[1]]) return vrai(u, o);
    return Promise.resolve(new Response(JSON.stringify(api[m[1]](o.body ? JSON.parse(o.body) : {})), {headers: {'Content-Type': 'application/json'}}));
  };
  const q = new URLSearchParams(location.search); if (!q.get('folder')) { q.set('folder', RACINE); history.replaceState(null, '', '?' + q); }
})();
