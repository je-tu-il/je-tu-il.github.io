import {
  FOOD_DATABASE,
  DEFAULT_USER_PROFILE,
  MEAL_SLOTS,
  FOOD_CATEGORIES,
  calculateTargets,
  computeFoodMacros,
  searchFoods,
  summarizeDayLog,
  formatDateKey,
  shiftDateKey,
  computeTrend14Days,
} from './core.js';

import {
  PRODUCTS,
  getEntitlement,
  getPrivacyConsent,
  savePrivacyConsent,
  hasWeeklyInsightsAccess,
  showRewardedInsightsAd,
  purchaseProduct,
  restorePurchases,
  getAppleDisclosureText,
} from './monetization.js';

const STORAGE_KEY = 'macrosnap_state_v1';

const I18N = {
  fr: {
    subtitle: 'Calories & Macros hors-ligne',
    tab_diary: 'Journal',
    tab_foods: 'Aliments',
    tab_progress: 'Suivi',
    tab_goals: 'Objectifs',
    pro_cta: 'PRO',
    pro_active: 'PRO ✓',
    today: 'Aujourd’hui',
    remaining: 'restantes',
    over: 'dépassées',
    eaten: 'Consommées',
    target: 'Objectif',
    protein: 'Protéines',
    carbs: 'Glucides',
    fat: 'Lipides',
    meal_breakfast: 'Petit-déjeuner',
    meal_lunch: 'Déjeuner',
    meal_dinner: 'Dîner',
    meal_snack: 'Collation',
    add_food: '+ Ajouter',
    save_combo: '★ Combo',
    empty_meal: 'Aucun aliment enregistré',
    water_title: 'Hydratation du jour',
    search_placeholder: 'Rechercher parmi 125+ aliments (poulet, skyr, riz...)',
    cat_all: 'Tous',
    cat_proteins: 'Protéines',
    cat_carbs: 'Féculents',
    cat_dairy: 'Laitiers',
    cat_produce: 'Fruits & Lég.',
    cat_fats: 'Lipides',
    cat_french: 'Plats & Boul.',
    cat_snacks: 'Snacks',
    cat_custom: 'Mes aliments',
    create_custom_btn: '+ Créer un aliment perso',
    combos_title: 'Mes Combos Favoris',
    combos_empty: 'Enregistrez un repas complet depuis le Journal (★ Combo) pour le réutiliser en 1 clic.',
    apply_combo: 'Ajouter au journal',
    weight_title: 'Poids & Tendance 14 jours',
    log_weight: 'Noter poids (kg)',
    save: 'Valider',
    protein_streak: 'Série Protéines',
    days_unit: 'jours',
    weight_delta: 'Variation 14j',
    insights_title: 'Bilan Hebdomadaire (7j)',
    insights_locked: 'Débloquez votre moyenne calorique 7 jours, votre adhérence protéines et votre rythme estimé.',
    watch_rewarded: '🎬 Débloquer 24h (Vidéo courte)',
    unlock_pro: 'Passer à MacroSnap Pro',
    avg_kcal: 'Moy. kcal/j',
    avg_prot: 'Moy. prot/j',
    adherence: 'Objectif Prot.',
    goals_title: 'Calculateur Mifflin-St Jeor (BMR & TDEE)',
    sex: 'Sexe biologique',
    male: 'Homme',
    female: 'Femme',
    age: 'Âge',
    height: 'Taille (cm)',
    weight: 'Poids (kg)',
    activity: 'Niveau d’activité',
    act_sedentary: 'Sédentaire (bureau)',
    act_light: 'Léger (1–3 séances/sem)',
    act_moderate: 'Modéré (3–5 séances/sem)',
    act_active: 'Actif (6–7 séances/sem)',
    act_very_active: 'Très actif (sport intensif)',
    goal_label: 'Objectif nutritionnel',
    goal_cut: 'Sèche (-20 %)',
    goal_maintain: 'Maintien (TDEE)',
    goal_lean_bulk: 'Prise de masse propre (+10 %)',
    goal_high_protein: 'Sèche Haute Protéine (38 % P)',
    water_goal: 'Objectif eau (ml)',
    recalc_save: 'Recalculer & enregistrer',
    pro_section: 'MacroSnap Pro',
    pro_active_desc: 'Sans publicité, bilans hebdomadaires illimités et combos favoris illimités.',
    pro_free_desc: 'Supprimez les bannières publicitaires et débloquez le suivi hebdomadaire complet.',
    restore_btn: 'Restaurer mes achats',
    privacy_section: 'Confidentialité & Légal',
    privacy_consent_btn: 'Préférences confidentialité (ATT / UMP)',
    privacy_policy_btn: 'Politique de confidentialité & CGU',
    nutrition_disclaimer:
      'Avertissement nutritionnel : Les calculs Mifflin-St Jeor et les valeurs CIQUAL/USDA sont fournis à titre indicatif pour le suivi bien-être. MacroSnap ne remplace pas un médecin ou un diététicien-nutritionniste.',
    portion_grams: 'Quantité (grammes)',
    meal_slot_label: 'Repas',
    add_to_diary: 'Ajouter au journal',
    custom_food_title: 'Nouvel aliment personnalisé',
    food_name_lbl: 'Nom de l’aliment',
    per_100g: 'Valeurs pour 100 g',
    default_serving_g: 'Portion habituelle (g)',
    ad_text: 'Annonce · MacroSnap gratuit',
    ad_remove: 'Supprimer les pubs',
    paywall_title: 'Passez à MacroSnap Pro',
    paywall_sub: 'Zéro pub, suivi complet 100 % hors-ligne',
    paywall_f1: 'Expérience 100 % sans bannière ni vidéo publicitaire',
    paywall_f2: 'Accès permanent au bilan hebdomadaire & adhérence protéines',
    paywall_f3: 'Aliments personnalisés et combos favoris illimités',
    paywall_cta: 'Commencer',
    consent_title: 'Confidentialité & Publicité (ATT / UMP)',
    consent_desc: 'Votre journal alimentaire reste 100 % sur votre appareil. Pour la version gratuite financée par la pub, choisissez votre préférence :',
    consent_npa: 'Annonces non personnalisées (Recommandé)',
    consent_pa: 'Autoriser les annonces pertinentes',
    onb_1_t: 'Suivez vos macros en 5 secondes',
    onb_1_d: '125+ aliments courants FR/EN déjà embarqués hors-ligne, avec portions réalistes et anneaux visuels instantanés.',
    onb_2_t: 'Objectifs calculés scientifiquement',
    onb_2_d: 'Formule Mifflin-St Jeor (BMR & TDEE) adaptée à votre objectif : Sèche, Maintien, Prise de masse ou Haute Protéine.',
    onb_3_t: 'Hydratation, Poids & Séries Protéines',
    onb_3_d: 'Suivez votre courbe de poids 14 jours, sauvegardez vos repas favoris en combos et gardez le cap.',
    onb_next: 'Suivant',
    onb_start: 'Démarrer MacroSnap',
    toast_added: 'Ajouté au journal !',
    toast_saved: 'Enregistré !',
    toast_combo_saved: 'Combo favori enregistré !',
    toast_pro: 'MacroSnap Pro activé !',
    toast_insights: 'Bilan hebdomadaire débloqué pour 24h !',
    toast_restored: 'Achats restaurés.',
    toast_no_restore: 'Aucun abonnement actif trouvé.',
  },
  en: {
    subtitle: 'Offline Calories & Macros',
    tab_diary: 'Diary',
    tab_foods: 'Foods',
    tab_progress: 'Progress',
    tab_goals: 'Goals',
    pro_cta: 'PRO',
    pro_active: 'PRO ✓',
    today: 'Today',
    remaining: 'left',
    over: 'over',
    eaten: 'Consumed',
    target: 'Target',
    protein: 'Protein',
    carbs: 'Carbs',
    fat: 'Fat',
    meal_breakfast: 'Breakfast',
    meal_lunch: 'Lunch',
    meal_dinner: 'Dinner',
    meal_snack: 'Snack',
    add_food: '+ Add',
    save_combo: '★ Combo',
    empty_meal: 'No foods logged yet',
    water_title: 'Daily Hydration',
    search_placeholder: 'Search 125+ offline foods (chicken, skyr, rice...)',
    cat_all: 'All',
    cat_proteins: 'Proteins',
    cat_carbs: 'Carbs',
    cat_dairy: 'Dairy',
    cat_produce: 'Produce',
    cat_fats: 'Fats',
    cat_french: 'Meals & Bakery',
    cat_snacks: 'Snacks',
    cat_custom: 'My Foods',
    create_custom_btn: '+ Create Custom Food',
    combos_title: 'Saved Favorite Combos',
    combos_empty: 'Save any meal from your Diary (★ Combo) to re-log it in 1 tap.',
    apply_combo: 'Log Combo',
    weight_title: '14-Day Weight & Protein Trend',
    log_weight: 'Log weight (kg)',
    save: 'Save',
    protein_streak: 'Protein Streak',
    days_unit: 'days',
    weight_delta: '14d Change',
    insights_title: 'Weekly Macro Insights (7d)',
    insights_locked: 'Unlock your 7-day average intake, protein adherence score, and weekly trend summary.',
    watch_rewarded: '🎬 Unlock 24h (Short Video)',
    unlock_pro: 'Upgrade to MacroSnap Pro',
    avg_kcal: 'Avg kcal/d',
    avg_prot: 'Avg prot/d',
    adherence: 'Protein Hit',
    goals_title: 'Mifflin-St Jeor Calculator (BMR & TDEE)',
    sex: 'Biological Sex',
    male: 'Male',
    female: 'Female',
    age: 'Age',
    height: 'Height (cm)',
    weight: 'Weight (kg)',
    activity: 'Activity Level',
    act_sedentary: 'Sedentary (desk job)',
    act_light: 'Light (1–3 workouts/wk)',
    act_moderate: 'Moderate (3–5 workouts/wk)',
    act_active: 'Active (6–7 workouts/wk)',
    act_very_active: 'Very Active (athlete)',
    goal_label: 'Nutrition Goal',
    goal_cut: 'Cut (-20%)',
    goal_maintain: 'Maintain (TDEE)',
    goal_lean_bulk: 'Lean Bulk (+10%)',
    goal_high_protein: 'High-Protein Cut (38% P)',
    water_goal: 'Water Target (ml)',
    recalc_save: 'Recalculate & Save',
    pro_section: 'MacroSnap Pro',
    pro_active_desc: 'Ad-free experience, unlimited weekly insights & custom combos.',
    pro_free_desc: 'Remove ad banners and unlock permanent weekly macro insights.',
    restore_btn: 'Restore Purchases',
    privacy_section: 'Privacy & Legal',
    privacy_consent_btn: 'Privacy Preferences (ATT / UMP)',
    privacy_policy_btn: 'Privacy Policy & Terms',
    nutrition_disclaimer:
      'Nutrition Disclaimer: Mifflin-St Jeor estimates and USDA/CIQUAL food values are for general fitness and educational tracking only. MacroSnap does not provide medical or dietetic advice.',
    portion_grams: 'Amount (grams)',
    meal_slot_label: 'Meal Slot',
    add_to_diary: 'Add to Diary',
    custom_food_title: 'Create Custom Food',
    food_name_lbl: 'Food Name',
    per_100g: 'Nutrition per 100g',
    default_serving_g: 'Default serving (g)',
    ad_text: 'Sponsored · MacroSnap Free',
    ad_remove: 'Remove Ads',
    paywall_title: 'Upgrade to MacroSnap Pro',
    paywall_sub: 'Ad-free tracking & full weekly insights',
    paywall_f1: '100% ad-free experience (no banners or rewarded videos)',
    paywall_f2: 'Always-on 7-day weekly insights & protein adherence',
    paywall_f3: 'Unlimited custom foods & favorite meal combos',
    paywall_cta: 'Continue',
    consent_title: 'Privacy & Ad Preferences (ATT / UMP)',
    consent_desc: 'Your food diary stays 100% on your device. For the ad-supported free tier, choose your preference:',
    consent_npa: 'Non-Personalized Ads (Recommended)',
    consent_pa: 'Allow Relevant Ads',
    onb_1_t: 'Log Macros in 5 Seconds',
    onb_1_d: '125+ everyday FR & EN foods built right in offline, with realistic servings and crisp macro rings.',
    onb_2_t: 'Science-Backed Daily Targets',
    onb_2_d: 'Mifflin-St Jeor BMR & TDEE engine tailored to Cut, Maintain, Lean Bulk, or High-Protein splits.',
    onb_3_t: 'Hydration, Weight & Protein Streaks',
    onb_3_d: 'Track your 14-day trend, reuse favorite meal combos in 1 tap, and hit your daily protein goal.',
    onb_next: 'Next',
    onb_start: 'Start MacroSnap',
    toast_added: 'Added to diary!',
    toast_saved: 'Saved!',
    toast_combo_saved: 'Favorite combo saved!',
    toast_pro: 'MacroSnap Pro activated!',
    toast_insights: 'Weekly Insights unlocked for 24h!',
    toast_restored: 'Purchases restored.',
    toast_no_restore: 'No active subscription found.',
  },
};

function haptic(style = 'light') {
  try {
    const h = window.Capacitor?.Plugins?.Haptics;
    if (h?.impact) {
      h.impact({ style: style.toUpperCase() });
      return;
    }
    if (navigator.vibrate) navigator.vibrate(12);
  } catch {
    // Ignore
  }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        lang: p.lang === 'en' ? 'en' : 'fr',
        onboarded: Boolean(p.onboarded),
        profile: { ...DEFAULT_USER_PROFILE, ...(p.profile || {}) },
        diaryByDate: p.diaryByDate || {},
        waterByDate: p.waterByDate || {},
        weightHistory: p.weightHistory || {},
        customFoods: Array.isArray(p.customFoods) ? p.customFoods : [],
        favoriteCombos: Array.isArray(p.favoriteCombos) ? p.favoriteCombos : [],
      };
    }
  } catch {
    // Fallback
  }
  return {
    lang: (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr',
    onboarded: true,
    profile: { ...DEFAULT_USER_PROFILE },
    diaryByDate: {},
    waterByDate: {},
    weightHistory: {},
    customFoods: [],
    favoriteCombos: [],
  };
}

let state = loadState();
let activeTab = 'diary';
let selectedDateKey = formatDateKey();
let activeMealForAdd = 'lunch';
let searchQuery = '';
let selectedCategory = 'all';
let selectedPlanId = PRODUCTS[0].id;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore
  }
}

function t(k) {
  return I18N[state.lang]?.[k] || I18N.en[k] || k;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), 2400);
}

function getAllFoods() {
  return [...state.customFoods, ...FOOD_DATABASE];
}

function ringSvg(percent, size, stroke, color) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, percent)) / 100);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="${stroke}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
        transform="rotate(-90 ${size / 2} ${size / 2})"/>
    </svg>
  `;
}

function renderChrome() {
  document.documentElement.lang = state.lang;
  document.getElementById('headerSubtitle').textContent = t('subtitle');
  document.getElementById('langToggleBtn').textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';

  const ent = getEntitlement();
  const proBtn = document.getElementById('proPillBtn');
  proBtn.textContent = ent.isPro ? t('pro_active') : t('pro_cta');
  proBtn.classList.toggle('active-pro', ent.isPro);

  const banner = document.getElementById('adBannerSlot');
  if (ent.isPro) {
    banner.classList.add('hidden');
  } else {
    banner.classList.remove('hidden');
    banner.innerHTML = `
      <span><span class="ad-tag">AD</span>${t('ad_text')}</span>
      <button id="bannerUpgradeBtn" class="ad-upgrade-link" type="button">${t('ad_remove')}</button>
    `;
    document.getElementById('bannerUpgradeBtn')?.addEventListener('click', openPaywallModal);
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('.tab-item').forEach((btn) => {
    const act = btn.dataset.tab === activeTab;
    btn.classList.toggle('active', act);
    btn.setAttribute('aria-selected', String(act));
  });
}

function renderDiary() {
  const targets = calculateTargets(state.profile);
  const entries = state.diaryByDate[selectedDateKey] || [];
  const summary = summarizeDayLog(entries, targets);
  const waterMl = state.waterByDate[selectedDateKey] || 0;
  const waterTarget = state.profile.waterTargetMl || 2500;
  const waterPct = Math.min(100, Math.round((waterMl / waterTarget) * 100));
  const isToday = selectedDateKey === formatDateKey();

  return `
    <div class="date-nav">
      <button id="prevDayBtn" class="date-btn" type="button">‹</button>
      <span class="date-label">${isToday ? `${t('today')} · ` : ''}${selectedDateKey}</span>
      <button id="nextDayBtn" class="date-btn" type="button">›</button>
    </div>

    <section class="card rings-hero">
      <div class="kcal-ring-wrap">
        ${ringSvg(summary.percentages.kcal, 158, 13, summary.remaining.kcal < 0 ? '#f43f5e' : '#10b981')}
        <div class="kcal-ring-center">
          <div class="kcal-big" style="color:${summary.remaining.kcal < 0 ? 'var(--rose)' : 'var(--text)'}">
            ${Math.abs(summary.remaining.kcal)}
          </div>
          <div class="kcal-sub">kcal ${summary.remaining.kcal < 0 ? t('over') : t('remaining')}</div>
          <div class="kcal-sub" style="font-weight:700;color:var(--emerald)">${summary.totals.kcal} / ${targets.targetKcal}</div>
        </div>
      </div>

      <div class="macro-mini-grid">
        <div class="macro-mini">
          <div class="mini-ring-wrap">
            ${ringSvg(summary.percentages.protein, 56, 6, '#3b82f6')}
            <span class="mini-pct" style="color:var(--blue)">${summary.percentages.protein}%</span>
          </div>
          <span class="macro-name">${t('protein')}</span>
          <span class="macro-vals">${Math.round(summary.totals.protein)}/${targets.proteinG}g</span>
        </div>
        <div class="macro-mini">
          <div class="mini-ring-wrap">
            ${ringSvg(summary.percentages.carbs, 56, 6, '#f59e0b')}
            <span class="mini-pct" style="color:var(--amber)">${summary.percentages.carbs}%</span>
          </div>
          <span class="macro-name">${t('carbs')}</span>
          <span class="macro-vals">${Math.round(summary.totals.carbs)}/${targets.carbsG}g</span>
        </div>
        <div class="macro-mini">
          <div class="mini-ring-wrap">
            ${ringSvg(summary.percentages.fat, 56, 6, '#f43f5e')}
            <span class="mini-pct" style="color:var(--rose)">${summary.percentages.fat}%</span>
          </div>
          <span class="macro-name">${t('fat')}</span>
          <span class="macro-vals">${Math.round(summary.totals.fat)}/${targets.fatG}g</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">💧 ${t('water_title')}</h2>
        <span style="font-weight:800;font-size:13px;color:var(--sky)">${waterMl} / ${waterTarget} ml</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${waterPct}%;background:linear-gradient(90deg,#38bdf8,#0ea5e9)"></div>
      </div>
      <div class="btn-row-3">
        <button class="icon-btn" data-water="-250" type="button">-250 ml</button>
        <button class="icon-btn primary" style="background:var(--sky);border-color:var(--sky)" data-water="250" type="button">+250 ml</button>
        <button class="icon-btn primary" style="background:#0284c7;border-color:#0284c7" data-water="500" type="button">+500 ml</button>
      </div>
    </section>

    ${MEAL_SLOTS.map((slot) => {
      const m = summary.byMeal[slot];
      return `
        <section class="card">
          <div class="section-header">
            <div>
              <h2 class="section-title">${t(`meal_${slot}`)}</h2>
              <span class="section-sub">${Math.round(m.kcal)} kcal · P ${Math.round(m.protein)}g · C ${Math.round(m.carbs)}g · F ${Math.round(m.fat)}g</span>
            </div>
            <div style="display:flex;gap:6px">
              ${m.items.length > 0 ? `<button class="icon-btn" data-save-combo="${slot}" type="button">${t('save_combo')}</button>` : ''}
              <button class="icon-btn primary" data-add-meal="${slot}" type="button">${t('add_food')}</button>
            </div>
          </div>
          ${
            m.items.length === 0
              ? `<div class="section-sub" style="padding-top:4px">${t('empty_meal')}</div>`
              : m.items
                  .map(
                    (it) => `
                <div class="meal-item-row">
                  <div>
                    <div style="font-weight:700">${it.name}</div>
                    <div class="meal-meta">${it.grams}g · P ${it.protein}g · C ${it.carbs}g · F ${it.fat}g</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px">
                    <strong style="color:var(--emerald)">${it.kcal} kcal</strong>
                    <button class="del-btn" data-del-entry="${it.id}" type="button" aria-label="Remove">✕</button>
                  </div>
                </div>
              `
                  )
                  .join('')
          }
        </section>
      `;
    }).join('')}
  `;
}

function renderFoods() {
  const allFoods = getAllFoods();
  const filtered =
    selectedCategory === 'custom'
      ? searchFoods(state.customFoods, searchQuery, 'all')
      : searchFoods(allFoods, searchQuery, selectedCategory);

  const cats = ['all', ...FOOD_CATEGORIES, 'custom'];

  return `
    <input id="foodSearchInput" class="search-input" type="search" value="${searchQuery.replace(/"/g, '&quot;')}" placeholder="${t('search_placeholder')}" />

    <div class="chip-scroll">
      ${cats
        .map(
          (c) => `
        <button class="chip ${selectedCategory === c ? 'selected' : ''}" data-cat="${c}" type="button">
          ${t(`cat_${c}`)}
        </button>
      `
        )
        .join('')}
    </div>

    <div class="btn-row">
      <button id="openCustomFoodBtn" class="btn btn-primary" type="button">${t('create_custom_btn')}</button>
      <select id="quickMealSelect" class="search-input" style="padding:10px 12px">
        ${MEAL_SLOTS.map((m) => `<option value="${m}" ${activeMealForAdd === m ? 'selected' : ''}>${t(`meal_${m}`)}</option>`).join('')}
      </select>
    </div>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">★ ${t('combos_title')}</h2>
        <span class="badge green">${state.favoriteCombos.length}</span>
      </div>
      ${
        state.favoriteCombos.length === 0
          ? `<div class="section-sub">${t('combos_empty')}</div>`
          : state.favoriteCombos
              .map(
                (cb) => `
            <div class="meal-item-row">
              <div>
                <div style="font-weight:700">${cb.name}</div>
                <div class="meal-meta">${cb.items.length} items · ${cb.totalKcal} kcal · P ${cb.totalProtein}g</div>
              </div>
              <div style="display:flex;gap:6px;align-items:center">
                <button class="icon-btn primary" data-apply-combo="${cb.id}" type="button">${t('apply_combo')}</button>
                <button class="del-btn" data-del-combo="${cb.id}" type="button">✕</button>
              </div>
            </div>
          `
              )
              .join('')
      }
    </section>

    <div style="display:flex;flex-direction:column;gap:8px">
      ${filtered
        .slice(0, 60)
        .map((f) => {
          const name = state.lang === 'fr' ? f.nameFr : f.nameEn;
          const serv = state.lang === 'fr' ? f.servingNameFr : f.servingNameEn;
          return `
            <div class="food-row" data-food-id="${f.id}">
              <div>
                <div class="food-name">${name}</div>
                <div class="food-sub">${serv} · P ${f.protein}g · C ${f.carbs}g · F ${f.fat}g / 100g</div>
              </div>
              <div class="food-kcal">${f.kcal}<br/><span style="font-size:10px;color:var(--text-muted);font-weight:600">kcal/100g</span></div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderTrendSvg(days) {
  const w = 320;
  const h = 128;
  const pad = 18;
  const weights = days.map((d, i) => ({ i, v: d.weight })).filter((x) => x.v !== null);

  // Protein daily bars in background
  const maxProt = Math.max(120, ...days.map((d) => d.protein));
  const barW = (w - pad * 2) / days.length;
  const bars = days
    .map((d, idx) => {
      const bh = Math.max(3, (d.protein / maxProt) * (h - pad * 2 - 10));
      const x = pad + idx * barW + 2;
      const y = h - pad - bh;
      const fill = d.proteinMet ? 'rgba(16,185,129,0.45)' : 'rgba(59,130,246,0.22)';
      return `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(4, barW - 4).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="${fill}"/>`;
    })
    .join('');

  let weightLine = '';
  if (weights.length >= 2) {
    const minW = Math.min(...weights.map((x) => x.v)) - 0.5;
    const maxW = Math.max(...weights.map((x) => x.v)) + 0.5;
    const span = Math.max(1, maxW - minW);
    const pts = weights.map((pt) => {
      const x = pad + (pt.i + 0.5) * barW;
      const y = h - pad - ((pt.v - minW) / span) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    weightLine = `
      <polyline fill="none" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${pts.join(' ')}"/>
      ${pts
        .map((p) => {
          const [cx, cy] = p.split(',');
          return `<circle cx="${cx}" cy="${cy}" r="3.5" fill="#10b981" stroke="#fff" stroke-width="1.5"/>`;
        })
        .join('')}
    `;
  }

  return `
    <svg viewBox="0 0 ${w} ${h}" class="svg-chart" role="img" aria-label="14-day weight and protein trend">
      <line x1="${pad}" y1="${h - pad}" x2="${w - pad}" y2="${h - pad}" stroke="#cbd5e1" stroke-width="1"/>
      ${bars}
      ${weightLine}
    </svg>
  `;
}

function renderProgress() {
  const targets = calculateTargets(state.profile);
  const trend = computeTrend14Days(state.weightHistory, state.diaryByDate, targets.proteinG, formatDateKey());
  const todayWeight = state.weightHistory[formatDateKey()] ?? state.profile.weightKg;
  const insightsOpen = hasWeeklyInsightsAccess();

  return `
    <section class="card">
      <div class="section-header">
        <h2 class="section-title">📈 ${t('weight_title')}</h2>
        <span class="badge green">🔥 ${trend.proteinStreak} ${t('days_unit')}</span>
      </div>
      ${renderTrendSvg(trend.days)}
      <div class="stat-grid-3" style="margin:10px 0 12px">
        <div class="stat-box">
          <strong style="color:var(--emerald)">${trend.proteinStreak} ${t('days_unit')}</strong>
          <span>${t('protein_streak')}</span>
        </div>
        <div class="stat-box">
          <strong style="color:var(--blue)">${todayWeight} kg</strong>
          <span>${t('weight')}</span>
        </div>
        <div class="stat-box">
          <strong style="color:${trend.weightDelta <= 0 ? 'var(--emerald)' : 'var(--amber)'}">${trend.weightDelta > 0 ? '+' : ''}${trend.weightDelta} kg</strong>
          <span>${t('weight_delta')}</span>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:flex-end">
        <div class="field" style="flex:1;margin:0">
          <label>${t('log_weight')}</label>
          <input id="weightInput" type="number" step="0.1" min="30" max="250" value="${todayWeight}" />
        </div>
        <button id="saveWeightBtn" class="btn btn-primary" style="width:auto;padding:11px 18px" type="button">${t('save')}</button>
      </div>
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">✨ ${t('insights_title')}</h2>
        <span class="badge ${insightsOpen ? 'green' : 'amber'}">${insightsOpen ? 'ACTIVE' : 'PRO / AD'}</span>
      </div>
      ${
        insightsOpen
          ? `
            <div class="stat-grid-3">
              <div class="stat-box">
                <strong style="color:var(--emerald)">${trend.avgKcal7d}</strong>
                <span>${t('avg_kcal')}</span>
              </div>
              <div class="stat-box">
                <strong style="color:var(--blue)">${trend.avgProtein7d}g</strong>
                <span>${t('avg_prot')}</span>
              </div>
              <div class="stat-box">
                <strong style="color:var(--amber)">${trend.proteinAdherence7d}%</strong>
                <span>${t('adherence')}</span>
              </div>
            </div>
          `
          : `
            <p class="section-sub" style="margin:0 0 12px;line-height:1.5">${t('insights_locked')}</p>
            <div style="display:flex;flex-direction:column;gap:8px">
              <button id="watchRewardedBtn" class="btn btn-primary" type="button">${t('watch_rewarded')}</button>
              <button id="insightsProBtn" class="btn btn-secondary" type="button">${t('unlock_pro')}</button>
            </div>
          `
      }
    </section>

    <div class="disclaimer">${t('nutrition_disclaimer')}</div>
  `;
}

function renderGoals() {
  const p = state.profile;
  const targets = calculateTargets(p);
  const ent = getEntitlement();

  return `
    <section class="card">
      <h2 class="section-title" style="margin-bottom:10px">${t('goals_title')}</h2>
      <div class="stat-grid-3" style="margin-bottom:12px">
        <div class="stat-box">
          <strong>${targets.bmr}</strong>
          <span>BMR (kcal)</span>
        </div>
        <div class="stat-box">
          <strong style="color:var(--blue)">${targets.tdee}</strong>
          <span>TDEE (kcal)</span>
        </div>
        <div class="stat-box">
          <strong style="color:var(--emerald)">${targets.targetKcal}</strong>
          <span>${t('target')}</span>
        </div>
      </div>

      <div class="two-col">
        <div class="field">
          <label>${t('sex')}</label>
          <select id="gSex">
            <option value="male" ${p.sex === 'male' ? 'selected' : ''}>${t('male')}</option>
            <option value="female" ${p.sex === 'female' ? 'selected' : ''}>${t('female')}</option>
          </select>
        </div>
        <div class="field">
          <label>${t('age')}</label>
          <input id="gAge" type="number" min="14" max="99" value="${p.age}" />
        </div>
      </div>

      <div class="two-col">
        <div class="field">
          <label>${t('height')}</label>
          <input id="gHeight" type="number" min="120" max="230" value="${p.heightCm}" />
        </div>
        <div class="field">
          <label>${t('weight')}</label>
          <input id="gWeight" type="number" step="0.1" min="30" max="250" value="${p.weightKg}" />
        </div>
      </div>

      <div class="field">
        <label>${t('activity')}</label>
        <select id="gActivity">
          ${['sedentary', 'light', 'moderate', 'active', 'very_active']
            .map((a) => `<option value="${a}" ${p.activityLevel === a ? 'selected' : ''}>${t(`act_${a}`)}</option>`)
            .join('')}
        </select>
      </div>

      <div class="field">
        <label>${t('goal_label')}</label>
        <select id="gGoal">
          ${['cut', 'maintain', 'lean_bulk', 'high_protein']
            .map((g) => `<option value="${g}" ${p.goal === g ? 'selected' : ''}>${t(`goal_${g}`)}</option>`)
            .join('')}
        </select>
      </div>

      <div class="field">
        <label>${t('water_goal')}</label>
        <input id="gWater" type="number" step="100" min="1000" max="6000" value="${p.waterTargetMl || 2500}" />
      </div>

      <button id="saveGoalsBtn" class="btn btn-primary" type="button">${t('recalc_save')}</button>
    </section>

    <section class="card">
      <div class="section-header">
        <h2 class="section-title">${t('pro_section')}</h2>
        <span class="badge ${ent.isPro ? 'green' : 'blue'}">${ent.isPro ? 'PRO' : 'FREE'}</span>
      </div>
      <p class="section-sub" style="margin:0 0 10px">${ent.isPro ? t('pro_active_desc') : t('pro_free_desc')}</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button id="openPaywallBtn" class="btn btn-primary" type="button">${t('unlock_pro')}</button>
        <button id="restoreGoalsBtn" class="btn btn-secondary" type="button">${t('restore_btn')}</button>
      </div>
    </section>

    <section class="card">
      <h2 class="section-title" style="margin-bottom:10px">${t('privacy_section')}</h2>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button id="openConsentBtn" class="btn btn-secondary" type="button">🛡️ ${t('privacy_consent_btn')}</button>
        <button id="openLegalBtn" class="btn btn-secondary" type="button">📄 ${t('privacy_policy_btn')}</button>
      </div>
    </section>

    <div class="disclaimer">${t('nutrition_disclaimer')}</div>
  `;
}

function renderActiveTab() {
  const main = document.getElementById('mainContent');
  if (activeTab === 'diary') main.innerHTML = renderDiary();
  else if (activeTab === 'foods') main.innerHTML = renderFoods();
  else if (activeTab === 'progress') main.innerHTML = renderProgress();
  else main.innerHTML = renderGoals();

  bindTabEvents();
}

function bindTabEvents() {
  document.getElementById('prevDayBtn')?.addEventListener('click', () => {
    haptic('light');
    selectedDateKey = shiftDateKey(selectedDateKey, -1);
    renderActiveTab();
  });
  document.getElementById('nextDayBtn')?.addEventListener('click', () => {
    haptic('light');
    selectedDateKey = shiftDateKey(selectedDateKey, 1);
    renderActiveTab();
  });

  document.querySelectorAll('[data-water]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('light');
      const delta = Number(btn.dataset.water);
      const cur = state.waterByDate[selectedDateKey] || 0;
      state.waterByDate[selectedDateKey] = Math.max(0, cur + delta);
      saveState();
      renderActiveTab();
    });
  });

  document.querySelectorAll('[data-add-meal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('light');
      activeMealForAdd = btn.dataset.addMeal;
      activeTab = 'foods';
      renderChrome();
      renderActiveTab();
    });
  });

  document.querySelectorAll('[data-del-entry]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('light');
      const id = btn.dataset.delEntry;
      state.diaryByDate[selectedDateKey] = (state.diaryByDate[selectedDateKey] || []).filter((x) => x.id !== id);
      saveState();
      renderActiveTab();
    });
  });

  document.querySelectorAll('[data-save-combo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('medium');
      const slot = btn.dataset.saveCombo;
      const items = (state.diaryByDate[selectedDateKey] || []).filter((x) => x.meal === slot);
      if (items.length === 0) return;
      const totalKcal = Math.round(items.reduce((s, x) => s + x.kcal, 0));
      const totalProtein = Number(items.reduce((s, x) => s + x.protein, 0).toFixed(1));
      state.favoriteCombos.unshift({
        id: `cb_${Date.now()}`,
        name: `${t(`meal_${slot}`)} (${items[0].name.slice(0, 18)})`,
        totalKcal,
        totalProtein,
        items: items.map(({ name, grams, kcal, protein, carbs, fat }) => ({ name, grams, kcal, protein, carbs, fat })),
      });
      saveState();
      showToast(t('toast_combo_saved'));
    });
  });

  const searchInput = document.getElementById('foodSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      const pos = e.target.selectionStart;
      renderActiveTab();
      const el = document.getElementById('foodSearchInput');
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
      }
    });
  }

  document.querySelectorAll('[data-cat]').forEach((chip) => {
    chip.addEventListener('click', () => {
      haptic('light');
      selectedCategory = chip.dataset.cat;
      renderActiveTab();
    });
  });

  document.getElementById('quickMealSelect')?.addEventListener('change', (e) => {
    activeMealForAdd = e.target.value;
  });

  document.querySelectorAll('[data-food-id]').forEach((row) => {
    row.addEventListener('click', () => {
      const food = getAllFoods().find((f) => f.id === row.dataset.foodId);
      if (food) openFoodPortionModal(food);
    });
  });

  document.getElementById('openCustomFoodBtn')?.addEventListener('click', openCustomFoodModal);

  document.querySelectorAll('[data-apply-combo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      haptic('medium');
      const cb = state.favoriteCombos.find((x) => x.id === btn.dataset.applyCombo);
      if (!cb) return;
      if (!state.diaryByDate[selectedDateKey]) state.diaryByDate[selectedDateKey] = [];
      for (const it of cb.items) {
        state.diaryByDate[selectedDateKey].push({
          ...it,
          id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          meal: activeMealForAdd,
        });
      }
      saveState();
      showToast(t('toast_added'));
      activeTab = 'diary';
      renderChrome();
      renderActiveTab();
    });
  });

  document.querySelectorAll('[data-del-combo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.favoriteCombos = state.favoriteCombos.filter((x) => x.id !== btn.dataset.delCombo);
      saveState();
      renderActiveTab();
    });
  });

  document.getElementById('saveWeightBtn')?.addEventListener('click', () => {
    haptic('medium');
    const w = Number(document.getElementById('weightInput').value);
    if (w >= 30 && w <= 250) {
      state.weightHistory[formatDateKey()] = Number(w.toFixed(1));
      state.profile.weightKg = Number(w.toFixed(1));
      saveState();
      showToast(t('toast_saved'));
      renderActiveTab();
    }
  });

  document.getElementById('watchRewardedBtn')?.addEventListener('click', async () => {
    haptic('medium');
    await showRewardedInsightsAd();
    showToast(t('toast_insights'));
    renderActiveTab();
  });

  document.getElementById('insightsProBtn')?.addEventListener('click', openPaywallModal);

  document.getElementById('saveGoalsBtn')?.addEventListener('click', () => {
    haptic('medium');
    state.profile = {
      sex: document.getElementById('gSex').value,
      age: Number(document.getElementById('gAge').value) || 28,
      heightCm: Number(document.getElementById('gHeight').value) || 175,
      weightKg: Number(document.getElementById('gWeight').value) || 75,
      activityLevel: document.getElementById('gActivity').value,
      goal: document.getElementById('gGoal').value,
      waterTargetMl: Number(document.getElementById('gWater').value) || 2500,
    };
    saveState();
    showToast(t('toast_saved'));
    renderActiveTab();
  });

  document.getElementById('openPaywallBtn')?.addEventListener('click', openPaywallModal);
  document.getElementById('restoreGoalsBtn')?.addEventListener('click', handleRestore);
  document.getElementById('openConsentBtn')?.addEventListener('click', openConsentModal);
  document.getElementById('openLegalBtn')?.addEventListener('click', openLegalModal);
}

function openModal(html, centered = false) {
  const root = document.getElementById('modalRoot');
  root.classList.toggle('center', centered);
  root.innerHTML = `<div class="modal-sheet">${html}</div>`;
  root.classList.remove('hidden');
  root.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  const root = document.getElementById('modalRoot');
  root.classList.add('hidden');
  root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '';
}

function openFoodPortionModal(food) {
  let grams = food.servingGrams || 100;
  let meal = activeMealForAdd;
  const name = state.lang === 'fr' ? food.nameFr : food.nameEn;
  const servLabel = state.lang === 'fr' ? food.servingNameFr : food.servingNameEn;

  const draw = () => {
    const m = computeFoodMacros(food, grams);
    openModal(`
      <div class="modal-header">
        <div>
          <h3 class="section-title">${name}</h3>
          <div class="section-sub">${servLabel}</div>
        </div>
        <button class="modal-close" id="closeFoodModal" type="button">✕</button>
      </div>
      <div class="stat-grid-3" style="margin-bottom:12px">
        <div class="stat-box"><strong style="color:var(--emerald)">${m.kcal}</strong><span>kcal</span></div>
        <div class="stat-box"><strong style="color:var(--blue)">${m.protein}g</strong><span>${t('protein')}</span></div>
        <div class="stat-box"><strong style="color:var(--amber)">${m.carbs}g / ${m.fat}g</strong><span>C / F</span></div>
      </div>
      <div class="btn-row-3" style="margin-bottom:10px">
        ${[0.5, 1, 1.5, 2]
          .slice(0, 3)
          .map(
            (mult) =>
              `<button class="icon-btn" data-mult="${mult}" type="button">${mult}× (${Math.round(food.servingGrams * mult)}g)</button>`
          )
          .join('')}
      </div>
      <div class="two-col">
        <div class="field">
          <label>${t('portion_grams')}</label>
          <input id="portionGramsInput" type="number" min="1" max="3000" value="${grams}" />
        </div>
        <div class="field">
          <label>${t('meal_slot_label')}</label>
          <select id="portionMealSelect">
            ${MEAL_SLOTS.map((sl) => `<option value="${sl}" ${meal === sl ? 'selected' : ''}>${t(`meal_${sl}`)}</option>`).join('')}
          </select>
        </div>
      </div>
      <button id="confirmAddFoodBtn" class="btn btn-primary" type="button">${t('add_to_diary')}</button>
    `);

    document.getElementById('closeFoodModal').addEventListener('click', closeModal);
    document.querySelectorAll('[data-mult]').forEach((b) => {
      b.addEventListener('click', () => {
        grams = Math.max(1, Math.round(food.servingGrams * Number(b.dataset.mult)));
        draw();
      });
    });
    document.getElementById('portionGramsInput').addEventListener('input', (e) => {
      grams = Math.max(1, Number(e.target.value) || 1);
      const calc = computeFoodMacros(food, grams);
      const boxes = document.querySelectorAll('.modal-sheet .stat-box strong');
      if (boxes.length >= 3) {
        boxes[0].textContent = calc.kcal;
        boxes[1].textContent = `${calc.protein}g`;
        boxes[2].textContent = `${calc.carbs}g / ${calc.fat}g`;
      }
    });
    document.getElementById('portionMealSelect').addEventListener('change', (e) => {
      meal = e.target.value;
      activeMealForAdd = meal;
    });
    document.getElementById('confirmAddFoodBtn').addEventListener('click', () => {
      haptic('medium');
      const calc = computeFoodMacros(food, grams);
      if (!state.diaryByDate[selectedDateKey]) state.diaryByDate[selectedDateKey] = [];
      state.diaryByDate[selectedDateKey].push({
        id: `e_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        foodId: food.id,
        name,
        meal,
        ...calc,
      });
      saveState();
      closeModal();
      showToast(t('toast_added'));
    });
  };
  draw();
}

function openCustomFoodModal() {
  openModal(`
    <div class="modal-header">
      <h3 class="section-title">${t('custom_food_title')}</h3>
      <button class="modal-close" id="closeCustomBtn" type="button">✕</button>
    </div>
    <div class="field">
      <label>${t('food_name_lbl')}</label>
      <input id="cfName" type="text" placeholder="Ex: Bowl maison / Homemade Bowl" />
    </div>
    <div class="section-sub" style="margin-bottom:8px;font-weight:700">${t('per_100g')}</div>
    <div class="two-col">
      <div class="field"><label>kcal</label><input id="cfKcal" type="number" value="200" /></div>
      <div class="field"><label>${t('protein')} (g)</label><input id="cfProt" type="number" step="0.1" value="15" /></div>
    </div>
    <div class="two-col">
      <div class="field"><label>${t('carbs')} (g)</label><input id="cfCarb" type="number" step="0.1" value="20" /></div>
      <div class="field"><label>${t('fat')} (g)</label><input id="cfFat" type="number" step="0.1" value="6" /></div>
    </div>
    <div class="field">
      <label>${t('default_serving_g')}</label>
      <input id="cfServ" type="number" value="150" />
    </div>
    <button id="saveCustomFoodBtn" class="btn btn-primary" type="button">${t('save')}</button>
  `);

  document.getElementById('closeCustomBtn').addEventListener('click', closeModal);
  document.getElementById('saveCustomFoodBtn').addEventListener('click', () => {
    const nm = (document.getElementById('cfName').value || '').trim();
    if (!nm) return;
    const serv = Math.max(10, Number(document.getElementById('cfServ').value) || 100);
    state.customFoods.unshift({
      id: `custom_${Date.now()}`,
      nameFr: nm,
      nameEn: nm,
      category: 'custom',
      kcal: Math.max(0, Number(document.getElementById('cfKcal').value) || 0),
      protein: Math.max(0, Number(document.getElementById('cfProt').value) || 0),
      carbs: Math.max(0, Number(document.getElementById('cfCarb').value) || 0),
      fat: Math.max(0, Number(document.getElementById('cfFat').value) || 0),
      servingNameFr: `1 portion (${serv}g)`,
      servingNameEn: `1 serving (${serv}g)`,
      servingGrams: serv,
    });
    saveState();
    closeModal();
    selectedCategory = 'custom';
    showToast(t('toast_saved'));
    renderActiveTab();
  });
}

function openPaywallModal() {
  const ent = getEntitlement();
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-title">${t('paywall_title')}</h3>
        <div class="section-sub">${t('paywall_sub')}</div>
      </div>
      <button class="modal-close" id="closePaywallBtn" type="button">✕</button>
    </div>
    <ul style="padding-left:18px;margin:0 0 12px;font-size:13px;line-height:1.6;color:#334155">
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
          <div style="font-weight:800;font-size:16px;color:var(--emerald)">${state.lang === 'fr' ? p.priceDisplayFr : p.priceDisplayEn}</div>
          <div class="section-sub">${state.lang === 'fr' ? p.perMonthFr : p.perMonthEn}</div>
        </div>
      </div>
    `
    ).join('')}
    <button id="buyProBtn" class="btn btn-primary" type="button">${ent.isPro ? t('pro_active') : t('paywall_cta')}</button>
    <button id="restorePaywallBtn" class="btn btn-secondary" style="margin-top:8px" type="button">${t('restore_btn')}</button>
    <p class="legal-fine">${getAppleDisclosureText(state.lang)}</p>
  `);

  document.getElementById('closePaywallBtn').addEventListener('click', closeModal);
  document.querySelectorAll('.plan-card').forEach((c) => {
    c.addEventListener('click', () => {
      selectedPlanId = c.dataset.plan;
      openPaywallModal();
    });
  });
  document.getElementById('buyProBtn').addEventListener('click', async () => {
    haptic('medium');
    await purchaseProduct(selectedPlanId);
    closeModal();
    renderChrome();
    renderActiveTab();
    showToast(t('toast_pro'));
  });
  document.getElementById('restorePaywallBtn').addEventListener('click', handleRestore);
}

async function handleRestore() {
  const res = await restorePurchases();
  renderChrome();
  renderActiveTab();
  showToast(res.restored ? t('toast_restored') : t('toast_no_restore'));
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
      <button id="consentNpaBtn" class="btn btn-primary" type="button">${t('consent_npa')}</button>
      <button id="consentPaBtn" class="btn btn-secondary" type="button">${t('consent_pa')}</button>
    </div>
  `,
    true
  );
  const done = (choice) => {
    savePrivacyConsent(choice);
    closeModal();
    showToast(t('toast_saved'));
  };
  document.getElementById('closeConsentBtn').addEventListener('click', () => done('non_personalized'));
  document.getElementById('consentNpaBtn').addEventListener('click', () => done('non_personalized'));
  document.getElementById('consentPaBtn').addEventListener('click', () => done('personalized'));
}

function openLegalModal() {
  const isFr = state.lang === 'fr';
  openModal(`
    <div class="modal-header">
      <h3 class="section-title">${t('privacy_policy_btn')}</h3>
      <button class="modal-close" id="closeLegalBtn" type="button">✕</button>
    </div>
    <div style="font-size:13px;line-height:1.6;color:#334155">
      <p><strong>${isFr ? '1. Données 100 % locales' : '1. 100% On-Device Nutrition Log'}</strong><br/>
      ${
        isFr
          ? 'Votre journal alimentaire, votre poids, votre hydratation et vos aliments personnalisés sont conservés exclusivement sur votre appareil.'
          : 'Your food log, body weight, hydration, and custom foods remain strictly in local device storage.'
      }</p>
      <p><strong>${isFr ? '2. Abonnement MacroSnap Pro & Publicités' : '2. MacroSnap Pro & Ads'}</strong><br/>
      ${getAppleDisclosureText(state.lang)}</p>
      <p><strong>${isFr ? '3. Avertissement nutritionnel' : '3. Non-Medical Disclaimer'}</strong><br/>
      ${t('nutrition_disclaimer')}</p>
    </div>
  `);
  document.getElementById('closeLegalBtn').addEventListener('click', closeModal);
}

function openOnboarding() {
  let step = 0;
  const slides = [
    { icon: '🥗', title: t('onb_1_t'), desc: t('onb_1_d') },
    { icon: '🎯', title: t('onb_2_t'), desc: t('onb_2_d') },
    { icon: '🔥', title: t('onb_3_t'), desc: t('onb_3_d') },
  ];
  const draw = () => {
    const s = slides[step];
    openModal(
      `
      <div style="text-align:center;padding:10px 4px">
        <div style="font-size:50px;margin-bottom:10px">${s.icon}</div>
        <h2 style="margin:0 0 8px;font-size:20px;font-weight:800">${s.title}</h2>
        <p style="margin:0;font-size:14px;line-height:1.55;color:var(--text-muted)">${s.desc}</p>
        <div class="onboarding-dots">${slides.map((_, i) => `<span class="${i === step ? 'active' : ''}"></span>`).join('')}</div>
        <button id="onbNextBtn" class="btn btn-primary" type="button">
          ${step === slides.length - 1 ? t('onb_start') : t('onb_next')}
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

function init() {
  document.getElementById('langToggleBtn').addEventListener('click', () => {
    haptic('light');
    state.lang = state.lang === 'fr' ? 'en' : 'fr';
    saveState();
    renderChrome();
    renderActiveTab();
  });
  document.getElementById('proPillBtn').addEventListener('click', openPaywallModal);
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

  if (!state.onboarded) openOnboarding();
  else if (!getPrivacyConsent()) openConsentModal();
}

init();
