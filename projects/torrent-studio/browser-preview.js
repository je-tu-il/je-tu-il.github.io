(() => {
  const transfers = new Map();
  const nativeFetch = window.fetch.bind(window);
  const samples = nativeFetch('samples/index.json').then(response => {
    if (!response.ok) throw new Error('Catalogue des torrents indisponible.');
    return response.json();
  });
  const reply = (data, status = 200) => Response.json(data, {status});
  const digest = async (algorithm, bytes) =>
    Array.from(new Uint8Array(await crypto.subtle.digest(algorithm, bytes)),
      byte => byte.toString(16).padStart(2, '0')).join('');

  async function transfer(job, sample) {
    const reader = (await nativeFetch('samples/' + sample.name, {signal: job.abort.signal})).body.getReader();
    const buffer = new Uint8Array(sample.size);
    let received = 0;
    let piece = 0;
    const began = performance.now();

    try {
      while (true) {
        const {value, done} = await reader.read();
        if (done) break;
        buffer.set(value, received);
        received += value.length;
        while (piece < sample.pieces.length) {
          const end = Math.min((piece + 1) * sample.pieceSize, sample.size);
          if (end > received) break;
          while (job.state === 'paused') await new Promise(resolve => setTimeout(resolve, 70));
          if (job.abort.signal.aborted) return;
          const hash = await digest('SHA-1', buffer.subarray(piece * sample.pieceSize, end));
          if (hash !== sample.pieces[piece]) throw new Error('Intégrité de la pièce invalide.');
          piece++;
          job.total_done = end;
          job.progress = end / sample.size;
          job.download_rate = end * 1000 / Math.max(1, performance.now() - began);
          await new Promise(resolve => requestAnimationFrame(resolve));
        }
      }
      if (job.abort.signal.aborted) return;
      if (received !== sample.size || piece !== sample.pieces.length) throw new Error('Transfert incomplet.');
      job.downloadUrl = URL.createObjectURL(new Blob([buffer], {type:'audio/wav'}));
      job.progress = 1;
      job.download_rate = 0;
      job.state = 'finished';
      job.state_label = 'Terminé · pièces vérifiées';
      job.date_finished = new Date().toLocaleString('fr-FR');
    } finally {
      await reader.cancel().catch(() => {});
    }
  }

  window.TorrentStudioPreview = {
    samples,
    async request(path, options = {}) {
      const url = new URL(path, location.href);
      if (url.pathname === '/api/heartbeat') return reply({ok: true});
      if (url.pathname === '/api/quick-folders') return reply({folders: []});
      if (url.pathname === '/api/settings' && !options.method) return reply({});
      if (url.pathname === '/api/torrents') {
        const torrents = [...transfers.values()].map(({abort, ...job}) => job);
        return reply({torrents, stats: {
          active_downloads: torrents.filter(job => job.state === 'downloading').length,
          completed_count: torrents.filter(job => job.state === 'finished').length,
          total_download_rate: torrents.reduce((rate, job) => rate + job.download_rate, 0)
        }});
      }
      if (url.pathname === '/api/history') {
        return reply([...transfers.values()].filter(job => job.state === 'finished').map(job => ({
          hash: job.hash, name: job.name, size: job.total_size, downloaded: job.total_done,
          uploaded: 0, date_added: job.date_added, date_finished: job.date_finished, status: 'Terminé'
        })));
      }
      if (url.pathname === '/api/torrents/add-file') {
        const file = options.body.get('file');
        if (!file || file.size > 32768) return reply({detail:'Choisis un .torrent de démonstration.'}, 400);
        const metadata = await digest('SHA-256', await file.arrayBuffer());
        const sample = (await samples).find(item => item.metadata === metadata);
        if (!sample) return reply({detail:'Ce torrent nécessite le serveur local. Choisis un exemple fourni.'}, 400);
        if (transfers.has(sample.id)) return reply({detail:'Ce torrent figure déjà dans les téléchargements.'}, 409);
        const job = {
          hash: sample.id, name: sample.name, total_size: sample.size, total_done: 0,
          progress: 0, state: 'downloading', state_label: 'Téléchargement HTTP vérifié',
          download_rate: 0, upload_rate: 0, num_seeds: 0, num_peers: 0, save_path: 'Navigateur',
          date_added: new Date().toLocaleString('fr-FR'), abort: new AbortController()
        };
        transfers.set(sample.id, job);
        transfer(job, sample).catch(error => {
          if (job.abort.signal.aborted) return;
          job.state = 'error';
          job.state_label = error.message;
          job.download_rate = 0;
        });
        return reply({success: true});
      }
      if (url.pathname === '/api/torrents/action') {
        const {hash, action} = JSON.parse(options.body);
        const job = transfers.get(hash);
        if (!job) return reply({detail:'Torrent introuvable.'}, 404);
        switch (action) {
          case 'delete':
            job.abort.abort();
            job.state = 'cancelled';
            if (job.downloadUrl) URL.revokeObjectURL(job.downloadUrl);
            transfers.delete(hash);
            break;
          case 'pause':
            if (job.state !== 'downloading') return reply({detail:'Ce transfert ne peut pas être mis en pause.'}, 409);
            job.state = 'paused';
            job.state_label = 'En pause';
            job.download_rate = 0;
            break;
          case 'resume':
            if (job.state !== 'paused') return reply({detail:'Ce transfert ne peut pas reprendre.'}, 409);
            job.state = 'downloading';
            job.state_label = 'Téléchargement HTTP vérifié';
            break;
          default:
            return reply({detail:'Cette action nécessite le serveur local.'}, 400);
        }
        return reply({success: true});
      }
      return reply({detail:'Cette action nécessite le serveur local.'}, 400);
    }
  };
})();
