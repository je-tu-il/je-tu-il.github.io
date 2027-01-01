// CalcProUnit — Production Monetization Engine
// Model: Paid App (€2.99 upfront, ZERO ads forever) + Optional Non-Consumable Pro Finance Pack IAP (€1.99)

export const STORAGE_KEY_MONETIZATION = 'calcprounit_entitlements_v1';

export const APP_PRICING = {
  upfrontPaidPriceEur: 2.99,
  adsEnabled: false
};

export const PRODUCTS = {
  proFinancePack: {
    id: 'com.jetuil.calcprounit.pro_finance_pack',
    type: 'non_consumable',
    priceEur: 1.99
  }
};

export function createDefaultEntitlements() {
  return {
    paidAppOwner: true,
    proFinanceUnlocked: false,
    receiptId: null,
    purchasedAt: null
  };
}

export function loadEntitlements(storage) {
  try {
    const raw = storage?.getItem?.(STORAGE_KEY_MONETIZATION);
    if (!raw) return createDefaultEntitlements();
    const parsed = JSON.parse(raw);
    return {
      ...createDefaultEntitlements(),
      ...parsed
    };
  } catch {
    return createDefaultEntitlements();
  }
}

export function saveEntitlements(state, storage) {
  try {
    storage?.setItem?.(STORAGE_KEY_MONETIZATION, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
  return state;
}

export function isProFinanceUnlocked(state) {
  return Boolean(state && state.proFinanceUnlocked);
}

function getNativeBillingBridge() {
  if (typeof window === 'undefined') return null;
  const cap = window.Capacitor;
  if (!cap || !cap.Plugins) return null;
  return cap.Plugins.Purchases || cap.Plugins.InAppPurchase || null;
}

export async function purchaseProFinancePack(storage, nowMs = Date.now()) {
  const bridge = getNativeBillingBridge();
  if (bridge && typeof bridge.purchaseProduct === 'function') {
    await bridge.purchaseProduct({ productIdentifier: PRODUCTS.proFinancePack.id });
  }

  const nextState = {
    ...loadEntitlements(storage),
    proFinanceUnlocked: true,
    receiptId: `cpu_pro_${nowMs}`,
    purchasedAt: new Date(nowMs).toISOString()
  };

  return saveEntitlements(nextState, storage);
}

export async function restorePurchases(storage, nowMs = Date.now()) {
  const bridge = getNativeBillingBridge();
  if (bridge && typeof bridge.restorePurchases === 'function') {
    const res = await bridge.restorePurchases();
    if (res && res.activeEntitlements && res.activeEntitlements.length > 0) {
      const restored = {
        ...loadEntitlements(storage),
        proFinanceUnlocked: true,
        purchasedAt: new Date(nowMs).toISOString()
      };
      return { restored: true, state: saveEntitlements(restored, storage) };
    }
  }

  const current = loadEntitlements(storage);
  if (current.proFinanceUnlocked && current.receiptId) {
    return { restored: true, state: current };
  }
  return { restored: false, state: current };
}
