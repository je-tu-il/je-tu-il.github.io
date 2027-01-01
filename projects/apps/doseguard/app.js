import {
  STORAGE_KEY,
  formatDateKey,
  addDays,
  createDefaultState,
  buildDailySchedule,
  getTimeBucket,
  recordDoseAction,
  refillMedication,
  addMedication,
  updateMedication,
  deleteMedication,
  addProfile,
  deleteProfile,
  computeInventoryStatus,
  computeAdherenceStats,
  getScheduledTimesForMed,
  generateAdherencePdf
} from './core.js';

import {
  PRODUCTS,
  FREE_LIMITS,
  loadEntitlement,
  canAddProfile,
  canAddMedication,
  canExportPdf,
  recordPdfExport,
  purchaseLifetimePro,
  restorePurchases
} from './monetization.js';

const I18N = {
  fr: {
    subtitle: 'Suivi prises, vitamines & animaux',
    navToday: "Aujourd'hui",
    navStock: 'Stock',
    navStats: 'Suivi',
    navSettings: 'Réglages',
    morning: 'Matin',
    afternoon: 'Après-midi',
    evening: 'Soir',
    taken: 'Pris',
    snooze15: '+15 min',
    skipped: 'Ignoré',
    undo: 'Annuler',
    snoozedAt: 'Reporté à',
    takenAt: 'Pris à',
    dosesDone: 'prises validées',
    allDone: 'Toutes les prises du jour sont validées !',
    noDosesDay: 'Aucune prise programmée pour cette journée.',
    disclaimerTitle: 'Avertissement médical :',
    disclaimerBody: "DoseGuard est un outil d'organisation personnel. Il ne remplace pas un avis médical, un diagnostic ou une prescription. Consultez votre médecin ou pharmacien avant toute modification.",
    stockTitle: 'Inventaire & Renouvellements',
    daysLeft: 'jours restants',
    dailyUse: '/ jour',
    runOut: 'Épuisement prévu',
    refill30: '+30 unités',
    refillCustom: 'Réappro.',
    edit: 'Modifier',
    delete: 'Supprimer',
    statusOk: 'Stock OK',
    statusSoon: 'Renouveler bientôt',
    statusCritical: 'Stock critique',
    statusEmpty: 'Rupture de stock',
    statsTitle: 'Observance sur 30 jours',
    streakLabel: 'Série actuelle',
    bestStreakLabel: 'Record',
    takenTotalLabel: 'Prises validées',
    heatmapTitle: 'Calendrier d’observance (30 jours)',
    heatmapHint: 'Touchez un jour pour consulter le détail.',
    byMedTitle: 'Détail par traitement',
    exportPdfBtn: 'Exporter Rapport Médecin (PDF)',
    exportPdfDesc: 'Rapport PDF-1.4 structuré sur 30 jours (prises, stocks, observance) prêt à partager ou imprimer.',
    addMedTitle: 'Nouveau traitement',
    editMedTitle: 'Modifier le traitement',
    medName: 'Nom du médicament / vitamine',
    medStrength: 'Dosage (ex: 1000 UI, 500 mg)',
    medDosage: 'Quantité par prise',
    medUnit: 'Unité',
    scheduleType: 'Fréquence',
    schedDaily: 'Tous les jours',
    schedWeekly: 'Jours précis de la semaine',
    schedIntervalDays: 'Tous les N jours',
    schedIntervalHours: 'Toutes les N heures',
    timesLabel: 'Horaires de prise',
    addTime: '+ Horaire',
    mealLabel: 'Instruction repas',
    mealAny: 'Libre',
    mealFood: 'Avec repas',
    mealEmpty: 'À jeun',
    mealBedtime: 'Au coucher',
    stockCurrent: 'Stock actuel (unités)',
    stockAlertDays: 'Alerte stock bas (jours)',
    colorLabel: 'Couleur',
    notesLabel: 'Notes (optionnel)',
    save: 'Enregistrer',
    cancel: 'Annuler',
    addProfileTitle: 'Nouveau profil',
    profileName: 'Prénom / Nom',
    profileType: 'Catégorie',
    typeSelf: 'Moi',
    typeFamily: 'Proche / Famille',
    typePet: 'Animal (Chien, Chat...)',
    settingsProfiles: 'Profils suivis',
    settingsAppearance: 'Apparence & Langue',
    darkMode: 'Mode sombre',
    darkModeDesc: 'Confort visuel jour et nuit',
    langLabel: 'Langue de l’application',
    langDesc: 'Français ou Anglais intégral',
    proSection: 'DoseGuard Pro (Sans publicité)',
    proActiveDesc: 'Accès à vie actif : profils illimités, traitements illimités et rapports PDF illimités.',
    proFreeDesc: 'Débloquez profils famille/animaux illimités, traitements illimités et rapports PDF médecins illimités.',
    unlockPro: 'Passer à Vie — 4,99 €',
    restoreBtn: 'Restaurer les achats',
    backupExport: 'Exporter sauvegarde JSON',
    backupDesc: 'Archive locale complète sur votre appareil',
    privacyBtn: 'Politique de confidentialité & CGU',
    disclaimerBtn: 'Avertissement médical complet',
    resetBtn: 'Réinitialiser les données',
    resetConfirm: 'Réinitialiser toutes les données locales DoseGuard ?',
    paywallTitle: 'DoseGuard Pro — Achat unique',
    paywallSub: 'Zéro publicité. Zéro abonnement. Vos données restent 100 % sur votre appareil.',
    paywallPerks: [
      'Profils illimités (Moi, Proches, Animaux)',
      'Traitements, vitamines & compléments illimités',
      'Rapports PDF Médecin 30 jours illimités',
      '100 % hors-ligne — zéro pub, zéro traceur'
    ],
    paywallLimitProfile: 'La version gratuite inclut 1 profil. Passez à DoseGuard Pro pour suivre vos proches et animaux.',
    paywallLimitMed: 'La version gratuite inclut 3 traitements actifs. Passez à DoseGuard Pro pour un suivi illimité.',
    paywallLimitPdf: 'Limite gratuite (1 rapport PDF/mois) atteinte. Passez à DoseGuard Pro pour des exports illimités.',
    toastTaken: 'Prise enregistrée et stock mis à jour',
    toastSnoozed: 'Reporté de +15 minutes',
    toastSkipped: 'Prise marquée comme ignorée',
    toastUndone: 'Statut réinitialisé',
    toastRefilled: 'Stock réapprovisionné',
    toastSaved: 'Traitement enregistré',
    toastPdfReady: 'Rapport PDF généré',
    toastProUnlocked: 'DoseGuard Pro activé à vie !',
    toastRestoredOk: 'Achats restaurés : DoseGuard Pro actif.',
    toastRestoredNone: 'Aucun achat précédent trouvé.',
    onbSlides: [
      {
        icon: '💊',
        title: 'Ne manquez plus aucune prise',
        text: 'Suivez vos médicaments, vitamines et traitements vétérinaires en un geste : Pris, +15 min ou Ignoré.'
      },
      {
        icon: '📦',
        title: 'Alertes de stock & Rapports PDF',
        text: 'DoseGuard calcule exactement les jours restants avant épuisement et génère un rapport PDF sur 30 jours pour votre médecin.'
      },
      {
        icon: '🔒',
        title: '100 % privé & Avertissement médical',
        text: "Zéro compte, zéro cloud, zéro publicité. DoseGuard est un rappel d'organisation personnel et ne remplace pas un avis médical."
      }
    ],
    onbNext: 'Suivant',
    onbStart: 'J’ai compris, commencer',
    daysShort: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
    todayLabel: "Aujourd'hui"
  },
  en: {
    subtitle: 'Meds, Vitamins & Pet Tracker',
    navToday: 'Today',
    navStock: 'Stock',
    navStats: 'Adherence',
    navSettings: 'Settings',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    taken: 'Taken',
    snooze15: '+15 min',
    skipped: 'Skip',
    undo: 'Undo',
    snoozedAt: 'Snoozed to',
    takenAt: 'Taken at',
    dosesDone: 'doses taken',
    allDone: 'All scheduled doses for today are logged!',
    noDosesDay: 'No doses scheduled for this date.',
    disclaimerTitle: 'Medical Disclaimer:',
    disclaimerBody: 'DoseGuard is a personal organizational reminder tool. It does not provide medical advice, diagnosis, or prescription guidance. Always consult your physician or pharmacist.',
    stockTitle: 'Inventory & Refill Alerts',
    daysLeft: 'days left',
    dailyUse: '/ day',
    runOut: 'Est. run-out',
    refill30: '+30 units',
    refillCustom: 'Refill',
    edit: 'Edit',
    delete: 'Delete',
    statusOk: 'Stock OK',
    statusSoon: 'Refill Soon',
    statusCritical: 'Low Stock',
    statusEmpty: 'Out of Stock',
    statsTitle: '30-Day Adherence',
    streakLabel: 'Current Streak',
    bestStreakLabel: 'Best Streak',
    takenTotalLabel: 'Doses Taken',
    heatmapTitle: '30-Day Adherence Calendar',
    heatmapHint: 'Tap any day to inspect logged doses.',
    byMedTitle: 'Breakdown by Item',
    exportPdfBtn: 'Export Doctor Report (PDF)',
    exportPdfDesc: 'Structured 30-day PDF-1.4 report (adherence, inventory forecast, dose log) ready to print or share.',
    addMedTitle: 'Add Treatment',
    editMedTitle: 'Edit Treatment',
    medName: 'Medication / Vitamin Name',
    medStrength: 'Strength (e.g., 1000 IU, 500 mg)',
    medDosage: 'Dose Quantity',
    medUnit: 'Unit',
    scheduleType: 'Schedule',
    schedDaily: 'Every day',
    schedWeekly: 'Specific weekdays',
    schedIntervalDays: 'Every N days',
    schedIntervalHours: 'Every N hours',
    timesLabel: 'Scheduled Times',
    addTime: '+ Add time',
    mealLabel: 'Meal Instruction',
    mealAny: 'Any time',
    mealFood: 'With food',
    mealEmpty: 'Empty stomach',
    mealBedtime: 'Bedtime',
    stockCurrent: 'Current Stock (units)',
    stockAlertDays: 'Low-Stock Alert (days)',
    colorLabel: 'Color Tag',
    notesLabel: 'Notes (optional)',
    save: 'Save',
    cancel: 'Cancel',
    addProfileTitle: 'New Profile',
    profileName: 'Name',
    profileType: 'Category',
    typeSelf: 'Me',
    typeFamily: 'Loved One / Family',
    typePet: 'Pet (Dog, Cat...)',
    settingsProfiles: 'Managed Profiles',
    settingsAppearance: 'Appearance & Language',
    darkMode: 'Dark Mode',
    darkModeDesc: 'Comfortable readability day and night',
    langLabel: 'App Language',
    langDesc: 'Full French or English interface',
    proSection: 'DoseGuard Pro (Ad-Free)',
    proActiveDesc: 'Lifetime access active: unlimited profiles, unlimited treatments, and unlimited PDF reports.',
    proFreeDesc: 'Unlock unlimited family & pet profiles, unlimited items, and unlimited Doctor PDF adherence reports.',
    unlockPro: 'Unlock Lifetime — €4.99',
    restoreBtn: 'Restore Purchases',
    backupExport: 'Export JSON Backup',
    backupDesc: 'Complete offline archive stored on your device',
    privacyBtn: 'Privacy Policy & Terms',
    disclaimerBtn: 'Full Medical Disclaimer',
    resetBtn: 'Reset Local Data',
    resetConfirm: 'Reset all local DoseGuard data?',
    paywallTitle: 'DoseGuard Pro — One-Time Purchase',
    paywallSub: 'Zero ads. Zero subscriptions. Your health records stay 100% on your device.',
    paywallPerks: [
      'Unlimited profiles (Me, Family, Pets)',
      'Unlimited medications, vitamins & supplements',
      'Unlimited 30-day Doctor PDF Adherence Reports',
      '100% offline — zero ads, zero trackers'
    ],
    paywallLimitProfile: 'The free tier includes 1 profile. Upgrade to DoseGuard Pro to track loved ones and pets.',
    paywallLimitMed: 'The free tier includes 3 active items. Upgrade to DoseGuard Pro for unlimited schedules.',
    paywallLimitPdf: 'Monthly free PDF limit (1/mo) reached. Upgrade to DoseGuard Pro for unlimited reports.',
    toastTaken: 'Dose logged & inventory updated',
    toastSnoozed: 'Snoozed by +15 minutes',
    toastSkipped: 'Dose marked as skipped',
    toastUndone: 'Status reset',
    toastRefilled: 'Inventory refilled',
    toastSaved: 'Treatment saved',
    toastPdfReady: 'PDF Report generated',
    toastProUnlocked: 'DoseGuard Pro Lifetime unlocked!',
    toastRestoredOk: 'Purchases restored: DoseGuard Pro active.',
    toastRestoredNone: 'No previous purchase found.',
    onbSlides: [
      {
        icon: '💊',
        title: 'Never miss a dose again',
        text: 'Track medications, daily vitamins, and pet treatments in 1 tap: Taken, +15 min snooze, or Skip.'
      },
      {
        icon: '📦',
        title: 'Smart Refill Alerts & PDF Reports',
        text: 'Automatically calculates exact days remaining in your pill stock and creates a 30-day PDF log for your doctor.'
      },
      {
        icon: '🔒',
        title: '100% Private & Medical Disclaimer',
        text: 'No account, no cloud, zero ads. DoseGuard is an organizational reminder tool and does not replace professional medical advice.'
      }
    ],
    onbNext: 'Next',
    onbStart: 'I Understand, Get Started',
    daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    todayLabel: 'Today'
  }
};

const COLORS = ['#0D9488', '#2563EB', '#D97706', '#7C3AED', '#DC2626', '#059669'];

let state = loadState();
let entitlement = loadEntitlement();
let currentTab = 'today';
let selectedDateKey = formatDateKey();
let selectedHeatmapDate = formatDateKey();
let onboardingStep = 0;

function t(key) {
  return I18N[state.lang]?.[key] ?? I18N.fr[key] ?? key;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.profiles) || !parsed.profiles.length) {
      return createDefaultState();
    }
    return parsed;
  } catch {
    return createDefaultState();
  }
}

function persistState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage error
  }
}

async function triggerHaptic(style = 'Light') {
  try {
    await globalThis.Capacitor?.Plugins?.Haptics?.impact?.({ style });
  } catch {
    if (navigator.vibrate) navigator.vibrate(12);
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderRingSvg(pct, size = 82, strokeWidth = 8, color = '#0D9488') {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, pct));
  const offset = circ - (clamped / 100) * circ;
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--border)" stroke-width="${strokeWidth}"></circle>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${strokeWidth}"
        stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
        transform="rotate(-90 ${size / 2} ${size / 2})"></circle>
    </svg>
  `;
}

function mealText(meal) {
  if (meal === 'with_food') return t('mealFood');
  if (meal === 'empty_stomach') return t('mealEmpty');
  if (meal === 'bedtime') return t('mealBedtime');
  return t('mealAny');
}

function applyThemeAndLang() {
  document.documentElement.setAttribute('data-theme', state.theme || 'light');
  document.documentElement.lang = state.lang;
  document.getElementById('headerSubtitle').textContent = t('subtitle');
  document.getElementById('langToggle').textContent = state.lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN';

  const proBtn = document.getElementById('proHeaderBadge');
  proBtn.textContent = entitlement.isPro ? '✓ PRO' : 'PRO';
  proBtn.classList.toggle('active-pro', entitlement.isPro);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t(key);
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });

  const fab = document.getElementById('fabAddMed');
  fab.classList.toggle('hidden', currentTab === 'settings');
}

function renderProfileStrip() {
  const strip = document.getElementById('profileStrip');
  const chips = state.profiles
    .map((p) => {
      const active = p.id === state.activeProfileId ? 'active' : '';
      return `<button class="profile-chip ${active}" data-profile-id="${escapeHtml(p.id)}">${escapeHtml(p.avatar)} ${escapeHtml(p.name)}</button>`;
    })
    .join('');

  strip.innerHTML = `${chips}<button class="profile-chip add-chip" id="btnQuickAddProfile">+ ${state.lang === 'fr' ? 'Profil' : 'Profile'}</button>`;

  strip.querySelectorAll('[data-profile-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeProfileId = btn.dataset.profileId;
      persistState();
      triggerHaptic('Light');
      renderApp();
    });
  });

  strip.querySelector('#btnQuickAddProfile')?.addEventListener('click', openAddProfileModal);
}

function renderTodayTab(container) {
  const slots = buildDailySchedule(state, state.activeProfileId, selectedDateKey);
  const takenCount = slots.filter((s) => s.status === 'taken').length;
  const pct = slots.length ? Math.round((takenCount / slots.length) * 100) : 100;
  const todayKey = formatDateKey();
  const dateDisplay = selectedDateKey === todayKey ? `${t('todayLabel')} · ${selectedDateKey}` : selectedDateKey;

  const buckets = { morning: [], afternoon: [], evening: [] };
  for (const s of slots) {
    buckets[getTimeBucket(s.effectiveTime)].push(s);
  }

  let html = `
    <div class="disclaimer-banner" role="note">
      <span>⚕️</span>
      <div><strong>${escapeHtml(t('disclaimerTitle'))}</strong> ${escapeHtml(t('disclaimerBody'))}</div>
    </div>

    <div class="card hero-card">
      <div class="ring-wrap">
        ${renderRingSvg(pct, 82, 8, pct === 100 ? '#059669' : '#0D9488')}
        <div class="ring-label">${pct}%<small>${takenCount}/${slots.length}</small></div>
      </div>
      <div class="hero-meta">
        <h2>${slots.length && takenCount === slots.length ? escapeHtml(t('allDone')) : `${takenCount}/${slots.length} ${escapeHtml(t('dosesDone'))}`}</h2>
        <p>${escapeHtml(state.profiles.find((p) => p.id === state.activeProfileId)?.name || '')}</p>
        <div class="date-nav">
          <button id="prevDayBtn" aria-label="Previous day">‹</button>
          <span>${escapeHtml(dateDisplay)}</span>
          <button id="nextDayBtn" aria-label="Next day">›</button>
        </div>
      </div>
    </div>
  `;

  if (slots.length === 0) {
    html += `<div class="card empty-state"><p>${escapeHtml(t('noDosesDay'))}</p></div>`;
  } else {
    for (const bucketKey of ['morning', 'afternoon', 'evening']) {
      const list = buckets[bucketKey];
      if (!list.length) continue;
      const icon = bucketKey === 'morning' ? '🌅' : bucketKey === 'afternoon' ? '☀️' : '🌙';
      html += `<div class="section-head"><h3>${icon} ${escapeHtml(t(bucketKey))} (${list.length})</h3></div>`;
      for (const slot of list) {
        const med = slot.medication;
        const inv = computeInventoryStatus(med, todayKey);
        const lowBadge =
          inv.level === 'critical' || inv.level === 'empty'
            ? `<span class="status-pill ${inv.level}">⚠️ ${inv.stock} ${escapeHtml(med.unit)}</span>`
            : '';

        let actionHtml = '';
        if (slot.status === 'taken') {
          actionHtml = `
            <div class="dose-actions single">
              <span class="status-pill taken">✓ ${escapeHtml(t('takenAt'))} ${escapeHtml(slot.effectiveTime)}</span>
              <button class="btn btn-soft" data-dose-action="pending" data-med="${med.id}" data-time="${slot.scheduledTime}">${escapeHtml(t('undo'))}</button>
            </div>
          `;
        } else if (slot.status === 'skipped') {
          actionHtml = `
            <div class="dose-actions single">
              <span class="status-pill skipped">✕ ${escapeHtml(t('skipped'))}</span>
              <button class="btn btn-soft" data-dose-action="pending" data-med="${med.id}" data-time="${slot.scheduledTime}">${escapeHtml(t('undo'))}</button>
            </div>
          `;
        } else {
          actionHtml = `
            <div class="dose-actions">
              <button class="btn btn-primary" data-dose-action="taken" data-med="${med.id}" data-time="${slot.scheduledTime}">✓ ${escapeHtml(t('taken'))}</button>
              <button class="btn btn-warn" data-dose-action="snoozed" data-med="${med.id}" data-time="${slot.scheduledTime}">⏱ ${escapeHtml(t('snooze15'))}</button>
              <button class="btn btn-soft" data-dose-action="skipped" data-med="${med.id}" data-time="${slot.scheduledTime}">${escapeHtml(t('skipped'))}</button>
            </div>
          `;
        }

        html += `
          <div class="dose-card status-${slot.status}" style="border-left-color:${escapeHtml(med.color || '#0D9488')}">
            <div class="dose-top">
              <div>
                <h4 class="dose-title">${escapeHtml(med.name)} ${escapeHtml(med.strength)}</h4>
                <p class="dose-sub">${med.dosage} ${escapeHtml(med.unit)} · ${escapeHtml(mealText(med.meal))} ${slot.snoozeMinutes ? `· ${escapeHtml(t('snoozedAt'))} ${slot.effectiveTime}` : ''}</p>
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
                <span class="time-badge">${escapeHtml(slot.effectiveTime)}</span>
                ${lowBadge}
              </div>
            </div>
            ${actionHtml}
          </div>
        `;
      }
    }
  }

  container.innerHTML = html;

  container.querySelector('#prevDayBtn')?.addEventListener('click', () => {
    selectedDateKey = addDays(selectedDateKey, -1);
    renderApp();
  });
  container.querySelector('#nextDayBtn')?.addEventListener('click', () => {
    selectedDateKey = addDays(selectedDateKey, 1);
    renderApp();
  });

  container.querySelectorAll('[data-dose-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.doseAction;
      const medId = btn.dataset.med;
      const scheduledTime = btn.dataset.time;
      state = recordDoseAction(state, { medId, dateKey: selectedDateKey, scheduledTime, action, snoozeMinutes: 15 });
      persistState();
      triggerHaptic(action === 'taken' ? 'Medium' : 'Light');
      if (action === 'taken') showToast(t('toastTaken'));
      else if (action === 'snoozed') showToast(t('toastSnoozed'));
      else if (action === 'skipped') showToast(t('toastSkipped'));
      else showToast(t('toastUndone'));
      renderApp();
    });
  });
}

function renderInventoryTab(container) {
  const meds = state.medications.filter((m) => m.profileId === state.activeProfileId && m.active !== false);
  const todayKey = formatDateKey();

  let html = `<div class="section-head"><h3>📦 ${escapeHtml(t('stockTitle'))} (${meds.length})</h3></div>`;

  if (!meds.length) {
    html += `<div class="card empty-state"><p>${escapeHtml(t('noDosesDay'))}</p></div>`;
  } else {
    const sorted = [...meds].sort((a, b) => computeInventoryStatus(a, todayKey).daysRemaining - computeInventoryStatus(b, todayKey).daysRemaining);
    for (const med of sorted) {
      const inv = computeInventoryStatus(med, todayKey);
      const statusText =
        inv.level === 'empty'
          ? t('statusEmpty')
          : inv.level === 'critical'
          ? t('statusCritical')
          : inv.level === 'soon'
          ? t('statusSoon')
          : t('statusOk');
      const fillPct = Number.isFinite(inv.daysRemaining) ? Math.min(100, Math.round((inv.daysRemaining / 30) * 100)) : 100;
      const fillColor = inv.level === 'ok' ? '#059669' : inv.level === 'soon' ? '#D97706' : '#DC2626';

      html += `
        <div class="card" style="border-left: 5px solid ${escapeHtml(med.color || '#0D9488')}">
          <div class="dose-top">
            <div>
              <h4 class="dose-title">${escapeHtml(med.name)} ${escapeHtml(med.strength)}</h4>
              <p class="dose-sub">${getScheduledTimesForMed(med).join(', ')} · ${med.dosage} ${escapeHtml(med.unit)}</p>
            </div>
            <span class="status-pill ${inv.level}">${escapeHtml(statusText)}</span>
          </div>
          <div class="stock-grid">
            <div class="stock-metric">
              <b>${inv.stock}</b>
              <span>${escapeHtml(med.unit)}</span>
            </div>
            <div class="stock-metric">
              <b>${Number.isFinite(inv.daysRemaining) ? inv.daysRemaining : '∞'}</b>
              <span>${escapeHtml(t('daysLeft'))}</span>
            </div>
            <div class="stock-metric">
              <b>${inv.dailyRate}</b>
              <span>${escapeHtml(med.unit)} ${escapeHtml(t('dailyUse'))}</span>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${fillPct}%;background:${fillColor}"></div></div>
          <p class="dose-sub" style="margin-bottom:10px;">${escapeHtml(t('runOut'))}: <strong>${inv.runOutDate || '—'}</strong></p>
          <div class="dose-actions">
            <button class="btn btn-primary" data-refill-quick="${med.id}">+30</button>
            <button class="btn btn-soft" data-edit-med="${med.id}">${escapeHtml(t('edit'))}</button>
            <button class="btn btn-danger" data-delete-med="${med.id}">${escapeHtml(t('delete'))}</button>
          </div>
        </div>
      `;
    }
  }

  container.innerHTML = html;

  container.querySelectorAll('[data-refill-quick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state = refillMedication(state, btn.dataset.refillQuick, 30);
      persistState();
      triggerHaptic('Medium');
      showToast(t('toastRefilled'));
      renderApp();
    });
  });

  container.querySelectorAll('[data-edit-med]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const med = state.medications.find((m) => m.id === btn.dataset.editMed);
      if (med) openMedModal(med);
    });
  });

  container.querySelectorAll('[data-delete-med]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state = deleteMedication(state, btn.dataset.deleteMed);
      persistState();
      triggerHaptic('Light');
      renderApp();
    });
  });
}

function renderAdherenceTab(container) {
  const todayKey = formatDateKey();
  const stats = computeAdherenceStats(state, state.activeProfileId, todayKey, 30);
  const selectedDaySlots = buildDailySchedule(state, state.activeProfileId, selectedHeatmapDate);

  const cellsHtml = stats.dailySeries
    .map((d) => {
      let cls = '';
      if (d.expected > 0) {
        if (d.pct === 100) cls = 'lvl-high';
        else if (d.pct >= 70) cls = 'lvl-mid';
        else if (d.pct > 0) cls = 'lvl-low';
        else if (d.dateKey < todayKey) cls = 'lvl-miss';
      }
      const isSel = d.dateKey === selectedHeatmapDate ? 'selected' : '';
      const dayNum = d.dateKey.slice(-2);
      return `<button class="heat-cell ${cls} ${isSel}" data-heat-date="${d.dateKey}" title="${d.dateKey}: ${d.taken}/${d.expected}">${dayNum}</button>`;
    })
    .join('');

  const byMedHtml = stats.byMedication
    .map(
      (m) => `
      <div style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;font-size:0.83rem;font-weight:700;margin-bottom:4px;">
          <span>${escapeHtml(m.name)}</span>
          <span>${m.pct}% (${m.taken}/${m.expected})</span>
        </div>
        <div class="progress-track" style="margin:0;">
          <div class="progress-fill" style="width:${m.pct}%;background:${escapeHtml(m.color || '#0D9488')}"></div>
        </div>
      </div>
    `
    )
    .join('');

  const dayDetailHtml = selectedDaySlots.length
    ? selectedDaySlots
        .map(
          (s) => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border);font-size:0.82rem;">
          <span><strong>${escapeHtml(s.effectiveTime)}</strong> · ${escapeHtml(s.medication.name)}</span>
          <span class="status-pill ${s.status === 'pending' ? 'soon' : s.status}">${escapeHtml(s.status.toUpperCase())}</span>
        </div>
      `
        )
        .join('')
    : `<p class="dose-sub">${escapeHtml(t('noDosesDay'))}</p>`;

  container.innerHTML = `
    <div class="card hero-card">
      <div class="ring-wrap large">
        ${renderRingSvg(stats.adherencePct, 112, 10, stats.adherencePct >= 80 ? '#059669' : '#D97706')}
        <div class="ring-label">${stats.adherencePct}%<small>30d</small></div>
      </div>
      <div class="hero-meta">
        <h2>${escapeHtml(t('statsTitle'))}</h2>
        <p>${stats.takenCount}/${stats.totalExpected} ${escapeHtml(t('dosesDone'))}</p>
        <button id="btnExportPdf" class="btn btn-primary" style="width:100%;">📄 ${escapeHtml(t('exportPdfBtn'))}</button>
      </div>
    </div>

    <div class="kpi-row">
      <div class="kpi-box"><strong>${stats.currentStreak}</strong><span>${escapeHtml(t('streakLabel'))}</span></div>
      <div class="kpi-box"><strong>${stats.bestStreak}</strong><span>${escapeHtml(t('bestStreakLabel'))}</span></div>
      <div class="kpi-box"><strong>${stats.takenCount}</strong><span>${escapeHtml(t('takenTotalLabel'))}</span></div>
    </div>

    <div class="card">
      <h4 style="margin:0 0 4px;">📅 ${escapeHtml(t('heatmapTitle'))}</h4>
      <p class="dose-sub" style="margin:0 0 8px;">${escapeHtml(t('heatmapHint'))}</p>
      <div class="heatmap-grid">${cellsHtml}</div>
      <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--border);">
        <strong style="font-size:0.84rem;">${escapeHtml(selectedHeatmapDate)}</strong>
        ${dayDetailHtml}
      </div>
    </div>

    <div class="card">
      <h4 style="margin:0 0 10px;">💊 ${escapeHtml(t('byMedTitle'))}</h4>
      ${byMedHtml || `<p class="dose-sub">${escapeHtml(t('noDosesDay'))}</p>`}
    </div>
  `;

  container.querySelectorAll('[data-heat-date]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedHeatmapDate = btn.dataset.heatDate;
      renderApp();
    });
  });

  container.querySelector('#btnExportPdf')?.addEventListener('click', handleExportPdf);
}

function renderSettingsTab(container) {
  const profileRows = state.profiles
    .map(
      (p) => `
      <div class="setting-row">
        <div>
          <h4>${escapeHtml(p.avatar)} ${escapeHtml(p.name)}</h4>
          <p>${escapeHtml(p.type.toUpperCase())}</p>
        </div>
        ${
          state.profiles.length > 1
            ? `<button class="btn btn-danger" data-del-profile="${escapeHtml(p.id)}">${escapeHtml(t('delete'))}</button>`
            : `<span class="status-pill ok">Active</span>`
        }
      </div>
    `
    )
    .join('');

  container.innerHTML = `
    <div class="card">
      <div class="setting-row" style="border-bottom:none;padding-top:0;">
        <div>
          <h4>✨ ${escapeHtml(t('proSection'))}</h4>
          <p>${escapeHtml(entitlement.isPro ? t('proActiveDesc') : t('proFreeDesc'))}</p>
        </div>
      </div>
      ${
        entitlement.isPro
          ? `<span class="status-pill taken">✓ DoseGuard Pro Active</span>`
          : `<div style="display:flex;flex-direction:column;gap:8px;margin-top:8px;">
              <button id="btnOpenPaywall" class="btn btn-primary btn-full">${escapeHtml(t('unlockPro'))}</button>
              <button id="btnRestoreSettings" class="btn btn-soft btn-full">${escapeHtml(t('restoreBtn'))}</button>
            </div>`
      }
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <h4 style="margin:0;">👨‍👩‍👧‍👦 ${escapeHtml(t('settingsProfiles'))}</h4>
        <button id="btnAddProfileSettings" class="btn btn-soft">+ ${state.lang === 'fr' ? 'Ajouter' : 'Add'}</button>
      </div>
      ${profileRows}
    </div>

    <div class="card">
      <h4 style="margin:0 0 6px;">🎨 ${escapeHtml(t('settingsAppearance'))}</h4>
      <div class="setting-row">
        <div>
          <h4>${escapeHtml(t('darkMode'))}</h4>
          <p>${escapeHtml(t('darkModeDesc'))}</p>
        </div>
        <button id="btnToggleTheme" class="btn btn-soft">${state.theme === 'dark' ? '🌙 Dark' : '☀️ Light'}</button>
      </div>
      <div class="setting-row">
        <div>
          <h4>${escapeHtml(t('langLabel'))}</h4>
          <p>${escapeHtml(t('langDesc'))}</p>
        </div>
        <button id="btnToggleLangSettings" class="btn btn-soft">${state.lang === 'fr' ? '🇫🇷 Français' : '🇬🇧 English'}</button>
      </div>
    </div>

    <div class="card">
      <div class="setting-row">
        <div>
          <h4>${escapeHtml(t('backupExport'))}</h4>
          <p>${escapeHtml(t('backupDesc'))}</p>
        </div>
        <button id="btnBackupJson" class="btn btn-soft">JSON</button>
      </div>
      <div class="setting-row">
        <div><h4>${escapeHtml(t('privacyBtn'))}</h4></div>
        <button id="btnShowPrivacy" class="btn btn-soft">→</button>
      </div>
      <div class="setting-row">
        <div><h4>${escapeHtml(t('disclaimerBtn'))}</h4></div>
        <button id="btnShowDisclaimer" class="btn btn-soft">⚕️</button>
      </div>
      <div class="setting-row">
        <div><h4>${escapeHtml(t('resetBtn'))}</h4></div>
        <button id="btnResetAll" class="btn btn-danger">${escapeHtml(t('resetBtn'))}</button>
      </div>
    </div>
  `;

  container.querySelector('#btnOpenPaywall')?.addEventListener('click', () => openPaywallModal(null));
  container.querySelector('#btnRestoreSettings')?.addEventListener('click', handleRestore);
  container.querySelector('#btnAddProfileSettings')?.addEventListener('click', openAddProfileModal);
  container.querySelectorAll('[data-del-profile]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state = deleteProfile(state, btn.dataset.delProfile);
      persistState();
      renderApp();
    });
  });

  container.querySelector('#btnToggleTheme')?.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    persistState();
    renderApp();
  });

  container.querySelector('#btnToggleLangSettings')?.addEventListener('click', toggleLanguage);
  container.querySelector('#btnBackupJson')?.addEventListener('click', exportJsonBackup);
  container.querySelector('#btnShowPrivacy')?.addEventListener('click', () => openLegalModal('privacy'));
  container.querySelector('#btnShowDisclaimer')?.addEventListener('click', () => openLegalModal('disclaimer'));
  container.querySelector('#btnResetAll')?.addEventListener('click', () => {
    if (confirm(t('resetConfirm'))) {
      state = createDefaultState();
      state.onboardingDone = true;
      persistState();
      renderApp();
    }
  });
}

async function handleExportPdf() {
  const gate = canExportPdf(entitlement);
  if (!gate.allowed) {
    openPaywallModal(gate.reason);
    return;
  }

  const pdfBytes = generateAdherencePdf(state, state.activeProfileId, state.lang, formatDateKey());
  entitlement = recordPdfExport(entitlement);
  const filename = `DoseGuard_Report_${formatDateKey()}.pdf`;

  // Native Capacitor Filesystem + Share path
  const fs = globalThis.Capacitor?.Plugins?.Filesystem;
  const share = globalThis.Capacitor?.Plugins?.Share;
  if (fs && share) {
    try {
      let binary = '';
      for (let i = 0; i < pdfBytes.length; i++) binary += String.fromCharCode(pdfBytes[i]);
      const base64 = btoa(binary);
      const written = await fs.writeFile({ path: filename, data: base64, directory: 'CACHE' });
      await share.share({ title: filename, url: written.uri });
      showToast(t('toastPdfReady'));
      return;
    } catch {
      // Fall back to web Blob download
    }
  }

  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(t('toastPdfReady'));
}

function exportJsonBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DoseGuard_Backup_${formatDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
}

function openModal(htmlContent) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="sheet">${htmlContent}</div>`;
  root.classList.remove('hidden');
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
  root.querySelector('[data-close-modal]')?.addEventListener('click', closeModal);
  return root;
}

function closeModal() {
  const root = document.getElementById('modalRoot');
  root.classList.add('hidden');
  root.innerHTML = '';
}

function openMedModal(existingMed = null) {
  if (!existingMed) {
    const activeCount = state.medications.filter((m) => m.active !== false).length;
    const gate = canAddMedication(entitlement, activeCount);
    if (!gate.allowed) {
      openPaywallModal(gate.reason);
      return;
    }
  }

  const med = existingMed || {
    name: '',
    strength: '',
    dosage: 1,
    unit: state.lang === 'fr' ? 'cp' : 'tab',
    scheduleType: 'daily',
    times: ['08:00'],
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    intervalDays: 2,
    intervalHours: 8,
    meal: 'with_food',
    stock: 30,
    lowStockThresholdDays: 7,
    color: COLORS[0],
    notes: ''
  };

  let draftTimes = [...(med.times || ['08:00'])];
  let draftDays = [...(med.weekdays || [0, 1, 2, 3, 4, 5, 6])];
  let draftColor = med.color || COLORS[0];

  const daysShort = t('daysShort');
  const root = openModal(`
    <div class="sheet-header">
      <h3>${escapeHtml(existingMed ? t('editMedTitle') : t('addMedTitle'))}</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    <form id="medForm">
      <div class="field">
        <label>${escapeHtml(t('medName'))} *</label>
        <input name="name" required value="${escapeHtml(med.name)}" placeholder="Ex: Vitamine D3, Levothyrox..." />
      </div>
      <div class="field-row">
        <div class="field">
          <label>${escapeHtml(t('medStrength'))}</label>
          <input name="strength" value="${escapeHtml(med.strength)}" placeholder="500 mg" />
        </div>
        <div class="field">
          <label>${escapeHtml(t('mealLabel'))}</label>
          <select name="meal">
            <option value="any" ${med.meal === 'any' ? 'selected' : ''}>${escapeHtml(t('mealAny'))}</option>
            <option value="with_food" ${med.meal === 'with_food' ? 'selected' : ''}>${escapeHtml(t('mealFood'))}</option>
            <option value="empty_stomach" ${med.meal === 'empty_stomach' ? 'selected' : ''}>${escapeHtml(t('mealEmpty'))}</option>
            <option value="bedtime" ${med.meal === 'bedtime' ? 'selected' : ''}>${escapeHtml(t('mealBedtime'))}</option>
          </select>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label>${escapeHtml(t('medDosage'))}</label>
          <input name="dosage" type="number" step="0.25" min="0.25" value="${med.dosage}" required />
        </div>
        <div class="field">
          <label>${escapeHtml(t('medUnit'))}</label>
          <input name="unit" value="${escapeHtml(med.unit)}" required />
        </div>
      </div>
      <div class="field">
        <label>${escapeHtml(t('scheduleType'))}</label>
        <select name="scheduleType" id="scheduleTypeSelect">
          <option value="daily" ${med.scheduleType === 'daily' ? 'selected' : ''}>${escapeHtml(t('schedDaily'))}</option>
          <option value="weekly" ${med.scheduleType === 'weekly' ? 'selected' : ''}>${escapeHtml(t('schedWeekly'))}</option>
          <option value="interval_days" ${med.scheduleType === 'interval_days' ? 'selected' : ''}>${escapeHtml(t('schedIntervalDays'))}</option>
          <option value="interval_hours" ${med.scheduleType === 'interval_hours' ? 'selected' : ''}>${escapeHtml(t('schedIntervalHours'))}</option>
        </select>
      </div>
      <div class="field ${med.scheduleType === 'weekly' ? '' : 'hidden'}" id="weeklyPicker">
        <div class="day-pills">
          ${daysShort.map((lbl, idx) => `<button type="button" class="day-pill ${draftDays.includes(idx) ? 'selected' : ''}" data-dow="${idx}">${lbl}</button>`).join('')}
        </div>
      </div>
      <div class="field ${med.scheduleType === 'interval_days' ? '' : 'hidden'}" id="intervalDaysPicker">
        <label>N (${state.lang === 'fr' ? 'jours' : 'days'})</label>
        <input name="intervalDays" type="number" min="1" max="90" value="${med.intervalDays || 2}" />
      </div>
      <div class="field ${med.scheduleType === 'interval_hours' ? '' : 'hidden'}" id="intervalHoursPicker">
        <label>N (${state.lang === 'fr' ? 'heures' : 'hours'})</label>
        <input name="intervalHours" type="number" min="1" max="24" value="${med.intervalHours || 8}" />
      </div>
      <div class="field">
        <label>${escapeHtml(t('timesLabel'))}</label>
        <div id="timesContainer" class="time-list"></div>
      </div>
      <div class="field-row">
        <div class="field">
          <label>${escapeHtml(t('stockCurrent'))}</label>
          <input name="stock" type="number" step="0.5" min="0" value="${med.stock}" required />
        </div>
        <div class="field">
          <label>${escapeHtml(t('stockAlertDays'))}</label>
          <input name="lowStockThresholdDays" type="number" min="1" max="60" value="${med.lowStockThresholdDays}" required />
        </div>
      </div>
      <div class="field">
        <label>${escapeHtml(t('colorLabel'))}</label>
        <div class="color-dots">
          ${COLORS.map((c) => `<button type="button" class="color-dot ${c === draftColor ? 'selected' : ''}" data-color="${c}" style="background:${c}"></button>`).join('')}
        </div>
      </div>
      <button type="submit" class="btn btn-primary btn-full">${escapeHtml(t('save'))}</button>
    </form>
  `);

  const renderTimes = () => {
    const box = root.querySelector('#timesContainer');
    box.innerHTML =
      draftTimes
        .map(
          (tm, i) => `
          <div class="time-chip">
            <input type="time" value="${tm}" data-time-idx="${i}" />
            ${draftTimes.length > 1 ? `<button type="button" data-rm-time="${i}" style="border:none;background:none;color:var(--danger);cursor:pointer;font-weight:800;">✕</button>` : ''}
          </div>
        `
        )
        .join('') + `<button type="button" id="addTimeBtn" class="btn btn-soft">${escapeHtml(t('addTime'))}</button>`;

    box.querySelectorAll('[data-time-idx]').forEach((inp) => {
      inp.addEventListener('change', () => {
        draftTimes[Number(inp.dataset.timeIdx)] = inp.value || '08:00';
      });
    });
    box.querySelectorAll('[data-rm-time]').forEach((b) => {
      b.addEventListener('click', () => {
        draftTimes.splice(Number(b.dataset.rmTime), 1);
        renderTimes();
      });
    });
    box.querySelector('#addTimeBtn')?.addEventListener('click', () => {
      draftTimes.push('20:00');
      renderTimes();
    });
  };
  renderTimes();

  root.querySelector('#scheduleTypeSelect').addEventListener('change', (e) => {
    const v = e.target.value;
    root.querySelector('#weeklyPicker').classList.toggle('hidden', v !== 'weekly');
    root.querySelector('#intervalDaysPicker').classList.toggle('hidden', v !== 'interval_days');
    root.querySelector('#intervalHoursPicker').classList.toggle('hidden', v !== 'interval_hours');
  });

  root.querySelectorAll('[data-dow]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dow = Number(btn.dataset.dow);
      if (draftDays.includes(dow)) {
        if (draftDays.length > 1) draftDays = draftDays.filter((d) => d !== dow);
      } else {
        draftDays.push(dow);
      }
      btn.classList.toggle('selected', draftDays.includes(dow));
    });
  });

  root.querySelectorAll('[data-color]').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftColor = btn.dataset.color;
      root.querySelectorAll('[data-color]').forEach((b) => b.classList.toggle('selected', b.dataset.color === draftColor));
    });
  });

  root.querySelector('#medForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const payload = {
      profileId: state.activeProfileId,
      name: fd.get('name'),
      strength: fd.get('strength'),
      dosage: Number(fd.get('dosage')),
      unit: fd.get('unit'),
      scheduleType: fd.get('scheduleType'),
      times: draftTimes,
      weekdays: draftDays,
      intervalDays: Number(fd.get('intervalDays')) || 2,
      intervalHours: Number(fd.get('intervalHours')) || 8,
      meal: fd.get('meal'),
      stock: Number(fd.get('stock')),
      lowStockThresholdDays: Number(fd.get('lowStockThresholdDays')),
      color: draftColor
    };
    if (existingMed) {
      state = updateMedication(state, existingMed.id, payload);
    } else {
      state = addMedication(state, payload);
    }
    persistState();
    closeModal();
    triggerHaptic('Medium');
    showToast(t('toastSaved'));
    renderApp();
  });
}

function openAddProfileModal() {
  const gate = canAddProfile(entitlement, state.profiles.length);
  if (!gate.allowed) {
    openPaywallModal(gate.reason);
    return;
  }

  const root = openModal(`
    <div class="sheet-header">
      <h3>${escapeHtml(t('addProfileTitle'))}</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    <form id="profileForm">
      <div class="field">
        <label>${escapeHtml(t('profileName'))} *</label>
        <input name="name" required placeholder="Ex: Maman, Max (Chien)..." />
      </div>
      <div class="field">
        <label>${escapeHtml(t('profileType'))}</label>
        <select name="type">
          <option value="self">${escapeHtml(t('typeSelf'))}</option>
          <option value="family" selected>${escapeHtml(t('typeFamily'))}</option>
          <option value="pet">${escapeHtml(t('typePet'))}</option>
        </select>
      </div>
      <button type="submit" class="btn btn-primary btn-full">${escapeHtml(t('save'))}</button>
    </form>
  `);

  root.querySelector('#profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const type = fd.get('type');
    const avatar = type === 'pet' ? '🐾' : type === 'self' ? '🧑' : '👨‍👩‍👧';
    state = addProfile(state, { name: fd.get('name'), type, avatar });
    persistState();
    closeModal();
    renderApp();
  });
}

function openPaywallModal(limitReason) {
  const limitCopy =
    limitReason === 'profile_limit'
      ? t('paywallLimitProfile')
      : limitReason === 'medication_limit'
      ? t('paywallLimitMed')
      : limitReason === 'pdf_limit'
      ? t('paywallLimitPdf')
      : '';

  const priceStr = state.lang === 'fr' ? PRODUCTS.LIFETIME_PRO.displayPrice : PRODUCTS.LIFETIME_PRO.displayPriceEn;
  const root = openModal(`
    <div class="sheet-header">
      <h3>✨ ${escapeHtml(t('paywallTitle'))}</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    ${limitCopy ? `<div class="disclaimer-banner"><span>ℹ️</span><div>${escapeHtml(limitCopy)}</div></div>` : ''}
    <p style="font-size:0.88rem;color:var(--text-muted);margin-top:0;">${escapeHtml(t('paywallSub'))}</p>
    <ul style="padding-left:18px;font-size:0.88rem;line-height:1.7;margin:12px 0 18px;">
      ${t('paywallPerks').map((p) => `<li>${escapeHtml(p)}</li>`).join('')}
    </ul>
    <button id="btnConfirmPro" class="btn btn-primary btn-full">${escapeHtml(t('unlockPro'))} (${priceStr})</button>
    <button id="btnRestorePaywall" class="btn btn-soft btn-full" style="margin-top:8px;">${escapeHtml(t('restoreBtn'))}</button>
  `);

  root.querySelector('#btnConfirmPro').addEventListener('click', async () => {
    const res = await purchaseLifetimePro();
    if (res.ok) {
      entitlement = res.entitlement;
      closeModal();
      triggerHaptic('Medium');
      showToast(t('toastProUnlocked'));
      renderApp();
    }
  });

  root.querySelector('#btnRestorePaywall').addEventListener('click', async () => {
    await handleRestore();
    closeModal();
  });
}

async function handleRestore() {
  const res = await restorePurchases();
  entitlement = res.entitlement;
  showToast(res.restored ? t('toastRestoredOk') : t('toastRestoredNone'));
  renderApp();
}

function openLegalModal(kind) {
  const isFr = state.lang === 'fr';
  const title = kind === 'disclaimer' ? t('disclaimerBtn') : t('privacyBtn');
  const body =
    kind === 'disclaimer'
      ? isFr
        ? `<p><strong>DoseGuard est exclusivement un outil personnel d'organisation et de rappel.</strong></p>
           <p>L'application ne fournit aucun avis médical, aucun diagnostic, aucune recommandation posologique et ne vérifie pas les interactions médicamenteuses. Les informations saisies et les rapports PDF exportés sont strictement auto-déclarés.</p>
           <p>En cas d'oubli, de surdosage ou de doute sur un traitement (humain ou vétérinaire), contactez immédiatement votre médecin, pharmacien, vétérinaire ou les services d'urgence (15 / 112).</p>`
        : `<p><strong>DoseGuard is strictly a personal organizational and reminder tool.</strong></p>
           <p>This app does not provide medical advice, clinical diagnosis, dosage recommendations, or drug interaction checks. All logged entries and exported PDF reports are self-reported.</p>
           <p>If you miss a dose, suspect an overdose, or have questions about human or veterinary medication, immediately consult a licensed doctor, pharmacist, veterinarian, or emergency services.</p>`
      : isFr
      ? `<p><strong>Zéro collecte de données :</strong> DoseGuard fonctionne 100 % hors-ligne. Vos profils, traitements, stocks et historiques sont stockés uniquement dans la mémoire locale de votre appareil.</p>
         <p><strong>Zéro serveur, zéro traceur, zéro publicité :</strong> aucune donnée de santé n'est transmise à des serveurs tiers. Les achats intégrés sont traités directement par Apple App Store / Google Play.</p>
         <p><strong>Conditions d'utilisation :</strong> Vous êtes seul responsable de l'exactitude des horaires et dosages enregistrés. Consultez PRIVACY_POLICY.md pour les détails complets.</p>`
      : `<p><strong>Zero Data Collection:</strong> DoseGuard works 100% offline. Your profiles, medications, inventory, and logs are stored exclusively on your device.</p>
         <p><strong>No Servers, No Trackers, No Ads:</strong> No health data is ever transmitted to external servers. In-app purchases are handled directly by Apple App Store / Google Play.</p>
         <p><strong>Terms of Use:</strong> You are solely responsible for verifying the accuracy of entered schedules and dosages. See PRIVACY_POLICY.md for full details.</p>`;

  openModal(`
    <div class="sheet-header">
      <h3>${escapeHtml(title)}</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    <div style="font-size:0.88rem;line-height:1.6;color:var(--text);">${body}</div>
  `);
}

function renderOnboarding() {
  const root = document.getElementById('onboardingRoot');
  if (state.onboardingDone) {
    root.classList.add('hidden');
    return;
  }
  const slides = t('onbSlides');
  const slide = slides[onboardingStep] || slides[0];
  const isLast = onboardingStep >= slides.length - 1;

  root.classList.remove('hidden');
  root.innerHTML = `
    <div class="onboarding-card">
      <div style="display:flex;justify-content:flex-end;margin-bottom:4px;">
        <button id="onbLangBtn" class="icon-pill">${state.lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'}</button>
      </div>
      <div class="onb-badge">${slide.icon}</div>
      <h2 style="margin:0 0 8px;font-size:1.25rem;">${escapeHtml(slide.title)}</h2>
      <p style="margin:0;font-size:0.9rem;line-height:1.55;color:var(--text-muted);">${escapeHtml(slide.text)}</p>
      <div class="onb-dots">
        ${slides.map((_, i) => `<span class="onb-dot ${i === onboardingStep ? 'active' : ''}"></span>`).join('')}
      </div>
      <button id="onbActionBtn" class="btn btn-primary btn-full">${escapeHtml(isLast ? t('onbStart') : t('onbNext'))}</button>
    </div>
  `;

  root.querySelector('#onbLangBtn').addEventListener('click', () => {
    toggleLanguage();
  });

  root.querySelector('#onbActionBtn').addEventListener('click', () => {
    triggerHaptic('Light');
    if (isLast) {
      state.onboardingDone = true;
      state.disclaimerAccepted = true;
      persistState();
      root.classList.add('hidden');
      renderApp();
    } else {
      onboardingStep++;
      renderOnboarding();
    }
  });
}

function toggleLanguage() {
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  persistState();
  renderApp();
  if (!state.onboardingDone) renderOnboarding();
}

function renderApp() {
  applyThemeAndLang();
  renderProfileStrip();
  const main = document.getElementById('mainContent');
  if (currentTab === 'today') renderTodayTab(main);
  else if (currentTab === 'inventory') renderInventoryTab(main);
  else if (currentTab === 'adherence') renderAdherenceTab(main);
  else renderSettingsTab(main);
}

// Wire Global Controls
document.getElementById('langToggle').addEventListener('click', toggleLanguage);
document.getElementById('proHeaderBadge').addEventListener('click', () => openPaywallModal(null));
document.getElementById('fabAddMed').addEventListener('click', () => openMedModal(null));
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentTab = btn.dataset.tab;
    triggerHaptic('Light');
    renderApp();
  });
});

renderApp();
renderOnboarding();
