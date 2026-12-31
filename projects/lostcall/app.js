/* LostCall : écran d'accueil, aperçu, impression. */
const $ = id => document.getElementById(id);
const native = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
let contacts = [], off = new Set(), sheets = [];

const chosen = () => contacts.filter(c => !off.has(c.id));
const format = () => document.querySelector('[name=format]:checked').value;
const infos = () => ({ style: document.querySelector('[name=style]:checked').value, birthday: $('birthday').checked, org: $('org').checked, fix: $('fix').checked });
const xml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function fail(text) { $('error').textContent = text; $('error').hidden = !text; }

function load(list) {
  if (!list.length) return fail('Aucun numéro trouvé.');
  contacts = list; off = new Set(); fail('');
  $('start').hidden = true; $('result').hidden = false; scrollTo(0, 0);
  draw();
}

/* Le répertoire du téléphone d'abord ; un fichier seulement là où le système ne le permet pas. */
$('contacts').onclick = async () => {
  fail('');
  try {
    if (native?.Contacts) {
      const { contacts: perm } = await native.Contacts.requestPermissions();
      if (perm !== 'granted' && perm !== 'limited') return fail('Accès refusé. Tu peux l\'autoriser dans Réglages, LostCall, Contacts.');
      const r = await native.Contacts.getContacts({ projection: { name: true, phones: true, organization: true, birthday: true } });
      return load(LostCall.fromNative(r.contacts));
    }
    if (navigator.contacts?.select) {
      const r = await navigator.contacts.select(['name', 'tel'], { multiple: true });
      if (r.length) load(LostCall.fromNative(r.map(c => ({ name: { display: c.name?.[0] }, phones: (c.tel || []).map(number => ({ number })) }))));
      return;
    }
    fail('Ce navigateur ne donne pas accès au répertoire. Utilise l\'application, ou un fichier de contacts.');
  } catch { fail('Impossible de lire les contacts. Réessaie.'); }
};
$('file').onclick = () => $('file-input').click();
$('file-input').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (f) load(LostCall.parseFile(await f.text()));
};

function draw() {
  const picked = chosen(), opts = infos(), { list, clash } = LostCall.present(picked, opts), r = LostCall.layout(list, format(), { owner: $('owner').value });
  sheets = r.sheets;
  $('sheet').innerHTML = sheets.map(s => `<svg viewBox="0 0 ${s.w} ${s.h}">${s.cuts.map(c => `<path d="M${c[0]} ${c[1]}L${c[2]} ${c[3]}" stroke="#c9c9c9" stroke-dasharray="6 6"/>`).join('')}${s.slit ? `<path d="M${s.slit[0]} ${s.slit[1]}L${s.slit[2]} ${s.slit[3]}" stroke="#111" stroke-width="1.6"/>` : ''}${s.ops.map(o => o.line
    ? `<path d="M${o.line[0]} ${o.line[1]}L${o.line[2]} ${o.line[3]}" stroke="#111" stroke-width="${o.w}"/>`
    : `<text x="${o.x}" y="${o.y}" font-size="${o.size}"${o.bold ? ' font-weight="700"' : ''}${o.flip ? ` transform="rotate(180 ${o.x} ${o.y})"` : ''}>${xml(o.t)}</text>`).join('')}</svg>`).join('');
  const how = { livret: 'Plie en 8, coupe le trait noir', poche: 'Coupe en 4', page: 'À afficher ou à glisser dans un sac' }[format()];
  $('fit').textContent = `${sheets.length > 1 ? sheets.length + ' feuilles' : '1 feuille'}. ${how}.`;
  const skipped = contacts.unreadable ? `, ${contacts.unreadable} illisible${contacts.unreadable > 1 ? 's' : ''}` : '';
  $('count').textContent = `${list.length} numéro${list.length > 1 ? 's' : ''}${skipped}`;
  const have = k => picked.filter(c => c[k]).length;
  $('birthday-count').textContent = have('birthday') || 'aucun'; $('org-count').textContent = have('org') || 'aucune';
  $('birthday').disabled = !have('birthday'); $('org').disabled = !have('org');
  warn(clash, opts.style);
  $('owner-row').hidden = format() !== 'livret';
  $('print').disabled = !list.length;
}
/* Homonymes : sur le papier, impossible de savoir qui est qui */
function warn(clash, style) {
  $('clash').hidden = !clash.length;
  if (!clash.length) return;
  const shown = clash.slice(0, 3).map(g => style === 'full' ? `${g.people.length} contacts « ${g.label} »` : `${g.people.length} « ${g.label} » (${g.people.slice(0, 4).join(', ')}${g.people.length > 4 ? '…' : ''})`);
  const more = clash.length - shown.length;
  $('clash-text').textContent = `Même nom : ${shown.join(' ; ')}${more ? ` ; et ${more} autre${more > 1 ? 's' : ''}` : ''}.`;
  $('fix').parentElement.hidden = style === 'full';
}
document.querySelectorAll('#infos input, #fix').forEach(i => i.onchange = draw);
document.querySelectorAll('[name=format]').forEach(r => r.onchange = () => { $('sheet').classList.remove('zoom'); draw(); });
$('owner').oninput = draw;
$('sheet').onclick = () => $('sheet').classList.toggle('zoom');
$('back').onclick = () => { $('result').hidden = true; $('start').hidden = false; };

/* Choix des contacts */
function fill() {
  const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = norm($('search').value.trim());
  $('list').innerHTML = contacts.filter(c => norm(c.name).includes(q)).map(c =>
    `<li><label><input type="checkbox" value="${c.id}"${off.has(c.id) ? '' : ' checked'}><span>${xml(c.name)}</span><em>${c.phone}</em></label></li>`).join('');
  $('all').textContent = off.size ? 'Tout cocher' : 'Tout décocher';
}
$('who').onclick = () => { $('search').value = ''; fill(); $('picker').showModal(); };
$('search').oninput = fill;
$('list').onchange = e => { e.target.checked ? off.delete(+e.target.value) : off.add(+e.target.value); $('all').textContent = off.size ? 'Tout cocher' : 'Tout décocher'; };
$('all').onclick = () => { off = new Set(off.size ? [] : contacts.map(c => c.id)); fill(); };
$('done').onclick = () => $('picker').close();
$('picker').onclose = draw;

/* Le PDF passe par la feuille de partage : Imprimer, Fichiers, AirDrop y sont déjà. */
$('print').onclick = async () => {
  const data = LostCall.pdf(sheets), name = 'LostCall.pdf';
  try {
    if (native?.Filesystem && native?.Share) {
      const { uri } = await native.Filesystem.writeFile({ path: name, data: btoa(data), directory: 'CACHE' });
      await native.Share.share({ files: [uri] });
      return native.Filesystem.deleteFile({ path: name, directory: 'CACHE' });
    }
    const file = new File([data], name, { type: 'application/pdf' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file] });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), target: '_blank' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch { /* partage annulé */ }
};
