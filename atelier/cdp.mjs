// Petit pilote d'Edge sans interface (protocole DevTools), pour les captures et les contrôles.
import {spawn} from 'node:child_process';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
const NAVIGATEUR = process.env.NAVIGATEUR || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
export const attendre = ms => new Promise(r => setTimeout(r, ms));
export async function lancer(port = 9340) {
  const profil = mkdtempSync(path.join(tmpdir(), 'edge-'));
  const edge = spawn(NAVIGATEUR, ['--headless=new', '--remote-debugging-port=' + port, '--user-data-dir=' + profil, '--no-first-run', '--mute-audio', '--hide-scrollbars', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', 'about:blank'], {stdio: 'ignore'});
  const base = 'http://127.0.0.1:' + port;
  for (let i = 0; i < 60; i++) { await attendre(200); if (await fetch(base + '/json/version').then(r => r.ok).catch(() => 0)) break; }
  async function page(l = 1440, h = 900, {mobile = false, reduit = false} = {}) {
    const t = await fetch(base + '/json/new?about:blank', {method: 'PUT'}).then(r => r.json());
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise(r => { ws.onopen = r; });
    let n = 0; const attente = new Map(), erreurs = [];
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (m.id) { attente.get(m.id)?.(m.result || m); attente.delete(m.id); }
      const p = m.params;
      if (m.method === 'Runtime.exceptionThrown') erreurs.push('EXC ' + (p.exceptionDetails.exception?.description || p.exceptionDetails.text).slice(0, 260));
      if (m.method === 'Network.responseReceived' && p.response.status >= 400) erreurs.push(p.response.status + ' ' + p.response.url.slice(0, 110));
      if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(p.type)) erreurs.push(p.type + ' ' + p.args.map(a => a.value || a.description).join(' ').slice(0, 200));
    };
    const cdp = (method, params = {}) => new Promise(r => { const id = ++n; attente.set(id, r); ws.send(JSON.stringify({id, method, params})); });
    for (const d of ['Page', 'Runtime', 'Network']) await cdp(d + '.enable');
    const taille = (l, h, mobile = false, dpr = 1) => cdp('Emulation.setDeviceMetricsOverride', {width: l, height: h, deviceScaleFactor: dpr, mobile});
    await taille(l, h, mobile);
    if (reduit) await cdp('Emulation.setEmulatedMedia', {features: [{name: 'prefers-reduced-motion', value: 'reduce'}]});
    return {
      cdp, erreurs, taille,
      aller: async (url, ms = 1500) => { await cdp('Page.navigate', {url}); await attendre(ms); },
      js: async expression => { const r = await cdp('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true, userGesture: true}); return r.exceptionDetails ? 'ERREUR ' + r.exceptionDetails.exception?.description : r.result?.value; },
      image: async (format = 'jpeg', quality = 82, clip) => Buffer.from((await cdp('Page.captureScreenshot', {format, quality, ...(clip && {clip: {...clip, scale: 1}})})).data, 'base64'),
      clic: async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await cdp('Input.dispatchMouseEvent', {type, x, y, button: 'left', clickCount: 1}); },
      touche: async (key, code = key, k = 0) => { for (const type of ['keyDown', 'keyUp']) await cdp('Input.dispatchKeyEvent', {type, key, code, windowsVirtualKeyCode: k}); },
      fermer: () => { ws.close(); return fetch(base + '/json/close/' + t.id).catch(() => {}); },
    };
  }
  return {page, fin: async () => { edge.kill(); await attendre(400); try { rmSync(profil, {recursive: true, force: true}); } catch {} }};
}
