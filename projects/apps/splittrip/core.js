/**
 * SplitTrip — Offline Group Expense Splitter, Multi-Currency Converter,
 * Exact Minimum-Cash-Flow Debt Simplification Solver & Pure-JS PDF-1.4 Exporter.
 * Zero external dependencies — runs in Node.js, WKWebView, and Android WebView.
 */

export const CURRENCIES = {
  EUR: { code: 'EUR', symbol: '€', ratePerEur: 1.0, nameFr: 'Euro', nameEn: 'Euro' },
  USD: { code: 'USD', symbol: '$', ratePerEur: 1.08, nameFr: 'Dollar US', nameEn: 'US Dollar' },
  GBP: { code: 'GBP', symbol: '£', ratePerEur: 0.85, nameFr: 'Livre Sterling', nameEn: 'British Pound' },
  CHF: { code: 'CHF', symbol: 'CHF', ratePerEur: 0.95, nameFr: 'Franc Suisse', nameEn: 'Swiss Franc' },
  JPY: { code: 'JPY', symbol: '¥', ratePerEur: 164.0, nameFr: 'Yen Japonais', nameEn: 'Japanese Yen' },
  CAD: { code: 'CAD', symbol: 'CA$', ratePerEur: 1.48, nameFr: 'Dollar Canadien', nameEn: 'Canadian Dollar' },
  AUD: { code: 'AUD', symbol: 'A$', ratePerEur: 1.65, nameFr: 'Dollar Australien', nameEn: 'Australian Dollar' },
  MAD: { code: 'MAD', symbol: 'MAD', ratePerEur: 10.8, nameFr: 'Dirham Marocain', nameEn: 'Moroccan Dirham' },
  THB: { code: 'THB', symbol: '฿', ratePerEur: 38.5, nameFr: 'Baht Thaïlandais', nameEn: 'Thai Baht' }
};

export const SPLIT_MODES = ['equal', 'exact', 'percentage', 'shares'];

export const EXPENSE_CATEGORIES = [
  { id: 'food', icon: '🍽️', labelFr: 'Resto / Bar', labelEn: 'Food & Drink' },
  { id: 'stay', icon: '🏨', labelFr: 'Hébergement', labelEn: 'Lodging' },
  { id: 'transport', icon: '✈️', labelFr: 'Transport', labelEn: 'Transport' },
  { id: 'activity', icon: '🎟️', labelFr: 'Activités', labelEn: 'Activities' },
  { id: 'groceries', icon: '🛒', labelFr: 'Courses', labelEn: 'Groceries' },
  { id: 'settlement', icon: '🤝', labelFr: 'Remboursement', labelEn: 'Settlement' }
];

export function roundMoney(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function toCents(val) {
  const n = Number(val);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100);
}

export function fromCents(cents) {
  return roundMoney((Number(cents) || 0) / 100);
}

export function formatMoney(amount, currency = 'EUR', lang = 'fr') {
  const cur = CURRENCIES[currency] || CURRENCIES.EUR;
  const rounded = roundMoney(amount);
  const absFormatted = Math.abs(rounded).toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    minimumFractionDigits: currency === 'JPY' ? 0 : 2,
    maximumFractionDigits: currency === 'JPY' ? 0 : 2
  });
  const sign = rounded < 0 ? '-' : '';
  if (currency === 'USD' || currency === 'GBP' || currency === 'JPY' || currency === 'CAD' || currency === 'AUD') {
    return `${sign}${cur.symbol}${absFormatted}`;
  }
  return `${sign}${absFormatted} ${cur.symbol}`;
}

export function toISODate(date = new Date()) {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10);
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/**
 * Converts an amount from any supported currency to any other supported currency.
 * Optional customRates maps currency code -> units per 1 EUR.
 */
export function convertAmount(amount, fromCurrency = 'EUR', toCurrency = 'EUR', customRates = null) {
  const n = Number(amount) || 0;
  if (fromCurrency === toCurrency) return roundMoney(n);
  const fromRate = (customRates && customRates[fromCurrency]) || (CURRENCIES[fromCurrency]?.ratePerEur) || 1;
  const toRate = (customRates && customRates[toCurrency]) || (CURRENCIES[toCurrency]?.ratePerEur) || 1;
  const inEur = n / fromRate;
  return roundMoney(inEur * toRate);
}

/**
 * Distributes integer cents across weighted entries using largest-remainder method
 * so the sum of distributed cents equals totalCents EXACTLY.
 */
function distributeCentsByWeights(totalCents, entries) {
  if (!entries.length) return {};
  const totalWeight = entries.reduce((acc, e) => acc + Math.max(0, Number(e.weight) || 0), 0);
  if (totalWeight <= 0) {
    // Fallback to equal distribution among listed entries
    return distributeCentsByWeights(totalCents, entries.map((e) => ({ id: e.id, weight: 1 })));
  }

  const raw = entries.map((e, idx) => {
    const exact = (totalCents * Math.max(0, Number(e.weight) || 0)) / totalWeight;
    const floored = Math.floor(exact);
    return { id: e.id, idx, floored, frac: exact - floored };
  });

  let remainder = totalCents - raw.reduce((acc, r) => acc + r.floored, 0);
  const byFrac = [...raw].sort((a, b) => (b.frac - a.frac) || (a.idx - b.idx));
  for (let i = 0; i < byFrac.length && remainder > 0; i += 1) {
    byFrac[i].floored += 1;
    remainder -= 1;
  }

  const out = {};
  for (const r of raw) out[r.id] = r.floored;
  return out;
}

/**
 * Computes exact per-member owed amounts (in baseCurrency) for a single expense.
 * Supports modes: 'equal', 'exact', 'percentage', 'shares'.
 */
export function computeExpenseShares(expense, members = [], baseCurrency = 'EUR', customRates = null) {
  const memberIds = members.map((m) => m.id);
  const activeIds = Array.isArray(expense.participants) && expense.participants.length > 0
    ? expense.participants.filter((id) => memberIds.includes(id))
    : memberIds;

  const convertedTotal = convertAmount(expense.amount, expense.currency || baseCurrency, baseCurrency, customRates);
  const totalCents = toCents(convertedTotal);
  const mode = SPLIT_MODES.includes(expense.splitMode) ? expense.splitMode : 'equal';
  const splits = expense.splits || {};

  let centMap = {};

  if (mode === 'equal') {
    centMap = distributeCentsByWeights(totalCents, activeIds.map((id) => ({ id, weight: 1 })));
  } else if (mode === 'exact') {
    // Convert each exact split from expense currency to baseCurrency, then reconcile rounding drift to totalCents
    const convertedEntries = activeIds.map((id) => ({
      id,
      weight: Math.max(0, Number(splits[id]) || 0)
    }));
    const rawSum = convertedEntries.reduce((acc, e) => acc + e.weight, 0);
    if (rawSum > 0) {
      centMap = distributeCentsByWeights(totalCents, convertedEntries);
    } else {
      centMap = distributeCentsByWeights(totalCents, activeIds.map((id) => ({ id, weight: 1 })));
    }
  } else if (mode === 'percentage') {
    const pctEntries = activeIds.map((id) => ({
      id,
      weight: Math.max(0, Number(splits[id]) || 0)
    }));
    centMap = distributeCentsByWeights(totalCents, pctEntries);
  } else if (mode === 'shares') {
    const shareEntries = activeIds.map((id) => ({
      id,
      weight: Math.max(0, Number(splits[id]) || 0)
    }));
    centMap = distributeCentsByWeights(totalCents, shareEntries);
  }

  const shares = {};
  for (const id of memberIds) {
    shares[id] = fromCents(centMap[id] || 0);
  }

  return {
    convertedTotal,
    totalCents,
    shares,
    sharesCents: centMap
  };
}

/**
 * Computes trip total spent and exact per-member paid, owed, and net balances.
 * Net > 0 means others owe this person (creditor).
 * Net < 0 means this person owes the group (debtor).
 */
export function computeTripBalances(trip) {
  const members = Array.isArray(trip?.members) ? trip.members : [];
  const expenses = Array.isArray(trip?.expenses) ? trip.expenses : [];
  const baseCurrency = trip?.baseCurrency || 'EUR';
  const customRates = trip?.customRates || null;

  const paidCents = {};
  const owedCents = {};
  for (const m of members) {
    paidCents[m.id] = 0;
    owedCents[m.id] = 0;
  }

  let totalSpentCents = 0;
  const enrichedExpenses = [];

  for (const exp of expenses) {
    const computed = computeExpenseShares(exp, members, baseCurrency, customRates);
    if (exp.category !== 'settlement') {
      totalSpentCents += computed.totalCents;
    }
    if (paidCents[exp.paidBy] !== undefined) {
      paidCents[exp.paidBy] += computed.totalCents;
    }
    for (const [mid, c] of Object.entries(computed.sharesCents)) {
      if (owedCents[mid] !== undefined) {
        owedCents[mid] += c;
      }
    }
    enrichedExpenses.push({
      ...exp,
      convertedAmount: computed.convertedTotal,
      shares: computed.shares
    });
  }

  const perMember = members.map((m) => {
    const paid = paidCents[m.id] || 0;
    const owed = owedCents[m.id] || 0;
    const netCents = paid - owed;
    return {
      id: m.id,
      name: m.name,
      paid: fromCents(paid),
      owed: fromCents(owed),
      net: fromCents(netCents),
      netCents
    };
  });

  return {
    baseCurrency,
    totalSpent: fromCents(totalSpentCents),
    expenseCount: expenses.filter((e) => e.category !== 'settlement').length,
    perMember,
    enrichedExpenses
  };
}

// ---------------------------------------------------------------------------
// EXACT MINIMUM-CASH-FLOW DEBT SIMPLIFICATION GRAPH SOLVER
// ---------------------------------------------------------------------------

/**
 * Settles a single zero-sum subset of balances using minimum (k - 1) transfers.
 */
function settleSubsetGreedy(items) {
  const debtors = items.filter((x) => x.netCents < 0).map((x) => ({ ...x, rem: -x.netCents }));
  const creditors = items.filter((x) => x.netCents > 0).map((x) => ({ ...x, rem: x.netCents }));
  const transfers = [];

  debtors.sort((a, b) => b.rem - a.rem);
  creditors.sort((a, b) => b.rem - a.rem);

  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i];
    const c = creditors[j];
    const amt = Math.min(d.rem, c.rem);
    if (amt > 0) {
      transfers.push({
        fromId: d.id,
        fromName: d.name,
        toId: c.id,
        toName: c.name,
        amount: fromCents(amt),
        amountCents: amt
      });
      d.rem -= amt;
      c.rem -= amt;
    }
    if (d.rem === 0) i += 1;
    if (c.rem === 0) j += 1;
  }
  return transfers;
}

/**
 * Exact minimum-transaction debt solver!
 * Finding the minimum number of transfers among N non-zero participants is equivalent
 * to partitioning them into the MAXIMUM number `k` of disjoint non-empty zero-sum subsets,
 * yielding exactly `N - k` transfers (provably optimal!).
 *
 * Uses:
 *  1) Exact 2-person direct cancellation pairs first (always optimal, shrinks state fast).
 *  2) Bitmask DP over up to 14 remaining non-zero participants to find the provably optimal
 *     maximum-subset zero-sum partition.
 *  3) Clean greedy fallback for any group > 14 active non-zero balances.
 */
export function computeSettlements(perMember = []) {
  let active = perMember
    .map((m) => ({
      id: m.id,
      name: m.name,
      netCents: m.netCents !== undefined ? Math.round(m.netCents) : toCents(m.net)
    }))
    .filter((m) => Math.abs(m.netCents) > 0);

  if (active.length <= 1) return [];

  const transfers = [];

  // Phase 1: Extract exact 1-to-1 cancelling pairs (subset size 2, optimal by exchange argument)
  const used = new Set();
  for (let i = 0; i < active.length; i += 1) {
    if (used.has(i) || active[i].netCents >= 0) continue;
    for (let j = 0; j < active.length; j += 1) {
      if (used.has(j) || active[j].netCents <= 0) continue;
      if (active[i].netCents + active[j].netCents === 0) {
        used.add(i);
        used.add(j);
        transfers.push({
          fromId: active[i].id,
          fromName: active[i].name,
          toId: active[j].id,
          toName: active[j].name,
          amount: fromCents(active[j].netCents),
          amountCents: active[j].netCents
        });
        break;
      }
    }
  }

  active = active.filter((_, idx) => !used.has(idx));
  if (active.length <= 1) return transfers;

  // Phase 2: Exact bitmask DP maximum zero-sum partition (for N <= 14)
  const n = active.length;
  if (n <= 14) {
    const totalMasks = 1 << n;
    const subsetSum = new Int32Array(totalMasks);
    for (let mask = 1; mask < totalMasks; mask += 1) {
      const lsb = mask & -mask;
      const bit = Math.clz32(lsb) ^ 31;
      subsetSum[mask] = subsetSum[mask ^ lsb] + active[bit].netCents;
    }

    // Collect minimal zero-sum subsets (no proper non-empty subset also sums to 0)
    // dp[mask] = max number of zero-sum subsets partitioning `mask`
    const dp = new Int16Array(totalMasks);
    const parent = new Int32Array(totalMasks);
    dp.fill(-1);
    dp[0] = 0;

    for (let mask = 1; mask < totalMasks; mask += 1) {
      if (subsetSum[mask] !== 0) continue;
      dp[mask] = 1;
      parent[mask] = mask;
      // Enumerate proper submasks of `mask`
      for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
        if (subsetSum[sub] === 0 && dp[sub] > 0 && dp[mask ^ sub] > 0) {
          const candidate = dp[sub] + dp[mask ^ sub];
          if (candidate > dp[mask]) {
            dp[mask] = candidate;
            parent[mask] = sub;
          }
        }
      }
    }

    const fullMask = totalMasks - 1;
    if (dp[fullMask] > 0) {
      const partitions = [];
      const stack = [fullMask];
      while (stack.length > 0) {
        const cur = stack.pop();
        const sub = parent[cur];
        if (sub === cur || sub === 0) {
          const group = [];
          for (let i = 0; i < n; i += 1) {
            if (cur & (1 << i)) group.push(active[i]);
          }
          partitions.push(group);
        } else {
          stack.push(sub, cur ^ sub);
        }
      }

      for (const grp of partitions) {
        transfers.push(...settleSubsetGreedy(grp));
      }
      return transfers;
    }
  }

  // Phase 3: Fallback greedy solver for > 14 active non-zero balances
  transfers.push(...settleSubsetGreedy(active));
  return transfers;
}

// ---------------------------------------------------------------------------
// PER-PERSON BALANCE DIVERGING SVG BAR CHART
// ---------------------------------------------------------------------------

export function buildBalanceChartSVG(perMember = [], currency = 'EUR', lang = 'fr') {
  const rowH = 34;
  const padTop = 14;
  const padBottom = 14;
  const w = 340;
  const h = Math.max(72, padTop + padBottom + perMember.length * rowH);
  const centerX = 188;
  const maxBarW = 112;
  const maxAbs = Math.max(1, ...perMember.map((m) => Math.abs(m.net)));

  const escXml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const rows = perMember.map((m, idx) => {
    const y = padTop + idx * rowH;
    const barW = Math.max(m.net === 0 ? 2 : 6, (Math.abs(m.net) / maxAbs) * maxBarW);
    const isPos = m.net >= 0;
    const xBar = isPos ? centerX : centerX - barW;
    const fill = m.net === 0 ? '#64748B' : (isPos ? '#10B981' : '#F43F5E');
    const valStr = `${m.net > 0 ? '+' : ''}${formatMoney(m.net, currency, lang)}`;

    return `
      <g>
        <text x="8" y="${y + 18}" fill="var(--text)" font-size="11.5" font-weight="700">${escXml(m.name.slice(0, 12))}</text>
        <rect x="${xBar.toFixed(1)}" y="${y + 6}" width="${barW.toFixed(1)}" height="16" rx="6" fill="${fill}" />
        <text x="${w - 6}" y="${y + 18}" text-anchor="end" fill="${fill}" font-size="11" font-weight="800">${escXml(valStr)}</text>
      </g>
    `;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" class="balance-svg" role="img" aria-label="Per-person balances">
    <line x1="${centerX}" y1="${padTop - 4}" x2="${centerX}" y2="${h - padBottom + 4}" stroke="var(--border)" stroke-width="1.5" stroke-dasharray="3 3" />
    ${rows}
  </svg>`;
}

// ---------------------------------------------------------------------------
// 1-TAP WHATSAPP / SMS FORMATTED SUMMARY
// ---------------------------------------------------------------------------

export function formatWhatsAppSummary(trip, lang = 'fr') {
  const isFr = lang !== 'en';
  const stats = computeTripBalances(trip);
  const settlements = computeSettlements(stats.perMember);
  const cur = stats.baseCurrency;

  const lines = [
    `✈️ *${trip.name}* — SplitTrip`,
    `${isFr ? '💰 Total des dépenses' : '💰 Total Spent'}: *${formatMoney(stats.totalSpent, cur, lang)}* (${stats.expenseCount} ${isFr ? 'dépenses' : 'expenses'})`,
    '',
    isFr ? '📊 *Soldes par participant :*' : '📊 *Per-person balances:*'
  ];

  for (const m of stats.perMember) {
    const sign = m.net > 0 ? '+' : '';
    const icon = m.net > 0 ? '🟢' : (m.net < 0 ? '🔴' : '⚪');
    lines.push(`${icon} ${m.name}: ${sign}${formatMoney(m.net, cur, lang)}`);
  }

  lines.push('');
  lines.push(isFr ? '💸 *Remboursements simplifiés (minimum de virements) :*' : '💸 *Simplified transfers (minimum payments):*');

  if (settlements.length === 0) {
    lines.push(isFr ? '✅ Tous les comptes sont déjà équilibrés !' : '✅ Everyone is already settled up!');
  } else {
    for (const tr of settlements) {
      lines.push(`• *${tr.fromName}* ➔ *${tr.toName}* : *${formatMoney(tr.amount, cur, lang)}*`);
    }
  }

  return lines.join('\n');
}

// ---------------------------------------------------------------------------
// PURE-JS PDF 1.4 TRIP SETTLEMENT SUMMARY BINARY EXPORTER (A4 595 x 842 pt)
// ---------------------------------------------------------------------------

function encodePdfText(text) {
  const str = String(text ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2192|\u2794/g, '->')
    .replace(/\u00A0|\u202F/g, ' ');

  let out = '';
  for (let i = 0; i < str.length; i += 1) {
    const code = str.charCodeAt(i);
    if (code === 0x20AC) {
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
 * Generates a real, spec-compliant PDF 1.4 settlement report for a SplitTrip group.
 */
export function generateTripSummaryPDF(trip, options = {}) {
  const lang = options.lang === 'en' ? 'en' : 'fr';
  const watermark = Boolean(options.watermark);
  const stats = computeTripBalances(trip);
  const settlements = computeSettlements(stats.perMember);
  const cur = stats.baseCurrency;
  const fmt = (n) => formatMoney(n, cur, lang).replace(/\u00A0|\u202F/g, ' ');

  const ops = [];
  const textAt = (x, y, str, size = 10, font = 'F1', r = 0.08, g = 0.12, b = 0.18) => {
    ops.push(`BT /${font} ${size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} Td ${encodePdfText(str)} Tj ET`);
  };
  const rectFill = (x, y, w, h, r, g, b) => {
    ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };
  const line = (x1, y1, x2, y2, width = 0.6, r = 0.85, g = 0.89, b = 0.93) => {
    ops.push(`${width.toFixed(2)} w ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  // Top ocean-slate header banner
  rectFill(0, 746, 595, 96, 0.039, 0.078, 0.114);
  rectFill(0, 742, 595, 4, 0.055, 0.647, 0.914);

  textAt(42, 800, 'SplitTrip', 19, 'F2', 0.055, 0.647, 0.914);
  textAt(42, 778, trip.name || 'Trip Summary', 15, 'F2', 1, 1, 1);
  textAt(42, 760, `${lang === 'fr' ? 'Généré le' : 'Generated'}: ${toISODate(new Date())}  |  ${lang === 'fr' ? 'Devise' : 'Currency'}: ${cur}`, 9, 'F1', 0.78, 0.84, 0.90);

  textAt(395, 796, lang === 'fr' ? 'BILAN DE VOYAGE' : 'TRIP SETTLEMENT', 14, 'F2', 1, 1, 1);
  textAt(395, 776, `${lang === 'fr' ? 'Total' : 'Total'}: ${fmt(stats.totalSpent)}`, 11.5, 'F2', 0.063, 0.725, 0.506);
  textAt(395, 760, `${stats.perMember.length} ${lang === 'fr' ? 'participants' : 'members'} • ${stats.expenseCount} ${lang === 'fr' ? 'dépenses' : 'expenses'}`, 9, 'F1', 0.80, 0.86, 0.92);

  // Section 1: Simplified Settlements (highlighted box)
  let y = 716;
  textAt(42, y, lang === 'fr' ? '1. REMBOURSEMENTS SIMPLIFIÉS (MINIMUM DE VIREMENTS)' : '1. SIMPLIFIED TRANSFERS (MINIMUM PAYMENTS)', 10, 'F2', 0.055, 0.647, 0.914);
  y -= 18;

  if (settlements.length === 0) {
    rectFill(42, y - 12, 511, 24, 0.925, 0.992, 0.961);
    textAt(52, y - 3, lang === 'fr' ? 'Tous les soldes sont déjà à zéro !' : 'All balances are completely settled!', 10, 'F2', 0.02, 0.45, 0.28);
    y -= 32;
  } else {
    settlements.slice(0, 8).forEach((tr, idx) => {
      if (idx % 2 === 0) rectFill(42, y - 8, 511, 22, 0.953, 0.976, 0.996);
      textAt(52, y, `${tr.fromName}  ->  ${tr.toName}`, 10.5, 'F2', 0.08, 0.12, 0.18);
      textAt(445, y, fmt(tr.amount), 10.5, 'F2', 0.055, 0.50, 0.75);
      line(42, y - 8, 553, y - 8);
      y -= 22;
    });
    y -= 10;
  }

  // Section 2: Per-Person Balances Table
  textAt(42, y, lang === 'fr' ? '2. SOLDES PAR PARTICIPANT' : '2. PARTICIPANT BALANCES', 10, 'F2', 0.055, 0.647, 0.914);
  y -= 20;
  rectFill(42, y - 6, 511, 22, 0.039, 0.078, 0.114);
  textAt(52, y + 2, lang === 'fr' ? 'PARTICIPANT' : 'MEMBER', 8.5, 'F2', 1, 1, 1);
  textAt(240, y + 2, lang === 'fr' ? 'PAYÉ' : 'PAID', 8.5, 'F2', 1, 1, 1);
  textAt(350, y + 2, lang === 'fr' ? 'PART' : 'SHARE', 8.5, 'F2', 1, 1, 1);
  textAt(455, y + 2, lang === 'fr' ? 'SOLDE NET' : 'NET BALANCE', 8.5, 'F2', 1, 1, 1);
  y -= 22;

  stats.perMember.slice(0, 10).forEach((m, idx) => {
    if (idx % 2 === 1) rectFill(42, y - 6, 511, 20, 0.97, 0.98, 0.99);
    textAt(52, y, m.name.slice(0, 26), 9.5, 'F2');
    textAt(240, y, fmt(m.paid), 9.5, 'F1');
    textAt(350, y, fmt(m.owed), 9.5, 'F1');
    const pos = m.net >= 0;
    const netLabel = `${m.net > 0 ? '+' : ''}${fmt(m.net)}`;
    textAt(455, y, netLabel, 9.5, 'F2', pos ? 0.04 : 0.85, pos ? 0.55 : 0.18, pos ? 0.35 : 0.28);
    line(42, y - 6, 553, y - 6);
    y -= 20;
  });

  // Section 3: Expenses Log
  y -= 14;
  if (y > 160) {
    textAt(42, y, lang === 'fr' ? '3. JOURNAL DES DÉPENSES' : '3. EXPENSES LOG', 10, 'F2', 0.055, 0.647, 0.914);
    y -= 18;
    rectFill(42, y - 6, 511, 20, 0.039, 0.078, 0.114);
    textAt(52, y + 1, lang === 'fr' ? 'DESCRIPTION' : 'DESCRIPTION', 8, 'F2', 1, 1, 1);
    textAt(275, y + 1, lang === 'fr' ? 'PAYÉ PAR' : 'PAID BY', 8, 'F2', 1, 1, 1);
    textAt(375, y + 1, lang === 'fr' ? 'ORIGINE' : 'ORIGINAL', 8, 'F2', 1, 1, 1);
    textAt(468, y + 1, cur, 8, 'F2', 1, 1, 1);
    y -= 20;

    const memberNames = Object.fromEntries(stats.perMember.map((m) => [m.id, m.name]));
    for (const exp of stats.enrichedExpenses) {
      if (y < 76) break;
      textAt(52, y, String(exp.title || '-').slice(0, 36), 9, 'F1');
      textAt(275, y, String(memberNames[exp.paidBy] || '-').slice(0, 14), 9, 'F1');
      textAt(375, y, formatMoney(exp.amount, exp.currency || cur, lang).replace(/\u00A0|\u202F/g, ' '), 8.5, 'F1', 0.4, 0.45, 0.52);
      textAt(468, y, fmt(exp.convertedAmount), 9, 'F2');
      line(42, y - 6, 553, y - 6, 0.4);
      y -= 18;
    }
  }

  // Footer
  line(42, 54, 553, 54, 0.6);
  textAt(42, 40, watermark ? 'Generated with SplitTrip Free — Upgrade to Pro for clean reports' : 'SplitTrip — Offline Group Expense & Debt Simplification Report', 8, 'F1', 0.48, 0.53, 0.60);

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

  const headerBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2D, 0x31, 0x2E, 0x34, 0x0A, 0x25, 0xE2, 0xE3, 0xCF, 0xD3, 0x0A]);
  const parts = [headerBytes];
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

  const safeName = String(trip.name || 'SplitTrip').replace(/[^a-zA-Z0-9_-]/g, '_');
  return {
    bytes,
    base64: bytesToBase64(bytes),
    filename: `SplitTrip_${safeName}.pdf`,
    byteLength: bytes.length,
    headerPreview: '%PDF-1.4'
  };
}
