/**
 * FactureFlash — Freelance Invoice, Quote & Pure-JS PDF 1.4 Binary Engine
 * Zero external dependencies — runs offline in Node.js, WKWebView, and Android WebView.
 */

export const VAT_RATES = [0, 5.5, 10, 20];
export const DOC_STATUSES = ['draft', 'sent', 'paid'];

export function roundMoney(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount, currency = 'EUR', lang = 'fr') {
  const symbols = { EUR: '€', USD: '$', GBP: '£', CHF: 'CHF' };
  const sym = symbols[currency] || '€';
  const num = roundMoney(amount).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return (currency === 'USD' || currency === 'GBP') ? `${sym}${num}` : `${num} ${sym}`;
}

export function toISODate(date = new Date()) {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10);
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function addDaysISO(isoDate, days) {
  const m = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const base = m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : new Date();
  base.setUTCDate(base.getUTCDate() + (Number(days) || 0));
  return toISODate(base);
}

/**
 * Generates strictly monotonic document numbers: FAC-2026-001 / DEV-2026-001
 */
export function generateDocumentNumber(type = 'invoice', existingDocs = [], year = new Date().getUTCFullYear()) {
  const prefix = type === 'quote' ? 'DEV' : 'FAC';
  const pattern = new RegExp(`^${prefix}-${year}-(\\d+)$`);
  let maxSeq = 0;
  for (const doc of existingDocs) {
    const match = String(doc?.number || '').match(pattern);
    if (match) {
      const n = Number(match[1]);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `${prefix}-${year}-${String(maxSeq + 1).padStart(3, '0')}`;
}

/**
 * Calculates HT, per-rate TVA breakdown, discount, and TTC with cent precision.
 * When vatExempt is true (Auto-entrepreneur Art. 293 B CGI), TVA is forced to 0%.
 */
export function calculateDocumentTotals(items = [], options = {}) {
  const vatExempt = Boolean(options.vatExempt);
  const discountPercent = Math.max(0, Math.min(100, Number(options.discountPercent) || 0));

  let rawSubtotalHT = 0;
  const computedItems = [];

  for (const item of items) {
    const qty = Math.max(0, Number(item.qty) || 0);
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const vatRate = vatExempt ? 0 : Math.max(0, Number(item.vatRate) || 0);
    const lineHT = roundMoney(qty * unitPrice);
    rawSubtotalHT = roundMoney(rawSubtotalHT + lineHT);
    computedItems.push({
      description: String(item.description || '').trim(),
      qty,
      unitPrice: roundMoney(unitPrice),
      vatRate,
      lineHT
    });
  }

  const discountAmount = roundMoney(rawSubtotalHT * (discountPercent / 100));
  const discountFactor = rawSubtotalHT > 0 ? (rawSubtotalHT - discountAmount) / rawSubtotalHT : 1;
  const subtotalHT = roundMoney(rawSubtotalHT - discountAmount);

  const vatMap = new Map();
  let totalVAT = 0;

  if (!vatExempt) {
    for (const ci of computedItems) {
      const discountedLine = ci.lineHT * discountFactor;
      const vatVal = roundMoney(discountedLine * (ci.vatRate / 100));
      if (ci.vatRate > 0) {
        vatMap.set(ci.vatRate, roundMoney((vatMap.get(ci.vatRate) || 0) + vatVal));
        totalVAT = roundMoney(totalVAT + vatVal);
      }
    }
  }

  const vatBreakdown = Array.from(vatMap.entries())
    .map(([rate, amount]) => ({ rate, amount }))
    .sort((a, b) => a.rate - b.rate);

  const totalTTC = roundMoney(subtotalHT + totalVAT);

  return {
    items: computedItems,
    rawSubtotalHT,
    discountPercent,
    discountAmount,
    subtotalHT,
    vatExempt,
    vatBreakdown,
    totalVAT,
    totalTTC
  };
}

export function resolveDocumentStatus(doc, refDate = toISODate(new Date())) {
  if (!doc) return 'draft';
  if (doc.status === 'paid') return 'paid';
  if (doc.status === 'sent' && doc.dueDate && doc.dueDate < toISODate(refDate)) {
    return 'overdue';
  }
  return doc.status || 'draft';
}

export function convertQuoteToInvoice(quote, existingDocs = [], refDate = toISODate(new Date())) {
  const year = Number(toISODate(refDate).slice(0, 4));
  const number = generateDocumentNumber('invoice', existingDocs, year);
  return {
    ...quote,
    id: `doc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    type: 'invoice',
    number,
    status: 'draft',
    issueDate: toISODate(refDate),
    dueDate: addDaysISO(refDate, 30),
    sourceQuoteNumber: quote.number,
    items: (quote.items || []).map((it) => ({ ...it }))
  };
}

export function computeRevenueStats(docs = [], refDate = toISODate(new Date())) {
  const ref = toISODate(refDate);
  let paidRevenue = 0;
  let pendingRevenue = 0;
  let overdueRevenue = 0;
  let quoteCount = 0;
  let invoiceCount = 0;
  let paidInvoices = 0;

  // Build 6-month trailing buckets (YYYY-MM)
  const refYear = Number(ref.slice(0, 4));
  const refMonth = Number(ref.slice(5, 7)); // 1..12
  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(refYear, refMonth - 1 - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    const label = key.slice(5, 7) + '/' + key.slice(2, 4);
    months.push({ key, label, paid: 0, billed: 0 });
  }
  const monthMap = new Map(months.map((m) => [m.key, m]));

  for (const doc of docs) {
    const totals = calculateDocumentTotals(doc.items, {
      vatExempt: doc.vatExempt,
      discountPercent: doc.discountPercent
    });
    const resolved = resolveDocumentStatus(doc, ref);
    const monthKey = String(doc.issueDate || '').slice(0, 7);

    if (doc.type === 'quote') {
      quoteCount += 1;
      continue;
    }

    invoiceCount += 1;
    const bucket = monthMap.get(monthKey);
    if (bucket) bucket.billed = roundMoney(bucket.billed + totals.totalTTC);

    if (resolved === 'paid') {
      paidRevenue = roundMoney(paidRevenue + totals.totalTTC);
      paidInvoices += 1;
      if (bucket) bucket.paid = roundMoney(bucket.paid + totals.totalTTC);
    } else if (resolved === 'overdue') {
      overdueRevenue = roundMoney(overdueRevenue + totals.totalTTC);
    } else if (resolved === 'sent') {
      pendingRevenue = roundMoney(pendingRevenue + totals.totalTTC);
    }
  }

  return {
    paidRevenue,
    pendingRevenue,
    overdueRevenue,
    invoiceCount,
    quoteCount,
    paidRate: invoiceCount > 0 ? Math.round((paidInvoices / invoiceCount) * 100) : 0,
    monthlySeries: months
  };
}

export function buildRevenueChartSVG(series = [], currency = 'EUR') {
  const w = 340;
  const h = 136;
  const padX = 18;
  const padTop = 18;
  const padBottom = 26;
  const chartH = h - padTop - padBottom;
  const maxVal = Math.max(100, ...series.map((s) => Math.max(s.paid, s.billed)));
  const step = (w - padX * 2) / Math.max(1, series.length);
  const barW = Math.min(28, step * 0.56);

  const bars = series.map((s, idx) => {
    const x = padX + idx * step + (step - barW) / 2;
    const billedH = Math.max(3, (s.billed / maxVal) * chartH);
    const paidH = Math.max(s.paid > 0 ? 4 : 0, (s.paid / maxVal) * chartH);
    const yBilled = padTop + (chartH - billedH);
    const yPaid = padTop + (chartH - paidH);
    return `
      <rect x="${x.toFixed(1)}" y="${yBilled.toFixed(1)}" width="${barW.toFixed(1)}" height="${billedH.toFixed(1)}" rx="6" fill="rgba(99,102,241,0.22)" />
      ${paidH > 0 ? `<rect x="${x.toFixed(1)}" y="${yPaid.toFixed(1)}" width="${barW.toFixed(1)}" height="${paidH.toFixed(1)}" rx="6" fill="#4F46E5" />` : ''}
      <text x="${(x + barW / 2).toFixed(1)}" y="${h - 8}" text-anchor="middle" fill="var(--muted)" font-size="10">${s.label}</text>
    `;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" class="rev-svg" role="img" aria-label="Revenue chart (${currency})">
    <line x1="${padX}" y1="${padTop + chartH}" x2="${w - padX}" y2="${padTop + chartH}" stroke="var(--border)" stroke-width="1" />
    ${bars}
  </svg>`;
}

// ---------------------------------------------------------------------------
// REAL PURE-JS PDF 1.4 BINARY GENERATOR (A4 595 x 842 pt, WinAnsi + Vectors)
// ---------------------------------------------------------------------------

/**
 * Encodes a JS string into PDF literal string bytes using WinAnsiEncoding (Latin-1 + Euro 0x80).
 * Escapes (, ), \ and writes non-ASCII bytes cleanly as 3-digit octal sequences (\351, \200, etc.).
 */
function encodePdfText(text) {
  const str = String(text ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00A0|\u202F/g, ' ');

  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code === 0x20AC) {
      // Euro sign in WinAnsiEncoding is 0x80 (octal 200)
      out += '\\200';
    } else if (code === 0x28 || code === 0x29 || code === 0x5C) {
      out += '\\' + str[i];
    } else if (code >= 0x20 && code <= 0x7E) {
      out += str[i];
    } else if (code >= 0xA0 && code <= 0xFF) {
      out += '\\' + code.toString(8).padStart(3, '0');
    } else {
      out += '?';
    }
  }
  return `(${out})`;
}

function wrapText(text, maxChars = 48) {
  const words = String(text || '').trim().split(/\s+/);
  const lines = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= maxChars) cur += ' ' + w;
    else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

function bytesToBase64(bytes) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i += 1) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

/**
 * Generates a real, spec-compliant PDF 1.4 invoice/quote with optional vector signature strokes.
 * signatureStrokes: Array<Array<{x: number, y: number}>> normalized in [0..1] x [0..1]
 */
export function generateInvoicePDF(doc, issuer = {}, client = {}, options = {}) {
  const lang = options.lang === 'en' ? 'en' : 'fr';
  const currency = options.currency || doc.currency || 'EUR';
  const watermark = Boolean(options.watermark);
  const signatureStrokes = Array.isArray(options.signatureStrokes) ? options.signatureStrokes : [];

  const totals = calculateDocumentTotals(doc.items || [], {
    vatExempt: doc.vatExempt ?? issuer.vatExempt,
    discountPercent: doc.discountPercent
  });

  const isQuote = doc.type === 'quote';
  const title = isQuote
    ? (lang === 'fr' ? 'DEVIS' : 'QUOTE')
    : (lang === 'fr' ? 'FACTURE' : 'INVOICE');

  const fmt = (n) => formatMoney(n, currency, lang).replace(/\u00A0|\u202F/g, ' ');

  const ops = [];
  const textAt = (x, y, str, size = 10, font = 'F1', r = 0.08, g = 0.10, b = 0.16) => {
    ops.push(`BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} Td ${encodePdfText(str)} Tj ET`);
  };
  const rectFill = (x, y, w, h, r, g, b) => {
    ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };
  const line = (x1, y1, x2, y2, width = 0.7, r = 0.85, g = 0.88, b = 0.92) => {
    ops.push(`${width.toFixed(2)} w ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  // Top executive navy banner (A4: 595 x 842 pt)
  rectFill(0, 742, 595, 100, 0.059, 0.090, 0.165);
  rectFill(0, 738, 595, 4, 0.310, 0.275, 0.898);

  // Header brand + document title
  textAt(42, 796, issuer.companyName || issuer.fullName || 'FactureFlash Studio', 18, 'F2', 1, 1, 1);
  if (issuer.siret) {
    textAt(42, 776, `SIRET : ${issuer.siret}`, 9.5, 'F1', 0.78, 0.83, 0.92);
  }
  if (issuer.email || issuer.phone) {
    textAt(42, 760, [issuer.email, issuer.phone].filter(Boolean).join('  |  '), 9, 'F1', 0.78, 0.83, 0.92);
  }

  textAt(400, 796, title, 22, 'F2', 1, 1, 1);
  textAt(400, 775, `${lang === 'fr' ? 'N°' : 'No.'} ${doc.number || 'FAC-2026-001'}`, 11, 'F2', 0.65, 0.72, 1);
  textAt(400, 758, `${lang === 'fr' ? 'Émis le' : 'Issued'}: ${doc.issueDate || toISODate()}`, 9, 'F1', 0.85, 0.88, 0.95);

  // Issuer & Client two-column block
  textAt(42, 712, lang === 'fr' ? 'ÉMETTEUR' : 'FROM', 8.5, 'F2', 0.31, 0.28, 0.90);
  const issuerLines = [
    issuer.companyName || issuer.fullName || '-',
    issuer.fullName && issuer.companyName ? issuer.fullName : '',
    ...wrapText(issuer.address || '', 42)
  ].filter(Boolean);
  issuerLines.slice(0, 4).forEach((ln, idx) => textAt(42, 696 - idx * 14, ln, 9.5, idx === 0 ? 'F2' : 'F1'));

  rectFill(310, 642, 243, 82, 0.965, 0.972, 0.988);
  textAt(324, 710, lang === 'fr' ? 'FACTURER À' : 'BILL TO', 8.5, 'F2', 0.31, 0.28, 0.90);
  const clientLines = [
    client.name || doc.clientName || (lang === 'fr' ? 'Client' : 'Client'),
    ...wrapText(client.address || '', 36),
    client.email || '',
    client.siret ? `SIRET: ${client.siret}` : ''
  ].filter(Boolean);
  clientLines.slice(0, 4).forEach((ln, idx) => textAt(324, 694 - idx * 14, ln, 9.5, idx === 0 ? 'F2' : 'F1'));

  // Dates strip
  textAt(42, 622, `${lang === 'fr' ? 'Échéance de paiement' : 'Payment Due'}: ${doc.dueDate || addDaysISO(doc.issueDate || toISODate(), 30)}`, 9.5, 'F2', 0.22, 0.25, 0.32);
  if (doc.sourceQuoteNumber) {
    textAt(310, 622, `${lang === 'fr' ? 'Réf. devis' : 'Quote Ref'}: ${doc.sourceQuoteNumber}`, 9.5, 'F1', 0.35, 0.40, 0.50);
  }

  // Table header
  let y = 594;
  rectFill(42, y - 6, 511, 24, 0.059, 0.090, 0.165);
  textAt(50, y + 2, lang === 'fr' ? 'DESCRIPTION' : 'DESCRIPTION', 8.5, 'F2', 1, 1, 1);
  textAt(326, y + 2, lang === 'fr' ? 'QTÉ' : 'QTY', 8.5, 'F2', 1, 1, 1);
  textAt(374, y + 2, lang === 'fr' ? 'PU HT' : 'UNIT', 8.5, 'F2', 1, 1, 1);
  textAt(442, y + 2, lang === 'fr' ? 'TVA' : 'TAX', 8.5, 'F2', 1, 1, 1);
  textAt(488, y + 2, lang === 'fr' ? 'TOTAL HT' : 'TOTAL', 8.5, 'F2', 1, 1, 1);

  y -= 26;
  const maxItems = 14;
  totals.items.slice(0, maxItems).forEach((item, idx) => {
    if (idx % 2 === 1) rectFill(42, y - 7, 511, 22, 0.975, 0.980, 0.992);
    const desc = (item.description || '-').slice(0, 46);
    textAt(50, y, desc, 9.5, 'F1');
    textAt(326, y, String(item.qty), 9.5, 'F1');
    textAt(374, y, fmt(item.unitPrice), 9.5, 'F1');
    textAt(442, y, `${item.vatRate}%`, 9.5, 'F1');
    textAt(488, y, fmt(item.lineHT), 9.5, 'F2');
    line(42, y - 7, 553, y - 7, 0.5, 0.90, 0.92, 0.95);
    y -= 22;
  });

  // Totals summary box (right aligned)
  y = Math.min(y - 12, 300);
  const boxTop = y;
  rectFill(340, boxTop - 78, 213, 86, 0.965, 0.972, 0.988);
  textAt(352, boxTop - 14, lang === 'fr' ? 'Sous-total HT' : 'Subtotal', 9.5, 'F1', 0.35, 0.40, 0.48);
  textAt(468, boxTop - 14, fmt(totals.subtotalHT), 9.5, 'F2');

  if (totals.discountAmount > 0) {
    textAt(352, boxTop - 30, `${lang === 'fr' ? 'Remise' : 'Discount'} (-${totals.discountPercent}%)`, 9, 'F1', 0.80, 0.25, 0.25);
    textAt(468, boxTop - 30, `-${fmt(totals.discountAmount)}`, 9, 'F1', 0.80, 0.25, 0.25);
  }

  textAt(352, boxTop - 46, totals.vatExempt ? (lang === 'fr' ? 'TVA (Art. 293 B)' : 'VAT (Exempt)') : (lang === 'fr' ? 'TVA totale' : 'Total Tax'), 9.5, 'F1', 0.35, 0.40, 0.48);
  textAt(468, boxTop - 46, fmt(totals.totalVAT), 9.5, 'F2');

  rectFill(340, boxTop - 84, 213, 28, 0.310, 0.275, 0.898);
  textAt(352, boxTop - 74, lang === 'fr' ? 'NET À PAYER TTC' : 'TOTAL DUE', 10.5, 'F2', 1, 1, 1);
  textAt(462, boxTop - 74, fmt(totals.totalTTC), 11, 'F2', 1, 1, 1);

  // Payment details & Signature block (left side)
  textAt(42, boxTop - 12, lang === 'fr' ? 'RÈGLEMENT PAR VIREMENT' : 'BANK TRANSFER DETAILS', 8.5, 'F2', 0.31, 0.28, 0.90);
  if (issuer.iban) textAt(42, boxTop - 28, `IBAN : ${issuer.iban}`, 9, 'F1');
  if (issuer.bic) textAt(42, boxTop - 42, `BIC : ${issuer.bic}`, 9, 'F1');
  if (doc.notes) textAt(42, boxTop - 58, doc.notes.slice(0, 56), 8.5, 'F1', 0.40, 0.45, 0.52);

  // Vector Signature Pad rendering
  const sigX = 360;
  const sigY = 122;
  const sigW = 185;
  const sigH = 62;
  textAt(sigX, sigY + sigH + 8, lang === 'fr' ? 'Signature & cachet :' : 'Authorized Signature:', 8.5, 'F2', 0.35, 0.40, 0.50);
  line(sigX, sigY, sigX + sigW, sigY, 0.6, 0.78, 0.82, 0.88);
  if (signatureStrokes.length > 0) {
    ops.push('1.4 w 1 J 1 j 0.08 0.12 0.30 RG');
    for (const stroke of signatureStrokes) {
      if (!Array.isArray(stroke) || stroke.length < 2) continue;
      const p0 = stroke[0];
      ops.push(`${(sigX + p0.x * sigW).toFixed(2)} ${(sigY + (1 - p0.y) * sigH).toFixed(2)} m`);
      for (let i = 1; i < stroke.length; i += 1) {
        const pt = stroke[i];
        ops.push(`${(sigX + pt.x * sigW).toFixed(2)} ${(sigY + (1 - pt.y) * sigH).toFixed(2)} l`);
      }
      ops.push('S');
    }
  }

  // Mandatory French / EU legal footer
  line(42, 92, 553, 92, 0.6, 0.85, 0.88, 0.92);
  if (totals.vatExempt) {
    textAt(42, 76, lang === 'fr' ? 'TVA non applicable, art. 293 B du CGI.' : 'VAT not applicable (French CGI Art. 293 B).', 8.5, 'F2', 0.25, 0.30, 0.40);
  }
  const legalLine = lang === 'fr'
    ? 'En cas de retard de paiement : pénalités au taux légal + indemnité forfaitaire de recouvrement de 40 € (art. D.441-5 C. com.).'
    : 'Late payment penalties apply after the due date in accordance with applicable commercial law.';
  textAt(42, 60, legalLine, 7.8, 'F1', 0.45, 0.50, 0.58);

  if (watermark) {
    textAt(42, 42, 'Generated with FactureFlash', 7.5, 'F1', 0.60, 0.64, 0.72);
  }

  const streamContent = ops.join('\n');
  const encoder = new TextEncoder();
  const streamBytes = encoder.encode(streamContent);

  const objects = [
    `1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`,
    `2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n`,
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    `4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`,
    `5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`,
    `6 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`
  ];

  // Assemble with exact byte offsets for xref table
  const parts = [];
  const header = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const headerBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x34, 0x0A, 0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]);
  parts.push(headerBytes);

  let offset = headerBytes.length;
  const offsets = [0];
  for (const objStr of objects) {
    offsets.push(offset);
    const b = encoder.encode(objStr);
    parts.push(b);
    offset += b.length;
  }

  const xrefStart = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  parts.push(encoder.encode(xref));

  const totalLen = parts.reduce((acc, p) => acc + p.length, 0);
  const bytes = new Uint8Array(totalLen);
  let cursor = 0;
  for (const p of parts) {
    bytes.set(p, cursor);
    cursor += p.length;
  }

  const safeNum = String(doc.number || 'FACTURE').replace(/[^a-zA-Z0-9_-]/g, '_');
  return {
    bytes,
    base64: bytesToBase64(bytes),
    filename: `${safeNum}.pdf`,
    byteLength: bytes.length,
    headerPreview: header.slice(0, 8)
  };
}
