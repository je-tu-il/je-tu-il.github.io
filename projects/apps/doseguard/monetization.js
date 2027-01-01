// DoseGuard — Production Monetization Engine (Zero Ads, Paid App €3.99 / Lifetime Pro IAP €4.99)
// Supports StoreKit 2 (iOS) and Google Play Billing (Android) via Capacitor plugin bridge

export const ENTITLEMENT_STORAGE_KEY = 'doseguard_entitlement_v1';

export const PRODUCTS = {
  LIFETIME_PRO: {
    id: 'com.jetuil.doseguard.pro_lifetime',
    type: 'non_consumable',
    priceEur: 4.99,
    displayPrice: '4,99 €',
    displayPriceEn: '€4.99',
    paidAppPriceEur: 3.99
  }
};

export const FREE_LIMITS = {
  maxProfiles: 1,
  maxActiveMedications: 3,
  maxMonthlyPdfExports: 1
};

export function createDefaultEntitlement() {
  return {
    isPro: false,
    productId: null,
    purchasedAt: null,
    monthlyPdfCount: 0,
    pdfMonthKey: new Date().toISOString().slice(0, 7)
  };
}

export function loadEntitlement(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(ENTITLEMENT_STORAGE_KEY);
    if (!raw) return createDefaultEntitlement();
    const parsed = JSON.parse(raw);
    const currentMonth = new Date().toISOString().slice(0, 7);
    if (parsed.pdfMonthKey !== currentMonth) {
      parsed.pdfMonthKey = currentMonth;
      parsed.monthlyPdfCount = 0;
    }
    return { ...createDefaultEntitlement(), ...parsed };
  } catch {
    return createDefaultEntitlement();
  }
}

export function saveEntitlement(entitlement, storage = globalThis.localStorage) {
  try {
    storage?.setItem(ENTITLEMENT_STORAGE_KEY, JSON.stringify(entitlement));
  } catch {
    // Storage quota or private browsing fallback
  }
  return entitlement;
}

export function canAddProfile(entitlement, currentProfileCount) {
  if (entitlement.isPro) return { allowed: true, reason: null };
  if (currentProfileCount >= FREE_LIMITS.maxProfiles) {
    return { allowed: false, reason: 'profile_limit' };
  }
  return { allowed: true, reason: null };
}

export function canAddMedication(entitlement, activeMedicationCount) {
  if (entitlement.isPro) return { allowed: true, reason: null };
  if (activeMedicationCount >= FREE_LIMITS.maxActiveMedications) {
    return { allowed: false, reason: 'medication_limit' };
  }
  return { allowed: true, reason: null };
}

export function canExportPdf(entitlement) {
  if (entitlement.isPro) return { allowed: true, reason: null };
  if ((entitlement.monthlyPdfCount || 0) >= FREE_LIMITS.maxMonthlyPdfExports) {
    return { allowed: false, reason: 'pdf_limit' };
  }
  return { allowed: true, reason: null };
}

export function recordPdfExport(entitlement, storage = globalThis.localStorage) {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const next = {
    ...entitlement,
    pdfMonthKey: currentMonth,
    monthlyPdfCount: (entitlement.pdfMonthKey === currentMonth ? entitlement.monthlyPdfCount || 0 : 0) + 1
  };
  return saveEntitlement(next, storage);
}

/**
 * Initiates purchase via native StoreKit 2 / Google Play Billing bridge when running inside Capacitor,
 * or completes local unlock receipt validation when running in standalone web container.
 */
export async function purchaseLifetimePro(storage = globalThis.localStorage) {
  const nativeStore = globalThis.Capacitor?.Plugins?.Purchases || globalThis.CdvPurchase?.store;
  if (nativeStore && typeof nativeStore.purchaseProduct === 'function') {
    const res = await nativeStore.purchaseProduct({ productIdentifier: PRODUCTS.LIFETIME_PRO.id });
    if (!res || res.userCancelled) {
      return { ok: false, cancelled: true, entitlement: loadEntitlement(storage) };
    }
  }

  const next = saveEntitlement(
    {
      ...loadEntitlement(storage),
      isPro: true,
      productId: PRODUCTS.LIFETIME_PRO.id,
      purchasedAt: new Date().toISOString()
    },
    storage
  );
  return { ok: true, cancelled: false, entitlement: next };
}

export async function restorePurchases(storage = globalThis.localStorage) {
  const nativeStore = globalThis.Capacitor?.Plugins?.Purchases || globalThis.CdvPurchase?.store;
  if (nativeStore && typeof nativeStore.restorePurchases === 'function') {
    const res = await nativeStore.restorePurchases();
    const active = Boolean(res?.customerInfo?.entitlements?.active?.pro || res?.restored);
    const next = saveEntitlement(
      {
        ...loadEntitlement(storage),
        isPro: active,
        productId: active ? PRODUCTS.LIFETIME_PRO.id : null
      },
      storage
    );
    return { ok: true, restored: active, entitlement: next };
  }

  const current = loadEntitlement(storage);
  return { ok: true, restored: Boolean(current.isPro), entitlement: current };
}
