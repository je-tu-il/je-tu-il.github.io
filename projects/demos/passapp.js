/* PassApp : vrai chiffrement (PBKDF2 puis AES-GCM) et vrais codes à usage unique, avec un coffre d'exemple. */
css(`:root{--teinte:#0d7854;--fond:#e6eeea;--carte:#fff;--encre:#17211d;--doux:#55625c;--trait:#e3e8e5}
.colline{position:absolute;top:-250px;right:-150px;width:640px;height:460px;border-radius:50%;background:color-mix(in srgb,var(--teinte) 15%,transparent);pointer-events:none}
.ios main,.ios-tete{position:relative}.porte{height:100%;display:flex;flex-direction:column;justify-content:center;gap:14px;text-align:center}.porte h1{margin:0}
.sceau{display:grid;place-items:center;width:92px;height:92px;margin:0 auto 6px;border-radius:50%;background:var(--teinte);color:#fff}.porte .champ,.recherche{border-radius:26px;text-align:center}.porte .bouton,.pilule{border-radius:26px}.porte p{color:var(--doux)}
.erreur{color:#bb2b32!important;font-weight:600;min-height:1.4em}.liste{border-radius:26px}.puce{flex:none;display:grid;place-items:center;width:42px;height:42px;border-radius:50%;color:#fff;font-weight:700}
.rond{display:grid;place-items:center;width:46px;height:46px;border-radius:50%;color:var(--teinte)}.rond.plein{background:var(--teinte);color:#fff}.mono{font-family:ui-monospace,Consolas,monospace;overflow-wrap:anywhere}.mono .n{color:var(--teinte)}.mono .s{color:#bb2b32}
.otp{display:flex;justify-content:space-between;align-items:center;width:100%;padding:16px 20px;color:var(--teinte)}.otp strong{font-size:38px;letter-spacing:1px}.otp circle{fill:none;stroke:currentColor;stroke-width:4}.otp circle:first-child{opacity:.2}
.chiffre{font:12px/1.5 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;color:var(--doux);padding:16px 18px}`);
const COMPTES = [
  {n: 'Boîte mail', id: 'moi@exemple.fr', mp: 'Tapis-Lampe-Vis-42!', otp: 'JBSWY3DPEHPK3PXP', c: '#2b6f8f', site: 'mail.exemple.fr'},
  {n: 'Forge de code', id: 'moi', mp: 'q7$Rk2!mVz9#pLt4', otp: 'GEZDGNBVGY3TQOJQ', c: '#24292f', site: 'forge.exemple'},
  {n: 'Banque', id: '00 0000 0000', mp: 'Orage-Cactus-Vélo-7', c: '#b45c10', site: 'banque.exemple'},
  {n: 'Médiathèque', id: 'carte 0000', mp: 'livres2024', c: '#7347c2', site: 'mediatheque.exemple'},
];
let coffre = null, cle = null, entrees = null, fiche = null, visible = false, erreur = '', cherche = '', longueur = 18, minuterie;
const enc = new TextEncoder(), b64 = a => btoa(String.fromCharCode(...new Uint8Array(a)));
async function deriver(mp, sel) { const k = await crypto.subtle.importKey('raw', enc.encode(mp), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({name: 'PBKDF2', salt: sel, iterations: 200000, hash: 'SHA-256'}, k, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']); }
async function chiffrer() { const iv = crypto.getRandomValues(new Uint8Array(12)); coffre = {sel: coffre.sel, iv, d: await crypto.subtle.encrypt({name: 'AES-GCM', iv}, cle, enc.encode(JSON.stringify(entrees)))}; }
async function otp(secret, t = Date.now()) {
  const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = ''; for (const c of secret) bits += A.indexOf(c).toString(2).padStart(5, '0');
  const k = await crypto.subtle.importKey('raw', new Uint8Array(bits.match(/.{8}/g).map(b => parseInt(b, 2))), {name: 'HMAC', hash: 'SHA-1'}, false, ['sign']);
  const m = new DataView(new ArrayBuffer(8)); m.setUint32(4, Math.floor(t / 30000)); const s = new DataView(await crypto.subtle.sign('HMAC', k, m.buffer)), o = s.getUint8(19) & 15;
  return String((s.getUint32(o) & 0x7fffffff) % 1e6).padStart(6, '0');
}
const colorer = s => [...s].map(c => /\d/.test(c) ? `<span class="n">${c}</span>` : /\w|[à-ÿ]/i.test(c) ? c : `<span class="s">${esc(c)}</span>`).join('');
function creerMp() { const A = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!#$%*+-?'; return [...crypto.getRandomValues(new Uint32Array(longueur))].map(n => A[n % A.length]).join(''); }
function vue() {
  clearInterval(minuterie);
  if (!entrees) return rendre(`<div class="ios"><div class="colline"></div><main><form class="porte" data-s="ouvrir"><span class="sceau">${ic('cadenas', 42)}</span><h1>${coffre ? 'PassApp' : T('Un seul mot de passe à retenir', 'One password to remember')}</h1><p>${coffre ? T('Le coffre est verrouillé.', 'The vault is locked.') : T('Il ouvre ton coffre. Invente-en un pour la démo, pas un vrai.', 'It opens your vault. Make one up for this demo, not a real one.')}</p><label class="vh" for="mp">${T('Mot de passe', 'Password')}</label><input id="mp" class="champ" type="password" autocomplete="off" placeholder="${T('Mot de passe', 'Password')}"><button class="bouton">${coffre ? T('Ouvrir', 'Open') : T('Créer le coffre', 'Create the vault')}</button><p class="erreur" role="alert">${erreur}</p></form></main></div>`);
  if (fiche) {
    const e = fiche; rendre(`<div class="ios"><div class="colline"></div><div class="ios-tete"><button class="lien" data-a="liste">${T('Coffre', 'Vault')}</button></div><main data-v="fiche"><h1>${esc(e.n)}</h1>
      ${e.otp ? `<div class="liste"><button class="otp" data-a="copier" data-q="otp"><span><small style="color:var(--doux)">${T('Code à usage unique', 'One-time code')}</small><br><strong class="num" id="otp">······</strong></span><svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle id="tour" cx="22" cy="22" r="18" pathLength="30" stroke-dasharray="30" transform="rotate(-90 22 22)"/></svg></button></div>` : ''}
      <div class="liste"><button class="rang" data-a="copier" data-q="id"><span><small>${T('Identifiant', 'Username')}</small>${esc(e.id)}</span>${ic('copie', 20)}</button><div class="rang"><span><small>${T('Mot de passe', 'Password')}</small><span class="mono">${visible ? colorer(e.mp) : '••••••••••'}</span></span><button class="rond" data-a="voir" aria-label="${T('Afficher ou masquer', 'Show or hide')}">${ic('oeil', 21)}</button><button class="rond" data-a="copier" data-q="mp" aria-label="${T('Copier le mot de passe', 'Copy the password')}">${ic('copie', 20)}</button></div><div class="rang"><span><small>${T('Site web', 'Website')}</small>${esc(e.site)}</span></div></div>
      <button class="bouton doux pilule" data-a="generer">${T('Créer un mot de passe fort', 'Create a strong password')}</button></main></div>`);
    if (e.otp) { const battre = async () => { const s = 30 - Date.now() / 1000 % 30, c = await otp(e.otp); if (fiche !== e || !$('#otp')) return; $('#otp').textContent = c.slice(0, 3) + ' ' + c.slice(3); $('#tour').setAttribute('stroke-dashoffset', 30 - s); }; battre(); minuterie = setInterval(battre, 500); }
    return;
  }
  rendre(`<div class="ios"><div class="colline"></div><div class="ios-tete"><button class="lien" data-a="chiffre">${T('Voir le fichier chiffré', 'See the encrypted file')}</button><span class="pousse"></span><button class="rond" data-a="verrouiller" aria-label="${T('Verrouiller', 'Lock')}">${ic('cadenas', 22)}</button><button class="rond plein" data-a="ajouter" aria-label="${T('Ajouter une fiche', 'Add an entry')}">${ic('plus', 22)}</button></div><main data-v="liste"><h1>${T('Coffre', 'Vault')}</h1><input class="champ recherche" type="search" data-i="chercher" value="${esc(cherche)}" placeholder="${T('Rechercher', 'Search')}" aria-label="${T('Rechercher', 'Search')}" style="margin-bottom:14px"><div class="liste" id="l"></div></main></div>`); lignes();
}
function lignes() { const l = entrees.filter(e => (e.n + e.id).toLowerCase().includes(cherche.toLowerCase())); $('#l').innerHTML = l.map(e => `<button class="rang" data-a="fiche" data-n="${entrees.indexOf(e)}"><b class="puce" style="background:${e.c}">${esc(e.n[0])}</b><span><b style="font-weight:600">${esc(e.n)}</b><small>${esc(e.id)}</small></span>${ic('fleche', 18)}</button>`).join('') || `<p class="rang">${T('Rien ici.', 'Nothing here.')}</p>`; }
actions.ouvrir = async f => {
  const mp = $('#mp').value; if (!mp) { erreur = T('Tape un mot de passe.', 'Type a password.'); return vue(); }
  $('.bouton', f).disabled = true;
  if (!coffre) { coffre = {sel: crypto.getRandomValues(new Uint8Array(16))}; cle = await deriver(mp, coffre.sel); entrees = structuredClone(COMPTES); await chiffrer(); erreur = ''; }
  else { try { const k = await deriver(mp, coffre.sel); entrees = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: coffre.iv}, k, coffre.d))); cle = k; erreur = ''; } catch { erreur = T('Ce n’est pas le bon mot de passe.', 'That is not the right password.'); } }
  vue(); if (!entrees) $('#mp').focus();
};
Object.assign(actions, {
  chercher: b => { cherche = b.value; lignes(); }, liste: () => { fiche = null; vue(); }, fiche: b => { fiche = entrees[b.dataset.n]; visible = false; vue(); }, voir: () => { visible = !visible; vue(); },
  verrouiller: () => { entrees = cle = fiche = null; vue(); $('#mp').focus(); },
  copier: async b => { const q = b.dataset.q, v = q === 'otp' ? await otp(fiche.otp) : fiche[q]; try { await navigator.clipboard.writeText(v); } catch {} toast({otp: T('Code copié', 'Code copied'), id: T('Identifiant copié', 'Username copied'), mp: T('Mot de passe copié', 'Password copied')}[q]); },
  chiffre: () => feuille(T('Ce qui est enregistré', 'What gets stored'), `<p class="aide" style="margin:0 6px 14px">${T('Le coffre une fois chiffré en AES-256. Sans le mot de passe, c’est tout ce qu’on peut lire.', 'The vault once encrypted with AES-256. Without the password, this is all anyone can read.')}</p><div class="liste chiffre">${b64(coffre.d).slice(0, 620)}…</div>`),
  generer: () => { feuille(T('Mot de passe fort', 'Strong password'), `<div class="liste"><p class="rang mono" id="neuf" style="font-size:19px;justify-content:center;min-height:86px"></p><label class="rang"><span>${T('Longueur', 'Length')} <b id="lg">${longueur}</b></span><input type="range" min="8" max="40" value="${longueur}" data-i="longueur" style="accent-color:var(--teinte)"></label></div><button class="bouton pilule" data-a="garder">${T('Garder', 'Keep it')}</button>`); actions.longueur({value: longueur}); },
  longueur: b => { longueur = +b.value; $('#lg').textContent = longueur; $('#neuf').innerHTML = colorer($('#neuf').dataset.v = creerMp()); },
  garder: async () => { fiche.mp = $('#neuf').dataset.v; await chiffrer(); fermerFeuille(); visible = true; vue(); toast(T('Enregistré', 'Saved')); },
  ajouter: () => feuille(T('Que veux-tu ranger ?', 'What do you want to store?'), `<form data-s="enregistrer" style="display:grid;gap:12px"><input class="champ" name="n" required placeholder="${T('Nom du service', 'Service name')}" aria-label="${T('Nom du service', 'Service name')}"><input class="champ" name="id" placeholder="${T('Identifiant', 'Username')}" aria-label="${T('Identifiant', 'Username')}"><button class="bouton pilule">${T('Enregistrer avec un mot de passe fort', 'Save with a strong password')}</button></form>`),
  enregistrer: async f => { const n = f.n.value.trim(); entrees.unshift({n, id: f.id.value || '—', mp: creerMp(), c: tirer(['#0d7854', '#b45c10', '#2b6f8f', '#7347c2']), site: '—'}); await chiffrer(); fermerFeuille(); vue(); },
});
if (LANG === 'en') ['Mailbox', 'Code forge', 'Bank', 'Library'].forEach((n, i) => { COMPTES[i].n = n; });
vue();
