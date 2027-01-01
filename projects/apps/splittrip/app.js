import {
  CURRENCIES,
  EXPENSE_CATEGORIES,
  formatMoney,
  toISODate,
  convertAmount,
  computeTripBalances,
  computeSettlements,
  buildBalanceChartSVG,
  formatWhatsAppSummary,
  generateTripSummaryPDF
} from './core.js';

import {
  MONETIZATION_CONFIG,
  getEntitlement,
  getAdConsent,
  showNativeBannerIfNeeded,
  hideNativeBanner,
  maybeShowNaturalInterstitial,
  restorePurchases,
  renderConsentModal,
  renderUpgradeModal
} from './monetization.js';

const STORAGE_KEY = 'splittrip_state_v1';

const I18N = {
  fr: {
    headerSub: 'Comptes de voyage hors-ligne',
    nav_expenses: 'Dépenses',
    nav_balances: 'Soldes',
    nav_trips: 'Voyages',
    nav_export: 'Export',
    adCopy: 'SplitTrip Pro (3,99 €) — Zéro pub, voyages illimités & PDF',
    totalSpent: 'Total du voyage',
    perPerson: 'Moyenne / pers.',
    transfersCount: 'Virements min.',
    membersCount: 'Participants',
    addExpense: '+ Ajouter une dépense',
    expensesList: 'Dépenses du groupe',
    noExpenses: 'Aucune dépense pour l’instant. Ajoutez la première !',
    paidBy: 'Payé par',
    balanceChartTitle: 'Graphique des soldes par personne',
    settlementsTitle: 'Qui paie qui (flux minimal exact)',
    allSettled: 'Tous les comptes sont équilibrés !',
    markSettled: 'Réglé ✓',
    tripsTitle: 'Mes voyages hors-ligne',
    newTrip: '+ Nouveau voyage',
    activeBadge: 'ACTIF',
    switchTrip: 'Ouvrir',
    waTitle: 'Résumé 1-tap WhatsApp / SMS',
    copyWa: '📋 Copier pour WhatsApp',
    shareWa: '📤 Partager le résumé',
    pdfTitle: 'Rapport de bilan PDF-1.4',
    pdfDesc: 'Génère un PDF A4 hors-ligne complet : virements simplifiés, soldes et journal des dépenses.',
    exportPdfBtn: '📄 Exporter le bilan PDF',
    proTitle: 'SplitTrip Pro & Confidentialité',
    upgradeCta: 'Débloquer Pro (3,99 € à vie)',
    proActive: 'SplitTrip Pro actif (à vie) ✓',
    restoreBtn: 'Restaurer mes achats',
    privacyBtn: 'Politique de confidentialité',
    termsBtn: 'Conditions d’utilisation',
    resetBtn: 'Réinitialiser les données',
    resetConfirm: 'Réinitialiser tous les voyages et revenir aux exemples ?'
  },
  en: {
    headerSub: 'Offline group trip expenses',
    nav_expenses: 'Expenses',
    nav_balances: 'Balances',
    nav_trips: 'Trips',
    nav_export: 'Export',
    adCopy: 'SplitTrip Pro (€3.99) — Zero ads, unlimited trips & PDF',
    totalSpent: 'Total Trip Spend',
    perPerson: 'Avg / Person',
    transfersCount: 'Min Transfers',
    membersCount: 'Members',
    addExpense: '+ Add Expense',
    expensesList: 'Group Expenses',
    noExpenses: 'No expenses logged yet. Add your first one!',
    paidBy: 'Paid by',
    balanceChartTitle: 'Per-Person Balance Chart',
    settlementsTitle: 'Who Pays Whom (Exact Minimum Transfers)',
    allSettled: 'Everyone is completely settled up!',
    markSettled: 'Settle ✓',
    tripsTitle: 'My Offline Trips',
    newTrip: '+ New Trip',
    activeBadge: 'ACTIVE',
    switchTrip: 'Open',
    waTitle: '1-Tap WhatsApp / SMS Summary',
    copyWa: '📋 Copy for WhatsApp',
    shareWa: '📤 Share Summary',
    pdfTitle: 'PDF-1.4 Settlement Report',
    pdfDesc: 'Generates a complete offline A4 PDF with simplified transfers, balances, and expense log.',
    exportPdfBtn: '📄 Export PDF Report',
    proTitle: 'SplitTrip Pro & Privacy',
    upgradeCta: 'Unlock Pro (€3.99 Lifetime)',
    proActive: 'SplitTrip Pro Active (Lifetime) ✓',
    restoreBtn: 'Restore Purchases',
    privacyBtn: 'Privacy Policy',
    termsBtn: 'Terms of Use',
    resetBtn: 'Reset Local Data',
    resetConfirm: 'Reset all trips back to sample data?'
  }
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hapticLight() {
  try {
    const Haptics = window.Capacitor?.Plugins?.Haptics;
    if (Haptics && typeof Haptics.impact === 'function') {
      Haptics.impact({ style: 'LIGHT' }).catch(() => {});
    }
  } catch {}
}

function buildDefaultState() {
  const today = toISODate(new Date());
  const tripId = 'trip_lisbon';
  return {
    lang: /^fr/i.test(navigator.language) ? 'fr' : 'en',
    theme: 'dark',
    onboarded: true,
    activeTripId: tripId,
    trips: [
      {
        id: tripId,
        name: 'Week-end Lisbonne 🇵🇹',
        baseCurrency: 'EUR',
        createdAt: today,
        members: [
          { id: 'm1', name: 'Camille' },
          { id: 'm2', name: 'Lucas' },
          { id: 'm3', name: 'Nora' },
          { id: 'm4', name: 'Théo' }
        ],
        expenses: [
          {
            id: 'e1',
            title: 'Airbnb Alfama (3 nuits)',
            amount: 420,
            currency: 'EUR',
            paidBy: 'm1',
            category: 'stay',
            splitMode: 'equal',
            participants: ['m1', 'm2', 'm3', 'm4'],
            splits: {},
            date: today
          },
          {
            id: 'e2',
            title: 'Dîner Time Out Market',
            amount: 136,
            currency: 'EUR',
            paidBy: 'm2',
            category: 'food',
            splitMode: 'equal',
            participants: ['m1', 'm2', 'm3', 'm4'],
            splits: {},
            date: today
          },
          {
            id: 'e3',
            title: 'Billets Tram & Sintra',
            amount: 84,
            currency: 'USD',
            paidBy: 'm3',
            category: 'transport',
            splitMode: 'shares',
            participants: ['m1', 'm2', 'm3', 'm4'],
            splits: { m1: 1, m2: 1, m3: 2, m4: 1 },
            date: today
          }
        ]
      }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.trips) || parsed.trips.length === 0) return buildDefaultState();
    return { ...buildDefaultState(), ...parsed };
  } catch {
    return buildDefaultState();
  }
}

let state = loadState();
let currentTab = 'expenses';

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.fr[key] || key;
}

function getActiveTrip() {
  return state.trips.find((tr) => tr.id === state.activeTripId) || state.trips[0];
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

function syncChrome() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang;
  const themeBtn = document.getElementById('btn-theme');
  const langBtn = document.getElementById('btn-lang');
  const sub = document.getElementById('header-sub');
  const proBtn = document.getElementById('btn-pro-header');
  const banner = document.getElementById('ad-banner-slot');
  const bannerCopy = document.getElementById('ad-banner-copy');

  if (themeBtn) themeBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  if (langBtn) langBtn.textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';
  if (sub) sub.textContent = t('headerSub');
  if (bannerCopy) bannerCopy.textContent = t('adCopy');

  const isPro = getEntitlement().isPro;
  if (proBtn) {
    proBtn.textContent = isPro ? 'PRO ✓' : 'PRO';
    proBtn.classList.toggle('active-pro', isPro);
  }
  if (banner) {
    banner.hidden = isPro;
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}

function openUpgrade(reason = '') {
  renderUpgradeModal({
    lang: state.lang,
    reason,
    onUnlocked: () => {
      syncChrome();
      hideNativeBanner();
      showToast(state.lang === 'fr' ? 'SplitTrip Pro débloqué à vie !' : 'SplitTrip Pro unlocked forever!');
      render();
    },
    onOpenLegal: (kind) => openLegalModal(kind)
  });
}

function openLegalModal(kind = 'privacy') {
  const existing = document.getElementById('legal-modal');
  if (existing) existing.remove();
  const isFr = state.lang === 'fr';
  const isTerms = kind === 'terms';

  const overlay = document.createElement('div');
  overlay.id = 'legal-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" id="legal-close" aria-label="Close">✕</button>
      <div class="sheet-handle"></div>
      <h2 style="margin-top:0;">${isTerms ? t('termsBtn') : t('privacyBtn')}</h2>
      <p class="muted-text">
        ${isTerms
          ? (isFr
            ? 'SplitTrip est un outil de calcul de dépenses de groupe 100 % hors-ligne. Les taux de change par défaut sont indicatifs. L’achat intégré unique SplitTrip Pro (3,99 €) supprime définitivement les publicités et débloque les voyages illimités et l’export PDF sans filigrane.'
            : 'SplitTrip is an offline group expense calculator. Default FX rates are indicative estimates. The one-time SplitTrip Pro unlock (€3.99) permanently removes ads and unlocks unlimited trips and clean PDF export.')
          : (isFr
            ? 'Aucun compte ni serveur distant : tous vos voyages, participants, dépenses et bilans PDF restent exclusivement sur votre appareil. La version gratuite affiche des bannières/interstitiels AdMob selon votre choix ATT/UMP.'
            : 'Zero accounts or remote servers: all trips, members, expenses, and PDF reports remain exclusively on your device. The free tier shows AdMob ads according to your ATT/UMP privacy preference.')}
      </p>
      <button type="button" class="btn btn-primary btn-full" id="legal-ok" style="margin-top:12px;">OK</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('#legal-close').addEventListener('click', close);
  overlay.querySelector('#legal-ok').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
}

function showOnboardingIfNeeded() {
  if (state.onboarded) {
    if (!getEntitlement().isPro && !getAdConsent()) {
      renderConsentModal(state.lang, () => showNativeBannerIfNeeded());
    }
    return;
  }
  const existing = document.getElementById('onboarding-modal');
  if (existing) existing.remove();

  let slide = 0;
  const getSlides = () => (state.lang === 'fr'
    ? [
        { ico: '✈️', title: 'Comptes de groupe sans compte', body: 'Créez un voyage en 5 secondes, 100 % hors-ligne, sans forcer vos amis à s’inscrire.' },
        { ico: '🌍', title: '9 Devises & 4 Modes de partage', body: 'EUR, USD, GBP, CHF, JPY, CAD, AUD, MAD, THB • Parts égales, montants exacts, % ou parts pondérées.' },
        { ico: '⚖️', title: 'Virements simplifiés & PDF 1-tap', body: 'Notre solveur de graphe calcule le strict minimum de virements et exporte vers WhatsApp ou PDF.' }
      ]
    : [
        { ico: '✈️', title: 'Group Bills, Zero Accounts', body: 'Create a trip in 5 seconds, 100% offline, with zero sign-up friction for your friends.' },
        { ico: '🌍', title: '9 Currencies & 4 Split Modes', body: 'EUR, USD, GBP, CHF, JPY, CAD, AUD, MAD, THB • Equal, exact amounts, percentages, or shares.' },
        { ico: '⚖️', title: 'Exact Debt Solver & 1-Tap PDF', body: 'Our graph solver minimizes the total number of transfers and exports cleanly to WhatsApp or PDF.' }
      ]);

  const overlay = document.createElement('div');
  overlay.id = 'onboarding-modal';
  overlay.className = 'modal-overlay open';
  document.body.appendChild(overlay);

  const finishOnboarding = () => {
    state.onboarded = true;
    saveState();
    overlay.remove();
    if (!getEntitlement().isPro && !getAdConsent()) {
      renderConsentModal(state.lang, () => showNativeBannerIfNeeded());
    }
  };

  const draw = () => {
    const slides = getSlides();
    const s = slides[slide];
    const isLast = slide === slides.length - 1;
    overlay.innerHTML = `
      <div class="modal-sheet consent-sheet" role="dialog" aria-modal="true" style="text-align:center;">
        <div class="sheet-handle"></div>
        <div class="paywall-icon">${s.ico}</div>
        <h2>${s.title}</h2>
        <p class="muted-text">${s.body}</p>
        <div class="ob-dots">
          ${slides.map((_, idx) => `<span class="ob-dot ${idx === slide ? 'active' : ''}"></span>`).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-full btn-lg" id="ob-next">
          ${isLast ? (state.lang === 'fr' ? 'Commencer !' : 'Get Started!') : (state.lang === 'fr' ? 'Suivant →' : 'Next →')}
        </button>
        <button type="button" class="link-btn" id="ob-skip" style="margin-top:12px;">
          ${state.lang === 'fr' ? 'Passer' : 'Skip'}
        </button>
      </div>
    `;
    overlay.querySelector('#ob-next').addEventListener('click', () => {
      if (isLast) finishOnboarding();
      else { slide += 1; draw(); }
    });
    overlay.querySelector('#ob-skip').addEventListener('click', finishOnboarding);
  };
  draw();
}

function openAddExpenseModal() {
  const trip = getActiveTrip();
  if (!trip) return;
  const existing = document.getElementById('expense-modal');
  if (existing) existing.remove();

  const isFr = state.lang === 'fr';
  let splitMode = 'equal';
  const selectedIds = new Set(trip.members.map((m) => m.id));
  const customSplits = {};
  trip.members.forEach((m) => { customSplits[m.id] = 1; });

  const overlay = document.createElement('div');
  overlay.id = 'expense-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" id="exp-close" aria-label="Close">✕</button>
      <div class="sheet-handle"></div>
      <h2 style="margin-top:0;">${t('addExpense')}</h2>
      <form id="exp-form">
        <div class="field">
          <label>${isFr ? 'Intitulé' : 'Description'}</label>
          <input type="text" id="exp-title" class="text-input" placeholder="${isFr ? 'Ex: Restaurant, Taxi, Hôtel…' : 'e.g. Dinner, Taxi, Hotel…'}" required />
        </div>
        <div class="field-grid">
          <div class="field">
            <label>${isFr ? 'Montant' : 'Amount'}</label>
            <input type="number" id="exp-amount" class="text-input" step="0.01" min="0.01" placeholder="45.00" required />
          </div>
          <div class="field">
            <label>${isFr ? 'Devise' : 'Currency'}</label>
            <select id="exp-currency" class="select-input">
              ${Object.values(CURRENCIES).map((c) => `<option value="${c.code}" ${c.code === trip.baseCurrency ? 'selected' : ''}>${c.code} (${c.symbol})</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="muted-text" id="fx-preview" style="margin-top:-4px;margin-bottom:8px;"></div>
        <div class="field-grid">
          <div class="field">
            <label>${t('paidBy')}</label>
            <select id="exp-payer" class="select-input">
              ${trip.members.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label>${isFr ? 'Catégorie' : 'Category'}</label>
            <select id="exp-cat" class="select-input">
              ${EXPENSE_CATEGORIES.filter((c) => c.id !== 'settlement').map((c) => `<option value="${c.id}">${c.icon} ${isFr ? c.labelFr : c.labelEn}</option>`).join('')}
            </select>
          </div>
        </div>

        <div class="field">
          <label>${isFr ? 'Mode de partage' : 'Split Mode'}</label>
          <div class="mode-pills" id="split-mode-pills">
            <button type="button" class="mode-pill active" data-smode="equal">${isFr ? 'Égal' : 'Equal'}</button>
            <button type="button" class="mode-pill" data-smode="exact">${isFr ? 'Exact' : 'Exact'}</button>
            <button type="button" class="mode-pill" data-smode="percentage">%</button>
            <button type="button" class="mode-pill" data-smode="shares">${isFr ? 'Parts' : 'Shares'}</button>
          </div>
        </div>

        <div id="split-members-box"></div>

        <button type="submit" class="btn btn-primary btn-full btn-lg" style="margin-top:10px;">
          ${isFr ? 'Enregistrer la dépense' : 'Save Expense'}
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(overlay);

  const amountEl = overlay.querySelector('#exp-amount');
  const curEl = overlay.querySelector('#exp-currency');
  const fxEl = overlay.querySelector('#fx-preview');
  const membersBox = overlay.querySelector('#split-members-box');

  const updateFxPreview = () => {
    const amt = Number(amountEl.value) || 0;
    const cur = curEl.value;
    if (amt > 0 && cur !== trip.baseCurrency) {
      const conv = convertAmount(amt, cur, trip.baseCurrency);
      fxEl.textContent = `≈ ${formatMoney(conv, trip.baseCurrency, state.lang)} (${trip.baseCurrency})`;
    } else {
      fxEl.textContent = '';
    }
  };

  const renderSplitRows = () => {
    const defaultPct = Math.round(100 / Math.max(1, trip.members.length));
    membersBox.innerHTML = trip.members.map((m) => {
      const checked = selectedIds.has(m.id);
      const val = splitMode === 'percentage'
        ? (customSplits[m.id] ?? defaultPct)
        : (splitMode === 'shares' ? (customSplits[m.id] ?? 1) : (customSplits[m.id] ?? ''));
      return `
        <div class="split-member-row">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input type="checkbox" data-mid="${esc(m.id)}" ${checked ? 'checked' : ''} />
            <span>${esc(m.name)}</span>
          </label>
          ${splitMode === 'equal'
            ? `<span class="muted-text" style="margin:0;">${checked ? (isFr ? 'Inclus' : 'Included') : '—'}</span>`
            : `<input type="number" step="0.01" min="0" class="text-input" data-sval="${esc(m.id)}" value="${val}" placeholder="${splitMode === 'percentage' ? '%' : (splitMode === 'shares' ? '1' : '0.00')}" ${!checked ? 'disabled' : ''} />`
          }
        </div>
      `;
    }).join('');

    membersBox.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        if (cb.checked) selectedIds.add(cb.dataset.mid);
        else selectedIds.delete(cb.dataset.mid);
        renderSplitRows();
      });
    });

    membersBox.querySelectorAll('[data-sval]').forEach((inp) => {
      inp.addEventListener('input', () => {
        customSplits[inp.dataset.sval] = Number(inp.value) || 0;
      });
    });
  };

  overlay.querySelectorAll('[data-smode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      splitMode = btn.dataset.smode;
      overlay.querySelectorAll('[data-smode]').forEach((b) => b.classList.toggle('active', b === btn));
      const amt = Number(amountEl.value) || 0;
      trip.members.forEach((m) => {
        if (splitMode === 'percentage') customSplits[m.id] = Number((100 / trip.members.length).toFixed(1));
        else if (splitMode === 'shares') customSplits[m.id] = 1;
        else if (splitMode === 'exact') customSplits[m.id] = amt > 0 ? Number((amt / trip.members.length).toFixed(2)) : 0;
      });
      renderSplitRows();
    });
  });

  amountEl.addEventListener('input', updateFxPreview);
  curEl.addEventListener('change', updateFxPreview);
  renderSplitRows();

  overlay.querySelector('#exp-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#exp-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = overlay.querySelector('#exp-title').value.trim();
    const amount = Number(amountEl.value);
    if (!title || !(amount > 0)) return;

    const participants = Array.from(selectedIds);
    if (participants.length === 0) {
      showToast(isFr ? 'Sélectionnez au moins 1 participant.' : 'Select at least 1 participant.');
      return;
    }

    const splitsObj = {};
    if (splitMode !== 'equal') {
      for (const pid of participants) {
        splitsObj[pid] = Math.max(0, Number(customSplits[pid]) || 0);
      }
    }

    trip.expenses.unshift({
      id: `exp_${Date.now().toString(36)}`,
      title,
      amount,
      currency: curEl.value,
      paidBy: overlay.querySelector('#exp-payer').value,
      category: overlay.querySelector('#exp-cat').value,
      splitMode,
      participants,
      splits: splitsObj,
      date: toISODate(new Date())
    });

    saveState();
    overlay.remove();
    hapticLight();
    showToast(isFr ? 'Dépense ajoutée ✓' : 'Expense added ✓');
    render();
  });
}

function openNewTripModal() {
  if (!getEntitlement().isPro && state.trips.length >= MONETIZATION_CONFIG.FREE_TRIP_LIMIT) {
    openUpgrade(state.lang === 'fr'
      ? 'La version gratuite inclut 2 voyages. Passez à Pro (3,99 € à vie) pour des voyages illimités !'
      : 'Free tier includes 2 trips. Unlock Pro (€3.99 once) for unlimited trips!');
    return;
  }

  const existing = document.getElementById('trip-modal');
  if (existing) existing.remove();
  const isFr = state.lang === 'fr';

  const overlay = document.createElement('div');
  overlay.id = 'trip-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" id="trip-close" aria-label="Close">✕</button>
      <div class="sheet-handle"></div>
      <h2 style="margin-top:0;">${t('newTrip')}</h2>
      <form id="trip-form">
        <div class="field">
          <label>${isFr ? 'Nom du voyage / groupe' : 'Trip / Group Name'}</label>
          <input type="text" id="trip-name" class="text-input" placeholder="${isFr ? 'Ex: Roadtrip Japon 🇯🇵' : 'e.g. Tokyo Roadtrip 🇯🇵'}" required />
        </div>
        <div class="field">
          <label>${isFr ? 'Devise principale' : 'Base Currency'}</label>
          <select id="trip-currency" class="select-input">
            ${Object.values(CURRENCIES).map((c) => `<option value="${c.code}">${c.code} — ${isFr ? c.nameFr : c.nameEn} (${c.symbol})</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>${isFr ? 'Participants (séparés par des virgules)' : 'Members (comma-separated)'}</label>
          <input type="text" id="trip-members" class="text-input" value="Alice, Bob, Chloé" required />
        </div>
        <button type="submit" class="btn btn-primary btn-full btn-lg" style="margin-top:8px;">
          ${isFr ? 'Créer le voyage' : 'Create Trip'}
        </button>
      </form>
    </div>
  `;
  document.body.appendChild(overlay);

  overlay.querySelector('#trip-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#trip-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = overlay.querySelector('#trip-name').value.trim();
    const baseCurrency = overlay.querySelector('#trip-currency').value;
    const rawMembers = overlay.querySelector('#trip-members').value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (!name || rawMembers.length < 2) {
      showToast(isFr ? 'Ajoutez au moins 2 participants.' : 'Add at least 2 members.');
      return;
    }

    const newTrip = {
      id: `trip_${Date.now().toString(36)}`,
      name,
      baseCurrency,
      createdAt: toISODate(new Date()),
      members: rawMembers.map((mName, idx) => ({ id: `m_${Date.now().toString(36)}_${idx}`, name: mName })),
      expenses: []
    };

    state.trips.unshift(newTrip);
    state.activeTripId = newTrip.id;
    saveState();
    overlay.remove();
    currentTab = 'expenses';
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.tab === 'expenses'));
    hapticLight();
    showToast(isFr ? `Voyage « ${name} » créé !` : `Trip "${name}" created!`);
    render();
  });
}

async function handlePdfExport() {
  const trip = getActiveTrip();
  if (!trip) return;
  const isPro = getEntitlement().isPro;
  if (!isPro) {
    openUpgrade(state.lang === 'fr'
      ? 'Débloquez SplitTrip Pro (3,99 € à vie) pour exporter des bilans PDF-1.4 propres sans pub !'
      : 'Unlock SplitTrip Pro (€3.99 once) to export clean PDF-1.4 settlement reports!');
    return;
  }

  const pdf = generateTripSummaryPDF(trip, { lang: state.lang, watermark: false });
  const plugins = window.Capacitor?.Plugins || {};

  if (plugins.Filesystem && plugins.Share) {
    try {
      const saved = await plugins.Filesystem.writeFile({
        path: pdf.filename,
        data: pdf.base64,
        directory: 'CACHE'
      });
      await plugins.Share.share({
        title: trip.name,
        url: saved.uri
      });
      return;
    } catch {}
  }

  // Browser download fallback
  const blob = new Blob([pdf.bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = pdf.filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(state.lang === 'fr' ? `PDF généré : ${pdf.filename}` : `PDF exported: ${pdf.filename}`);
}

function renderExpensesTab() {
  const trip = getActiveTrip();
  const stats = computeTripBalances(trip);
  const settlements = computeSettlements(stats.perMember);
  const cur = stats.baseCurrency;
  const avg = stats.perMember.length ? stats.totalSpent / stats.perMember.length : 0;
  const memberMap = Object.fromEntries(trip.members.map((m) => [m.id, m.name]));
  const catMap = Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.id, c.icon]));

  const expensesHtml = stats.enrichedExpenses.length === 0
    ? `<p class="muted-text" style="text-align:center;padding:18px 0;">${t('noExpenses')}</p>`
    : stats.enrichedExpenses.map((exp) => `
      <div class="expense-row">
        <div class="exp-left">
          <div class="exp-ico">${catMap[exp.category] || '🧾'}</div>
          <div style="min-width:0;">
            <div class="exp-title">${esc(exp.title)}</div>
            <div class="exp-meta">${t('paidBy')} <strong>${esc(memberMap[exp.paidBy] || '?')}</strong> • ${esc(exp.splitMode)} • ${esc(exp.date || '')}</div>
          </div>
        </div>
        <div class="exp-right">
          <div class="exp-amount">${formatMoney(exp.convertedAmount, cur, state.lang)}</div>
          ${exp.currency && exp.currency !== cur ? `<div class="exp-orig">${formatMoney(exp.amount, exp.currency, state.lang)}</div>` : ''}
          <button type="button" class="link-btn" style="color:var(--danger);font-size:11px;margin-top:2px;" data-del-exp="${esc(exp.id)}">✕</button>
        </div>
      </div>
    `).join('');

  return `
    <section class="card hero-card">
      <div class="section-head">
        <span class="eyebrow">✈️ ${esc(trip.name)}</span>
        <span class="tag-pill">${cur}</span>
      </div>
      <div class="muted-text" style="margin:0;">${t('totalSpent')}</div>
      <div class="big-figure">${formatMoney(stats.totalSpent, cur, state.lang)}</div>
      <div class="kpi-row">
        <div class="kpi-box">
          <div class="kpi-label">${t('perPerson')}</div>
          <div class="kpi-val">${formatMoney(avg, cur, state.lang)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${t('membersCount')}</div>
          <div class="kpi-val">${trip.members.length}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${t('transfersCount')}</div>
          <div class="kpi-val" style="color:var(--emerald)">${settlements.length}</div>
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-full" id="btn-add-expense" style="margin-top:14px;">
        ${t('addExpense')}
      </button>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">🧾 ${t('expensesList')}</h2>
        <span class="muted-text" style="margin:0;">${trip.expenses.length}</span>
      </div>
      <div class="item-list">${expensesHtml}</div>
    </section>
  `;
}

function renderBalancesTab() {
  const trip = getActiveTrip();
  const stats = computeTripBalances(trip);
  const settlements = computeSettlements(stats.perMember);
  const cur = stats.baseCurrency;

  const transfersHtml = settlements.length === 0
    ? `<div class="muted-text" style="text-align:center;color:var(--emerald);font-weight:700;padding:12px 0;">✅ ${t('allSettled')}</div>`
    : settlements.map((tr) => `
      <div class="transfer-row">
        <div>
          <div class="exp-title">${esc(tr.fromName)} ➔ ${esc(tr.toName)}</div>
          <div class="exp-meta" style="color:var(--accent);font-weight:800;font-size:14px;">${formatMoney(tr.amount, cur, state.lang)}</div>
        </div>
        <button type="button" class="btn btn-sm btn-emerald" data-settle-from="${esc(tr.fromId)}" data-settle-to="${esc(tr.toId)}" data-settle-amt="${tr.amount}">
          ${t('markSettled')}
        </button>
      </div>
    `).join('');

  const detailHtml = stats.perMember.map((m) => `
    <div class="setting-row">
      <div>
        <div class="exp-title">${esc(m.name)}</div>
        <div class="exp-meta">${state.lang === 'fr' ? 'Payé' : 'Paid'}: ${formatMoney(m.paid, cur, state.lang)} • ${state.lang === 'fr' ? 'Part' : 'Share'}: ${formatMoney(m.owed, cur, state.lang)}</div>
      </div>
      <strong style="color:${m.net > 0 ? 'var(--emerald)' : (m.net < 0 ? 'var(--danger)' : 'var(--muted)')}">
        ${m.net > 0 ? '+' : ''}${formatMoney(m.net, cur, state.lang)}
      </strong>
    </div>
  `).join('');

  return `
    <section class="card hero-card">
      <div class="section-head">
        <h2 class="section-title">📊 ${t('balanceChartTitle')}</h2>
        <span class="tag-pill">${cur}</span>
      </div>
      ${buildBalanceChartSVG(stats.perMember, cur, state.lang)}
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">💸 ${t('settlementsTitle')}</h2>
        <span class="tag-pill">${settlements.length}</span>
      </div>
      <div class="item-list">${transfersHtml}</div>
    </section>

    <section class="card">
      <h3 class="section-title" style="margin-bottom:6px;">👥 ${state.lang === 'fr' ? 'Détail par participant' : 'Member Breakdown'}</h3>
      ${detailHtml}
    </section>
  `;
}

function renderTripsTab() {
  const isPro = getEntitlement().isPro;
  const rows = state.trips.map((tr) => {
    const stats = computeTripBalances(tr);
    const active = tr.id === state.activeTripId;
    return `
      <div class="trip-row ${active ? 'active-trip' : ''}">
        <div style="min-width:0;flex:1;">
          <div class="exp-title">${esc(tr.name)}</div>
          <div class="exp-meta">${tr.members.length} ${t('membersCount').toLowerCase()} • ${formatMoney(stats.totalSpent, tr.baseCurrency, state.lang)} (${tr.baseCurrency})</div>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          ${active
            ? `<span class="tag-pill">${t('activeBadge')}</span>`
            : `<button type="button" class="btn btn-sm btn-primary" data-open-trip="${esc(tr.id)}">${t('switchTrip')}</button>`
          }
          ${state.trips.length > 1 ? `<button type="button" class="btn btn-sm btn-danger" data-del-trip="${esc(tr.id)}">✕</button>` : ''}
        </div>
      </div>
    `;
  }).join('');

  return `
    <section class="card hero-card">
      <div class="section-head">
        <h2 class="section-title">✈️ ${t('tripsTitle')}</h2>
        <span class="tag-pill">${state.trips.length}${isPro ? ' / ∞' : ` / ${MONETIZATION_CONFIG.FREE_TRIP_LIMIT}`}</span>
      </div>
      <p class="muted-text">
        ${state.lang === 'fr'
          ? '100 % hors-ligne, zéro compte requis. Changez de voyage à tout moment.'
          : '100% offline, zero accounts required. Switch trips anytime.'}
      </p>
      <button type="button" class="btn btn-primary btn-full" id="btn-new-trip">${t('newTrip')}</button>
    </section>

    <section class="card">
      <div class="item-list">${rows}</div>
    </section>
  `;
}

function renderExportTab() {
  const trip = getActiveTrip();
  const waText = formatWhatsAppSummary(trip, state.lang);
  const isPro = getEntitlement().isPro;

  return `
    <section class="card hero-card">
      <h2 class="section-title" style="margin-bottom:8px;">💬 ${t('waTitle')}</h2>
      <div class="wa-preview" id="wa-preview">${esc(waText)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;">
        <button type="button" class="btn btn-primary" id="btn-copy-wa">${t('copyWa')}</button>
        <button type="button" class="btn btn-secondary" id="btn-share-wa">${t('shareWa')}</button>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">📄 ${t('pdfTitle')}</h2>
        <span class="tag-pill">${isPro ? 'PRO ✓' : 'PRO'}</span>
      </div>
      <p class="muted-text">${t('pdfDesc')}</p>
      <button type="button" class="btn btn-emerald btn-full" id="btn-export-pdf">${t('exportPdfBtn')}</button>
    </section>

    <section class="card">
      <h3 class="section-title" style="margin-bottom:6px;">⚙️ ${t('proTitle')}</h3>
      <div class="setting-row">
        <span>${isPro ? t('proActive') : t('upgradeCta')}</span>
        ${!isPro ? `<button type="button" class="btn btn-sm btn-primary" id="btn-pro-export">3,99 €</button>` : `<span class="tag-pill">PRO</span>`}
      </div>
      <div class="setting-row">
        <span>${t('restoreBtn')}</span>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-restore-export">↺</button>
      </div>
      <div class="setting-row">
        <span>${t('privacyBtn')}</span>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-privacy-export">📄</button>
      </div>
      <div class="setting-row">
        <span>${t('termsBtn')}</span>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-terms-export">⚖️</button>
      </div>
      <div class="setting-row">
        <span style="color:var(--danger)">${t('resetBtn')}</span>
        <button type="button" class="btn btn-sm btn-danger" id="btn-reset-export">🗑️</button>
      </div>
    </section>
  `;
}

function bindEvents() {
  const main = document.getElementById('main-content');
  if (!main) return;
  const trip = getActiveTrip();

  main.querySelector('#btn-add-expense')?.addEventListener('click', openAddExpenseModal);

  main.querySelectorAll('[data-del-exp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      trip.expenses = trip.expenses.filter((e) => e.id !== btn.dataset.delExp);
      saveState();
      render();
    });
  });

  main.querySelectorAll('[data-settle-from]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromId = btn.dataset.settleFrom;
      const toId = btn.dataset.settleTo;
      const amt = Number(btn.dataset.settleAmt);
      const fromName = trip.members.find((m) => m.id === fromId)?.name || '?';
      const toName = trip.members.find((m) => m.id === toId)?.name || '?';
      trip.expenses.unshift({
        id: `settle_${Date.now().toString(36)}`,
        title: `${state.lang === 'fr' ? 'Remboursement' : 'Settlement'}: ${fromName} → ${toName}`,
        amount: amt,
        currency: trip.baseCurrency,
        paidBy: fromId,
        category: 'settlement',
        splitMode: 'exact',
        participants: [toId],
        splits: { [toId]: amt },
        date: toISODate(new Date())
      });
      saveState();
      hapticLight();
      showToast(state.lang === 'fr' ? 'Remboursement enregistré ✓' : 'Settlement recorded ✓');
      render();
    });
  });

  main.querySelector('#btn-new-trip')?.addEventListener('click', openNewTripModal);

  main.querySelectorAll('[data-open-trip]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      state.activeTripId = btn.dataset.openTrip;
      saveState();
      await maybeShowNaturalInterstitial();
      currentTab = 'expenses';
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.tab === 'expenses'));
      render();
    });
  });

  main.querySelectorAll('[data-del-trip]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (state.trips.length <= 1) return;
      state.trips = state.trips.filter((tr) => tr.id !== btn.dataset.delTrip);
      if (state.activeTripId === btn.dataset.delTrip) {
        state.activeTripId = state.trips[0].id;
      }
      saveState();
      render();
    });
  });

  main.querySelector('#btn-copy-wa')?.addEventListener('click', async () => {
    const summary = formatWhatsAppSummary(trip, state.lang);
    try {
      await navigator.clipboard.writeText(summary);
      showToast(state.lang === 'fr' ? 'Résumé copié pour WhatsApp !' : 'Summary copied for WhatsApp!');
    } catch {
      showToast(state.lang === 'fr' ? 'Sélectionnez le texte ci-dessus.' : 'Select text above to copy.');
    }
    maybeShowNaturalInterstitial();
  });

  main.querySelector('#btn-share-wa')?.addEventListener('click', async () => {
    const summary = formatWhatsAppSummary(trip, state.lang);
    const plugins = window.Capacitor?.Plugins || {};
    if (plugins.Share && typeof plugins.Share.share === 'function') {
      try {
        await plugins.Share.share({ title: trip.name, text: summary });
        return;
      } catch {}
    }
    if (navigator.share) {
      try {
        await navigator.share({ title: trip.name, text: summary });
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(summary);
      showToast(state.lang === 'fr' ? 'Résumé copié !' : 'Summary copied!');
    } catch {}
  });

  main.querySelector('#btn-export-pdf')?.addEventListener('click', handlePdfExport);
  main.querySelector('#btn-pro-export')?.addEventListener('click', () => openUpgrade());
  main.querySelector('#btn-restore-export')?.addEventListener('click', async () => {
    const res = await restorePurchases();
    syncChrome();
    showToast(res.restored
      ? (state.lang === 'fr' ? 'Achat restauré ✓' : 'Purchase restored ✓')
      : (state.lang === 'fr' ? 'Aucun achat trouvé.' : 'No previous purchase found.'));
    render();
  });
  main.querySelector('#btn-privacy-export')?.addEventListener('click', () => openLegalModal('privacy'));
  main.querySelector('#btn-terms-export')?.addEventListener('click', () => openLegalModal('terms'));
  main.querySelector('#btn-reset-export')?.addEventListener('click', () => {
    if (confirm(t('resetConfirm'))) {
      localStorage.removeItem(STORAGE_KEY);
      state = buildDefaultState();
      state.onboarded = true;
      saveState();
      syncChrome();
      render();
      showToast(state.lang === 'fr' ? 'Données réinitialisées.' : 'Data reset.');
    }
  });
}

function render() {
  const main = document.getElementById('main-content');
  if (!main) return;
  if (currentTab === 'expenses') main.innerHTML = renderExpensesTab();
  else if (currentTab === 'balances') main.innerHTML = renderBalancesTab();
  else if (currentTab === 'trips') main.innerHTML = renderTripsTab();
  else main.innerHTML = renderExportTab();
  bindEvents();
}

// Static chrome bindings
document.getElementById('btn-theme')?.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  syncChrome();
});

document.getElementById('btn-lang')?.addEventListener('click', () => {
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  saveState();
  syncChrome();
  render();
});

document.getElementById('btn-pro-header')?.addEventListener('click', () => openUpgrade());
document.getElementById('ad-banner-cta')?.addEventListener('click', () => openUpgrade());

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentTab = btn.dataset.tab;
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n === btn));
    hapticLight();
    render();
  });
});

syncChrome();
render();
showOnboardingIfNeeded();
if (state.onboarded && !getEntitlement().isPro) {
  showNativeBannerIfNeeded();
}
