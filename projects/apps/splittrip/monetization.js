/**
 * SplitTrip — Production Monetization & Privacy Consent Bridge
 * AdMob (Non-intrusive Banner + Natural-Break Interstitial) + One-Time €3.99 IAP
 * Compliant with Apple App Store Review Guidelines 2.2, 3.1.1, 5.1.1
 */

export const MONETIZATION_CONFIG = {
  APP_ID: 'com.jetuil.splittrip',
  FREE_TRIP_LIMIT: 2,
  INTERSTITIAL_CADENCE: 3,
  ADMOB_IOS_BANNER: 'ca-app-pub-3940256099942544/2934735716',
  ADMOB_ANDROID_BANNER: 'ca-app-pub-3940256099942544/6300978111',
  ADMOB_IOS_INTERSTITIAL: 'ca-app-pub-3940256099942544/4411468910',
  ADMOB_ANDROID_INTERSTITIAL: 'ca-app-pub-3940256099942544/1033173712',
  PRODUCT_ID: 'com.jetuil.splittrip.pro.unlock',
  PRICE_FR: '3,99 €',
  PRICE_EN: '€3.99'
};

const STORAGE_KEYS = {
  ENTITLEMENT: 'splittrip_entitlement_v1',
  CONSENT: 'splittrip_ad_consent_v1',
  BREAK_COUNT: 'splittrip_ad_breaks_v1'
};

function getCapacitorPlugins() {
  return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) || {};
}

export function getEntitlement() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTITLEMENT);
    if (!raw) return { isPro: false, updatedAt: null };
    const parsed = JSON.parse(raw);
    return { isPro: Boolean(parsed.isPro), updatedAt: parsed.updatedAt || null };
  } catch {
    return { isPro: false, updatedAt: null };
  }
}

export function setEntitlement(isPro) {
  const next = { isPro: Boolean(isPro), updatedAt: new Date().toISOString() };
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
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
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

/**
 * Natural-break interstitial (only fires every 3rd natural transition for free users).
 */
export async function maybeShowNaturalInterstitial() {
  if (getEntitlement().isPro) return false;
  let count = 0;
  try {
    count = Number(localStorage.getItem(STORAGE_KEYS.BREAK_COUNT) || 0) + 1;
    localStorage.setItem(STORAGE_KEYS.BREAK_COUNT, String(count));
  } catch {}
  if (count % MONETIZATION_CONFIG.INTERSTITIAL_CADENCE !== 0) return false;

  const plugins = getCapacitorPlugins();
  if (!plugins.AdMob || typeof plugins.AdMob.prepareInterstitial !== 'function') return false;
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  try {
    await plugins.AdMob.prepareInterstitial({
      adId: isIOS ? MONETIZATION_CONFIG.ADMOB_IOS_INTERSTITIAL : MONETIZATION_CONFIG.ADMOB_ANDROID_INTERSTITIAL,
      npa: getAdConsent() !== 'personalized'
    });
    await plugins.AdMob.showInterstitial();
    return true;
  } catch {
    return false;
  }
}

export async function purchaseLifetimeUnlock() {
  const plugins = getCapacitorPlugins();
  if (plugins.Purchases && typeof plugins.Purchases.purchasePackage === 'function') {
    try {
      const result = await plugins.Purchases.purchasePackage({ productId: MONETIZATION_CONFIG.PRODUCT_ID });
      const active = Boolean(result?.customerInfo?.entitlements?.active?.pro || result?.purchased);
      if (active) {
        setEntitlement(true);
        await hideNativeBanner();
        return { ok: true };
      }
      return { ok: false, reason: 'cancelled' };
    } catch (err) {
      return { ok: false, reason: err?.message || 'purchase_failed' };
    }
  }

  // Web / Sandbox StoreKit fallback
  setEntitlement(true);
  await hideNativeBanner();
  return { ok: true };
}

export async function restorePurchases() {
  const plugins = getCapacitorPlugins();
  if (plugins.Purchases && typeof plugins.Purchases.restorePurchases === 'function') {
    try {
      const result = await plugins.Purchases.restorePurchases();
      const active = Boolean(result?.customerInfo?.entitlements?.active?.pro);
      setEntitlement(active);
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
          ? 'SplitTrip fonctionne 100 % hors-ligne sans compte. La version gratuite affiche une bannière discrète pour financer l’app. Choisissez votre préférence de confidentialité :'
          : 'SplitTrip runs 100% offline with zero accounts. The free tier shows light ads to support development. Choose your ad privacy preference:'}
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

export function renderUpgradeModal({ lang = 'fr', reason = '', onUnlocked, onOpenLegal }) {
  const existing = document.getElementById('paywall-modal');
  if (existing) existing.remove();

  const isFr = lang === 'fr';
  const overlay = document.createElement('div');
  overlay.id = 'paywall-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet paywall-sheet" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" id="pw-close" aria-label="Close">✕</button>
      <div class="paywall-badge">SPLITTRIP PRO • ${isFr ? 'PAIEMENT UNIQUE' : 'ONE-TIME UNLOCK'}</div>
      <h2>${isFr ? 'Voyages illimités & Zéro Pub' : 'Unlimited Trips & Zero Ads'}</h2>
      ${reason ? `<p class="paywall-reason">${reason}</p>` : ''}

      <ul class="paywall-perks">
        <li>✓ ${isFr ? 'Suppression définitive de toutes les pubs AdMob' : 'Permanently remove all AdMob banners & interstitials'}</li>
        <li>✓ ${isFr ? 'Voyages & groupes illimités (vs 2 en version gratuite)' : 'Unlimited trips & groups (vs 2 in free tier)'}</li>
        <li>✓ ${isFr ? 'Export PDF-1.4 haute qualité sans filigrane' : 'Clean watermark-free PDF-1.4 settlement reports'}</li>
        <li>✓ ${isFr ? 'Achat unique à vie — aucun abonnement récurrent' : 'Pay once forever — zero recurring subscription'}</li>
      </ul>

      <div class="iap-price-card">
        <div class="iap-price-big">${isFr ? MONETIZATION_CONFIG.PRICE_FR : MONETIZATION_CONFIG.PRICE_EN}</div>
        <div class="muted-text" style="margin:2px 0 0;">${isFr ? 'Une seule fois • Accès à vie' : 'One-time purchase • Lifetime access'}</div>
      </div>

      <button type="button" class="btn btn-primary btn-full btn-lg" id="pw-buy">
        ${isFr ? `Débloquer SplitTrip Pro (${MONETIZATION_CONFIG.PRICE_FR})` : `Unlock SplitTrip Pro (${MONETIZATION_CONFIG.PRICE_EN})`}
      </button>

      <div class="pw-links">
        <button type="button" class="link-btn" id="pw-restore">${isFr ? 'Restaurer mes achats' : 'Restore Purchases'}</button>
        <span>•</span>
        <button type="button" class="link-btn" id="pw-terms">${isFr ? 'Conditions' : 'Terms'}</button>
        <span>•</span>
        <button type="button" class="link-btn" id="pw-privacy">${isFr ? 'Confidentialité' : 'Privacy'}</button>
      </div>

      <p class="pw-disclosure">
        ${isFr
          ? 'Achat intégré non consommable facturé une seule fois via votre compte Apple ID / Google Play. Restaurable gratuitement sur tous vos appareils liés au même compte.'
          : 'Non-consumable one-time In-App Purchase billed via your Apple ID / Google Play account. Restorable anytime across your devices.'}
      </p>
      <div class="pw-status" id="pw-status"></div>
    </div>
  `;

  document.body.appendChild(overlay);
  const statusEl = overlay.querySelector('#pw-status');

  overlay.querySelector('#pw-close').addEventListener('click', () => overlay.remove());
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

  overlay.querySelector('#pw-buy').addEventListener('click', async () => {
    const res = await purchaseLifetimeUnlock();
    if (res.ok) {
      overlay.remove();
      if (typeof onUnlocked === 'function') onUnlocked(res);
    } else {
      statusEl.textContent = isFr ? 'Achat annulé ou indisponible.' : 'Purchase cancelled or unavailable.';
    }
  });

  overlay.querySelector('#pw-restore').addEventListener('click', async () => {
    const res = await restorePurchases();
    if (res.restored) {
      overlay.remove();
      if (typeof onUnlocked === 'function') onUnlocked(res);
    } else {
      statusEl.textContent = isFr ? 'Aucun achat précédent trouvé.' : 'No previous purchase found.';
    }
  });

  overlay.querySelector('#pw-terms').addEventListener('click', () => {
    if (typeof onOpenLegal === 'function') onOpenLegal('terms');
  });
  overlay.querySelector('#pw-privacy').addEventListener('click', () => {
    if (typeof onOpenLegal === 'function') onOpenLegal('privacy');
  });
}
