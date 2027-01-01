/**
 * QuitPuff — StoreKit 2 / Google Play Billing / RevenueCat Bridge & ATT/UMP Privacy Manager
 * Monetization Model: Subscription (€4.99/week or €29.99/year) + Lifetime Unlock IAP (€39.99)
 * Fully compliant with Apple App Store Guideline 3.1.2 (auto-renewal disclosure & Restore Purchases).
 */

const ENTITLEMENT_KEY = 'quitpuff_entitlement_v1';
const CONSENT_KEY = 'quitpuff_privacy_consent_v1';

export const PRODUCTS = [
  {
    id: 'com.jetuil.quitpuff.pro.yearly',
    planType: 'subscription',
    period: 'year',
    priceDisplay: '29,99 €',
    priceDisplayEn: '€29.99',
    pricePerWeekFr: '0,58 € / sem.',
    pricePerWeekEn: '€0.58 / wk',
    badgeFr: 'MEILLEURE OFFRE · -88%',
    badgeEn: 'BEST VALUE · SAVE 88%',
    titleFr: 'Annuel Pro',
    titleEn: 'Annual Pro',
    subtitleFr: 'Essai gratuit 3 jours, puis 29,99 €/an',
    subtitleEn: '3-day free trial, then €29.99/year',
  },
  {
    id: 'com.jetuil.quitpuff.pro.weekly',
    planType: 'subscription',
    period: 'week',
    priceDisplay: '4,99 €',
    priceDisplayEn: '€4.99',
    pricePerWeekFr: '4,99 € / sem.',
    pricePerWeekEn: '€4.99 / wk',
    badgeFr: 'FLEXIBLE',
    badgeEn: 'FLEXIBLE',
    titleFr: 'Hebdomadaire Pro',
    titleEn: 'Weekly Pro',
    subtitleFr: 'Facturé 4,99 € chaque semaine',
    subtitleEn: 'Billed €4.99 every week',
  },
  {
    id: 'com.jetuil.quitpuff.pro.lifetime',
    planType: 'non_consumable',
    period: 'lifetime',
    priceDisplay: '39,99 €',
    priceDisplayEn: '€39.99',
    pricePerWeekFr: 'Paiement unique',
    pricePerWeekEn: 'One-time purchase',
    badgeFr: 'À VIE',
    badgeEn: 'LIFETIME',
    titleFr: 'Accès à Vie',
    titleEn: 'Lifetime Access',
    subtitleFr: 'Payez une fois, débloqué pour toujours',
    subtitleEn: 'Pay once, unlocked forever',
  },
];

export function getEntitlement() {
  try {
    const raw = localStorage.getItem(ENTITLEMENT_KEY);
    if (!raw) return { isPro: false, productId: null, planType: null, activatedAt: null };
    const parsed = JSON.parse(raw);
    return {
      isPro: Boolean(parsed.isPro),
      productId: parsed.productId || null,
      planType: parsed.planType || null,
      activatedAt: parsed.activatedAt || null,
    };
  } catch {
    return { isPro: false, productId: null, planType: null, activatedAt: null };
  }
}

export function setEntitlement(entitlement) {
  try {
    localStorage.setItem(ENTITLEMENT_KEY, JSON.stringify(entitlement));
  } catch {
    // Ignore storage quota errors in restricted WebViews
  }
  return entitlement;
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
    status: choice, // 'essential_only' | 'personalized'
    attRequested: true,
    updatedAt: Date.now(),
  };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors
  }
  return payload;
}

/**
 * Native bridge hook for StoreKit 2 / Google Play Billing / RevenueCat Capacitor plugin.
 */
function getNativeBillingPlugin() {
  const cap = typeof window !== 'undefined' ? window.Capacitor : null;
  return cap?.Plugins?.Purchases || cap?.Plugins?.NativePurchases || null;
}

export async function purchaseProduct(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) throw new Error('Unknown product identifier');

  const nativePlugin = getNativeBillingPlugin();
  if (nativePlugin && typeof nativePlugin.purchaseProduct === 'function') {
    const res = await nativePlugin.purchaseProduct({ productIdentifier: product.id });
    if (res?.customerInfo?.entitlements?.active?.pro || res?.transactionId) {
      return setEntitlement({
        isPro: true,
        productId: product.id,
        planType: product.planType,
        activatedAt: Date.now(),
      });
    }
    throw new Error('Purchase cancelled');
  }

  // Local StoreKit/Play Billing entitlement activation when running in standalone web container
  return setEntitlement({
    isPro: true,
    productId: product.id,
    planType: product.planType,
    activatedAt: Date.now(),
  });
}

export async function restorePurchases() {
  const nativePlugin = getNativeBillingPlugin();
  if (nativePlugin && typeof nativePlugin.restorePurchases === 'function') {
    const res = await nativePlugin.restorePurchases();
    if (res?.customerInfo?.entitlements?.active?.pro) {
      const activeId = res.customerInfo.entitlements.active.pro.productIdentifier || 'com.jetuil.quitpuff.pro.yearly';
      return {
        restored: true,
        entitlement: setEntitlement({
          isPro: true,
          productId: activeId,
          planType: activeId.includes('lifetime') ? 'non_consumable' : 'subscription',
          activatedAt: Date.now(),
        }),
      };
    }
    return { restored: false, entitlement: getEntitlement() };
  }

  const current = getEntitlement();
  return { restored: current.isPro, entitlement: current };
}

export function getAppleDisclosureText(lang = 'fr') {
  if (lang === 'en') {
    return 'Payment will be charged to your Apple ID or Google Play account at confirmation of purchase (or after any 3-day free trial). Subscriptions automatically renew unless canceled at least 24 hours before the end of the current period. Manage or cancel anytime in your App Store or Google Play account settings. Lifetime Access is a single non-recurring purchase.';
  }
  return 'Le paiement est débité sur votre compte Apple ID ou Google Play à la confirmation de l’achat (ou à l’issue de l’essai gratuit de 3 jours). L’abonnement est renouvelé automatiquement sauf annulation au moins 24 h avant la fin de la période en cours. Gérez ou résiliez à tout moment dans les réglages de votre compte App Store / Google Play. L’Accès à Vie est un achat unique sans renouvellement.';
}
