import {
  CATEGORIES,
  CURRENCIES,
  PRESETS,
  buildCategoryDonutSVG,
  computeMetrics,
  createSubscription,
  detectSavingsOpportunities,
  exportSubscriptionsCSV,
  formatMoney,
  generateCancellationLetter,
  toISODate
} from './core.js';

import {
  MONETIZATION_CONFIG,
  getAdConsent,
  getEntitlement,
  renderConsentModal,
  renderPaywallModal,
  restorePurchases,
  setEntitlement,
  showNativeBannerIfNeeded
} from './monetization.js';

const STORAGE_KEY = 'subradar_state_v1';

const I18N = {
  fr: {
    tagline: 'Radar d’abonnements',
    nav_dashboard: 'Radar',
    nav_subs: 'Abonnements',
    nav_cancel: 'Résilier',
    nav_settings: 'Réglages',
    monthly_burn: 'Dépense mensuelle réelle',
    yearly_burn: 'Par an',
    daily_burn: 'Par jour',
    active_subs: 'Actifs',
    category_split: 'Répartition par catégorie',
    upcoming_30: 'Prochains prélèvements (30 j)',
    no_upcoming: 'Aucun prélèvement dans les 30 prochains jours.',
    in_days: 'Dans {n} j',
    today: 'Aujourd’hui',
    tomorrow: 'Demain',
    add_sub: '+ Ajouter',
    quick_presets: 'Catalogue rapide (28 services)',
    custom_sub: 'Abonnement personnalisé',
    all: 'Tous',
    name: 'Nom du service',
    price: 'Prix',
    cycle: 'Fréquence',
    category: 'Catégorie',
    start_date: 'Date de prélèvement',
    contract_ref: 'Réf. contrat / client (optionnel)',
    cancel_url: 'URL de résiliation (optionnel)',
    save_sub: 'Enregistrer l’abonnement',
    weekly: 'Hebdomadaire',
    monthly: 'Mensuel',
    quarterly: 'Trimestriel',
    yearly: 'Annuel',
    unused_btn: 'Peu utilisé',
    used_btn: 'Utilisé',
    cancel_btn: 'Lettre',
    delete_btn: 'Suppr.',
    savings_radar: 'Radar d’économies potentielles',
    savings_empty: 'Aucun gaspillage détecté. Marquez un abonnement « Peu utilisé » pour estimer vos économies.',
    letter_title: 'Générateur de lettre Loi Chatel (1 tap)',
    select_sub: 'Choisir un abonnement à résilier',
    copy_letter: 'Copier la lettre',
    share_letter: 'Partager',
    open_portal: 'Ouvrir page résiliation',
    copied: 'Lettre copiée dans le presse-papiers !',
    settings_profile: 'Vos coordonnées (pour les lettres)',
    full_name: 'Nom complet',
    email: 'Adresse e-mail',
    address: 'Adresse postale',
    currency: 'Devise',
    export_csv: 'Exporter mes abonnements (CSV)',
    pro_status_active: 'SubRadar Pro actif',
    pro_status_free: 'Version gratuite (max 4 abonnements)',
    upgrade_pro: 'Passer à SubRadar Pro',
    restore_purchases: 'Restaurer mes achats',
    legal_privacy: 'Confidentialité & Conditions',
    reset_data: 'Effacer toutes les données',
    reset_confirm: 'Effacer tous vos abonnements locaux ?',
    limit_reached: 'La version gratuite est limitée à 4 abonnements. Passez à SubRadar Pro pour un suivi illimité.',
    pro_feature_letter: 'Les lettres de résiliation Loi Chatel illimitées font partie de SubRadar Pro.',
    pro_feature_csv: 'L’export CSV comptable fait partie de SubRadar Pro.',
    ad_copy: 'SubRadar Pro — Abonnements illimités & 0 pub',
    per_month: '/ mois',
    saved_toast: 'Abonnement enregistré !',
    pro_unlocked: 'Bienvenue dans SubRadar Pro !',
    restored_ok: 'Achats restaurés avec succès.',
    restored_none: 'Aucun achat actif trouvé.',
    onboard: [
      { ico: '📡', title: 'Voyez votre vrai coût annuel', body: 'Regroupez tous vos abonnements en 30 secondes sans jamais connecter votre compte bancaire.' },
      { ico: '✂️', title: 'Résiliez en 1 tap (Loi Chatel)', body: 'Générez instantanément une lettre juridique conforme à l’article L215-1 ou ouvrez le lien direct.' },
      { ico: '🔒', title: '100 % privé et hors-ligne', body: 'Vos données financières restent exclusivement sur votre appareil. Export CSV à tout moment.' }
    ],
    skip: 'Passer',
    next: 'Suivant',
    start: 'Commencer'
  },
  en: {
    tagline: 'Subscription Radar',
    nav_dashboard: 'Radar',
    nav_subs: 'Subscriptions',
    nav_cancel: 'Cancel',
    nav_settings: 'Settings',
    monthly_burn: 'True Monthly Burn',
    yearly_burn: 'Per Year',
    daily_burn: 'Per Day',
    active_subs: 'Active',
    category_split: 'Spend by Category',
    upcoming_30: 'Upcoming Renewals (30d)',
    no_upcoming: 'No upcoming charges in the next 30 days.',
    in_days: 'In {n}d',
    today: 'Today',
    tomorrow: 'Tomorrow',
    add_sub: '+ Add',
    quick_presets: 'Quick Presets (28 services)',
    custom_sub: 'Custom Subscription',
    all: 'All',
    name: 'Service Name',
    price: 'Price',
    cycle: 'Billing Cycle',
    category: 'Category',
    start_date: 'Billing Date',
    contract_ref: 'Account / Contract ID (optional)',
    cancel_url: 'Cancellation URL (optional)',
    save_sub: 'Save Subscription',
    weekly: 'Weekly',
    monthly: 'Monthly',
    quarterly: 'Quarterly',
    yearly: 'Yearly',
    unused_btn: 'Flag Unused',
    used_btn: 'In Use',
    cancel_btn: 'Letter',
    delete_btn: 'Delete',
    savings_radar: 'Potential Savings Radar',
    savings_empty: 'No waste detected yet. Flag any unused subscription to estimate yearly savings.',
    letter_title: '1-Tap Formal Cancellation Letter',
    select_sub: 'Select a subscription to cancel',
    copy_letter: 'Copy Letter',
    share_letter: 'Share',
    open_portal: 'Open Cancel Page',
    copied: 'Cancellation letter copied!',
    settings_profile: 'Your Details (for letters)',
    full_name: 'Full Name',
    email: 'Email Address',
    address: 'Postal Address',
    currency: 'Currency',
    export_csv: 'Export Subscriptions (CSV)',
    pro_status_active: 'SubRadar Pro Active',
    pro_status_free: 'Free Tier (up to 4 subscriptions)',
    upgrade_pro: 'Upgrade to SubRadar Pro',
    restore_purchases: 'Restore Purchases',
    legal_privacy: 'Privacy Policy & Terms',
    reset_data: 'Reset All Data',
    reset_confirm: 'Delete all local subscription data?',
    limit_reached: 'The free tier supports up to 4 active subscriptions. Upgrade to SubRadar Pro for unlimited tracking.',
    pro_feature_letter: 'Unlimited 1-tap cancellation letters are included in SubRadar Pro.',
    pro_feature_csv: 'CSV spreadsheet export is included in SubRadar Pro.',
    ad_copy: 'SubRadar Pro — Unlimited tracking & zero ads',
    per_month: '/ mo',
    saved_toast: 'Subscription saved!',
    pro_unlocked: 'Welcome to SubRadar Pro!',
    restored_ok: 'Purchases restored successfully.',
    restored_none: 'No active purchases found.',
    onboard: [
      { ico: '📡', title: 'See Your True Annual Spend', body: 'Track every recurring bill in 30 seconds without ever linking your bank account.' },
      { ico: '✂️', title: '1-Tap Cancellation Letters', body: 'Generate formal cancellation notices instantly or jump straight to the cancel portal.' },
      { ico: '🔒', title: '100% Private & Offline', body: 'Your financial list never leaves your device. Export to CSV anytime you want.' }
    ],
    skip: 'Skip',
    next: 'Next',
    start: 'Get Started'
  }
};

function defaultState() {
  const today = toISODate(new Date());
  return {
    lang: (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en',
    theme: 'dark',
    currency: 'EUR',
    onboarded: true,
    profile: { fullName: '', email: '', address: '' },
    subscriptions: [
      createSubscription({ ...PRESETS[0], id: 'seed_netflix', startDate: today }),
      createSubscription({ ...PRESETS[1], id: 'seed_spotify', startDate: today }),
      createSubscription({ ...PRESETS[2], id: 'seed_icloud', startDate: today })
    ]
  };
}

let state = loadState();
let currentTab = 'dashboard';
let selectedCategoryFilter = 'all';
let selectedCancelSubId = state.subscriptions[0]?.id || '';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return { ...defaultState(), ...parsed };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.fr[key] ?? key;
}

function haptic(style = 'Light') {
  try {
    window.Capacitor?.Plugins?.Haptics?.impact({ style });
  } catch {}
}

let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c]);
}

function applyThemeAndHeader() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang;
  document.getElementById('header-sub').textContent = t('tagline');
  document.getElementById('btn-theme').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  document.getElementById('btn-lang').textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';

  const ent = getEntitlement();
  const proBtn = document.getElementById('btn-pro-header');
  proBtn.textContent = ent.isPro ? '✓ PRO' : 'PRO';
  proBtn.classList.toggle('active-pro', ent.isPro);

  const adSlot = document.getElementById('ad-banner-slot');
  adSlot.hidden = ent.isPro;
  document.getElementById('ad-banner-copy').textContent = t('ad_copy');

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
    const lbl = btn.querySelector('.nav-lbl');
    lbl.textContent = t(lbl.dataset.i18n);
  });
}

function openPaywall(reason = '') {
  haptic('Medium');
  renderPaywallModal({
    lang: state.lang,
    reason,
    onSubscribed: () => {
      showToast(t('pro_unlocked'));
      render();
    },
    onOpenLegal: (kind) => openLegalModal(kind)
  });
}

function openLegalModal(kind = 'privacy') {
  const existing = document.getElementById('legal-modal');
  if (existing) existing.remove();
  const isFr = state.lang === 'fr';
  const overlay = document.createElement('div');
  overlay.id = 'legal-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button class="modal-close" id="legal-close">✕</button>
      <h3>${kind === 'terms' ? (isFr ? 'Conditions d’utilisation' : 'Terms of Use') : (isFr ? 'Politique de confidentialité' : 'Privacy Policy')}</h3>
      <p class="muted-text">
        ${isFr
          ? 'SubRadar (com.jetuil.subradar) enregistre vos abonnements uniquement en local sur votre appareil. Aucune donnée bancaire n’est collectée ni transmise à des tiers. Les abonnements SubRadar Pro sont gérés exclusivement par l’App Store (StoreKit 2) ou Google Play Billing et se renouvellent automatiquement sauf annulation 24 h avant l’échéance. Vous pouvez supprimer toutes vos données à tout moment depuis Réglages.'
          : 'SubRadar (com.jetuil.subradar) stores your subscriptions strictly locally on your device. No banking credentials are collected or transmitted. SubRadar Pro subscriptions are processed exclusively by Apple App Store (StoreKit 2) or Google Play Billing and auto-renew unless cancelled at least 24 hours before renewal. You can delete all local data anytime in Settings.'}
      </p>
      <button class="btn btn-primary btn-full" id="legal-ok">OK</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('#legal-close').addEventListener('click', close);
  overlay.querySelector('#legal-ok').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
}

function openOnboarding() {
  let step = 0;
  const slides = t('onboard');
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.id = 'onboarding-modal';

  const draw = () => {
    const s = slides[step];
    overlay.innerHTML = `
      <div class="modal-sheet" role="dialog" aria-modal="true" style="text-align:center;">
        <div class="paywall-icon">${s.ico}</div>
        <h2 style="margin:6px 0 8px;">${s.title}</h2>
        <p class="muted-text">${s.body}</p>
        <div class="onboard-dots">
          ${slides.map((_, i) => `<span class="onboard-dot ${i === step ? 'active' : ''}"></span>`).join('')}
        </div>
        <div style="display:flex; gap:10px; margin-top:14px;">
          <button class="btn btn-secondary" style="flex:1;" id="ob-skip">${t('skip')}</button>
          <button class="btn btn-primary" style="flex:2;" id="ob-next">${step === slides.length - 1 ? t('start') : t('next')}</button>
        </div>
      </div>
    `;
    overlay.querySelector('#ob-skip').addEventListener('click', finish);
    overlay.querySelector('#ob-next').addEventListener('click', () => {
      haptic('Light');
      if (step < slides.length - 1) {
        step += 1;
        draw();
      } else {
        finish();
      }
    });
  };

  const finish = () => {
    state.onboarded = true;
    saveState();
    overlay.remove();
    if (!getAdConsent() && !getEntitlement().isPro) {
      renderConsentModal(state.lang, () => showNativeBannerIfNeeded());
    }
  };

  document.body.appendChild(overlay);
  draw();
}

function openAddModal(preset = null) {
  const ent = getEntitlement();
  const activeCount = state.subscriptions.filter((s) => s.active !== false).length;
  if (!ent.isPro && activeCount >= MONETIZATION_CONFIG.FREE_SUB_LIMIT) {
    openPaywall(t('limit_reached'));
    return;
  }

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <div class="sheet-handle"></div>
      <button class="modal-close" id="add-close">✕</button>
      <h3 style="margin:0 0 12px;">${t('add_sub')}</h3>

      <div class="eyebrow" style="margin-bottom:8px;">${t('quick_presets')}</div>
      <div class="preset-grid" id="preset-grid">
        ${PRESETS.map((p) => `
          <button type="button" class="preset-btn" data-preset="${p.id}">
            <span class="preset-dot" style="background:${p.color}">${escapeHtml(p.icon)}</span>
            <span class="preset-meta">
              <div class="preset-title">${escapeHtml(p.name)}</div>
              <div class="preset-price">${formatMoney(p.price, state.currency, state.lang)} / ${t(p.cycle).slice(0, 4)}</div>
            </span>
          </button>
        `).join('')}
      </div>

      <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
      <form id="sub-form" class="field-grid">
        <label class="field">
          ${t('name')}
          <input name="name" required value="${escapeHtml(preset?.name || '')}" placeholder="Netflix, Basic-Fit..." />
        </label>
        <div class="field-row-2">
          <label class="field">
            ${t('price')} (${CURRENCIES[state.currency].symbol})
            <input name="price" type="number" step="0.01" min="0.01" required value="${preset?.price || ''}" placeholder="12.99" />
          </label>
          <label class="field">
            ${t('cycle')}
            <select name="cycle">
              ${['weekly', 'monthly', 'quarterly', 'yearly'].map((c) => `<option value="${c}" ${(preset?.cycle || 'monthly') === c ? 'selected' : ''}>${t(c)}</option>`).join('')}
            </select>
          </label>
        </div>
        <div class="field-row-2">
          <label class="field">
            ${t('category')}
            <select name="category">
              ${CATEGORIES.map((c) => `<option value="${c.id}" ${(preset?.category || 'streaming') === c.id ? 'selected' : ''}>${c.icon} ${state.lang === 'fr' ? c.labelFr : c.labelEn}</option>`).join('')}
            </select>
          </label>
          <label class="field">
            ${t('start_date')}
            <input name="startDate" type="date" value="${toISODate(new Date())}" />
          </label>
        </div>
        <label class="field">
          ${t('contract_ref')}
          <input name="contractRef" placeholder="ID-48291" />
        </label>
        <label class="field">
          ${t('cancel_url')}
          <input name="cancelUrl" type="url" value="${escapeHtml(preset?.cancelUrl || '')}" placeholder="https://..." />
        </label>
        <input type="hidden" name="color" value="${escapeHtml(preset?.color || '#3B82F6')}" />
        <input type="hidden" name="icon" value="${escapeHtml(preset?.icon || '')}" />
        <button type="submit" class="btn btn-primary btn-full btn-lg">${t('save_sub')}</button>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector('#add-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  const form = overlay.querySelector('#sub-form');
  overlay.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('Light');
      const p = PRESETS.find((x) => x.id === btn.dataset.preset);
      if (!p) return;
      form.name.value = p.name;
      form.price.value = p.price;
      form.cycle.value = p.cycle;
      form.category.value = p.category;
      form.cancelUrl.value = p.cancelUrl;
      form.color.value = p.color;
      form.icon.value = p.icon;
      form.name.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    try {
      const sub = createSubscription({
        name: form.name.value,
        price: Number(form.price.value),
        cycle: form.cycle.value,
        category: form.category.value,
        startDate: form.startDate.value,
        contractRef: form.contractRef.value,
        cancelUrl: form.cancelUrl.value,
        color: form.color.value,
        icon: form.icon.value
      });
      state.subscriptions.unshift(sub);
      selectedCancelSubId = sub.id;
      saveState();
      haptic('Medium');
      overlay.remove();
      showToast(t('saved_toast'));
      render();
    } catch (err) {
      showToast(err.message);
    }
  });
}

function formatRenewalCountdown(days) {
  if (days <= 0) return t('today');
  if (days === 1) return t('tomorrow');
  return t('in_days').replace('{n}', days);
}

function renderDashboard(metrics) {
  const donut = buildCategoryDonutSVG(
    metrics.categoryBreakdown,
    formatMoney(metrics.totalMonthly, state.currency, state.lang),
    t('per_month')
  );

  return `
    <section class="card hero-card">
      <div class="hero-top">
        <span class="eyebrow">${t('monthly_burn')}</span>
        <button type="button" class="btn btn-primary btn-sm" id="dash-add">${t('add_sub')}</button>
      </div>
      <div class="big-figure">${formatMoney(metrics.totalMonthly, state.currency, state.lang)}</div>
      <div class="kpi-row">
        <div class="kpi-box">
          <div class="kpi-label">${t('yearly_burn')}</div>
          <div class="kpi-val">${formatMoney(metrics.totalYearly, state.currency, state.lang)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${t('daily_burn')}</div>
          <div class="kpi-val">${formatMoney(metrics.totalDaily, state.currency, state.lang)}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-label">${t('active_subs')}</div>
          <div class="kpi-val">${metrics.activeCount}</div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">${t('category_split')}</h2>
      </div>
      <div class="donut-wrap">
        ${donut}
        <div class="legend-list">
          ${metrics.categoryBreakdown.slice(0, 5).map((c) => `
            <div class="legend-row">
              <span class="legend-left">
                <span class="legend-dot" style="background:${c.color}"></span>
                <span>${state.lang === 'fr' ? c.labelFr : c.labelEn}</span>
              </span>
              <strong>${c.share}%</strong>
            </div>
          `).join('') || `<div class="muted-text">—</div>`}
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">${t('upcoming_30')}</h2>
      </div>
      <div class="sub-list">
        ${metrics.upcoming30.length ? metrics.upcoming30.slice(0, 6).map((s) => `
          <div class="sub-item">
            <div class="sub-avatar" style="background:${escapeHtml(s.color)}">${escapeHtml(s.icon)}</div>
            <div class="sub-info">
              <div class="sub-name">${escapeHtml(s.name)}</div>
              <div class="sub-meta">${s.nextRenewal} • <strong>${formatRenewalCountdown(s.daysUntilRenewal)}</strong></div>
            </div>
            <div class="sub-right">
              <div class="sub-price">${formatMoney(s.price, state.currency, state.lang)}</div>
              <div class="sub-cycle">${t(s.cycle)}</div>
            </div>
          </div>
        `).join('') : `<div class="empty-state">${t('no_upcoming')}</div>`}
      </div>
    </section>
  `;
}

function renderSubsTab(metrics) {
  const filtered = selectedCategoryFilter === 'all'
    ? metrics.enriched
    : metrics.enriched.filter((s) => s.category === selectedCategoryFilter);

  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
      <h2 class="section-title" style="font-size:18px;">${t('nav_subs')} (${metrics.activeCount})</h2>
      <button type="button" class="btn btn-primary btn-sm" id="subs-add">${t('add_sub')}</button>
    </div>

    <div class="chip-row">
      <button type="button" class="chip ${selectedCategoryFilter === 'all' ? 'active' : ''}" data-cat="all">${t('all')}</button>
      ${CATEGORIES.map((c) => `
        <button type="button" class="chip ${selectedCategoryFilter === c.id ? 'active' : ''}" data-cat="${c.id}">
          ${c.icon} ${state.lang === 'fr' ? c.labelFr : c.labelEn}
        </button>
      `).join('')}
    </div>

    <div class="sub-list">
      ${filtered.length ? filtered.map((s) => `
        <div class="card" style="padding:12px;">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="sub-avatar" style="background:${escapeHtml(s.color)}">${escapeHtml(s.icon)}</div>
            <div class="sub-info">
              <div class="sub-name">${escapeHtml(s.name)} ${s.unused ? '⚠️' : ''}</div>
              <div class="sub-meta">${s.nextRenewal} • ${formatMoney(s.yearlyCost, state.currency, state.lang)}/${state.lang === 'fr' ? 'an' : 'yr'}</div>
            </div>
            <div class="sub-right">
              <div class="sub-price">${formatMoney(s.price, state.currency, state.lang)}</div>
              <div class="sub-cycle">${t(s.cycle)}</div>
            </div>
          </div>
          <div class="sub-actions">
            <button type="button" class="btn btn-sm ${s.unused ? 'btn-warn' : 'btn-secondary'}" data-toggle-unused="${s.id}">
              ${s.unused ? `✓ ${t('used_btn')}` : `💤 ${t('unused_btn')}`}
            </button>
            <button type="button" class="btn btn-sm btn-secondary" data-open-cancel="${s.id}">✂️ ${t('cancel_btn')}</button>
            <button type="button" class="btn btn-sm btn-danger" style="margin-left:auto;" data-del-sub="${s.id}">${t('delete_btn')}</button>
          </div>
        </div>
      `).join('') : `<div class="card empty-state">—</div>`}
    </div>
  `;
}

function renderCancelTab() {
  const opps = detectSavingsOpportunities(state.subscriptions);
  const selectedSub = state.subscriptions.find((s) => s.id === selectedCancelSubId) || state.subscriptions[0];
  const letter = selectedSub ? generateCancellationLetter(selectedSub, state.profile, state.lang) : '';

  return `
    <section class="card">
      <div class="section-head">
        <h2 class="section-title">💡 ${t('savings_radar')}</h2>
      </div>
      <div class="sub-list">
        ${opps.length ? opps.map((o) => `
          <div class="alert-card">
            <div>
              <div style="font-weight:700;font-size:13px;">${escapeHtml(state.lang === 'fr' ? o.titleFr : o.titleEn)}</div>
              <div class="muted-text" style="font-size:12px;">+${formatMoney(o.yearlySavings, state.currency, state.lang)} / ${state.lang === 'fr' ? 'an' : 'yr'}</div>
            </div>
            <button type="button" class="btn btn-sm btn-warn" data-pick-cancel="${o.subId}">${t('cancel_btn')}</button>
          </div>
        `).join('') : `<div class="muted-text">${t('savings_empty')}</div>`}
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h2 class="section-title">✉️ ${t('letter_title')}</h2>
      </div>
      ${selectedSub ? `
        <div class="field-grid">
          <label class="field">
            ${t('select_sub')}
            <select id="cancel-sub-select">
              ${state.subscriptions.map((s) => `<option value="${s.id}" ${s.id === selectedSub.id ? 'selected' : ''}>${escapeHtml(s.name)} (${formatMoney(s.price, state.currency, state.lang)})</option>`).join('')}
            </select>
          </label>
          <textarea class="letter-box" id="cancel-letter-text">${escapeHtml(letter)}</textarea>
          <div class="field-row-2">
            <button type="button" class="btn btn-primary" id="btn-copy-letter">📋 ${t('copy_letter')}</button>
            <button type="button" class="btn btn-secondary" id="btn-share-letter">📤 ${t('share_letter')}</button>
          </div>
          ${selectedSub.cancelUrl ? `<a class="btn btn-secondary btn-full" href="${escapeHtml(selectedSub.cancelUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">🔗 ${t('open_portal')}</a>` : ''}
        </div>
      ` : `<div class="empty-state">—</div>`}
    </section>
  `;
}

function renderSettingsTab() {
  const ent = getEntitlement();
  return `
    <section class="card hero-card">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
        <div>
          <div class="eyebrow">SUBRADAR</div>
          <div style="font-size:17px;font-weight:800;margin-top:2px;">
            ${ent.isPro ? t('pro_status_active') : t('pro_status_free')}
          </div>
        </div>
        ${!ent.isPro ? `<button type="button" class="btn btn-primary btn-sm" id="set-upgrade">${t('upgrade_pro')}</button>` : '<span class="paywall-badge">PRO</span>'}
      </div>
      <div style="display:flex;gap:8px;margin-top:12px;">
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" id="set-restore">${t('restore_purchases')}</button>
        <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" id="set-legal">${t('legal_privacy')}</button>
      </div>
    </section>

    <section class="card">
      <div class="section-head"><h2 class="section-title">${t('settings_profile')}</h2></div>
      <div class="field-grid">
        <label class="field">
          ${t('currency')}
          <select id="set-currency">
            ${Object.keys(CURRENCIES).map((c) => `<option value="${c}" ${state.currency === c ? 'selected' : ''}>${c} (${CURRENCIES[c].symbol})</option>`).join('')}
          </select>
        </label>
        <label class="field">
          ${t('full_name')}
          <input id="set-fullname" value="${escapeHtml(state.profile.fullName)}" placeholder="Alex Martin" />
        </label>
        <label class="field">
          ${t('email')}
          <input id="set-email" type="email" value="${escapeHtml(state.profile.email)}" placeholder="alex@email.com" />
        </label>
        <label class="field">
          ${t('address')}
          <input id="set-address" value="${escapeHtml(state.profile.address)}" placeholder="12 rue de la Paix, 75002 Paris" />
        </label>
      </div>
    </section>

    <section class="card field-grid">
      <button type="button" class="btn btn-primary btn-full" id="set-csv">📊 ${t('export_csv')}</button>
      <button type="button" class="btn btn-danger btn-full" id="set-reset">🗑️ ${t('reset_data')}</button>
    </section>
  `;
}

function bindTabEvents() {
  document.getElementById('dash-add')?.addEventListener('click', () => openAddModal());
  document.getElementById('subs-add')?.addEventListener('click', () => openAddModal());

  document.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCategoryFilter = btn.dataset.cat;
      render();
    });
  });

  document.querySelectorAll('[data-toggle-unused]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('Light');
      const sub = state.subscriptions.find((s) => s.id === btn.dataset.toggleUnused);
      if (sub) {
        sub.unused = !sub.unused;
        saveState();
        render();
      }
    });
  });

  document.querySelectorAll('[data-open-cancel], [data-pick-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCancelSubId = btn.dataset.openCancel || btn.dataset.pickCancel;
      currentTab = 'cancel';
      render();
    });
  });

  document.querySelectorAll('[data-del-sub]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('Medium');
      state.subscriptions = state.subscriptions.filter((s) => s.id !== btn.dataset.delSub);
      saveState();
      render();
    });
  });

  document.getElementById('cancel-sub-select')?.addEventListener('change', (e) => {
    selectedCancelSubId = e.target.value;
    render();
  });

  document.getElementById('btn-copy-letter')?.addEventListener('click', async () => {
    const text = document.getElementById('cancel-letter-text')?.value || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.getElementById('cancel-letter-text');
      ta?.select();
      document.execCommand('copy');
    }
    haptic('Medium');
    showToast(t('copied'));
  });

  document.getElementById('btn-share-letter')?.addEventListener('click', async () => {
    const text = document.getElementById('cancel-letter-text')?.value || '';
    if (window.Capacitor?.Plugins?.Share?.share) {
      await window.Capacitor.Plugins.Share.share({ title: 'SubRadar Cancellation', text });
    } else if (navigator.share) {
      await navigator.share({ title: 'SubRadar Cancellation', text }).catch(() => {});
    } else {
      try { await navigator.clipboard.writeText(text); } catch {}
      showToast(t('copied'));
    }
  });

  document.getElementById('set-upgrade')?.addEventListener('click', () => openPaywall());
  document.getElementById('set-legal')?.addEventListener('click', () => openLegalModal('privacy'));
  document.getElementById('set-restore')?.addEventListener('click', async () => {
    const res = await restorePurchases();
    showToast(res.restored ? t('restored_ok') : t('restored_none'));
    render();
  });

  document.getElementById('set-currency')?.addEventListener('change', (e) => {
    state.currency = e.target.value;
    saveState();
    render();
  });

  ['fullname', 'email', 'address'].forEach((field) => {
    const map = { fullname: 'fullName', email: 'email', address: 'address' };
    document.getElementById(`set-${field}`)?.addEventListener('input', (e) => {
      state.profile[map[field]] = e.target.value;
      saveState();
    });
  });

  document.getElementById('set-csv')?.addEventListener('click', () => {
    if (!getEntitlement().isPro) {
      openPaywall(t('pro_feature_csv'));
      return;
    }
    const csv = exportSubscriptionsCSV(state.subscriptions, state.lang);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SubRadar_${toISODate(new Date())}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    haptic('Medium');
  });

  document.getElementById('set-reset')?.addEventListener('click', () => {
    if (confirm(t('reset_confirm'))) {
      state.subscriptions = [];
      setEntitlement(false, null);
      saveState();
      render();
    }
  });
}

function render() {
  applyThemeAndHeader();
  const metrics = computeMetrics(state.subscriptions);
  const main = document.getElementById('main-content');

  if (currentTab === 'dashboard') main.innerHTML = renderDashboard(metrics);
  else if (currentTab === 'subs') main.innerHTML = renderSubsTab(metrics);
  else if (currentTab === 'cancel') main.innerHTML = renderCancelTab();
  else main.innerHTML = renderSettingsTab();

  bindTabEvents();
}

// Wire persistent header & navigation
document.getElementById('btn-lang').addEventListener('click', () => {
  haptic('Light');
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  saveState();
  render();
});

document.getElementById('btn-theme').addEventListener('click', () => {
  haptic('Light');
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  render();
});

document.getElementById('btn-pro-header').addEventListener('click', () => openPaywall());
document.getElementById('ad-banner-cta').addEventListener('click', () => openPaywall());

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    haptic('Light');
    currentTab = btn.dataset.tab;
    render();
  });
});

render();

if (!state.onboarded) {
  openOnboarding();
} else if (!getAdConsent() && !getEntitlement().isPro) {
  renderConsentModal(state.lang, () => showNativeBannerIfNeeded());
} else {
  showNativeBannerIfNeeded();
}
