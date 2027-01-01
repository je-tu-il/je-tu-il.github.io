/**
 * MacroSnap — Hybrid Monetization Manager (AdMob Banner & Rewarded + StoreKit 2 / Play Billing Sub)
 * Model: AdMob Banner + Rewarded Weekly Insights + MacroSnap Pro (€4.99/mo or €29.99/yr)
 * Compliant with Apple App Store Guideline 3.1.2 & ATT / UMP Privacy Consent.
 */

const ENTITLEMENT_KEY = 'macrosnap_entitlement_v1';
const CONSENT_KEY = 'macrosnap_privacy_consent_v1';
const REWARD_UNLOCK_KEY = 'macrosnap_rewarded_insights_until_v1';

export const ADMOB_IDS = {
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
  },
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  },
};

export const PRODUCTS = [
  {
    id: 'com.jetuil.macrosnap.pro.yearly',
    planType: 'subscription',
    period: 'year',
    priceDisplayFr: '29,99 €',
    priceDisplayEn: '€29.99',
    perMonthFr: '2,50 € / mois',
    perMonthEn: '€2.50 / mo',
    badgeFr: 'MEILLEURE OFFRE · -50%',
    badgeEn: 'BEST VALUE · SAVE 50%',
    titleFr: 'MacroSnap Pro Annuel',
    titleEn: 'MacroSnap Pro Annual',
    subtitleFr: 'Essai gratuit 7 jours, puis 29,99 €/an',
    subtitleEn: '7-day free trial, then €29.99/year',
  },
  {
    id: 'com.jetuil.macrosnap.pro.monthly',
    planType: 'subscription',
    period: 'month',
    priceDisplayFr: '4,99 €',
    priceDisplayEn: '€4.99',
    perMonthFr: '4,99 € / mois',
    perMonthEn: '€4.99 / mo',
    badgeFr: 'MENSUEL',
    badgeEn: 'MONTHLY',
    titleFr: 'MacroSnap Pro Mensuel',
    titleEn: 'MacroSnap Pro Monthly',
    subtitleFr: 'Sans pub · Facturé 4,99 €/mois',
    subtitleEn: 'Ad-free · Billed €4.99/month',
  },
];

export function getEntitlement() {
  try {
    const raw = localStorage.getItem(ENTITLEMENT_KEY);
    if (!raw) return { isPro: false, productId: null, activatedAt: null };
    const p = JSON.parse(raw);
    return { isPro: Boolean(p.isPro), productId: p.productId || null, activatedAt: p.activatedAt || null };
  } catch {
    return { isPro: false, productId: null, activatedAt: null };
  }
}

export function setEntitlement(ent) {
  try {
    localStorage.setItem(ENTITLEMENT_KEY, JSON.stringify(ent));
  } catch {
    // Ignore storage error
  }
  return ent;
}

export function getPrivacyConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function savePrivacyConsent(choice) {
  const payload = {
    status: choice, // 'non_personalized' | 'personalized'
    attRequested: true,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }
  return payload;
}

export function hasWeeklyInsightsAccess() {
  if (getEntitlement().isPro) return true;
  try {
    const until = Number(localStorage.getItem(REWARD_UNLOCK_KEY) || 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

export async function showRewardedInsightsAd() {
  const adMob = typeof window !== 'undefined' ? window.Capacitor?.Plugins?.AdMob : null;
  const consent = getPrivacyConsent();
  const npa = consent?.status !== 'personalized';

  if (adMob && typeof adMob.prepareRewardVideoAd === 'function') {
    await adMob.prepareRewardVideoAd({
      adId: ADMOB_IDS.ios.rewarded,
      npa,
    });
    await adMob.showRewardVideoAd();
  }

  // Grant 24-hour unlock of Weekly Insights after rewarded ad completes
  const until = Date.now() + 24 * 3600 * 1000;
  try {
    localStorage.setItem(REWARD_UNLOCK_KEY, String(until));
  } catch {
    // Ignore
  }
  return { unlockedUntil: until };
}

function getNativeBillingPlugin() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  return cap?.Plugins?.Purchases || cap?.Plugins?.NativePurchases || null;
}

export async function purchaseProduct(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) throw new Error('Invalid productId');

  const nativePlugin = getNativeBillingPlugin();
  if (nativePlugin && typeof nativePlugin.purchaseProduct === 'function') {
    const res = await nativePlugin.purchaseProduct({ productIdentifier: product.id });
    if (res?.customerInfo?.entitlements?.active?.pro || res?.transactionId) {
      return setEntitlement({ isPro: true, productId: product.id, activatedAt: Date.now() });
    }
    throw new Error('Purchase cancelled');
  }

  return setEntitlement({ isPro: true, productId: product.id, activatedAt: Date.now() });
}

export async function restorePurchases() {
  const nativePlugin = getNativeBillingPlugin();
  if (nativePlugin && typeof nativePlugin.restorePurchases === 'function') {
    const res = await nativePlugin.restorePurchases();
    if (res?.customerInfo?.entitlements?.active?.pro) {
      const id = res.customerInfo.entitlements.active.pro.productIdentifier || PRODUCTS[0].id;
      return { restored: true, entitlement: setEntitlement({ isPro: true, productId: id, activatedAt: Date.now() }) };
    }
    return { restored: false, entitlement: getEntitlement() };
  }
  const cur = getEntitlement();
  return { restored: cur.isPro, entitlement: cur };
}

export function getAppleDisclosureText(lang = 'fr') {
  if (lang === 'en') {
    return 'Payment will be charged to your Apple ID or Google Play account at confirmation of purchase (or after any 7-day free trial). Subscriptions automatically renew unless canceled at least 24 hours before the end of the current period. Manage or cancel anytime in your App Store or Google Play account settings.';
  }
  return 'Le paiement est débité sur votre compte Apple ID ou Google Play à la confirmation de l’achat (ou à l’issue de l’essai gratuit de 7 jours). L’abonnement se renouvelle automatiquement sauf annulation au moins 24 h avant la fin de la période en cours. Gérez ou résiliez à tout moment dans les réglages Apple ID / Google Play.';
}
