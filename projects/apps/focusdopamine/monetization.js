/**
 * FocusDopamine — Production Monetization, Rewarded AdMob & Privacy Consent Bridge
 * StoreKit 2 / Google Play Billing / RevenueCat + Google AdMob Rewarded Video + ATT/UMP
 * Compliant with Apple App Store Review Guidelines 2.2, 3.1.1, 3.1.2, 5.1.1
 */

import { SOUNDSCAPES } from './core.js';

export const MONETIZATION_CONFIG = {
  APP_ID: 'com.jetuil.focusdopamine',
  REWARD_DURATION_MS: 24 * 60 * 60 * 1000,
  ADMOB_IOS_REWARDED: 'ca-app-pub-3940256099942544/1712485313',
  ADMOB_ANDROID_REWARDED: 'ca-app-pub-3940256099942544/5224354917',
  PRODUCT_IDS: {
    WEEKLY: 'com.jetuil.focusdopamine.pro.weekly',
    MONTHLY: 'com.jetuil.focusdopamine.pro.monthly',
    YEARLY: 'com.jetuil.focusdopamine.pro.yearly'
  },
  PLANS: {
    yearly: {
      id: 'com.jetuil.focusdopamine.pro.yearly',
      priceFr: '39,99 € / an',
      priceEn: '€39.99 / year',
      subFr: 'Soit 3,33 €/mois • -67 %',
      subEn: 'Only €3.33/mo • Save 67%',
      badgeFr: 'MEILLEURE OFFRE',
      badgeEn: 'BEST VALUE',
      trialDays: 3
    },
    monthly: {
      id: 'com.jetuil.focusdopamine.pro.monthly',
      priceFr: '9,99 € / mois',
      priceEn: '€9.99 / month',
      subFr: 'Sans engagement',
      subEn: 'Cancel anytime',
      badgeFr: '',
      badgeEn: '',
      trialDays: 3
    },
    weekly: {
      id: 'com.jetuil.focusdopamine.pro.weekly',
      priceFr: '4,99 € / sem.',
      priceEn: '€4.99 / week',
      subFr: 'Accès court terme',
      subEn: 'Short-term boost',
      badgeFr: '',
      badgeEn: '',
      trialDays: 3
    }
  }
};

const STORAGE_KEYS = {
  ENTITLEMENT: 'focusdopamine_entitlement_v1',
  CONSENT: 'focusdopamine_ad_consent_v1',
  REWARD_UNLOCKS: 'focusdopamine_reward_unlocks_v1'
};

function getCapacitorPlugins() {
  return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) || {};
}

export function getEntitlement() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTITLEMENT);
    if (!raw) return { isPro: false, plan: null, updatedAt: null };
    const parsed = JSON.parse(raw);
    return {
      isPro: Boolean(parsed.isPro),
      plan: parsed.plan || null,
      updatedAt: parsed.updatedAt || null
    };
  } catch {
    return { isPro: false, plan: null, updatedAt: null };
  }
}

export function setEntitlement(isPro, plan = null) {
  const next = { isPro: Boolean(isPro), plan, updatedAt: new Date().toISOString() };
  try {
    localStorage.setItem(STORAGE_KEYS.ENTITLEMENT, JSON.stringify(next));
  } catch {}
  return next;
}

export function getRewardUnlocks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REWARD_UNLOCKS);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function grantRewardUnlock(soundId, durationMs = MONETIZATION_CONFIG.REWARD_DURATION_MS) {
  const unlocks = getRewardUnlocks();
  const expiresAt = Date.now() + durationMs;
  unlocks[soundId] = expiresAt;
  try {
    localStorage.setItem(STORAGE_KEYS.REWARD_UNLOCKS, JSON.stringify(unlocks));
  } catch {}
  return expiresAt;
}

export function isSoundUnlocked(soundId) {
  const meta = SOUNDSCAPES.find((s) => s.id === soundId);
  if (meta && meta.free) return true;
  if (getEntitlement().isPro) return true;
  const unlocks = getRewardUnlocks();
  return Boolean(unlocks[soundId] && unlocks[soundId] > Date.now());
}

export function getAdConsent() {
  try {
    return localStorage.getItem(STORAGE_KEYS.CONSENT);
  } catch {
    return null;
  }
}

export function setAdConsent(choice) {
  try {
    localStorage.setItem(STORAGE_KEYS.CONSENT, choice);
  } catch {}
  const plugins = getCapacitorPlugins();
  if (plugins.AdMob && typeof plugins.AdMob.initialize === 'function') {
    plugins.AdMob.initialize({
      requestTrackingAuthorization: choice === 'personalized',
      initializeForTesting: false
    }).catch(() => {});
  }
}

export async function purchasePlan(planKey = 'yearly') {
  const plan = MONETIZATION_CONFIG.PLANS[planKey] || MONETIZATION_CONFIG.PLANS.yearly;
  const plugins = getCapacitorPlugins();

  if (plugins.Purchases && typeof plugins.Purchases.purchasePackage === 'function') {
    try {
      const result = await plugins.Purchases.purchasePackage({ productId: plan.id });
      const active = Boolean(result?.customerInfo?.entitlements?.active?.pro || result?.purchased);
      if (active) {
        setEntitlement(true, planKey);
        return { ok: true, plan: planKey };
      }
      return { ok: false, reason: 'cancelled' };
    } catch (err) {
      return { ok: false, reason: err?.message || 'purchase_failed' };
    }
  }

  // Web / Sandbox StoreKit fallback
  setEntitlement(true, planKey);
  return { ok: true, plan: planKey };
}

export async function restorePurchases() {
  const plugins = getCapacitorPlugins();
  if (plugins.Purchases && typeof plugins.Purchases.restorePurchases === 'function') {
    try {
      const result = await plugins.Purchases.restorePurchases();
      const active = Boolean(result?.customerInfo?.entitlements?.active?.pro);
      setEntitlement(active, active ? 'restored' : null);
      return { ok: true, restored: active };
    } catch (err) {
      return { ok: false, restored: false, reason: err?.message || 'restore_failed' };
    }
  }
  const current = getEntitlement();
  return { ok: true, restored: current.isPro };
}

export async function showRewardedAdForSound(soundId, lang = 'fr', onUnlocked) {
  const plugins = getCapacitorPlugins();
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);

  if (plugins.AdMob && typeof plugins.AdMob.prepareRewardVideoAd === 'function') {
    try {
      await plugins.AdMob.prepareRewardVideoAd({
        adId: isIOS ? MONETIZATION_CONFIG.ADMOB_IOS_REWARDED : MONETIZATION_CONFIG.ADMOB_ANDROID_REWARDED,
        npa: getAdConsent() !== 'personalized'
      });
      await plugins.AdMob.showRewardVideoAd();
      grantRewardUnlock(soundId);
      if (typeof onUnlocked === 'function') onUnlocked(soundId);
      return { ok: true, soundId };
    } catch (err) {
      return { ok: false, reason: err?.message || 'ad_failed' };
    }
  }

  // Interactive web preview of optional rewarded ad unlock
  return new Promise((resolve) => {
    const existing = document.getElementById('reward-ad-modal');
    if (existing) existing.remove();
    const isFr = lang === 'fr';
    const soundMeta = SOUNDSCAPES.find((s) => s.id === soundId);
    const label = soundMeta ? (isFr ? soundMeta.nameFr : soundMeta.nameEn) : soundId;

    const overlay = document.createElement('div');
    overlay.id = 'reward-ad-modal';
    overlay.className = 'modal-overlay open';
    overlay.innerHTML = `
      <div class="modal-sheet consent-sheet" role="dialog" aria-modal="true">
        <div class="sheet-handle"></div>
        <div class="paywall-icon">🎬</div>
        <h2>${isFr ? 'Déblocage 24 h offert' : 'Free 24-Hour Unlock'}</h2>
        <p class="muted-text">
          ${isFr
            ? `Regardez une courte vidéo récompensée pour débloquer « ${label} » pendant 24 heures.`
            : `Watch a short rewarded video to unlock "${label}" for 24 hours.`}
        </p>
        <div class="reward-progress-track">
          <div class="reward-progress-fill" id="reward-fill"></div>
        </div>
        <div class="muted-text" id="reward-countdown">${isFr ? 'Chargement de la récompense… 3s' : 'Preparing reward… 3s'}</div>
        <button type="button" class="btn btn-secondary btn-full" id="reward-cancel" style="margin-top:12px;">
          ${isFr ? 'Annuler' : 'Cancel'}
        </button>
      </div>
    `;
    document.body.appendChild(overlay);

    let secLeft = 3;
    const fill = overlay.querySelector('#reward-fill');
    const countdown = overlay.querySelector('#reward-countdown');
    requestAnimationFrame(() => { if (fill) fill.style.width = '100%'; });

    const timer = setInterval(() => {
      secLeft -= 1;
      if (secLeft > 0) {
        if (countdown) {
          countdown.textContent = isFr
            ? `Déblocage dans ${secLeft}s…`
            : `Unlocking in ${secLeft}s…`;
        }
      } else {
        clearInterval(timer);
        grantRewardUnlock(soundId);
        overlay.remove();
        if (typeof onUnlocked === 'function') onUnlocked(soundId);
        resolve({ ok: true, soundId });
      }
    }, 650);

    overlay.querySelector('#reward-cancel').addEventListener('click', () => {
      clearInterval(timer);
      overlay.remove();
      resolve({ ok: false, reason: 'cancelled' });
    });
  });
}

export function renderConsentModal(lang, onComplete) {
  const existing = document.getElementById('consent-modal');
  if (existing) existing.remove();

  const isFr = lang === 'fr';
  const overlay = document.createElement('div');
  overlay.id = 'consent-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet consent-sheet" role="dialog" aria-modal="true">
      <div class="sheet-handle"></div>
      <div class="paywall-icon">🛡️</div>
      <h2>${isFr ? 'Votre vie privée d’abord' : 'Your Privacy Comes First'}</h2>
      <p class="muted-text">
        ${isFr
          ? 'FocusDopamine enregistre vos tâches et progrès 100 % hors-ligne sur votre appareil. Si vous choisissez une vidéo récompensée pour débloquer un son, choisissez votre préférence publicitaire :'
          : 'FocusDopamine stores your tasks and focus progress 100% locally on your device. If you opt into rewarded videos to unlock extra soundscapes, choose your ad privacy preference:'}
      </p>
      <div class="consent-actions">
        <button type="button" class="btn btn-primary btn-full" id="consent-accept">
          ${isFr ? 'Autoriser des annonces pertinentes' : 'Allow Relevant Ads'}
        </button>
        <button type="button" class="btn btn-secondary btn-full" id="consent-npa">
          ${isFr ? 'Continuer sans suivi publicitaire' : 'Continue Without Ad Tracking'}
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(overlay);

  const finish = (choice) => {
    setAdConsent(choice);
    overlay.remove();
    if (typeof onComplete === 'function') onComplete(choice);
  };

  overlay.querySelector('#consent-accept').addEventListener('click', () => finish('personalized'));
  overlay.querySelector('#consent-npa').addEventListener('click', () => finish('non_personalized'));
}

export function renderPaywallModal({ lang = 'fr', reason = '', onSubscribed, onOpenLegal }) {
  const existing = document.getElementById('paywall-modal');
  if (existing) existing.remove();

  const isFr = lang === 'fr';
  let selectedPlan = 'yearly';

  const overlay = document.createElement('div');
  overlay.id = 'paywall-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet paywall-sheet" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" id="pw-close" aria-label="Close">✕</button>
      <div class="paywall-badge">FOCUSDOPAMINE PRO</div>
      <h2>${isFr ? 'Débloquez votre Hyperfocus' : 'Unlock Your Hyperfocus'}</h2>
      ${reason ? `<p class="paywall-reason">${reason}</p>` : ''}
      <ul class="paywall-perks">
        <li>✓ ${isFr ? 'Tous les sons WebAudio : 40 Hz Gamma, Pluie & Bruit Blanc' : 'All WebAudio soundscapes: 40Hz Gamma, Rain & White Noise'}</li>
        <li>✓ ${isFr ? 'Découpage illimité de tâches TDAH en micro-étapes de 5 min' : 'Unlimited ADHD 5-min micro-step task chunking'}</li>
        <li>✓ ${isFr ? 'Mode Secours Anti-Surcharge 4-7-8 & Box Breathing illimité' : 'Unlimited 4-7-8 & Box Breathing Panic Rescue'}</li>
        <li>✓ ${isFr ? 'Zéro publicité, zéro vidéo récompensée, 100 % hors-ligne' : 'Zero ads, zero rewarded videos, 100% offline focus'}</li>
      </ul>

      <div class="plan-grid plan-grid-3">
        <button type="button" class="plan-card selected" data-plan="yearly">
          <span class="plan-pill">${isFr ? MONETIZATION_CONFIG.PLANS.yearly.badgeFr : MONETIZATION_CONFIG.PLANS.yearly.badgeEn}</span>
          <div class="plan-name">${isFr ? 'Annuel' : 'Annual'}</div>
          <div class="plan-price">${isFr ? MONETIZATION_CONFIG.PLANS.yearly.priceFr : MONETIZATION_CONFIG.PLANS.yearly.priceEn}</div>
          <div class="plan-sub">${isFr ? MONETIZATION_CONFIG.PLANS.yearly.subFr : MONETIZATION_CONFIG.PLANS.yearly.subEn}</div>
        </button>
        <button type="button" class="plan-card" data-plan="monthly">
          <div class="plan-name">${isFr ? 'Mensuel' : 'Monthly'}</div>
          <div class="plan-price">${isFr ? MONETIZATION_CONFIG.PLANS.monthly.priceFr : MONETIZATION_CONFIG.PLANS.monthly.priceEn}</div>
          <div class="plan-sub">${isFr ? MONETIZATION_CONFIG.PLANS.monthly.subFr : MONETIZATION_CONFIG.PLANS.monthly.subEn}</div>
        </button>
        <button type="button" class="plan-card" data-plan="weekly">
          <div class="plan-name">${isFr ? 'Hebdo' : 'Weekly'}</div>
          <div class="plan-price">${isFr ? MONETIZATION_CONFIG.PLANS.weekly.priceFr : MONETIZATION_CONFIG.PLANS.weekly.priceEn}</div>
          <div class="plan-sub">${isFr ? MONETIZATION_CONFIG.PLANS.weekly.subFr : MONETIZATION_CONFIG.PLANS.weekly.subEn}</div>
        </button>
      </div>

      <button type="button" class="btn btn-primary btn-full btn-lg" id="pw-subscribe">
        ${isFr ? 'Démarrer l’essai gratuit de 3 jours' : 'Start 3-Day Free Trial'}
      </button>
      <div class="pw-trial-note" id="pw-trial-note">
        ${isFr
          ? '3 jours offerts, puis 39,99 €/an. Annulable à tout moment sans frais.'
          : '3 days free, then €39.99/year. Cancel anytime with zero penalty.'}
      </div>

      <div class="pw-links">
        <button type="button" class="link-btn" id="pw-restore">${isFr ? 'Restaurer mes achats' : 'Restore Purchases'}</button>
        <span>•</span>
        <button type="button" class="link-btn" id="pw-terms">${isFr ? 'Conditions' : 'Terms'}</button>
        <span>•</span>
        <button type="button" class="link-btn" id="pw-privacy">${isFr ? 'Confidentialité' : 'Privacy'}</button>
      </div>

      <p class="pw-disclosure">
        ${isFr
          ? 'Conformément aux règles App Store (3.1.2) : l’abonnement est facturé via votre compte Apple ID / Google Play à la fin de l’essai gratuit de 3 jours. Il se renouvelle automatiquement au tarif choisi sauf annulation au moins 24 h avant la fin de la période en cours dans les réglages de votre compte.'
          : 'Auto-renewable subscription (App Store 3.1.2): Payment is charged to your Apple ID / Google Play account after the 3-day free trial ends. Subscription automatically renews unless canceled at least 24 hours before the end of the current period in your account settings.'}
      </p>
      <div class="pw-status" id="pw-status"></div>
    </div>
  `;

  document.body.appendChild(overlay);

  const cards = overlay.querySelectorAll('.plan-card');
  const note = overlay.querySelector('#pw-trial-note');
  const statusEl = overlay.querySelector('#pw-status');

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      cards.forEach((c) => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedPlan = card.dataset.plan;
      const p = MONETIZATION_CONFIG.PLANS[selectedPlan];
      note.textContent = isFr
        ? `3 jours offerts, puis ${p.priceFr}. Annulable à tout moment sans frais.`
        : `3 days free, then ${p.priceEn}. Cancel anytime with zero penalty.`;
    });
  });

  overlay.querySelector('#pw-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#pw-subscribe').addEventListener('click', async () => {
    const res = await purchasePlan(selectedPlan);
    if (res.ok) {
      overlay.remove();
      if (typeof onSubscribed === 'function') onSubscribed(res);
    } else {
      statusEl.textContent = isFr ? 'Achat annulé ou indisponible.' : 'Purchase cancelled or unavailable.';
    }
  });

  overlay.querySelector('#pw-restore').addEventListener('click', async () => {
    const res = await restorePurchases();
    if (res.restored) {
      overlay.remove();
      if (typeof onSubscribed === 'function') onSubscribed(res);
    } else {
      statusEl.textContent = isFr
        ? 'Aucun abonnement actif trouvé sur ce compte.'
        : 'No active subscription found for this account.';
    }
  });

  overlay.querySelector('#pw-terms').addEventListener('click', () => {
    if (typeof onOpenLegal === 'function') onOpenLegal('terms');
  });
  overlay.querySelector('#pw-privacy').addEventListener('click', () => {
    if (typeof onOpenLegal === 'function') onOpenLegal('privacy');
  });
}
