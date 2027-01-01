/**
 * SubRadar — Core Subscription & Recurring Bill Engine
 * Pure ES Module (zero DOM dependency, works in Node.js & WebView)
 */

export const BILLING_CYCLES = ['weekly', 'monthly', 'quarterly', 'yearly'];

export const CATEGORIES = [
  { id: 'streaming', color: '#E11D48', icon: '🎬', labelFr: 'Streaming', labelEn: 'Streaming' },
  { id: 'music', color: '#10B981', icon: '🎵', labelFr: 'Musique', labelEn: 'Music' },
  { id: 'ai_cloud', color: '#3B82F6', icon: '☁️', labelFr: 'IA & Cloud', labelEn: 'AI & Cloud' },
  { id: 'fitness', color: '#F59E0B', icon: '🏋️', labelFr: 'Sport & Santé', labelEn: 'Fitness' },
  { id: 'productivity', color: '#8B5CF6', icon: '⚡', labelFr: 'Productivité', labelEn: 'Productivity' },
  { id: 'gaming', color: '#06B6D4', icon: '🎮', labelFr: 'Gaming', labelEn: 'Gaming' },
  { id: 'telecom', color: '#EC4899', icon: '📱', labelFr: 'Télécoms', labelEn: 'Telecom' },
  { id: 'shopping', color: '#F97316', icon: '📦', labelFr: 'Livraison & Plus', labelEn: 'Delivery & More' }
];

export const CURRENCIES = {
  EUR: { symbol: '€', code: 'EUR', after: true },
  USD: { symbol: '$', code: 'USD', after: false },
  GBP: { symbol: '£', code: 'GBP', after: false },
  CHF: { symbol: 'CHF', code: 'CHF', after: true }
};

export const PRESETS = [
  { id: 'netflix', name: 'Netflix', category: 'streaming', price: 13.49, cycle: 'monthly', icon: 'N', color: '#E50914', cancelUrl: 'https://www.netflix.com/cancelplan' },
  { id: 'spotify', name: 'Spotify Premium', category: 'music', price: 11.12, cycle: 'monthly', icon: 'S', color: '#1DB954', cancelUrl: 'https://www.spotify.com/account/subscription/cancel/' },
  { id: 'icloud', name: 'iCloud+ (200 Go)', category: 'ai_cloud', price: 2.99, cycle: 'monthly', icon: '☁', color: '#0EA5E9', cancelUrl: 'https://apps.apple.com/account/subscriptions' },
  { id: 'chatgpt', name: 'ChatGPT Plus', category: 'ai_cloud', price: 22.99, cycle: 'monthly', icon: 'G', color: '#10A37F', cancelUrl: 'https://chatgpt.com/#settings/Subscription' },
  { id: 'claude', name: 'Claude Pro', category: 'ai_cloud', price: 21.60, cycle: 'monthly', icon: 'C', color: '#D97757', cancelUrl: 'https://claude.ai/settings/billing' },
  { id: 'adobe', name: 'Adobe Creative Cloud', category: 'productivity', price: 67.49, cycle: 'monthly', icon: 'A', color: '#FF0000', cancelUrl: 'https://account.adobe.com/plans' },
  { id: 'basicfit', name: 'Basic-Fit Comfort', category: 'fitness', price: 24.99, cycle: 'monthly', icon: 'B', color: '#FF6B00', cancelUrl: 'https://my.basic-fit.com/membership' },
  { id: 'fitnesspark', name: 'Fitness Park', category: 'fitness', price: 29.95, cycle: 'monthly', icon: 'F', color: '#FACC15', cancelUrl: 'https://moncompte.fitnesspark.fr/' },
  { id: 'prime', name: 'Amazon Prime', category: 'shopping', price: 69.90, cycle: 'yearly', icon: 'P', color: '#00A8E1', cancelUrl: 'https://www.amazon.fr/mc/pipelines/cancellation' },
  { id: 'canal', name: 'CANAL+', category: 'streaming', price: 22.99, cycle: 'monthly', icon: 'C+', color: '#111827', cancelUrl: 'https://client.canalplus.com/abonnement/' },
  { id: 'disney', name: 'Disney+', category: 'streaming', price: 9.99, cycle: 'monthly', icon: 'D+', color: '#1E40AF', cancelUrl: 'https://www.disneyplus.com/account' },
  { id: 'appleone', name: 'Apple One', category: 'ai_cloud', price: 19.95, cycle: 'monthly', icon: '', color: '#334155', cancelUrl: 'https://apps.apple.com/account/subscriptions' },
  { id: 'youtube', name: 'YouTube Premium', category: 'streaming', price: 12.99, cycle: 'monthly', icon: '▶', color: '#DC2626', cancelUrl: 'https://www.youtube.com/paid_memberships' },
  { id: 'm365', name: 'Microsoft 365', category: 'productivity', price: 69.00, cycle: 'yearly', icon: 'M', color: '#2563EB', cancelUrl: 'https://account.microsoft.com/services/' },
  { id: 'notion', name: 'Notion Plus', category: 'productivity', price: 10.00, cycle: 'monthly', icon: 'N', color: '#1F2937', cancelUrl: 'https://www.notion.so/my-account' },
  { id: 'nordvpn', name: 'NordVPN', category: 'ai_cloud', price: 59.88, cycle: 'yearly', icon: '🛡', color: '#4687FF', cancelUrl: 'https://my.nordaccount.com/billing/subscriptions/' },
  { id: 'psplus', name: 'PlayStation Plus', category: 'gaming', price: 71.99, cycle: 'yearly', icon: 'PS', color: '#003791', cancelUrl: 'https://www.playstation.com/acct/management' },
  { id: 'gamepass', name: 'Xbox Game Pass', category: 'gaming', price: 14.99, cycle: 'monthly', icon: 'X', color: '#107C10', cancelUrl: 'https://account.microsoft.com/services/' },
  { id: 'nintendo', name: 'Nintendo Switch Online', category: 'gaming', price: 19.99, cycle: 'yearly', icon: 'NS', color: '#E60012', cancelUrl: 'https://accounts.nintendo.com/' },
  { id: 'deezer', name: 'Deezer Premium', category: 'music', price: 11.99, cycle: 'monthly', icon: 'Dz', color: '#A238FF', cancelUrl: 'https://www.deezer.com/account/subscription' },
  { id: 'applemusic', name: 'Apple Music', category: 'music', price: 10.99, cycle: 'monthly', icon: '♫', color: '#FA243C', cancelUrl: 'https://apps.apple.com/account/subscriptions' },
  { id: 'freemobile', name: 'Free Mobile 5G', category: 'telecom', price: 19.99, cycle: 'monthly', icon: 'Fr', color: '#CC0000', cancelUrl: 'https://mobile.free.fr/account/' },
  { id: 'orange', name: 'Orange Fibre', category: 'telecom', price: 42.99, cycle: 'monthly', icon: 'Or', color: '#FF7900', cancelUrl: 'https://espace-client.orange.fr/' },
  { id: 'dropbox', name: 'Dropbox Plus', category: 'ai_cloud', price: 11.99, cycle: 'monthly', icon: 'Db', color: '#0061FF', cancelUrl: 'https://www.dropbox.com/account/plan' },
  { id: 'canva', name: 'Canva Pro', category: 'productivity', price: 110.00, cycle: 'yearly', icon: 'Cv', color: '#00C4CC', cancelUrl: 'https://www.canva.com/settings/billing-and-teams' },
  { id: 'duolingo', name: 'Duolingo Super', category: 'productivity', price: 89.99, cycle: 'yearly', icon: '🦉', color: '#58CC02', cancelUrl: 'https://www.duolingo.com/settings/plus' },
  { id: 'linkedin', name: 'LinkedIn Premium', category: 'productivity', price: 29.99, cycle: 'monthly', icon: 'in', color: '#0A66C2', cancelUrl: 'https://www.linkedin.com/mypreferences/d/manage-subscription' },
  { id: 'uberone', name: 'Uber One', category: 'shopping', price: 5.99, cycle: 'monthly', icon: 'U', color: '#111827', cancelUrl: 'https://www.uber.com/fr/fr/u/uber-one/' }
];

export function roundMoney(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount, currencyCode = 'EUR', lang = 'fr') {
  const curr = CURRENCIES[currencyCode] || CURRENCIES.EUR;
  const val = roundMoney(amount);
  const formatted = val.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return curr.after ? `${formatted} ${curr.symbol}` : `${curr.symbol}${formatted}`;
}

export function normalizeToMonthly(price, cycle) {
  const p = Math.max(0, Number(price) || 0);
  switch (cycle) {
    case 'weekly': return roundMoney((p * 52) / 12);
    case 'monthly': return roundMoney(p);
    case 'quarterly': return roundMoney(p / 3);
    case 'yearly': return roundMoney(p / 12);
    default: return roundMoney(p);
  }
}

export function normalizeToYearly(price, cycle) {
  const p = Math.max(0, Number(price) || 0);
  switch (cycle) {
    case 'weekly': return roundMoney(p * 52);
    case 'monthly': return roundMoney(p * 12);
    case 'quarterly': return roundMoney(p * 4);
    case 'yearly': return roundMoney(p);
    default: return roundMoney(p * 12);
  }
}

export function normalizeToDaily(price, cycle) {
  return roundMoney(normalizeToYearly(price, cycle) / 365);
}

/**
 * Parse YYYY-MM-DD as UTC midnight Date to avoid timezone drift.
 */
export function parseISODate(iso) {
  if (iso instanceof Date) {
    return new Date(Date.UTC(iso.getUTCFullYear(), iso.getUTCMonth(), iso.getUTCDate()));
  }
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) {
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

export function toISODate(date) {
  const d = parseISODate(date);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addMonthsClamped(baseDate, monthsToAdd, originalDay) {
  const year = baseDate.getUTCFullYear();
  const month = baseDate.getUTCMonth() + monthsToAdd;
  const targetYear = year + Math.floor(month / 12);
  const targetMonth = ((month % 12) + 12) % 12;
  const daysInMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(originalDay, daysInMonth);
  return new Date(Date.UTC(targetYear, targetMonth, clampedDay));
}

/**
 * Calculate the next renewal date on or after refDate.
 * Preserves anchor day-of-month (clamping 31 -> 28/29/30 when needed).
 */
export function calculateNextRenewal(startDate, cycle, refDate = new Date()) {
  const anchor = parseISODate(startDate);
  const ref = parseISODate(refDate);
  const anchorDay = anchor.getUTCDate();

  let next = new Date(anchor.getTime());
  let safety = 0;

  if (next < ref) {
    if (cycle === 'weekly') {
      const diffDays = Math.floor((ref - next) / 86400000);
      const weeks = Math.ceil(diffDays / 7);
      next = new Date(next.getTime() + weeks * 7 * 86400000);
    } else if (cycle === 'monthly') {
      let step = (ref.getUTCFullYear() - anchor.getUTCFullYear()) * 12 + (ref.getUTCMonth() - anchor.getUTCMonth());
      if (step < 0) step = 0;
      next = addMonthsClamped(anchor, step, anchorDay);
      while (next < ref && safety++ < 24) {
        step += 1;
        next = addMonthsClamped(anchor, step, anchorDay);
      }
    } else if (cycle === 'quarterly') {
      let monthsDiff = (ref.getUTCFullYear() - anchor.getUTCFullYear()) * 12 + (ref.getUTCMonth() - anchor.getUTCMonth());
      let quarters = Math.max(0, Math.floor(monthsDiff / 3));
      next = addMonthsClamped(anchor, quarters * 3, anchorDay);
      while (next < ref && safety++ < 24) {
        quarters += 1;
        next = addMonthsClamped(anchor, quarters * 3, anchorDay);
      }
    } else if (cycle === 'yearly') {
      let years = Math.max(0, ref.getUTCFullYear() - anchor.getUTCFullYear());
      next = addMonthsClamped(anchor, years * 12, anchorDay);
      while (next < ref && safety++ < 10) {
        years += 1;
        next = addMonthsClamped(anchor, years * 12, anchorDay);
      }
    }
  }

  const daysUntil = Math.round((next - ref) / 86400000);
  return {
    date: toISODate(next),
    daysUntil
  };
}

export function createSubscription(input) {
  const name = String(input.name || '').trim();
  if (!name) throw new Error('Subscription name is required');
  const price = roundMoney(input.price);
  if (!(price > 0)) throw new Error('Subscription price must be greater than 0');
  const cycle = BILLING_CYCLES.includes(input.cycle) ? input.cycle : 'monthly';
  const category = CATEGORIES.some((c) => c.id === input.category) ? input.category : 'productivity';

  return {
    id: input.id || `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
    name,
    category,
    price,
    cycle,
    startDate: toISODate(input.startDate || new Date()),
    cancelUrl: String(input.cancelUrl || '').trim(),
    contractRef: String(input.contractRef || '').trim(),
    icon: String(input.icon || name.slice(0, 2).toUpperCase()),
    color: String(input.color || '#3B82F6'),
    active: input.active !== false,
    unused: Boolean(input.unused),
    notes: String(input.notes || '').trim()
  };
}

export function computeMetrics(subscriptions = [], refDate = new Date()) {
  const activeSubs = subscriptions.filter((s) => s && s.active !== false);
  let totalMonthly = 0;
  let totalYearly = 0;
  const catMap = new Map();
  const enriched = [];

  for (const sub of activeSubs) {
    const monthly = normalizeToMonthly(sub.price, sub.cycle);
    const yearly = normalizeToYearly(sub.price, sub.cycle);
    const renewal = calculateNextRenewal(sub.startDate, sub.cycle, refDate);
    totalMonthly += monthly;
    totalYearly += yearly;

    const current = catMap.get(sub.category) || { category: sub.category, monthly: 0, yearly: 0, count: 0 };
    current.monthly = roundMoney(current.monthly + monthly);
    current.yearly = roundMoney(current.yearly + yearly);
    current.count += 1;
    catMap.set(sub.category, current);

    enriched.push({
      ...sub,
      monthlyCost: monthly,
      yearlyCost: yearly,
      nextRenewal: renewal.date,
      daysUntilRenewal: renewal.daysUntil
    });
  }

  totalMonthly = roundMoney(totalMonthly);
  totalYearly = roundMoney(totalYearly);
  const totalDaily = roundMoney(totalYearly / 365);

  const categoryBreakdown = Array.from(catMap.values())
    .map((item) => {
      const meta = CATEGORIES.find((c) => c.id === item.category) || CATEGORIES[0];
      return {
        ...item,
        color: meta.color,
        icon: meta.icon,
        labelFr: meta.labelFr,
        labelEn: meta.labelEn,
        share: totalMonthly > 0 ? roundMoney((item.monthly / totalMonthly) * 100) : 0
      };
    })
    .sort((a, b) => b.monthly - a.monthly);

  const upcoming7 = enriched
    .filter((s) => s.daysUntilRenewal >= 0 && s.daysUntilRenewal <= 7)
    .sort((a, b) => a.daysUntilRenewal - b.daysUntilRenewal);

  const upcoming30 = enriched
    .filter((s) => s.daysUntilRenewal >= 0 && s.daysUntilRenewal <= 30)
    .sort((a, b) => a.daysUntilRenewal - b.daysUntilRenewal);

  const mostExpensive = enriched.length
    ? [...enriched].sort((a, b) => b.yearlyCost - a.yearlyCost)[0]
    : null;

  const unusedSubs = enriched.filter((s) => s.unused);
  const potentialYearlySavings = roundMoney(unusedSubs.reduce((sum, s) => sum + s.yearlyCost, 0));

  return {
    activeCount: activeSubs.length,
    totalCount: subscriptions.length,
    totalMonthly,
    totalYearly,
    totalDaily,
    categoryBreakdown,
    upcoming7,
    upcoming30,
    mostExpensive,
    unusedCount: unusedSubs.length,
    potentialYearlySavings,
    enriched
  };
}

export function detectSavingsOpportunities(subscriptions = []) {
  const active = subscriptions.filter((s) => s && s.active !== false);
  const opportunities = [];

  // 1. Explicitly flagged unused subscriptions
  for (const sub of active.filter((s) => s.unused)) {
    opportunities.push({
      type: 'unused',
      subId: sub.id,
      titleFr: `${sub.name} est marqué comme peu utilisé`,
      titleEn: `${sub.name} is flagged as rarely used`,
      yearlySavings: normalizeToYearly(sub.price, sub.cycle),
      priority: 'high'
    });
  }

  // 2. Duplicate category overlap (e.g., >= 2 streaming or >= 2 music or >= 2 fitness)
  const byCategory = new Map();
  for (const sub of active) {
    const list = byCategory.get(sub.category) || [];
    list.push(sub);
    byCategory.set(sub.category, list);
  }

  for (const [cat, list] of byCategory.entries()) {
    if (['streaming', 'music', 'fitness'].includes(cat) && list.length >= 2) {
      const sorted = [...list].sort((a, b) => normalizeToYearly(a.price, a.cycle) - normalizeToYearly(b.price, b.cycle));
      const cheapest = sorted[0];
      const catMeta = CATEGORIES.find((c) => c.id === cat);
      opportunities.push({
        type: 'duplicate_category',
        category: cat,
        subId: cheapest.id,
        titleFr: `${list.length} abonnements ${catMeta?.labelFr || cat} actifs en parallèle`,
        titleEn: `${list.length} overlapping ${catMeta?.labelEn || cat} subscriptions`,
        yearlySavings: normalizeToYearly(cheapest.price, cheapest.cycle),
        priority: 'medium'
      });
    }
  }

  // 3. High annual burn alert (>= 250 EUR/yr single service)
  for (const sub of active) {
    const yearly = normalizeToYearly(sub.price, sub.cycle);
    if (yearly >= 250 && !sub.unused) {
      opportunities.push({
        type: 'high_cost',
        subId: sub.id,
        titleFr: `${sub.name} pèse lourd sur votre budget annuel`,
        titleEn: `${sub.name} is a major annual expense`,
        yearlySavings: roundMoney(yearly * 0.2),
        priority: 'low'
      });
    }
  }

  return opportunities.sort((a, b) => b.yearlySavings - a.yearlySavings);
}

/**
 * Generate 1-Tap Legal Cancellation Letter (FR Loi Chatel Art. L215-1 / EN Formal Cancellation)
 */
export function generateCancellationLetter(sub, userProfile = {}, lang = 'fr', refDate = new Date()) {
  const today = toISODate(refDate);
  const fullName = (userProfile.fullName || '').trim() || (lang === 'fr' ? '[Votre Prénom Nom]' : '[Your Full Name]');
  const email = (userProfile.email || '').trim() || (lang === 'fr' ? '[votre.email@exemple.fr]' : '[your.email@example.com]');
  const address = (userProfile.address || '').trim() || (lang === 'fr' ? '[Votre adresse postale]' : '[Your Postal Address]');
  const contractRef = (sub.contractRef || '').trim() || (lang === 'fr' ? '[Numéro client / abonnement]' : '[Account / Subscription ID]');
  const renewal = calculateNextRenewal(sub.startDate, sub.cycle, refDate).date;

  if (lang === 'en') {
    return [
      `${fullName}`,
      `${address}`,
      `Email: ${email}`,
      ``,
      `Date: ${today}`,
      `To: Customer Support / Billing Department — ${sub.name}`,
      `Subject: Formal Request for Immediate Subscription Cancellation (${sub.name})`,
      ``,
      `Dear ${sub.name} Billing Team,`,
      ``,
      `I am writing to formally request the cancellation of my ${sub.name} subscription associated with account reference ${contractRef} (${email}).`,
      ``,
      `Please terminate the automatic renewal immediately so that no further recurring charges are billed on or after ${renewal}. I hereby revoke authorization for any future recurring payments under this plan.`,
      ``,
      `Kindly confirm the effective cancellation date and final billing status in writing by replying to ${email}.`,
      ``,
      `Sincerely,`,
      `${fullName}`
    ].join('\n');
  }

  return [
    `${fullName}`,
    `${address}`,
    `E-mail : ${email}`,
    ``,
    `Le ${today}`,
    `À l'attention du Service Client — ${sub.name}`,
    `Objet : Demande de résiliation d'abonnement (${sub.name}) — Réf. ${contractRef}`,
    ``,
    `Madame, Monsieur,`,
    ``,
    `Par la présente, je vous informe de ma décision de résilier mon abonnement « ${sub.name} » rattaché au compte ${email} (référence client : ${contractRef}).`,
    ``,
    `Conformément aux dispositions du Code de la consommation (notamment l'article L215-1 issu de la loi Chatel et la loi n° 2022-1158 relative à la résiliation par voie électronique), je vous demande de bien vouloir mettre un terme à la reconduction tacite de ce contrat dès que possible et au plus tard avant la prochaine échéance prévue le ${renewal}.`,
    ``,
    `Je vous remercie également de bien vouloir cesser tout prélèvement automatique à compter de la date effective de résiliation et de m'adresser une confirmation écrite par e-mail à ${email}.`,
    ``,
    `Veuillez agréer, Madame, Monsieur, l'expression de mes salutations distinguées.`,
    ``,
    `${fullName}`
  ].join('\n');
}

function escapeCSVField(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportSubscriptionsCSV(subscriptions = [], lang = 'fr', refDate = new Date()) {
  const headers = lang === 'en'
    ? ['Name', 'Category', 'Price', 'Cycle', 'Monthly Cost', 'Yearly Cost', 'Next Renewal', 'Status', 'Cancel URL']
    : ['Nom', 'Catégorie', 'Prix', 'Cycle', 'Coût Mensuel', 'Coût Annuel', 'Prochaine Échéance', 'Statut', 'Lien Résiliation'];

  const rows = [headers.map(escapeCSVField).join(',')];

  for (const sub of subscriptions) {
    const renewal = calculateNextRenewal(sub.startDate, sub.cycle, refDate).date;
    const status = sub.active === false
      ? (lang === 'en' ? 'Cancelled' : 'Résilié')
      : sub.unused
        ? (lang === 'en' ? 'Unused' : 'Peu utilisé')
        : (lang === 'en' ? 'Active' : 'Actif');
    const row = [
      sub.name,
      sub.category,
      roundMoney(sub.price).toFixed(2),
      sub.cycle,
      normalizeToMonthly(sub.price, sub.cycle).toFixed(2),
      normalizeToYearly(sub.price, sub.cycle).toFixed(2),
      renewal,
      status,
      sub.cancelUrl || ''
    ];
    rows.push(row.map(escapeCSVField).join(','));
  }

  return '\uFEFF' + rows.join('\r\n');
}

/**
 * Pure SVG Donut Chart for Category Spend Breakdown
 */
export function buildCategoryDonutSVG(breakdown = [], totalLabel = '0,00 €', subLabel = '/ mois') {
  const size = 180;
  const cx = 90;
  const cy = 90;
  const r = 68;
  const circumference = 2 * Math.PI * r;

  if (!breakdown.length) {
    return `<svg viewBox="0 0 ${size} ${size}" class="donut-svg" role="img" aria-label="Spend breakdown">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border)" stroke-width="18" />
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${totalLabel}</text>
      <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-sub">${subLabel}</text>
    </svg>`;
  }

  let offset = 0;
  const segments = breakdown.map((item) => {
    const fraction = Math.max(0, Math.min(1, item.share / 100));
    const dash = Math.max(2, fraction * circumference - 2);
    const gap = Math.max(0, circumference - dash);
    const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${item.color}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" stroke-linecap="butt" transform="rotate(-90 ${cx} ${cy})" />`;
    offset += fraction * circumference;
    return seg;
  });

  return `<svg viewBox="0 0 ${size} ${size}" class="donut-svg" role="img" aria-label="Spend breakdown">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="18" />
    ${segments.join('\n    ')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${totalLabel}</text>
    <text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-sub">${subLabel}</text>
  </svg>`;
}
