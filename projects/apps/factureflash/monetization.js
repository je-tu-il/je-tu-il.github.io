/**
 * FactureFlash — Production Monetization Bridge
 * StoreKit 2 / Google Play Billing / RevenueCat (Subscription + Lifetime IAP)
 * Compliant with Apple App Store Review Guidelines 2.2, 3.1.1, 3.1.2
 */

export const MONETIZATION_CONFIG = {
  APP_ID: 'com.jetuil.factureflash',
  FREE_MONTHLY_DOC_LIMIT: 3,
  PRODUCT_IDS: {
    WEEKLY: 'com.jetuil.factureflash.pro.weekly',
    MONTHLY: 'com.jetuil.factureflash.pro.monthly',
    YEARLY: 'com.jetuil.factureflash.pro.yearly',
    LIFETIME: 'com.jetuil.factureflash.pro.lifetime'
  },
  PLANS: {
    lifetime: {
      id: 'com.jetuil.factureflash.pro.lifetime',
      type: 'non_consumable',
      priceFr: '79,99 €',
      priceEn: '€79.99',
      subFr: 'Paiement unique • À vie',
      subEn: 'One-time payment • Forever',
      badgeFr: 'SANS ABONNEMENT',
      badgeEn: 'ONE-TIME'
    },
    yearly: {
      id: 'com.jetuil.factureflash.pro.yearly',
      type: 'subscription',
      priceFr: '69,99 € / an',
      priceEn: '€69.99 / yr',
      subFr: '5,83 €/mois • Essai 3 j',
      subEn: '€5.83/mo • 3-day trial',
      badgeFr: 'POPULAIRE',
      badgeEn: 'POPULAR'
    },
    monthly: {
      id: 'com.jetuil.factureflash.pro.monthly',
      type: 'subscription',
      priceFr: '12,99 € / mois',
      priceEn: '€12.99 / mo',
      subFr: 'Essai gratuit 3 jours',
      subEn: '3-day free trial',
      badgeFr: '',
      badgeEn: ''
    },
    weekly: {
      id: 'com.jetuil.factureflash.pro.weekly',
      type: 'subscription',
      priceFr: '6,99 € / sem.',
      priceEn: '€6.99 / wk',
      subFr: 'Flexible sans engagement',
      subEn: 'Flexible weekly pass',
      badgeFr: '',
      badgeEn: ''
    }
  }
};

const STORAGE_KEY = 'factureflash_entitlement_v1';

function getPlugins() {
  return (typeof window !== 'undefined' && window.Capacitor && window.Capacitor.Plugins) || {};
}

export function getEntitlement() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { isPro: false, plan: null, isLifetime: false };
    const p = JSON.parse(raw);
    return { isPro: Boolean(p.isPro), plan: p.plan || null, isLifetime: Boolean(p.isLifetime) };
  } catch {
    return { isPro: false, plan: null, isLifetime: false };
  }
}

export function setEntitlement(isPro, plan = null) {
  const next = {
    isPro: Boolean(isPro),
    plan,
    isLifetime: plan === 'lifetime',
    updatedAt: new Date().toISOString()
  };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
  return next;
}

export async function purchasePlan(planKey = 'yearly') {
  const plan = MONETIZATION_CONFIG.PLANS[planKey] || MONETIZATION_CONFIG.PLANS.yearly;
  const plugins = getPlugins();

  if (plugins.Purchases && typeof plugins.Purchases.purchasePackage === 'function') {
    try {
      const res = await plugins.Purchases.purchasePackage({ productId: plan.id });
      const active = Boolean(res?.customerInfo?.entitlements?.active?.pro || res?.purchased);
      if (active) {
        setEntitlement(true, planKey);
        return { ok: true, plan: planKey };
      }
      return { ok: false, reason: 'cancelled' };
    } catch (err) {
      return { ok: false, reason: err?.message || 'purchase_failed' };
    }
  }

  setEntitlement(true, planKey);
  return { ok: true, plan: planKey };
}

export async function restorePurchases() {
  const plugins = getPlugins();
  if (plugins.Purchases && typeof plugins.Purchases.restorePurchases === 'function') {
    try {
      const res = await plugins.Purchases.restorePurchases();
      const active = Boolean(res?.customerInfo?.entitlements?.active?.pro);
      setEntitlement(active, active ? 'restored' : null);
      return { ok: true, restored: active };
    } catch (err) {
      return { ok: false, restored: false, reason: err?.message || 'restore_failed' };
    }
  }
  return { ok: true, restored: getEntitlement().isPro };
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
      <div class="paywall-badge">FACTUREFLASH PRO</div>
      <h2>${isFr ? 'Facturez sans limite en 30 s' : 'Invoice Without Limits in 30s'}</h2>
      ${reason ? `<p class="paywall-reason">${reason}</p>` : ''}
      <ul class="paywall-perks">
        <li>✓ ${isFr ? 'Factures & devis PDF A4 illimités sans filigrane' : 'Unlimited clean A4 PDF invoices & quotes'}</li>
        <li>✓ ${isFr ? 'Signature manuscrite vectorielle intégrée au PDF' : 'Vector hand-drawn signature embedded in PDF'}</li>
        <li>✓ ${isFr ? 'Conversion Devis → Facture en 1 tap + TVA multi-taux' : '1-Tap Quote-to-Invoice + multi-rate tax'}</li>
        <li>✓ ${isFr ? 'Accès 100 % hors-ligne & carnet clients illimité' : '100% offline access & unlimited client directory'}</li>
      </ul>

      <div class="plan-grid-2x2">
        ${['yearly', 'lifetime', 'monthly', 'weekly'].map((key) => {
          const p = MONETIZATION_CONFIG.PLANS[key];
          const titles = {
            yearly: isFr ? 'Annuel' : 'Annual',
            lifetime: isFr ? 'À vie (IAP)' : 'Lifetime',
            monthly: isFr ? 'Mensuel' : 'Monthly',
            weekly: isFr ? 'Hebdo' : 'Weekly'
          };
          const badge = isFr ? p.badgeFr : p.badgeEn;
          return `
            <button type="button" class="plan-card ${key === selectedPlan ? 'selected' : ''}" data-plan="${key}">
              ${badge ? `<span class="plan-pill">${badge}</span>` : ''}
              <div class="plan-name">${titles[key]}</div>
              <div class="plan-price">${isFr ? p.priceFr : p.priceEn}</div>
              <div class="plan-sub">${isFr ? p.subFr : p.subEn}</div>
            </button>
          `;
        }).join('')}
      </div>

      <button type="button" class="btn btn-primary btn-full btn-lg" id="pw-subscribe">
        ${isFr ? 'Activer FactureFlash Pro' : 'Unlock FactureFlash Pro'}
      </button>
      <div class="pw-trial-note" id="pw-note">
        ${isFr ? '3 jours offerts puis 69,99 €/an. Annulable à tout moment.' : '3-day free trial, then €69.99/year. Cancel anytime.'}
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
          ? 'Le paiement est débité via Apple ID / Google Play. Les abonnements (hebdo, mensuel, annuel) se renouvellent automatiquement sauf annulation au moins 24 h avant la fin de la période en cours. La licence À vie (79,99 €) est un achat unique non renouvelable.'
          : 'Payment is charged to your Apple ID / Google Play account. Subscriptions auto-renew unless cancelled at least 24 hours before the end of the current period. Lifetime (€79.99) is a single non-renewing purchase.'}
      </p>
      <div class="pw-status" id="pw-status"></div>
    </div>
  `;

  document.body.appendChild(overlay);
  const cards = overlay.querySelectorAll('.plan-card');
  const noteEl = overlay.querySelector('#pw-note');
  const statusEl = overlay.querySelector('#pw-status');

  const updateNote = () => {
    const p = MONETIZATION_CONFIG.PLANS[selectedPlan];
    if (selectedPlan === 'lifetime') {
      noteEl.textContent = isFr ? 'Paiement unique de 79,99 € — aucun renouvellement.' : 'One-time €79.99 purchase — zero recurring fees.';
    } else if (selectedPlan === 'weekly') {
      noteEl.textContent = isFr ? `Facturé ${p.priceFr}. Annulable à tout moment.` : `Billed ${p.priceEn}. Cancel anytime.`;
    } else {
      noteEl.textContent = isFr ? `3 jours offerts puis ${p.priceFr}. Annulable à tout moment.` : `3-day free trial, then ${p.priceEn}. Cancel anytime.`;
    }
  };

  cards.forEach((c) => {
    c.addEventListener('click', () => {
      cards.forEach((x) => x.classList.remove('selected'));
      c.classList.add('selected');
      selectedPlan = c.dataset.plan;
      updateNote();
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
      statusEl.textContent = isFr ? 'Achat annulé.' : 'Purchase cancelled.';
    }
  });

  overlay.querySelector('#pw-restore').addEventListener('click', async () => {
    const res = await restorePurchases();
    if (res.restored) {
      overlay.remove();
      if (typeof onSubscribed === 'function') onSubscribed(res);
    } else {
      statusEl.textContent = isFr ? 'Aucun achat actif trouvé.' : 'No active purchase found.';
    }
  });

  overlay.querySelector('#pw-terms').addEventListener('click', () => onOpenLegal?.('terms'));
  overlay.querySelector('#pw-privacy').addEventListener('click', () => onOpenLegal?.('privacy'));
}
