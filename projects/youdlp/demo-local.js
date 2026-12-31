/* Démo : remplace l'application Windows (YouDlp.exe) par une simulation en mémoire. Aucun téléchargement réel.
   La bibliothèque d'exemple ne contient que des films libres de la Blender Foundation. */
(() => {
  for (const k of ['youdlp_look']) try { localStorage.getItem(k) || localStorage.setItem(k, '{"theme":"dark","accent":"coral"}'); } catch {}
  const jour = n => { const d = new Date(Date.now() - n * 864e5); return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '120000'; };
  const CAT = {
    'aqz-KE-bpKQ': ['Big Buck Bunny', 634], 'eRsGyueVLvQ': ['Sintel', 888], 'R6MlUcmOul8': ['Tears of Steel', 734], 'Y-rmzh0PI3c': ['Cosmos Laundromat', 730],
    'WhWc3b3KhnY': ['Spring', 464], 'mN0zPOpADL4': ['Agent 327: Operation Barbershop', 231], 'SkVqJ1SGeL0': ['Caminandes 3: Llamigos', 150], 'UXqq0ZvbOnk': ['Charge', 264], '_cMxraX_5RE': ['Sprite Fright', 629], 'TLkA0RELQ1g': ['Elephants Dream', 654],
  };
  const url = id => 'https://www.youtube.com/watch?v=' + id, cle = (id, t) => id + '|' + t;
  const fichier = (id, type, j, pos = 0, fav = false) => ({id, type, title: CAT[id][0], channel: 'Blender', dur: CAT[id][1], size: CAT[id][1] * (type === 'mp3' ? 24e3 : 41e4), date: jour(j), pos: pos * CAT[id][1], posAt: jour(j), fav, path: `C:\\Vidéos\\${CAT[id][0].replace(/:/g, '')}.${type}`});
  let files = [fichier('aqz-KE-bpKQ', 'mp4', 0, .42), fichier('eRsGyueVLvQ', 'mp4', 1, .7, true), fichier('WhWc3b3KhnY', 'mp4', 2), fichier('mN0zPOpADL4', 'mp4', 4, 1), fichier('R6MlUcmOul8', 'mp4', 6), fichier('SkVqJ1SGeL0', 'mp4', 9, 0, true), fichier('Y-rmzh0PI3c', 'mp3', 11), fichier('UXqq0ZvbOnk', 'mp3', 14)];
  let hist = files.map(f => ({key: cle(f.id, f.type), url: url(f.id), exists: true, ...f}));
  let queue = [], job = null, errors = [], rev = 1, uid = 1, pret = null, avance = 0;
  const cfg = {theme: 'dark', accent: 'coral', syncFile: '', pathMP4: 'C:\\Vidéos', pathMP3: 'C:\\Musique', quality: '1080', audioQuality: '192k', audioLang: 'fr', sponsorBlock: 1, clipboardMonitor: 1, notifications: 1, autoUpdate: 1, autoClosePopup: 12, popupKeys: 1, startup: 0, cookies: ''};
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('youdlp_look'))); } catch {}
  const connu = (id, t) => job?.id === id && job.type === t ? 'busy' : queue.some(q => q.id === id && q.type === t) ? 'queued' : files.some(f => f.id === id && f.type === t) ? 'have' : '';
  const lire = u => (u.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/) || [])[1];
  function analyser(texte) {
    const vus = new Set(), r = {videos: [], playlists: [], others: [], dups: 0};
    for (const u of texte.match(/https?:\/\/\S+/g) || []) {
      const id = lire(u), l = (u.match(/[?&]list=([\w-]+)/) || [])[1];
      if (id) { if (vus.has(id)) r.dups++; else { vus.add(id); r.videos.push({id, url: url(id), title: CAT[id]?.[0] || '', channel: CAT[id] ? 'Blender' : '', dur: CAT[id]?.[1] || 0, mp4: connu(id, 'mp4'), mp3: connu(id, 'mp3')}); } }
      if (l) r.playlists.push({list: l, video: id || ''});
    }
    return r;
  }
  function suivant() {
    if (job || !queue.length) return;
    const q = queue.shift(); avance = 0; job = {...q, percent: 0, speed: '', eta: '', etaSec: 6, size: '', stage: 'Préparation'}; rev++;
  }
  setInterval(() => {
    if (!job) return suivant();
    const v = CAT[job.id], total = (v?.[1] || 300) * (job.type === 'mp3' ? 24e3 : 41e4) / 1048576;
    avance += 1.7 + Math.random() * 1.6; job.percent = Math.min(100, avance);
    const reste = (100 - job.percent) / 9;
    Object.assign(job, {stage: avance > 96 ? (job.type === 'mp3' ? 'Conversion en MP3' : 'Assemblage') : 'Téléchargement', speed: (24 + Math.random() * 9).toFixed(1).replace('.', ',') + ' Mo/s', eta: '0:' + String(Math.ceil(reste)).padStart(2, '0'), etaSec: reste, size: Math.round(total) + ' Mo'});
    if (avance < 104) return;
    const f = {id: job.id, type: job.type, title: job.title || job.url, channel: v ? 'Blender' : '', dur: v?.[1] || 0, size: total * 1048576, date: jour(0), pos: 0, posAt: '', fav: false, path: `C:\\${job.type === 'mp3' ? 'Musique' : 'Vidéos'}\\${(job.title || job.id).replace(/[:?]/g, '')}.${job.type}`};
    files = [f, ...files.filter(x => x.path !== f.path)]; hist = [{key: job.key, url: job.url, exists: true, ...f}, ...hist.filter(h => h.key !== job.key)]; job = null; rev++;
  }, 180);
  const ajouter = b => {
    const n = {added: 0, known: 0, have: 0, bad: 0};
    for (const x of b.items) { const id = lire(x.url) || ''; if (!x.force && ['queued', 'busy'].includes(connu(id, x.type))) { n.known++; continue; } queue.push({uid: uid++, key: cle(id, x.type), id, url: x.url, title: x.title || CAT[id]?.[0] || '', type: x.type, quality: x.quality || (x.type === 'mp3' ? cfg.audioQuality : cfg.quality)}); n.added++; }
    rev++; return n;
  };
  const actions = {
    favorite: t => { for (const f of files) if ([].concat(t).includes(f.id)) f.fav = true; }, unfavorite: t => { for (const f of files) if (f.id === t) f.fav = false; },
    delete_file: t => { files = files.filter(f => !t.includes(f.path)); hist = hist.map(h => t.includes(h.path) ? {...h, exists: false} : h); },
    stop: () => { job = null; }, queue_clear: () => { queue = []; }, queue_remove: t => { queue = queue.filter(q => q.uid !== t); }, queue_first: t => { queue.sort((a, b) => (b.uid === t) - (a.uid === t)); },
    history_remove: t => { hist = t === '*' ? [] : hist.filter(h => h.key !== t); },
  };
  const LISTE = ['_cMxraX_5RE', 'TLkA0RELQ1g', 'UXqq0ZvbOnk', 'Y-rmzh0PI3c'];
  function repondre(chemin, p, b) {
    if (chemin === 'state') return {rev, version: '3', job, queue, errors, hold: '', auth: false, authRunning: false, pending: !!pret, warning: '', engine: {ready: true, ytdlp: '2026.12', running: false, phase: '', text: '', latest: '', appReady: false, checked: jour(0), dev: false}};
    if (chemin === 'library') return {files, history: hist};
    if (chemin === 'settings') return cfg;
    if (chemin === 'savesettings') { Object.assign(cfg, b); return cfg; }
    if (chemin === 'analyze') return analyser(b.text);
    if (chemin === 'pending') { const r = pret; pret = null; return r; }
    if (chemin === 'title') return {title: CAT[p.get('id')]?.[0] || 'Vidéo YouTube ' + p.get('id'), author: CAT[p.get('id')] ? 'Blender' : ''};
    if (chemin === 'playlist') return {title: 'Blender Open Movies', entries: LISTE.map(id => ({id, title: CAT[id][0], channel: 'Blender', dur: CAT[id][1], mp4: connu(id, 'mp4'), mp3: connu(id, 'mp3')}))};
    if (chemin === 'add') return ajouter(b);
    if (chemin === 'action') { actions[b.action]?.(b.target); rev++; return {}; }
    if (chemin === 'position') { const f = files.find(x => x.path === b.path); if (f) { f.pos = b.t; f.posAt = jour(0); } return {}; }
    return {};
  }
  const vrai = window.fetch;
  window.fetch = (u, o = {}) => {
    const m = String(u).match(/^\/api\/(\w+)(\?.*)?$/); if (!m) return vrai(u, o);
    return Promise.resolve(new Response(JSON.stringify(repondre(m[1], new URLSearchParams(m[2]), o.body ? JSON.parse(o.body) : {}) ?? null), {headers: {'Content-Type': 'application/json'}}));
  };
  navigator.sendBeacon = (u, b) => { window.fetch(u, {method: 'POST', body: b}); return true; };
  // Un exemple prêt à l'emploi : la même chose que « je viens de copier trois liens ».
  addEventListener('DOMContentLoaded', () => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn quiet'; b.textContent = 'Essayer avec un exemple';
    b.onclick = () => { pret = analyser([url('_cMxraX_5RE'), url('TLkA0RELQ1g') + '&list=PLblender', url('_cMxraX_5RE')].join('\n')); };
    document.querySelector('#add-form').append(b);
  });
})();
