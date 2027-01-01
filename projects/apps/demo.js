// Chargé avant chaque application de ce dossier : langue du portfolio, et données gardées en mémoire seulement.
(() => {
  const voulue = new URLSearchParams(location.search).get('lang') || navigator.language || 'fr', fr = /^fr/i.test(voulue), m = new Map();
  Object.defineProperty(window, 'localStorage', {configurable: true, value: {
    getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null, get length() { return m.size; },
  }});
  Object.defineProperty(navigator, 'language', {configurable: true, get: () => fr ? 'fr-FR' : 'en-GB'});
  // Sans régie publicitaire ici, la question du consentement n'a pas d'objet.
  for (const a of ['splittrip', 'focusdopamine', 'subradar']) m.set(a + '_ad_consent_v1', 'non_personalized');
  for (const a of ['macrosnap', 'quitpuff']) m.set(a + '_privacy_consent_v1', '{"status":"non_personalized"}');
})();
