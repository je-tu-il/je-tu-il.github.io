// CleanSwipe — Production Monetization Engine
// Subscriptions (€4.99/week or €24.99/year with 3-day free trial) + Rewarded AdMob Batch Unlock + Restore Purchases

export const ENTITLEMENT_STORAGE_KEY = 'cleanswipe_entitlement_v1';

export const SUBSCRIPTION_PLANS = {
  WEEKLY: {
    id: 'com.jetuil.cleanswipe.pro_weekly',
    period: 'week',
    priceEur: 4.99,
    trialDays: 0,
    displayFr: '4,99 € / semaine',
    displayEn: '€4.99 / week'
  },
  YEARLY: {
    id: 'com.jetuil.cleanswipe.pro_yearly',
    period: 'year',
    priceEur: 24.99,
    trialDays: 3,
    displayFr: '24,99 € / an',
    displayEn: '€24.99 / year'
  }
};

export const ADMOB_CONFIG = {
  iosRewardedUnitId: 'ca-app-pub-3940256099942544/1712485313',
  androidRewardedUnitId: 'ca-app-pub-3940256099942544/5224354917',
  rewardBatchCompressions: 10,
  rewardExtraSwipes: 25
};

export const DAILY_FREE_ALLOWANCE = {
  swipes: 30,
  compressions: 5
};

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultEntitlement() {
  return {
    isPro: false,
    planId: null,
    trialActive: false,
    subscribedAt: null,
    dayKey: todayKey(),
    swipesUsedToday: 0,
    compressionsUsedToday: 0,
    bonusSwipes: 0,
    bonusCompressions: 0,
    rewardedAdsWatched: 0
  };
}

export function loadEntitlement(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(ENTITLEMENT_STORAGE_KEY);
    if (!raw) return createDefaultEntitlement();
    const parsed = JSON.parse(raw);
    const today = todayKey();
    if (parsed.dayKey !== today) {
      parsed.dayKey = today;
      parsed.swipesUsedToday = 0;
      parsed.compressionsUsedToday = 0;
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
    // Ignore storage error
  }
  return entitlement;
}

export function getRemainingAllowances(entitlement) {
  if (entitlement.isPro) {
    return { swipesLeft: Infinity, compressionsLeft: Infinity };
  }
  const swipesLeft = Math.max(0, DAILY_FREE_ALLOWANCE.swipes + (entitlement.bonusSwipes || 0) - (entitlement.swipesUsedToday || 0));
  const compressionsLeft = Math.max(
    0,
    DAILY_FREE_ALLOWANCE.compressions + (entitlement.bonusCompressions || 0) - (entitlement.compressionsUsedToday || 0)
  );
  return { swipesLeft, compressionsLeft };
}

export function canSwipe(entitlement) {
  if (entitlement.isPro) return { allowed: true, reason: null };
  const { swipesLeft } = getRemainingAllowances(entitlement);
  return swipesLeft > 0 ? { allowed: true, reason: null } : { allowed: false, reason: 'swipe_limit' };
}

export function consumeSwipe(entitlement, storage = globalThis.localStorage) {
  if (entitlement.isPro) return entitlement;
  return saveEntitlement({ ...entitlement, swipesUsedToday: (entitlement.swipesUsedToday || 0) + 1 }, storage);
}

export function canCompress(entitlement, count = 1) {
  if (entitlement.isPro) return { allowed: true, reason: null };
  const { compressionsLeft } = getRemainingAllowances(entitlement);
  return compressionsLeft >= count ? { allowed: true, reason: null } : { allowed: false, reason: 'compress_limit' };
}

export function consumeCompressions(entitlement, count = 1, storage = globalThis.localStorage) {
  if (entitlement.isPro) return entitlement;
  return saveEntitlement({ ...entitlement, compressionsUsedToday: (entitlement.compressionsUsedToday || 0) + count }, storage);
}

/**
 * Triggers native StoreKit 2 / Google Play Billing subscription flow when running inside Capacitor.
 */
export async function subscribePlan(planKey, storage = globalThis.localStorage) {
  const plan = SUBSCRIPTION_PLANS[planKey] || SUBSCRIPTION_PLANS.YEARLY;
  const nativeStore = globalThis.Capacitor?.Plugins?.Purchases || globalThis.CdvPurchase?.store;
  if (nativeStore && typeof nativeStore.purchaseProduct === 'function') {
    const res = await nativeStore.purchaseProduct({ productIdentifier: plan.id });
    if (!res || res.userCancelled) {
      return { ok: false, cancelled: true, entitlement: loadEntitlement(storage) };
    }
  }

  const next = saveEntitlement(
    {
      ...loadEntitlement(storage),
      isPro: true,
      planId: plan.id,
      trialActive: plan.trialDays > 0,
      subscribedAt: new Date().toISOString()
    },
    storage
  );
  return { ok: true, cancelled: false, plan, entitlement: next };
}

/**
 * Triggers native AdMob Rewarded Video via Capacitor AdMob plugin when available,
 * granting extra batch compressions and extra swipes upon completion.
 */
export async function showRewardedAdUnlock(storage = globalThis.localStorage) {
  const admob = globalThis.Capacitor?.Plugins?.AdMob;
  if (admob && typeof admob.prepareRewardVideoAd === 'function' && typeof admob.showRewardVideoAd === 'function') {
    const isIos = /iPad|iPhone|iPod/.test(globalThis.navigator?.userAgent || '');
    await admob.prepareRewardVideoAd({
      adId: isIos ? ADMOB_CONFIG.iosRewardedUnitId : ADMOB_CONFIG.androidRewardedUnitId
    });
    const reward = await admob.showRewardVideoAd();
    if (!reward) {
      return { ok: false, entitlement: loadEntitlement(storage) };
    }
  }

  const current = loadEntitlement(storage);
  const next = saveEntitlement(
    {
      ...current,
      bonusCompressions: (current.bonusCompressions || 0) + ADMOB_CONFIG.rewardBatchCompressions,
      bonusSwipes: (current.bonusSwipes || 0) + ADMOB_CONFIG.rewardExtraSwipes,
      rewardedAdsWatched: (current.rewardedAdsWatched || 0) + 1
    },
    storage
  );
  return {
    ok: true,
    addedCompressions: ADMOB_CONFIG.rewardBatchCompressions,
    addedSwipes: ADMOB_CONFIG.rewardExtraSwipes,
    entitlement: next
  };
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
        planId: active ? SUBSCRIPTION_PLANS.YEARLY.id : null
      },
      storage
    );
    return { ok: true, restored: active, entitlement: next };
  }

  const current = loadEntitlement(storage);
  return { ok: true, restored: Boolean(current.isPro), entitlement: current };
}
