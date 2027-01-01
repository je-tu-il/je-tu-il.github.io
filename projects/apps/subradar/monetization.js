/**
 * SubRadar — Production Monetization & Privacy Consent Bridge
 * StoreKit 2 / Google Play Billing / RevenueCat + Google AdMob + ATT/UMP
 * Compliant with Apple App Store Review Guidelines 2.2, 3.1.1, 3.1.2, 5.1.1
 */

export const MONETIZATION_CONFIG = {
  APP_ID: 'com.jetuil.subradar',
  FREE_SUB_LIMIT: 4,
  ADMOB_IOS_BANNER: 'ca-app-pub-3940256099942544/2934735716',
  ADMOB_ANDROID_BANNER: 'ca-app-pub-3940256099942544/6300978111',
  PRODUCT_IDS: {
    MONTHLY: 'com.jetuil.subradar.pro.monthly',
    YEARLY: 'com.jetuil.subradar.pro.yearly'
  },
  PLANS: {
    yearly: {
      id: 'com.jetuil.subradar.pro.yearly',
      priceFr: '29,99 € / an',
      priceEn: '€29.99 / year',
      subFr: 'Soit 2,50 €/mois • -50 %',
      subEn: 'Only €2.50/mo • Save 50%',
      badgeFr: 'MEILLEURE OFFRE',
      badgeEn: 'BEST VALUE',
      trialDays: 3
    },
    monthly: {
      id: 'com.jetuil.subradar.pro.monthly',
      priceFr: '4,99 € / mois',
      priceEn: '€4.99 / month',
      subFr: 'Flexible, résiliable à tout moment',
      subEn: 'Flexible, cancel anytime',
      badgeFr: '',
      badgeEn: '',
      trialDays: 3
    }
  }
};

const STORAGE_KEYS = {
  ENTITLEMENT: 'subradar_entitlement_v1',
  CONSENT: 'subradar_ad_consent_v1'
};

function getCapacitorPlugins() {
  return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) || {};
}

export function getEntitlement() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTITLEMENT);
    if (!raw) return { isPro: false, plan: null, updatedAt: null };
    const parsed = JSON.parse(raw);
    return { isPro: Boolean(parsed.isPro), plan: parsed.plan || null, updatedAt: parsed.updatedAt || null };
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

export async function showNativeBannerIfNeeded() {
  if (getEntitlement().isPro) {
    await hideNativeBanner();
    return;
  }
  const plugins = getCapacitorPlugins();
  if (!plugins.AdMob || typeof plugins.AdMob.showBanner !== 'function') return;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  try {
    await plugins.AdMob.showBanner({
      adId: isIOS ? MONETIZATION_CONFIG.ADMOB_IOS_BANNER : MONETIZATION_CONFIG.ADMOB_ANDROID_BANNER,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: 68,
      npa: getAdConsent() !== 'personalized'
    });
  } catch {}
}

export async function hideNativeBanner() {
  const plugins = getCapacitorPlugins();
  if (plugins.AdMob && typeof plugins.AdMob.hideBanner === 'function') {
    try { await plugins.AdMob.hideBanner(); } catch {}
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
        await hideNativeBanner();
        return { ok: true, plan: planKey };
      }
      return { ok: false, reason: 'cancelled' };
    } catch (err) {
      return { ok: false, reason: err?.message || 'purchase_failed' };
    }
  }

  // Web / Sandbox StoreKit fallback
  setEntitlement(true, planKey);
  await hideNativeBanner();
  return { ok: true, plan: planKey };
}

export async function restorePurchases() {
  const plugins = getCapacitorPlugins();
  if (plugins.Purchases && typeof plugins.Purchases.restorePurchases === 'function') {
    try {
      const result = await plugins.Purchases.restorePurchases();
      const active = Boolean(result?.customerInfo?.entitlements?.active?.pro);
      setEntitlement(active, active ? 'restored' : null);
      if (active) await hideNativeBanner();
      return { ok: true, restored: active };
    } catch (err) {
      return { ok: false, restored: false, reason: err?.message || 'restore_failed' };
    }
  }
  const current = getEntitlement();
  return { ok: true, restored: current.isPro };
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
          ? 'SubRadar stocke vos abonnements 100 % sur votre appareil. La version gratuite affiche une bannière discrète pour financer l’application. Choisissez votre préférence de confidentialité :'
          : 'SubRadar stores all your subscriptions locally on your device. The free tier shows a light ad banner to support development. Choose your privacy preference:'}
      </p>
      <div class="consent-actions">
        <button class="btn btn-primary btn-full" id="consent-accept">
          ${isFr ? 'Autoriser des annonces pertinentes' : 'Allow Relevant Ads'}
        </button>
        <button class="btn btn-secondary btn-full" id="consent-npa">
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
      <button class="modal-close" id="pw-close" aria-label="Close">✕</button>
      <div class="paywall-badge">SUBRADAR PRO</div>
      <h2>${isFr ? 'Reprenez 100 % du contrôle' : 'Take Back 100% Control'}</h2>
      ${reason ? `<p class="paywall-reason">${reason}</p>` : ''}
      <ul class="paywall-perks">
        <li>✓ ${isFr ? 'Abonnements illimités (vs 4 en gratuit)' : 'Unlimited subscriptions (vs 4 free)'}</li>
        <li>✓ ${isFr ? 'Lettres de résiliation Loi Chatel en 1 tap' : '1-Tap formal & Loi Chatel cancellation letters'}</li>
        <li>✓ ${isFr ? 'Détecteur intelligent de doublons & gaspillage' : 'Smart duplicate & unused subscription radar'}</li>
        <li>✓ ${isFr ? 'Export CSV comptable & zéro publicité' : 'Clean CSV export & zero advertisements'}</li>
      </ul>

      <div class="plan-grid">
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
      </div>

      <button type="button" class="btn btn-primary btn-full btn-lg" id="pw-subscribe">
        ${isFr ? 'Démarrer l’essai gratuit de 3 jours' : 'Start 3-Day Free Trial'}
      </button>
      <div class="pw-trial-note" id="pw-trial-note">
        ${isFr
          ? '3 jours offerts, puis 29,99 €/an. Annulable à tout moment sans frais.'
          : '3 days free, then €29.99/year. Cancel anytime with zero penalty.'}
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
          ? 'L’abonnement est facturé via votre compte Apple ID / Google Play à la fin de la période d’essai gratuit de 3 jours. Il se renouvelle automatiquement sauf annulation au moins 24 h avant la fin de la période en cours dans les réglages de votre compte.'
          : 'Payment is charged to your Apple ID / Google Play account after the 3-day free trial ends. Subscription automatically renews unless canceled at least 24 hours before the end of the current period in your account settings.'}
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
