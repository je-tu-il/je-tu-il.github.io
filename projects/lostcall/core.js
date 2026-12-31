/* LostCall : lecture des contacts, mise en page et PDF. Aucune dépendance, aucun réseau. */
(function (root) {
  // Largeurs Helvetica (millièmes de corps), caractères 32 à 126
  const W = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  const EXTRA = { 'œ': 0x9C, 'Œ': 0x8C, '’': 0x92, '…': 0x85, '€': 0x80 };
  const flat = c => c.normalize('NFD')[0];
  const width = (t, size, bold) => [...t].reduce((s, c) => {
    const i = flat(c).charCodeAt(0) - 32;
    return s + (c === '…' ? 1000 : c === '’' ? 222 : W[i] || 700);
  }, 0) * size / 1000 * (bold ? 1.06 : 1);

  // La police du PDF couvre l'alphabet latin : le reste (émojis, autres alphabets) est retiré
  const clean = t => [...String(t || '').normalize('NFC').replace(/[\u00a0\u202f]/g, ' ')]
    .map(c => c.charCodeAt(0) < 256 && c >= ' ' || EXTRA[c] ? c : (/[ -~]/.test(flat(c)) ? flat(c) : '')).join('').replace(/\s+/g, ' ').trim();
  const phone = t => {
    const s = String(t || '').replace(/[^\d+]/g, '');
    const fr = s.replace(/^(\+33|0033)(?=\d{9}$)/, '0');
    return /^0\d{9}$/.test(fr) ? fr.replace(/(\d\d)(?=\d)/g, '$1 ') : s;
  };

  // « 1990-03-14 », « 19900314 », « --0314 » (sans année) ou { day, month } : on garde jour/mois
  const birthday = b => {
    if (!b) return '';
    let m = b.month, d = b.day;
    if (typeof b === 'string') { const r = b.trim().match(/^(?:\d{4}|--)-?(\d\d)-?(\d\d)/); if (!r) return ''; [, m, d] = r; }
    return +d >= 1 && +d <= 31 && +m >= 1 && +m <= 12 ? `${String(+d).padStart(2, '0')}/${String(+m).padStart(2, '0')}` : '';
  };

  function tidy(list) {
    const seen = new Set(), out = [];
    let unreadable = 0;
    for (const c of list) {
      const tel = phone(c.phone);
      if (!tel) continue;
      const full = clean(c.name) || clean(c.org);
      const name = full && full + (c.tag ? ` (${c.tag})` : '');
      if (!name) { unreadable++; continue; }
      const key = name.toLowerCase() + tel;
      if (seen.has(key)) continue;
      seen.add(key);
      // Prénom et nom séparés si la fiche les donne ; sinon le premier mot est le prénom
      let first = clean(c.first), last = clean(c.last);
      if (!last && !first && clean(c.name)) { const w = full.split(' '); first = w.length > 1 ? w[0] : ''; last = w.slice(first ? 1 : 0).join(' '); }
      out.push({ id: out.length, name, phone: tel, who: c.who, full, first, last, tag: c.tag || '', org: clean(c.org), birthday: birthday(c.birthday) });
    }
    out.sort((a, b) => a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
    out.unreadable = unreadable;
    return out;
  }

  /* Ce qui s'imprime pour chaque contact. style : full « Léa Martin », initial « L. Martin », last « Martin ».
     clash : noms identiques portés par des personnes différentes. fix : leur redonner le prénom. */
  function present(contacts, { style = 'full', org = false, birthday = false, fix = false } = {}) {
    const short = c => {
      if (style === 'full' || !c.last) return c.full;
      return style === 'initial' && c.first ? `${c.first[0].toUpperCase()}. ${c.last}` : c.last;
    };
    const fold = t => [...t].map(flat).join('').toLowerCase(), groups = new Map();
    for (const c of contacts) {
      const k = fold(short(c));
      if (!groups.has(k)) groups.set(k, { label: short(c), people: new Map() });
      groups.get(k).people.set(c.who ?? c.id, c.full);
    }
    const clash = [...groups.values()].filter(g => g.people.size > 1).map(g => ({ label: g.label, people: [...g.people.values()] }));
    const doubled = new Set(clash.map(g => fold(g.label)));
    const list = contacts.map(c => {
      let name = short(c);
      if (fix && doubled.has(fold(name))) name = style === 'full' ? c.full : [c.last, c.first].filter(Boolean).join(' ') || c.full;
      const key = style === 'full' ? name : c.last || name;
      return { ...c, key, name: name + (c.tag ? ` (${c.tag})` : '') + (org && c.org && c.org !== c.full ? `, ${c.org}` : ''), extra: birthday ? c.birthday : '' };
    }).sort((a, b) => a.key.localeCompare(b.key, 'fr', { sensitivity: 'base' }) || a.name.localeCompare(b.name, 'fr', { sensitivity: 'base' }));
    return { list, clash };
  }

  // Une ligne par numéro ; le type (domicile, travail) distingue les numéros d'une même personne
  function fromNative(contacts) {
    const types = { home: 'maison', work: 'travail', company: 'travail' };
    return tidy(contacts.flatMap((c, who) => (c.phones || []).map((p, i) => ({
      name: c.name?.display || [c.name?.given, c.name?.family].filter(Boolean).join(' '), tag: i ? types[p.type] : '', who,
      first: c.name?.given, last: c.name?.family, org: c.organization?.company, birthday: c.birthday, phone: p.number
    }))));
  }

  const quoted = s => {
    const bytes = [];
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '=' && /^[0-9A-F]{2}$/i.test(s.substr(i + 1, 2))) { bytes.push(parseInt(s.substr(i + 1, 2), 16)); i += 2; }
      else bytes.push(...new TextEncoder().encode(s[i]));
    }
    return new TextDecoder().decode(new Uint8Array(bytes));
  };
  function parseVCF(text) {
    const out = [];
    let who = 0;
    for (const card of text.replace(/=\r?\n/g, '').replace(/\r?\n[ \t]/g, '').split(/BEGIN:VCARD/i).slice(1)) {
      let name = '', alt = '', org = '', first = '', last = '', birthday = '';
      const tels = [];
      for (const line of card.split(/\r?\n/)) {
        const m = line.match(/^(?:item\d+\.)?([A-Z-]+)([^:]*):(.*)$/i);
        if (!m) continue;
        const key = m[1].toUpperCase();
        const v = (/QUOTED-PRINTABLE/i.test(m[2]) ? quoted(m[3]) : m[3]).replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
        if (key === 'FN') name = v;
        else if (key === 'N') { const p = v.split(';'); [last, first] = p; alt = [first, last].filter(Boolean).join(' '); }
        else if (key === 'BDAY') birthday = v;
        else if (key === 'ORG') org = v.replace(/;+/g, ' ');
        else if (key === 'TEL') tels.push(v.replace(/^tel:/i, ''));
      }
      for (const t of tels) out.push({ name: name || alt, first, last, birthday, org, phone: t, who });
      who++;
    }
    return out;
  }
  function parseCSV(text) {
    const lines = text.replace(/^\ufeff/, '').split(/\r?\n/).filter(l => l.trim());
    if (lines.length < 2) return [];
    const sep = [',', ';', '\t'].sort((a, b) => lines[0].split(b).length - lines[0].split(a).length)[0];
    const cells = l => { const o = ['']; let q = false; for (const c of l) c === '"' ? q = !q : c === sep && !q ? o.push('') : o[o.length - 1] += c; return o.map(x => x.trim()); };
    const head = cells(lines[0]).map(h => h.toLowerCase());
    const find = re => head.findIndex(h => re.test(h));
    const first = find(/first|given|pr[ée]nom/), last = find(/last|family|^nom( de famille)?$/), full = find(/^name$|display|nom complet|^nom$/), org = find(/organi[sz]ation.*name|^company|entreprise|soci[ée]t[ée]/), bday = find(/birthday|anniversaire|naissance/);
    const tels = head.map((h, i) => /(phone|t[ée]l|mobile|portable).*(value|number|num[ée]ro)?/.test(h) && !/label|type/.test(h) ? i : -1).filter(i => i >= 0);
    return lines.slice(1).flatMap((l, who) => {
      const r = cells(l), name = [r[first], r[last]].filter(Boolean).join(' ') || r[full] || '';
      return tels.flatMap(i => (r[i] || '').split(':::')).filter(Boolean).map(p => ({ name, first: r[first], last: first >= 0 ? r[last] : '', org: r[org], birthday: r[bday], phone: p, who }));
    });
  }
  const parseFile = text => tidy(/BEGIN:VCARD/i.test(text) ? parseVCF(text) : parseCSV(text));

  /* --- Mise en page : renvoie des feuilles A4 faites de textes et de traits, en points ---------- */
  const A4 = [595.28, 841.89];
  const FORMATS = {
    // Une feuille pliée en 8. Rangée du haut tête en bas : c'est l'ordre d'un livret coupé au centre.
    livret: { w: A4[1], h: A4[0], cols: 4, rows: 2, order: [1, 8, 7, 6, 2, 3, 4, 5], flipTop: true, cover: true, max: 9, min: 5 },
    poche: { w: A4[0], h: A4[1], cols: 2, rows: 2, order: [1, 2, 3, 4], max: 9, min: 5 },
    page: { w: A4[0], h: A4[1], cols: 1, rows: 1, order: [1], max: 11, min: 7 }
  };

  function plan(count, f, size, em) {
    const pad = f.cols === 1 ? 34 : 15, pw = f.w / f.cols - pad * 2, ph = f.h / f.rows - pad * 2;
    const colW = Math.max(size * em, 1), cols = Math.max(1, Math.floor((pw + 8) / (colW + 8)));
    const line = size * 1.32, rows = Math.floor(ph / line);
    return { pad, pw, ph, cols, line, rows, perPanel: cols * rows, size };
  }

  function layout(contacts, format, opts = {}) {
    const f = FORMATS[format], panels = f.order.length, firstContent = f.cover ? 1 : 0;
    // Une lettre d'index occupe une ligne
    const lines = [];
    let letter = '';
    for (const c of contacts) {
      const l = flat((c.key || c.name)[0]).toUpperCase(), k = /[A-Z]/.test(l) ? l : '#';
      if (k !== letter) { letter = k; lines.push({ letter }); }
      lines.push(c);
    }
    // Le plus grand caractère qui tient sur une seule feuille
    const em = contacts.some(c => c.extra) ? 20 : 17;   // la date d'anniversaire prend trois caractères de large
    let p = plan(lines.length, f, f.min, em);
    for (let s = f.max; s >= f.min; s -= .25) { const t = plan(lines.length, f, s, em); if (t.perPanel * (panels - firstContent) >= lines.length) { p = t; break; } }

    const pages = [], per = p.rows;
    for (let i = 0; i < lines.length;) {           // colonnes, sans lettre orpheline en bas
      let n = Math.min(per, lines.length - i);
      if (n === per && lines[i + n - 1].letter && n > 1) n--;
      pages.push(lines.slice(i, i + n)); i += n;
    }
    const contentPanels = [];
    for (let i = 0; i < pages.length; i += p.cols) contentPanels.push(pages.slice(i, i + p.cols));
    const perSheet = panels - firstContent, sheets = [];
    for (let s = 0; s < Math.max(1, Math.ceil(contentPanels.length / perSheet)); s++) {
      const ops = [];
      f.order.forEach((num, slot) => {
        const col = slot % f.cols, row = Math.floor(slot / f.cols), flip = !!f.flipTop && row === 0;
        const pw = f.w / f.cols, ph = f.h / f.rows, panel = { x: col * pw, y: row * ph, w: pw, h: ph, flip };
        const put = (x, y, text, size, bold) => ops.push({ t: text, size, bold: !!bold, flip,
          x: flip ? panel.x + pw - x : panel.x + x, y: flip ? panel.y + ph - y : panel.y + y });
        const rule = (x1, y1, x2, y2, w) => { const m = (x, y) => flip ? [panel.x + pw - x, panel.y + ph - y] : [panel.x + x, panel.y + y]; ops.push({ line: [...m(x1, y1), ...m(x2, y2)], w }); };
        if (f.cover && num === 1) {
          put(p.pad, 62, 'Répertoire', 24, true);
          put(p.pad, 80, `${contacts.length} numéros`, 9);
          rule(p.pad, ph - 62, pw - p.pad, ph - 62, .6);
          put(p.pad, ph - 48, 'En cas de perte, appeler', 7);
          put(p.pad, ph - 30, clean(opts.owner) || '', 12, true);
          return;
        }
        const cols = contentPanels[s * perSheet + num - 1 - firstContent] || [], gap = 8, cw = (p.pw - gap * (p.cols - 1)) / p.cols;
        cols.forEach((colLines, ci) => colLines.forEach((l, li) => {
          const x = p.pad + ci * (cw + gap), y = p.pad + (li + 1) * p.line - p.size * .3;
          if (l.letter) { put(x, y, l.letter, p.size * 1.05, true); rule(x + p.size * 1.1, y - p.size * .3, x + cw, y - p.size * .3, .4); return; }
          const tw = width(l.phone, p.size, true) + (l.extra ? width(l.extra, p.size) + p.size * .6 : 0);
          let name = l.name;
          if (width(name, p.size) > cw - tw - 4) { while (name && width(name + '…', p.size) > cw - tw - 4) name = name.slice(0, -1); name = name.trimEnd() + '…'; }
          put(x, y, name, p.size); put(x + cw - width(l.phone, p.size, true), y, l.phone, p.size, true);
          if (l.extra) put(x + cw - tw, y, l.extra, p.size);
        }));
      });
      const cuts = [];
      for (let c = 1; c < f.cols; c++) cuts.push([f.w / f.cols * c, 0, f.w / f.cols * c, f.h]);
      for (let r = 1; r < f.rows; r++) cuts.push([0, f.h / f.rows * r, f.w, f.h / f.rows * r]);
      const slit = f.cover ? [f.w / 4, f.h / 2, f.w * 3 / 4, f.h / 2] : null;
      sheets.push({ w: f.w, h: f.h, ops, cuts, slit });
    }
    return { sheets, size: p.size };
  }

  /* --- PDF ------------------------------------------------------------------------------------- */
  function pdf(sheets) {
    const n = v => +v.toFixed(2), objs = [], str = t => '(' + [...t].map(c => {
      const code = EXTRA[c] || c.charCodeAt(0);
      return '\\()'.includes(c) ? '\\' + c : code < 127 ? c : '\\' + code.toString(8).padStart(3, '0');
    }).join('') + ')';
    const kids = sheets.map((_, i) => `${5 + i * 2} 0 R`).join(' ');
    objs.push('<< /Type /Catalog /Pages 2 0 R >>', `<< /Type /Pages /Kids [${kids}] /Count ${sheets.length} >>`);
    for (const b of ['Helvetica', 'Helvetica-Bold']) objs.push(`<< /Type /Font /Subtype /Type1 /BaseFont /${b} /Encoding /WinAnsiEncoding >>`);
    sheets.forEach((s, i) => {
      const c = ['0.7 G 0.4 w [3 3] 0 d'];
      for (const [a, b, d, e] of s.cuts) c.push(`${n(a)} ${n(s.h - b)} m ${n(d)} ${n(s.h - e)} l S`);
      c.push('[] 0 d 0 G');
      if (s.slit) c.push(`0.8 w ${n(s.slit[0])} ${n(s.h - s.slit[1])} m ${n(s.slit[2])} ${n(s.h - s.slit[3])} l S`);
      for (const o of s.ops) c.push(o.line ? `${o.w} w ${n(o.line[0])} ${n(s.h - o.line[1])} m ${n(o.line[2])} ${n(s.h - o.line[3])} l S`
        : `BT /F${o.bold ? 2 : 1} ${n(o.size)} Tf ${o.flip ? '-1 0 0 -1' : '1 0 0 1'} ${n(o.x)} ${n(s.h - o.y)} Tm ${str(o.t)} Tj ET`);
      const body = c.join('\n');
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${s.w} ${s.h}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`,
        `<< /Length ${body.length} >>\nstream\n${body}\nendstream`);
    });
    let out = '%PDF-1.4\n';
    const at = objs.map((o, i) => { const p = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return p; });
    const x = out.length;
    return out + `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map(a => String(a).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  }

  const api = { fromNative, parseFile, present, layout, pdf, phone, clean, width, FORMATS };
  if (typeof module !== 'undefined') module.exports = api; else root.LostCall = api;
})(this);
