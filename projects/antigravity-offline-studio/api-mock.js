(() => {
  if (location.hostname === '127.0.0.1' || location.hostname === 'localhost') {
    // Still fallback if local static server has no Python backend
  }
  const sampleConvs = [
    {
      id: 'conv-001',
      title: 'Prototype accueil & thème dynamique',
      project: 'je-tu-il.github.io',
      pinned: true,
      trash: false,
      updatedAt: '2026-11-28T18:30:00Z',
      stepCount: 12,
      artifacts: ['audit-portfolio.md'],
      messages: [
        { role: 'user', content: 'Je veux un thème global Atelier / Halloween / Noël / Nuit sur tout le portfolio.' },
        { role: 'assistant', content: 'J’ai créé `portfolio-theme.js` avec synchronisation `localStorage` et injection automatique via `portfolio-back.js`.' }
      ]
    },
    {
      id: 'conv-002',
      title: 'Restauration DA StarterPlayer (micro central)',
      project: 'StarterPlayer',
      pinned: false,
      trash: false,
      updatedAt: '2026-11-28T17:54:00Z',
      stepCount: 6,
      artifacts: [],
      messages: [
        { role: 'user', content: 'Je veux vraiment l’ancien design avec le micro.' },
        { role: 'assistant', content: 'Dans `ContentView.swift`, `currentScreen` a été remis sur `.voicePick` (`VoiceFirstPlayerView`).' }
      ]
    },
    {
      id: 'conv-003',
      title: 'Audit CI & Builds GitHub Actions',
      project: 'Dual-Audio',
      pinned: false,
      trash: false,
      updatedAt: '2026-11-27T21:10:00Z',
      stepCount: 4,
      artifacts: [],
      messages: [
        { role: 'user', content: 'Vérifie que toutes les compilations ont bien eu lieu.' },
        { role: 'assistant', content: 'Les builds en échec (`StarterPlayer` et `Dual-Audio_ancienne_version`) ont été relancés via `gh run rerun`.' }
      ]
    }
  ];

  const origFetch = window.fetch.bind(window);
  const json = data => new Response(JSON.stringify(data), { status: 200, headers: { 'Content-Type': 'application/json' } });

  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    if (!url.startsWith('/api/')) return origFetch(input, init);

    const parsed = new URL(url, location.origin);
    const path = parsed.pathname;
    const body = init.body ? JSON.parse(init.body) : {};

    if (path === '/api/status') {
      return json({ ok: true, mode: 'demo-statique', count: sampleConvs.filter(c => !c.trash).length });
    }
    if (path === '/api/conversations') {
      const isTrash = parsed.searchParams.get('trash') === 'true';
      return json({ conversations: sampleConvs.filter(c => Boolean(c.trash) === isTrash) });
    }
    if (path.startsWith('/api/conversation/')) {
      const id = path.split('/').pop();
      const conv = sampleConvs.find(c => c.id === id) || sampleConvs[0];
      return json({ conversation: conv, steps: conv.messages.map((m, i) => ({ index: i + 1, type: m.role, text: m.content })) });
    }
    if (path === '/api/artifact') {
      return json({ content: '# Audit Portfolio\n\n- 128 projets couverts\n- Thème dynamique actif' });
    }
    if (path === '/api/conversations/pin') {
      const c = sampleConvs.find(x => x.id === body.id);
      if (c) c.pinned = !c.pinned;
      return json({ ok: true });
    }
    if (path === '/api/conversations/rename') {
      const c = sampleConvs.find(x => x.id === body.id);
      if (c && body.title) c.title = body.title;
      return json({ ok: true });
    }
    if (path === '/api/conversations/set-project') {
      const c = sampleConvs.find(x => x.id === body.id);
      if (c) c.project = body.project || '';
      return json({ ok: true });
    }
    if (path === '/api/conversations/delete') {
      const c = sampleConvs.find(x => x.id === body.id);
      if (c) c.trash = true;
      return json({ ok: true });
    }
    if (path === '/api/conversations/restore') {
      const c = sampleConvs.find(x => x.id === body.id);
      if (c) c.trash = false;
      return json({ ok: true });
    }
    return json({ ok: true });
  };
})();
