import {
  DEFAULT_PROFILE,
  TRIGGER_TYPES,
  validateProfile,
  computeQuitStats,
  computeHealthMilestones,
  computeTaperSchedule,
  computeCravingAnalytics,
  getBreathingPhase,
  formatMoney,
  formatShortDuration,
  getDateKey,
} from './core.js';

import {
  PRODUCTS,
  getEntitlement,
  getPrivacyConsent,
  savePrivacyConsent,
  purchaseProduct,
  restorePurchases,
  getAppleDisclosureText,
} from './monetization.js';

const STORAGE_KEY = 'quitpuff_state_v1';

const I18N = {
  fr: {
    subtitle: 'Liberté sans nicotine',
    tab_dashboard: 'Accueil',
    tab_health: 'Santé',
    tab_cravings: 'Envies',
    tab_settings: 'Réglages',
    pro_cta: 'PRO',
    pro_active: 'PRO ✓',
    live_badge: 'Compteur en direct',
    days: 'Jours',
    hours: 'Heures',
    minutes: 'Min',
    seconds: 'Sec',
    money_saved: 'Économisés',
    puffs_avoided: 'Bouffées évitées',
    cigs_avoided: 'Cigarettes évitées',
    life_reclaimed: 'Vie gagnée',
    yearly_projection: 'Projection annuelle',
    sos_title: 'SOS Envie · 60 secondes',
    sos_sub: 'Respiration guidée 4-7-8 + focus tactile',
    sos_go: 'LANCER',
    next_milestone: 'Prochain jalon santé (OMS)',
    all_unlocked: 'Tous les jalons débloqués !',
    share_milestone: 'Partager ma carte de progrès (PNG)',
    taper_card_title: 'Plafond quotidien (Réduction graduelle)',
    taper_today: 'Aujourd’hui',
    taper_puffs_used: 'bouffées notées',
    taper_limit_left: 'Restant',
    taper_add_puff: '+1 Bouffée',
    taper_reset_day: 'Remettre à 0',
    taper_switch_hint: 'Mode arrêt complet actif · Passez en réduction graduelle dans Envies ou Réglages.',
    health_header: 'Récupération physiologique (OMS)',
    health_sub: 'Jalons basés sur les repères de santé publique',
    unlocked: 'Débloqué',
    remaining: 'Dans',
    medical_disclaimer:
      'Avertissement bien-être : QuitPuff est un compagnon de suivi d’habitudes et d’information générale. Il ne constitue pas un dispositif médical ni un avis de santé. Consultez un médecin ou un tabacologue pour un accompagnement clinique.',
    craving_log_title: 'Noter une envie',
    craving_intensity: 'Intensité',
    craving_resisted: 'J’ai résisté',
    craving_slipped: 'J’ai craqué',
    analytics_title: 'Analyse de vos déclencheurs',
    analytics_empty: 'Enregistrez votre première envie pour révéler vos déclencheurs dominants et horaires à risque.',
    resistance_rate: 'Taux de résistance',
    top_trigger: 'Déclencheur n°1',
    peak_time: 'Moment critique',
    taper_planner_title: 'Plan de réduction graduelle',
    taper_start_puffs: 'Bouffées/jour au départ',
    taper_days: 'Durée du plan (jours)',
    taper_apply: 'Activer ce plan graduel',
    taper_cold_turkey: 'Passer en arrêt complet',
    recent_cravings: 'Journal récent',
    settings_profile: 'Mon profil d’arrêt',
    habit_type: 'Habitude suivie',
    habit_vape: 'Vape / Puff',
    habit_cigs: 'Cigarettes',
    habit_both: 'Vape + Cigarettes',
    quit_date: 'Date et heure d’arrêt',
    daily_units: 'Bouffées ou cigarettes / jour',
    pack_units: 'Bouffées par pod ou cigs par paquet',
    pack_cost: 'Prix par pod ou paquet',
    currency: 'Devise',
    save_profile: 'Enregistrer mon profil',
    sub_section: 'Abonnement QuitPuff Pro',
    sub_active_desc: 'Accès complet débloqué : analytique avancée, plans sur mesure et cartes HD.',
    sub_free_desc: 'Débloquez les plans de réduction illimités, l’analyse approfondie des déclencheurs et les cartes HD.',
    upgrade_btn: 'Voir les offres QuitPuff Pro',
    restore_btn: 'Restaurer mes achats',
    privacy_section: 'Confidentialité & Légal',
    privacy_consent_btn: 'Préférences confidentialité (ATT / UMP)',
    privacy_policy_btn: 'Politique de confidentialité & CGU',
    export_backup: 'Exporter sauvegarde JSON',
    reset_all: 'Réinitialiser mes données',
    sos_modal_title: 'Respiration SOS · 60 s',
    phase_inhale: 'Inspirez',
    phase_hold: 'Retenez',
    phase_exhale: 'Expirez',
    orb_tap_hint: 'Touchez l’orbe pour distraire l’envie',
    taps_label: 'Impulsions apaisées',
    sos_done: 'Envie surmontée ! Enregistrer la victoire',
    paywall_title: 'Passez à QuitPuff Pro',
    paywall_sub: 'Multipliez vos chances de tenir sur la durée',
    paywall_f1: 'Plan de réduction graduelle personnalisé jour par jour',
    paywall_f2: 'Analytique complète des déclencheurs & horaires critiques',
    paywall_f3: 'Cartes de progression HD sans filigrane & sauvegardes',
    paywall_cta: 'Continuer',
    paywall_restore: 'Restaurer mes achats',
    onboard_next: 'Suivant',
    onboard_start: 'Commencer mon parcours',
    onboard_1_t: 'Reprenez le contrôle, seconde après seconde',
    onboard_1_d: 'Suivez en temps réel l’argent économisé, les bouffées évitées et votre temps libre de nicotine — 100 % hors-ligne.',
    onboard_2_t: 'Votre corps se régénère déjà',
    onboard_2_d: 'Visualisez vos 9 jalons physiologiques inspirés de l’OMS, de 20 minutes à 1 an sans nicotine.',
    onboard_3_t: 'Survivez au pic en 60 secondes',
    onboard_3_d: 'Une envie intense dure rarement plus de 3 minutes. Déclenchez l’orbe 4-7-8 et enregistrez chaque victoire.',
    consent_title: 'Vos données restent sur votre téléphone',
    consent_desc: 'QuitPuff fonctionne 100 % hors-ligne. Aucun compte requis, aucune donnée personnelle vendue. Choisissez vos préférences de confidentialité (ATT / UMP) :',
    consent_essential: 'Essentiel uniquement (Recommandé)',
    consent_full: 'Autoriser diagnostics anonymes',
    saved_toast: 'Profil mis à jour',
    craving_saved: 'Envie enregistrée',
    pro_unlocked: 'QuitPuff Pro activé !',
    restored_ok: 'Achats restaurés avec succès.',
    restored_none: 'Aucun achat actif trouvé pour ce compte.',
    card_exported: 'Carte de progression prête !',
    morning: 'Matin',
    afternoon: 'Après-midi',
    evening: 'Soir',
    night: 'Nuit',
  },
  en: {
    subtitle: 'Nicotine-Free Freedom',
    tab_dashboard: 'Today',
    tab_health: 'Health',
    tab_cravings: 'Cravings',
    tab_settings: 'Settings',
    pro_cta: 'PRO',
    pro_active: 'PRO ✓',
    live_badge: 'Live Recovery Ticker',
    days: 'Days',
    hours: 'Hours',
    minutes: 'Min',
    seconds: 'Sec',
    money_saved: 'Saved',
    puffs_avoided: 'Puffs Avoided',
    cigs_avoided: 'Cigs Avoided',
    life_reclaimed: 'Life Gained',
    yearly_projection: 'Yearly Projection',
    sos_title: 'SOS Craving Rescue · 60s',
    sos_sub: 'Guided 4-7-8 breathing orb + tap focus',
    sos_go: 'START',
    next_milestone: 'Next WHO Health Milestone',
    all_unlocked: 'All recovery milestones unlocked!',
    share_milestone: 'Share Progress Milestone Card (PNG)',
    taper_card_title: 'Daily Puff Budget (Gradual Taper)',
    taper_today: 'Today',
    taper_puffs_used: 'puffs logged',
    taper_limit_left: 'Remaining',
    taper_add_puff: '+1 Puff',
    taper_reset_day: 'Reset Today',
    taper_switch_hint: 'Cold-turkey mode active · Switch to gradual puff tapering in Cravings or Settings.',
    health_header: 'WHO Physiological Recovery',
    health_sub: 'Public-health recovery milestones over time',
    unlocked: 'Unlocked',
    remaining: 'In',
    medical_disclaimer:
      'Wellness Disclaimer: QuitPuff is a personal habit tracker and general educational tool. It is not a medical device and does not replace professional healthcare advice. Consult a qualified clinician for medical cessation support.',
    craving_log_title: 'Log a Craving',
    craving_intensity: 'Intensity',
    craving_resisted: 'I Resisted',
    craving_slipped: 'I Slipped',
    analytics_title: 'Trigger Pattern Analytics',
    analytics_empty: 'Log your first craving to uncover your top triggers and peak vulnerability hours.',
    resistance_rate: 'Resistance Rate',
    top_trigger: 'Top Trigger',
    peak_time: 'Peak Window',
    taper_planner_title: 'Gradual Puff-Taper Planner',
    taper_start_puffs: 'Starting puffs / day',
    taper_days: 'Taper duration (days)',
    taper_apply: 'Activate Taper Plan',
    taper_cold_turkey: 'Switch to Cold Turkey',
    recent_cravings: 'Recent Craving Log',
    settings_profile: 'My Quit Profile',
    habit_type: 'Tracked Habit',
    habit_vape: 'Vape / Disposable Puff',
    habit_cigs: 'Cigarettes',
    habit_both: 'Vape + Cigarettes',
    quit_date: 'Quit Date & Time',
    daily_units: 'Daily puffs or cigarettes',
    pack_units: 'Puffs per pod or cigs per pack',
    pack_cost: 'Cost per pod or pack',
    currency: 'Currency',
    save_profile: 'Save Profile',
    sub_section: 'QuitPuff Pro Membership',
    sub_active_desc: 'Full Pro access active: advanced trigger insights, custom taper curves & HD share cards.',
    sub_free_desc: 'Unlock custom taper schedules, deep trigger analytics, and crisp HD progress cards.',
    upgrade_btn: 'Explore QuitPuff Pro Plans',
    restore_btn: 'Restore Purchases',
    privacy_section: 'Privacy & Legal',
    privacy_consent_btn: 'Privacy Preferences (ATT / UMP)',
    privacy_policy_btn: 'Privacy Policy & Terms',
    export_backup: 'Export JSON Backup',
    reset_all: 'Reset All Local Data',
    sos_modal_title: '60s Craving Rescue',
    phase_inhale: 'Inhale',
    phase_hold: 'Hold',
    phase_exhale: 'Exhale',
    orb_tap_hint: 'Tap the orb to ride out the wave',
    taps_label: 'Distraction taps',
    sos_done: 'Craving Defeated! Log Victory',
    paywall_title: 'Unlock QuitPuff Pro',
    paywall_sub: 'Stay nicotine-free with structured tools',
    paywall_f1: 'Custom day-by-day gradual puff-taper schedule',
    paywall_f2: 'Complete trigger patterns & peak-hour breakdown',
    paywall_f3: 'HD milestone share cards & local JSON backups',
    paywall_cta: 'Continue',
    paywall_restore: 'Restore Purchases',
    onboard_next: 'Next',
    onboard_start: 'Start My Journey',
    onboard_1_t: 'Reclaim Control, Second by Second',
    onboard_1_d: 'Watch your money saved, puffs avoided, and nicotine-free streak grow live — 100% offline on your phone.',
    onboard_2_t: 'Track Real Body Recovery',
    onboard_2_d: 'Follow 9 WHO-referenced physiological milestones from 20 minutes to 1 full year.',
    onboard_3_t: 'Beat Any Craving in 60 Seconds',
    onboard_3_d: 'Trigger the 4-7-8 breathing orb and tactile focus counter whenever a sudden urge hits.',
    consent_title: 'Private & On-Device First',
    consent_desc: 'QuitPuff runs 100% offline with zero account required. Choose your privacy preference (ATT / UMP):',
    consent_essential: 'Essential Only (Recommended)',
    consent_full: 'Allow Anonymous Diagnostics',
    saved_toast: 'Profile saved',
    craving_saved: 'Craving logged',
    pro_unlocked: 'QuitPuff Pro activated!',
    restored_ok: 'Purchases restored successfully.',
    restored_none: 'No active purchases found for this account.',
    card_exported: 'Milestone card ready!',
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    night: 'Night',
  },
};

function haptic(style = 'light') {
  try {
    const h = window.Capacitor?.Plugins?.Haptics;
    if (h && typeof h.impact === 'function') {
      h.impact({ style: style.toUpperCase() });
      return;
    }
    if (navigator.vibrate) {
      navigator.vibrate(style === 'heavy' ? 25 : 12);
    }
  } catch {
    // No haptic hardware available
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        lang: parsed.lang === 'en' ? 'en' : 'fr',
        onboarded: Boolean(parsed.onboarded),
        profile: validateProfile(parsed.profile),
        cravings: Array.isArray(parsed.cravings) ? parsed.cravings : [],
        dailyPuffs: parsed.dailyPuffs && typeof parsed.dailyPuffs === 'object' ? parsed.dailyPuffs : {},
      };
    }
  } catch {
    // Fallback to initial state
  }
  return {
    lang: (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr',
    onboarded: true,
    profile: validateProfile(DEFAULT_PROFILE),
    cravings: [],
    dailyPuffs: {},
  };
}

let state = loadState();
let activeTab = 'dashboard';
let selectedTrigger = 'stress';
let selectedIntensity = 3;
let selectedPlanId = PRODUCTS[0].id;
let tickerTimer = null;
let sosInterval = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

function t(key) {
  return I18N[state.lang]?.[key] || I18N.en[key] || key;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._tid);
  showToast._tid = setTimeout(() => el.classList.add('hidden'), 2600);
}

function renderChrome() {
  document.documentElement.lang = state.lang;
  document.getElementById('headerSubtitle').textContent = t('subtitle');
  document.getElementById('langToggleBtn').textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';

  const ent = getEntitlement();
  const proBtn = document.getElementById('proPillBtn');
  proBtn.textContent = ent.isPro ? t('pro_active') : t('pro_cta');
  proBtn.classList.toggle('active-pro', ent.isPro);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  document.querySelectorAll('.tab-item').forEach((btn) => {
    const isAct = btn.dataset.tab === activeTab;
    btn.classList.toggle('active', isAct);
    btn.setAttribute('aria-selected', String(isAct));
  });
}

function renderDashboard() {
  const stats = computeQuitStats(state.profile, Date.now());
  const milestones = computeHealthMilestones(state.profile.quitTimestamp, Date.now());
  const nextM = milestones.find((m) => !m.unlocked) || milestones[milestones.length - 1];
  const todayKey = getDateKey();
  const usedToday = state.dailyPuffs[todayKey] || 0;
  const taper = computeTaperSchedule(
    state.profile.taperStartPuffs,
    state.profile.taperDays,
    state.profile.taperStartDate,
    Date.now()
  );
  const unitLabel = state.profile.habitType === 'cigarettes' ? t('cigs_avoided') : t('puffs_avoided');
  const lifeDisplay =
    stats.lifeMinutesRegained >= 1440
      ? `${(stats.lifeMinutesRegained / 1440).toFixed(1)}${state.lang === 'fr' ? 'j' : 'd'}`
      : stats.lifeMinutesRegained >= 60
        ? `${Math.floor(stats.lifeMinutesRegained / 60)}h`
        : `${stats.lifeMinutesRegained}m`;

  return `
    <section class="card hero-card">
      <div class="hero-badge"><span class="live-dot"></span> ${t('live_badge')}</div>
      <div class="timer-grid">
        <div class="timer-cell"><span class="timer-num" id="tkDays">${stats.days}</span><span class="timer-lbl">${t('days')}</span></div>
        <div class="timer-cell"><span class="timer-num" id="tkHours">${String(stats.hours).padStart(2, '0')}</span><span class="timer-lbl">${t('hours')}</span></div>
        <div class="timer-cell"><span class="timer-num" id="tkMins">${String(stats.minutes).padStart(2, '0')}</span><span class="timer-lbl">${t('minutes')}</span></div>
        <div class="timer-cell"><span class="timer-num" id="tkSecs">${String(stats.seconds).padStart(2, '0')}</span><span class="timer-lbl">${t('seconds')}</span></div>
      </div>
      <div class="stats-row">
        <div class="stat-tile">
          <div class="stat-value emerald" id="tkMoney">${formatMoney(stats.moneySaved, state.profile.currency)}</div>
          <div class="stat-label">${t('money_saved')}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value cyan" id="tkUnits">${stats.unitsAvoided.toLocaleString()}</div>
          <div class="stat-label">${unitLabel}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value amber" id="tkLife">${lifeDisplay}</div>
          <div class="stat-label">${t('life_reclaimed')}</div>
        </div>
      </div>
    </section>

    <button id="sosLaunchBtn" class="sos-btn" type="button">
      <div style="text-align:left">
        <div>${t('sos_title')}</div>
        <small>${t('sos_sub')}</small>
      </div>
      <span class="sos-pill">${t('sos_go')}</span>
    </button>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">${t('next_milestone')}</h2>
        <span class="badge ${nextM.unlocked ? 'done' : 'pending'}">${nextM.percent}%</span>
      </div>
      <div class="milestone-title">${state.lang === 'fr' ? nextM.titleFr : nextM.titleEn}</div>
      <div class="milestone-desc">${state.lang === 'fr' ? nextM.descFr : nextM.descEn}</div>
      <div class="progress-track"><div class="progress-fill" style="width:${nextM.percent}%"></div></div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:11px;color:var(--text-muted)">
        <span>${t('yearly_projection')}: <strong style="color:var(--accent)">${formatMoney(stats.projectedYearlySavings, state.profile.currency)}</strong></span>
        <span>${nextM.unlocked ? t('all_unlocked') : `${t('remaining')} ${formatShortDuration(nextM.remainingMs, state.lang)}`}</span>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">${t('taper_card_title')}</h2>
        <span class="section-sub">${state.profile.planMode === 'taper' ? `J${taper.currentDay}/${taper.totalDays}` : 'Cold Turkey'}</span>
      </div>
      ${
        state.profile.planMode === 'taper'
          ? `
            <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px">
              <div><strong style="font-size:22px;color:${usedToday > taper.todayLimit ? 'var(--danger)' : 'var(--accent)'}">${usedToday}</strong> / ${taper.todayLimit} <span style="font-size:12px;color:var(--text-muted)">${t('taper_puffs_used')}</span></div>
              <span style="font-size:12px;color:var(--cyan)">${t('taper_limit_left')}: ${Math.max(0, taper.todayLimit - usedToday)}</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${taper.todayLimit > 0 ? Math.min(100, Math.round((usedToday / taper.todayLimit) * 100)) : 100}%;background:${usedToday > taper.todayLimit ? 'var(--danger)' : 'var(--accent)'}"></div></div>
            <div class="btn-row" style="margin-top:12px">
              <button class="btn btn-primary" id="addPuffBtn" type="button">${t('taper_add_puff')}</button>
              <button class="btn btn-secondary" id="resetPuffBtn" type="button">${t('taper_reset_day')}</button>
            </div>
          `
          : `<p class="section-sub" style="margin:0 0 10px">${t('taper_switch_hint')}</p>`
      }
      <button id="shareCardBtn" class="btn btn-secondary" style="margin-top:${state.profile.planMode === 'taper' ? '10px' : '4px'}" type="button">
        📤 ${t('share_milestone')}
      </button>
    </section>
  `;
}

function updateLiveTickerDom() {
  if (activeTab !== 'dashboard') return;
  const dEl = document.getElementById('tkDays');
  if (!dEl) return;
  const stats = computeQuitStats(state.profile, Date.now());
  dEl.textContent = stats.days;
  document.getElementById('tkHours').textContent = String(stats.hours).padStart(2, '0');
  document.getElementById('tkMins').textContent = String(stats.minutes).padStart(2, '0');
  document.getElementById('tkSecs').textContent = String(stats.seconds).padStart(2, '0');
  document.getElementById('tkMoney').textContent = formatMoney(stats.moneySaved, state.profile.currency);
  document.getElementById('tkUnits').textContent = stats.unitsAvoided.toLocaleString();
}

function renderHealth() {
  const milestones = computeHealthMilestones(state.profile.quitTimestamp, Date.now());
  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  return `
    <section class="card">
      <div class="section-header">
        <div>
          <h2 class="section-title">${t('health_header')}</h2>
          <div class="section-sub">${t('health_sub')}</div>
        </div>
        <span class="badge done">${unlockedCount}/${milestones.length}</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${Math.round((unlockedCount / milestones.length) * 100)}%"></div>
      </div>
    </section>

    <div class="milestone-list">
      ${milestones
        .map(
          (m) => `
        <article class="milestone-item ${m.unlocked ? 'unlocked' : ''}">
          <div class="milestone-top">
            <div class="milestone-title">${m.unlocked ? '✅ ' : '⏳ '}${state.lang === 'fr' ? m.titleFr : m.titleEn}</div>
            <span class="badge ${m.unlocked ? 'done' : 'pending'}">
              ${m.unlocked ? t('unlocked') : `${t('remaining')} ${formatShortDuration(m.remainingMs, state.lang)}`}
            </span>
          </div>
          <div class="milestone-desc">${state.lang === 'fr' ? m.descFr : m.descEn}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${m.percent}%"></div></div>
        </article>
      `
        )
        .join('')}
    </div>

    <div class="disclaimer">${t('medical_disclaimer')}</div>
  `;
}

function renderTaperSvg(schedule, currentDay) {
  const w = 320;
  const h = 110;
  const pad = 16;
  const maxVal = Math.max(1, schedule[0]?.limit || 1);
  const pts = schedule.map((pt, idx) => {
    const x = pad + (idx / Math.max(1, schedule.length - 1)) * (w - pad * 2);
    const y = h - pad - (pt.limit / maxVal) * (h - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const areaPts = `${pad},${h - pad} ${pts.join(' ')} ${w - pad},${h - pad}`;
  const curIdx = Math.min(schedule.length - 1, Math.max(0, currentDay - 1));
  const curPt = pts[curIdx].split(',');

  return `
    <svg viewBox="0 0 ${w} ${h}" class="svg-chart" role="img" aria-label="Taper curve">
      <defs>
        <linearGradient id="taperGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#22c58b" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="#22c58b" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <polygon points="${areaPts}" fill="url(#taperGrad)"/>
      <polyline fill="none" stroke="#22c58b" stroke-width="2.5" stroke-linecap="round" points="${pts.join(' ')}"/>
      <circle cx="${curPt[0]}" cy="${curPt[1]}" r="5" fill="#38bdf8" stroke="#0b1117" stroke-width="2"/>
    </svg>
  `;
}

function renderCravings() {
  const analytics = computeCravingAnalytics(state.cravings);
  const taper = computeTaperSchedule(
    state.profile.taperStartPuffs,
    state.profile.taperDays,
    state.profile.taperStartDate,
    Date.now()
  );
  const topTrigObj = TRIGGER_TYPES.find((x) => x.id === analytics.topTrigger);

  return `
    <button id="sosLaunchBtn2" class="sos-btn" type="button">
      <div style="text-align:left">
        <div>${t('sos_title')}</div>
        <small>${t('sos_sub')}</small>
      </div>
      <span class="sos-pill">${t('sos_go')}</span>
    </button>

    <section class="card">
      <h2 class="section-title" style="margin-bottom:10px">${t('craving_log_title')}</h2>
      <div class="chip-grid" id="triggerChips">
        ${TRIGGER_TYPES.map(
          (tr) => `
          <button type="button" class="chip ${selectedTrigger === tr.id ? 'selected' : ''}" data-trigger="${tr.id}">
            ${tr.icon} ${state.lang === 'fr' ? tr.labelFr : tr.labelEn}
          </button>
        `
        ).join('')}
      </div>
      <div class="field" style="margin-top:12px">
        <label>${t('craving_intensity')}: <strong id="intensityVal" style="color:var(--amber)">${selectedIntensity}/5</strong></label>
        <input id="intensityRange" type="range" min="1" max="5" value="${selectedIntensity}" />
      </div>
      <div class="btn-row">
        <button id="logResistedBtn" class="btn btn-primary" type="button">💪 ${t('craving_resisted')}</button>
        <button id="logSlippedBtn" class="btn btn-danger" type="button">↺ ${t('craving_slipped')}</button>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">${t('analytics_title')}</h2>
        <span class="badge done">${analytics.total}</span>
      </div>
      ${
        analytics.total === 0
          ? `<p class="section-sub" style="margin:0">${t('analytics_empty')}</p>`
          : `
            <div class="stats-row" style="margin-bottom:12px">
              <div class="stat-tile">
                <div class="stat-value emerald">${analytics.resistanceRate}%</div>
                <div class="stat-label">${t('resistance_rate')}</div>
              </div>
              <div class="stat-tile">
                <div class="stat-value cyan">${topTrigObj ? topTrigObj.icon + ' ' + (state.lang === 'fr' ? topTrigObj.labelFr : topTrigObj.labelEn) : '—'}</div>
                <div class="stat-label">${t('top_trigger')}</div>
              </div>
              <div class="stat-tile">
                <div class="stat-value amber">${analytics.peakHourBucket ? t(analytics.peakHourBucket) : '—'}</div>
                <div class="stat-label">${t('peak_time')}</div>
              </div>
            </div>
            ${analytics.byTrigger
              .filter((b) => b.count > 0)
              .map((b) => {
                const tr = TRIGGER_TYPES.find((x) => x.id === b.id);
                return `
                  <div style="margin-bottom:8px">
                    <div style="display:flex;justify-content:space-between;font-size:12px">
                      <span>${tr.icon} ${state.lang === 'fr' ? tr.labelFr : tr.labelEn}</span>
                      <span style="color:var(--text-muted)">${b.count} (${b.share}%)</span>
                    </div>
                    <div class="progress-track"><div class="progress-fill" style="width:${b.share}%"></div></div>
                  </div>
                `;
              })
              .join('')}
          `
      }
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">${t('taper_planner_title')}</h2>
        <span class="badge pending">-${taper.percentReduction}%</span>
      </div>
      ${renderTaperSvg(taper.schedule, taper.currentDay)}
      <div class="two-col" style="margin-top:10px">
        <div class="field">
          <label>${t('taper_start_puffs')}</label>
          <input id="taperStartInput" type="number" min="5" max="1500" value="${state.profile.taperStartPuffs}" />
        </div>
        <div class="field">
          <label>${t('taper_days')}</label>
          <input id="taperDaysInput" type="number" min="7" max="180" value="${state.profile.taperDays}" />
        </div>
      </div>
      <div class="btn-row">
        <button id="applyTaperBtn" class="btn btn-primary" type="button">${t('taper_apply')}</button>
        <button id="coldTurkeyBtn" class="btn btn-secondary" type="button">${t('taper_cold_turkey')}</button>
      </div>
    </section>

    ${
      state.cravings.length > 0
        ? `
        <section class="card">
          <h2 class="section-title" style="margin-bottom:6px">${t('recent_cravings')}</h2>
          ${state.cravings
            .slice(-6)
            .reverse()
            .map((c) => {
              const tr = TRIGGER_TYPES.find((x) => x.id === c.trigger) || TRIGGER_TYPES[0];
              const dt = new Date(c.timestamp).toLocaleTimeString(state.lang === 'fr' ? 'fr-FR' : 'en-US', {
                hour: '2-digit',
                minute: '2-digit',
              });
              return `
                <div class="log-row">
                  <span>${tr.icon} ${state.lang === 'fr' ? tr.labelFr : tr.labelEn} · ${c.intensity}/5</span>
                  <span style="color:${c.outcome === 'resisted' ? 'var(--accent)' : 'var(--danger)'};font-weight:700">
                    ${c.outcome === 'resisted' ? '✓' : '↺'} ${dt}
                  </span>
                </div>
              `;
            })
            .join('')}
        </section>
      `
        : ''
    }
  `;
}

function toDatetimeLocal(ts) {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function renderSettings() {
  const ent = getEntitlement();
  const p = state.profile;
  return `
    <section class="card">
      <h2 class="section-title" style="margin-bottom:12px">${t('settings_profile')}</h2>
      <div class="field">
        <label>${t('habit_type')}</label>
        <select id="setHabit">
          <option value="vape" ${p.habitType === 'vape' ? 'selected' : ''}>${t('habit_vape')}</option>
          <option value="cigarettes" ${p.habitType === 'cigarettes' ? 'selected' : ''}>${t('habit_cigs')}</option>
          <option value="both" ${p.habitType === 'both' ? 'selected' : ''}>${t('habit_both')}</option>
        </select>
      </div>
      <div class="field">
        <label>${t('quit_date')}</label>
        <input id="setQuitDate" type="datetime-local" value="${toDatetimeLocal(p.quitTimestamp)}" />
      </div>
      <div class="two-col">
        <div class="field">
          <label>${t('daily_units')}</label>
          <input id="setDailyUnits" type="number" min="1" max="2000" value="${p.dailyUnits}" />
        </div>
        <div class="field">
          <label>${t('pack_units')}</label>
          <input id="setPackUnits" type="number" min="1" max="5000" value="${p.unitsPerPackOrPod}" />
        </div>
      </div>
      <div class="two-col">
        <div class="field">
          <label>${t('pack_cost')}</label>
          <input id="setPackCost" type="number" step="0.1" min="0.5" max="500" value="${p.costPerPackOrPod}" />
        </div>
        <div class="field">
          <label>${t('currency')}</label>
          <select id="setCurrency">
            ${['EUR', 'USD', 'GBP', 'CHF', 'CAD']
              .map((c) => `<option value="${c}" ${p.currency === c ? 'selected' : ''}>${c}</option>`)
              .join('')}
          </select>
        </div>
      </div>
      <button id="saveProfileBtn" class="btn btn-primary" type="button">${t('save_profile')}</button>
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">${t('sub_section')}</h2>
        <span class="badge ${ent.isPro ? 'done' : 'pending'}">${ent.isPro ? 'PRO' : 'FREE'}</span>
      </div>
      <p class="section-sub" style="margin:0 0 12px">${ent.isPro ? t('sub_active_desc') : t('sub_free_desc')}</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button id="openPaywallBtn" class="btn btn-primary" type="button">${t('upgrade_btn')}</button>
        <button id="restoreSettingsBtn" class="btn btn-secondary" type="button">${t('restore_btn')}</button>
      </div>
    </section>

    <section class="card">
      <h2 class="section-title" style="margin-bottom:10px">${t('privacy_section')}</h2>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button id="openConsentBtn" class="btn btn-secondary" type="button">🛡️ ${t('privacy_consent_btn')}</button>
        <button id="openLegalBtn" class="btn btn-secondary" type="button">📄 ${t('privacy_policy_btn')}</button>
        <button id="exportJsonBtn" class="btn btn-secondary" type="button">💾 ${t('export_backup')}</button>
        <button id="resetDataBtn" class="btn btn-danger" type="button">🗑️ ${t('reset_all')}</button>
      </div>
    </section>

    <div class="disclaimer">${t('medical_disclaimer')}</div>
  `;
}

function renderActiveTab() {
  const main = document.getElementById('mainContent');
  if (activeTab === 'dashboard') main.innerHTML = renderDashboard();
  else if (activeTab === 'health') main.innerHTML = renderHealth();
  else if (activeTab === 'cravings') main.innerHTML = renderCravings();
  else main.innerHTML = renderSettings();

  bindTabEvents();
}

function bindTabEvents() {
  document.getElementById('sosLaunchBtn')?.addEventListener('click', openSosModal);
  document.getElementById('sosLaunchBtn2')?.addEventListener('click', openSosModal);
  document.getElementById('shareCardBtn')?.addEventListener('click', exportMilestoneCard);

  document.getElementById('addPuffBtn')?.addEventListener('click', () => {
    haptic('light');
    const k = getDateKey();
    state.dailyPuffs[k] = (state.dailyPuffs[k] || 0) + 1;
    saveState();
    renderActiveTab();
  });

  document.getElementById('resetPuffBtn')?.addEventListener('click', () => {
    haptic('light');
    state.dailyPuffs[getDateKey()] = 0;
    saveState();
    renderActiveTab();
  });

  document.querySelectorAll('#triggerChips .chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      haptic('light');
      selectedTrigger = chip.dataset.trigger;
      renderActiveTab();
    });
  });

  document.getElementById('intensityRange')?.addEventListener('input', (e) => {
    selectedIntensity = Number(e.target.value);
    const lbl = document.getElementById('intensityVal');
    if (lbl) lbl.textContent = `${selectedIntensity}/5`;
  });

  document.getElementById('logResistedBtn')?.addEventListener('click', () => logCraving('resisted'));
  document.getElementById('logSlippedBtn')?.addEventListener('click', () => logCraving('slipped'));

  document.getElementById('applyTaperBtn')?.addEventListener('click', () => {
    haptic('medium');
    const startPuffs = Number(document.getElementById('taperStartInput').value) || state.profile.dailyUnits;
    const days = Number(document.getElementById('taperDaysInput').value) || 30;
    state.profile = validateProfile({
      ...state.profile,
      planMode: 'taper',
      taperStartPuffs: startPuffs,
      taperDays: days,
      taperStartDate: Date.now(),
    });
    saveState();
    showToast(t('saved_toast'));
    renderActiveTab();
  });

  document.getElementById('coldTurkeyBtn')?.addEventListener('click', () => {
    haptic('light');
    state.profile = validateProfile({ ...state.profile, planMode: 'cold_turkey' });
    saveState();
    showToast(t('saved_toast'));
    renderActiveTab();
  });

  document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
    haptic('medium');
    const dtVal = document.getElementById('setQuitDate').value;
    const parsedTs = dtVal ? new Date(dtVal).getTime() : state.profile.quitTimestamp;
    state.profile = validateProfile({
      ...state.profile,
      habitType: document.getElementById('setHabit').value,
      quitTimestamp: Number.isFinite(parsedTs) ? parsedTs : state.profile.quitTimestamp,
      dailyUnits: Number(document.getElementById('setDailyUnits').value),
      unitsPerPackOrPod: Number(document.getElementById('setPackUnits').value),
      costPerPackOrPod: Number(document.getElementById('setPackCost').value),
      currency: document.getElementById('setCurrency').value,
    });
    saveState();
    showToast(t('saved_toast'));
  });

  document.getElementById('openPaywallBtn')?.addEventListener('click', openPaywallModal);
  document.getElementById('restoreSettingsBtn')?.addEventListener('click', handleRestore);
  document.getElementById('openConsentBtn')?.addEventListener('click', openConsentModal);
  document.getElementById('openLegalBtn')?.addEventListener('click', openLegalModal);
  document.getElementById('exportJsonBtn')?.addEventListener('click', exportJsonBackup);
  document.getElementById('resetDataBtn')?.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEY);
    state = loadState();
    state.onboarded = true;
    saveState();
    showToast(t('saved_toast'));
    renderChrome();
    renderActiveTab();
  });
}

function logCraving(outcome) {
  haptic(outcome === 'resisted' ? 'medium' : 'light');
  state.cravings.push({
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    trigger: selectedTrigger,
    intensity: selectedIntensity,
    outcome,
    timestamp: Date.now(),
  });
  saveState();
  showToast(t('craving_saved'));
  renderActiveTab();
}

function openModal(html, centered = false) {
  const root = document.getElementById('modalRoot');
  root.classList.toggle('center', centered);
  root.innerHTML = `<div class="modal-sheet">${html}</div>`;
  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  clearInterval(sosInterval);
  sosInterval = null;
  const root = document.getElementById('modalRoot');
  root.classList.add('hidden');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

function openSosModal() {
  haptic('heavy');
  let elapsed = 0;
  let taps = 0;
  const TOTAL = 60;

  openModal(
    `
    <div class="modal-header">
      <h3 class="section-title">${t('sos_modal_title')}</h3>
      <button class="modal-close" id="closeSosBtn" type="button">✕</button>
    </div>
    <div class="orb-stage">
      <div class="orb-wrap">
        <div class="breath-orb" id="breathOrb" role="button" tabindex="0">
          <span class="orb-phase" id="orbPhase">${t('phase_inhale')}</span>
          <span class="orb-sec" id="orbSec">4</span>
        </div>
      </div>
      <div class="progress-track" style="max-width:260px;margin-top:16px">
        <div class="progress-fill" id="sosBar" style="width:0%"></div>
      </div>
      <div class="section-sub" style="margin-top:8px" id="sosCountdown">60s</div>
      <div class="orb-tap-stat" id="orbTapStat">${t('taps_label')}: 0</div>
      <div class="section-sub" style="margin-top:4px">${t('orb_tap_hint')}</div>
    </div>
    <button id="sosFinishBtn" class="btn btn-primary" style="margin-top:14px" type="button">🏆 ${t('sos_done')}</button>
  `,
    true
  );

  const orb = document.getElementById('breathOrb');
  const phaseEl = document.getElementById('orbPhase');
  const secEl = document.getElementById('orbSec');
  const barEl = document.getElementById('sosBar');
  const countEl = document.getElementById('sosCountdown');
  const tapEl = document.getElementById('orbTapStat');

  const updateOrb = () => {
    const bp = getBreathingPhase(elapsed);
    phaseEl.textContent = t(`phase_${bp.phase}`);
    secEl.textContent = String(bp.phaseRemaining);
    const scale =
      bp.phase === 'inhale'
        ? 0.88 + bp.progress * 0.34
        : bp.phase === 'hold'
          ? 1.22
          : 1.22 - bp.progress * 0.34;
    orb.style.transform = `scale(${scale.toFixed(3)})`;
    barEl.style.width = `${Math.min(100, (elapsed / TOTAL) * 100)}%`;
    countEl.textContent = `${Math.max(0, Math.ceil(TOTAL - elapsed))}s`;
  };

  updateOrb();
  sosInterval = setInterval(() => {
    elapsed = Math.min(TOTAL, elapsed + 0.25);
    updateOrb();
    if (elapsed >= TOTAL) {
      clearInterval(sosInterval);
      haptic('heavy');
    }
  }, 250);

  orb.addEventListener('click', () => {
    taps++;
    haptic('light');
    tapEl.textContent = `${t('taps_label')}: ${taps}`;
  });

  document.getElementById('closeSosBtn').addEventListener('click', closeModal);
  document.getElementById('sosFinishBtn').addEventListener('click', () => {
    closeModal();
    selectedTrigger = 'stress';
    logCraving('resisted');
  });
}

function openPaywallModal() {
  const ent = getEntitlement();
  const renderPaywallBody = () => `
    <div class="modal-header">
      <div>
        <h3 class="section-title">${t('paywall_title')}</h3>
        <div class="section-sub">${t('paywall_sub')}</div>
      </div>
      <button class="modal-close" id="closePaywallBtn" type="button">✕</button>
    </div>
    <ul style="padding-left:18px;margin:0 0 14px;font-size:13px;line-height:1.65;color:#cbd5e1">
      <li>${t('paywall_f1')}</li>
      <li>${t('paywall_f2')}</li>
      <li>${t('paywall_f3')}</li>
    </ul>
    ${PRODUCTS.map(
      (p) => `
      <div class="plan-card ${selectedPlanId === p.id ? 'selected' : ''}" data-plan="${p.id}">
        <div>
          <span class="plan-badge">${state.lang === 'fr' ? p.badgeFr : p.badgeEn}</span>
          <div style="font-weight:800;font-size:14px">${state.lang === 'fr' ? p.titleFr : p.titleEn}</div>
          <div class="section-sub">${state.lang === 'fr' ? p.subtitleFr : p.subtitleEn}</div>
        </div>
        <div style="text-align:right">
          <div style="font-weight:800;font-size:16px;color:var(--accent)">${state.lang === 'fr' ? p.priceDisplay : p.priceDisplayEn}</div>
          <div class="section-sub">${state.lang === 'fr' ? p.pricePerWeekFr : p.pricePerWeekEn}</div>
        </div>
      </div>
    `
    ).join('')}
    <button id="buyProBtn" class="btn btn-primary" type="button">
      ${ent.isPro ? t('pro_active') : t('paywall_cta')}
    </button>
    <button id="restorePaywallBtn" class="btn btn-secondary" style="margin-top:8px" type="button">${t('paywall_restore')}</button>
    <p class="legal-fine">${getAppleDisclosureText(state.lang)}</p>
  `;

  openModal(renderPaywallBody());
  bindPaywallEvents();
}

function bindPaywallEvents() {
  document.getElementById('closePaywallBtn')?.addEventListener('click', closeModal);
  document.querySelectorAll('.plan-card').forEach((el) => {
    el.addEventListener('click', () => {
      haptic('light');
      selectedPlanId = el.dataset.plan;
      openPaywallModal();
    });
  });
  document.getElementById('buyProBtn')?.addEventListener('click', async () => {
    haptic('medium');
    try {
      await purchaseProduct(selectedPlanId);
      closeModal();
      renderChrome();
      renderActiveTab();
      showToast(t('pro_unlocked'));
    } catch {
      // User cancelled
    }
  });
  document.getElementById('restorePaywallBtn')?.addEventListener('click', handleRestore);
}

async function handleRestore() {
  haptic('light');
  const res = await restorePurchases();
  renderChrome();
  renderActiveTab();
  showToast(res.restored ? t('restored_ok') : t('restored_none'));
}

function openConsentModal() {
  openModal(
    `
    <div class="modal-header">
      <h3 class="section-title">🛡️ ${t('consent_title')}</h3>
      <button class="modal-close" id="closeConsentBtn" type="button">✕</button>
    </div>
    <p class="section-sub" style="line-height:1.55;margin:0 0 14px">${t('consent_desc')}</p>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button id="consentEssentialBtn" class="btn btn-primary" type="button">${t('consent_essential')}</button>
      <button id="consentFullBtn" class="btn btn-secondary" type="button">${t('consent_full')}</button>
    </div>
  `,
    true
  );

  const finish = (choice) => {
    savePrivacyConsent(choice);
    closeModal();
    showToast(t('saved_toast'));
  };
  document.getElementById('closeConsentBtn').addEventListener('click', () => finish('essential_only'));
  document.getElementById('consentEssentialBtn').addEventListener('click', () => finish('essential_only'));
  document.getElementById('consentFullBtn').addEventListener('click', () => finish('personalized'));
}

function openLegalModal() {
  const isFr = state.lang === 'fr';
  openModal(`
    <div class="modal-header">
      <h3 class="section-title">${t('privacy_policy_btn')}</h3>
      <button class="modal-close" id="closeLegalBtn" type="button">✕</button>
    </div>
    <div style="font-size:13px;line-height:1.6;color:#cbd5e1">
      <p><strong>${isFr ? '1. Stockage 100 % local' : '1. 100% On-Device Storage'}</strong><br/>
      ${
        isFr
          ? 'Toutes vos données (date d’arrêt, journal d’envies, objectifs de réduction) sont enregistrées uniquement dans la mémoire locale de votre appareil. Aucune donnée n’est transmise à un serveur tiers.'
          : 'All personal entries (quit date, craving logs, taper plans) remain strictly on your device storage. No personal data is transmitted to external servers.'
      }</p>
      <p><strong>${isFr ? '2. Achats intégrés & Abonnements' : '2. In-App Purchases & Subscriptions'}</strong><br/>
      ${getAppleDisclosureText(state.lang)}</p>
      <p><strong>${isFr ? '3. Avertissement médical' : '3. Non-Medical Disclaimer'}</strong><br/>
      ${t('medical_disclaimer')}</p>
    </div>
  `);
  document.getElementById('closeLegalBtn').addEventListener('click', closeModal);
}

function openOnboarding() {
  let step = 0;
  const slides = [
    { icon: '🌿', title: t('onboard_1_t'), desc: t('onboard_1_d') },
    { icon: '🫁', title: t('onboard_2_t'), desc: t('onboard_2_d') },
    { icon: '🫧', title: t('onboard_3_t'), desc: t('onboard_3_d') },
  ];

  const draw = () => {
    const s = slides[step];
    openModal(
      `
      <div style="text-align:center;padding:12px 4px 4px">
        <div style="font-size:52px;margin-bottom:10px">${s.icon}</div>
        <h2 style="margin:0 0 8px;font-size:20px;font-weight:800">${s.title}</h2>
        <p style="margin:0;font-size:14px;line-height:1.55;color:var(--text-muted)">${s.desc}</p>
        <div class="onboarding-dots">
          ${slides.map((_, i) => `<span class="${i === step ? 'active' : ''}"></span>`).join('')}
        </div>
        <button id="onbNextBtn" class="btn btn-primary" type="button">
          ${step === slides.length - 1 ? t('onboard_start') : t('onboard_next')}
        </button>
      </div>
    `,
      true
    );

    document.getElementById('onbNextBtn').addEventListener('click', () => {
      haptic('light');
      if (step < slides.length - 1) {
        step++;
        draw();
      } else {
        state.onboarded = true;
        saveState();
        closeModal();
        if (!getPrivacyConsent()) openConsentModal();
      }
    });
  };
  draw();
}

async function exportMilestoneCard() {
  haptic('medium');
  const stats = computeQuitStats(state.profile, Date.now());
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, '#0b1817');
  grad.addColorStop(0.55, '#0e1722');
  grad.addColorStop(1, '#081018');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);

  ctx.fillStyle = 'rgba(34,197,139,0.16)';
  ctx.beginPath();
  ctx.arc(880, 220, 260, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#22c58b';
  ctx.font = 'bold 42px -apple-system, sans-serif';
  ctx.fillText('QUITPUFF · MILESTONE', 88, 130);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 130px -apple-system, sans-serif';
  ctx.fillText(`${stats.days}${state.lang === 'fr' ? 'j' : 'd'} ${stats.hours}h`, 88, 340);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 40px -apple-system, sans-serif';
  ctx.fillText(state.lang === 'fr' ? 'Sans nicotine' : 'Nicotine-Free', 88, 415);

  const cards = [
    [t('money_saved'), formatMoney(stats.moneySaved, state.profile.currency), '#22c58b'],
    [
      state.profile.habitType === 'cigarettes' ? t('cigs_avoided') : t('puffs_avoided'),
      stats.unitsAvoided.toLocaleString(),
      '#38bdf8',
    ],
    [t('yearly_projection'), formatMoney(stats.projectedYearlySavings, state.profile.currency), '#f59e0b'],
  ];

  cards.forEach(([lbl, val, col], idx) => {
    const y = 520 + idx * 215;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(88, y, 904, 175);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 32px -apple-system, sans-serif';
    ctx.fillText(lbl, 132, y + 66);
    ctx.fillStyle = col;
    ctx.font = '800 64px -apple-system, sans-serif';
    ctx.fillText(val, 132, y + 142);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '500 28px -apple-system, sans-serif';
  ctx.fillText('QuitPuff · 100% Offline Recovery Companion', 88, 1265);

  const dataUrl = canvas.toDataURL('image/png');
  try {
    const blob = await (await fetch(dataUrl)).blob();
    const file = new File([blob], 'QuitPuff-Milestone.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ title: 'QuitPuff Milestone', files: [file] });
      showToast(t('card_exported'));
      return;
    }
  } catch {
    // Fallback to direct download
  }

  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = `QuitPuff-Day-${stats.days}.png`;
  a.click();
  showToast(t('card_exported'));
}

function exportJsonBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `quitpuff-backup-${getDateKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(t('saved_toast'));
}

function init() {
  document.getElementById('langToggleBtn').addEventListener('click', () => {
    haptic('light');
    state.lang = state.lang === 'fr' ? 'en' : 'fr';
    saveState();
    renderChrome();
    renderActiveTab();
  });

  document.getElementById('proPillBtn').addEventListener('click', () => {
    haptic('light');
    openPaywallModal();
  });

  document.querySelectorAll('.tab-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('light');
      activeTab = btn.dataset.tab;
      renderChrome();
      renderActiveTab();
    });
  });

  renderChrome();
  renderActiveTab();

  tickerTimer = setInterval(updateLiveTickerDom, 1000);

  if (!state.onboarded) {
    openOnboarding();
  } else if (!getPrivacyConsent()) {
    openConsentModal();
  }
}

init();
