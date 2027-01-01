import {
  CALCULATOR_IDS,
  VAT_PRESETS,
  UNIT_CATEGORIES,
  roundTo,
  formatMoney,
  calcVatAndMargin,
  calcMortgage,
  calcCompoundDca,
  buildCompoundSvgModel,
  convertUnit,
  calcTripCost,
  calcDiscountTip,
  calcRunningPace,
  scaleRecipe,
  addHistoryEntry,
  toggleFavoriteCalc,
  I18N,
  t
} from './core.js';

import {
  loadEntitlements,
  isProFinanceUnlocked,
  purchaseProFinancePack,
  restorePurchases
} from './monetization.js';

const STORAGE_KEY_STATE = 'calcprounit_state_v1';

const CALC_ICONS = {
  vat: '💶',
  mortgage: '🏠',
  compound: '📈',
  converter: '📐',
  trip: '🚗',
  discount: '🏷️',
  pace: '🏃',
  recipe: '🍳'
};

function defaultState() {
  const defaultLang = (navigator.language || 'fr').toLowerCase().startsWith('en') ? 'en' : 'fr';
  return {
    lang: defaultLang,
    theme: 'dark',
    currency: '€',
    onboardingDone: true,
    activeCalc: 'vat',
    favorites: ['vat', 'mortgage', 'converter'],
    history: [],
    inputs: {
      vat: { direction: 'htToTtc', amount: 100, vatRate: 20, costHt: 60, sellHt: 100 },
      mortgage: { principal: 250000, annualRatePct: 3.6, years: 20, insuranceRatePct: 0.34, extraMonthly: 0 },
      compound: { initial: 5000, monthlyContribution: 300, annualReturnPct: 7, years: 15, inflationPct: 2 },
      converter: { category: 'length', value: 10, fromUnit: 'km', toUnit: 'mi' },
      trip: { mode: 'fuel', distanceKm: 450, consumptionPer100: 6.2, unitPrice: 1.85, tolls: 32, passengers: 3 },
      discount: { originalPrice: 120, discount1Pct: 20, discount2Pct: 10, taxPct: 0, tipPct: 10, splitCount: 2 },
      pace: { distanceKm: 10, hours: 0, mins: 48, secs: 30 },
      recipe: {
        baseServings: 4,
        targetServings: 6,
        ingredients: [
          { name: 'Farine / Flour', qty: 250, unit: 'g' },
          { name: 'Lait / Milk', qty: 400, unit: 'mL' },
          { name: 'Œufs / Eggs', qty: 3, unit: 'pcs' },
          { name: 'Beurre / Butter', qty: 40, unit: 'g' }
        ]
      }
    }
  };
}

function loadState() {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      ...base,
      ...parsed,
      inputs: {
        ...base.inputs,
        ...(parsed.inputs || {})
      }
    };
  } catch {
    return base;
  }
}

const state = loadState();
let entitlements = loadEntitlements(localStorage);
let onboardingStep = 0;
let lastOutputSummary = { summary: '', result: '' };
let toastTimer = null;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

async function triggerHaptic(style = 'light') {
  try {
    const capHaptics = window.Capacitor?.Plugins?.Haptics;
    if (capHaptics?.impact) {
      await capHaptics.impact({ style: style === 'medium' ? 'MEDIUM' : 'LIGHT' });
      return;
    }
    if (navigator.vibrate) navigator.vibrate(style === 'medium' ? 16 : 7);
  } catch {
    // No-op
  }
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    triggerHaptic('light');
    showToast(t(state.lang, 'copiedToast'));
  } catch {
    showToast(text);
  }
}

async function shareText(title, text) {
  try {
    const capShare = window.Capacitor?.Plugins?.Share;
    if (capShare?.share) {
      await capShare.share({ title, text });
      return;
    }
    if (navigator.share) {
      await navigator.share({ title, text });
      return;
    }
  } catch {
    // User cancelled or unsupported
  }
  await copyText(text);
}

function money(val, decimals = 2) {
  return formatMoney(val, state.currency, decimals);
}

// ---------------------------------------------------------------------------
// Calculator Renderers
// ---------------------------------------------------------------------------
function renderCalcStrip() {
  const strip = document.getElementById('calcSelectorBar');
  strip.innerHTML = '';

  const ordered = [
    ...state.favorites.filter((id) => CALCULATOR_IDS.includes(id)),
    ...CALCULATOR_IDS.filter((id) => !state.favorites.includes(id))
  ];

  ordered.forEach((id) => {
    const isFav = state.favorites.includes(id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `calc-pill${state.activeCalc === id ? ' active' : ''}`;
    btn.innerHTML = `<span>${CALC_ICONS[id]}</span><span>${t(state.lang, `calcs.${id}`)}</span>${isFav ? '<span>★</span>' : ''}`;
    btn.addEventListener('click', () => {
      triggerHaptic('light');
      state.activeCalc = id;
      saveState();
      renderCalcStrip();
      renderActiveCalc();
    });
    strip.appendChild(btn);
  });
}

function renderActiveCalc() {
  const id = state.activeCalc;
  document.getElementById('activeCalcTitle').textContent = `${CALC_ICONS[id]} ${t(state.lang, `calcs.${id}`)}`;
  const favBtn = document.getElementById('favToggleBtn');
  const isFav = state.favorites.includes(id);
  favBtn.textContent = isFav ? '★' : '☆';
  favBtn.classList.toggle('fav-on', isFav);

  const mount = document.getElementById('calcStageBody');
  mount.innerHTML = '';

  if (id === 'vat') renderVatCalc(mount);
  else if (id === 'mortgage') renderMortgageCalc(mount);
  else if (id === 'compound') renderCompoundCalc(mount);
  else if (id === 'converter') renderConverterUI(mount);
  else if (id === 'trip') renderTripCalc(mount);
  else if (id === 'discount') renderDiscountCalc(mount);
  else if (id === 'pace') renderPaceCalc(mount);
  else if (id === 'recipe') renderRecipeCalc(mount);
}

// 1. VAT & MARGIN
function renderVatCalc(mount) {
  const inp = state.inputs.vat;
  const res = calcVatAndMargin(inp);
  lastOutputSummary = {
    summary: `${inp.direction === 'htToTtc' ? 'HT→TTC' : 'TTC→HT'} ${money(inp.amount)} @ ${inp.vatRate}%`,
    result: inp.direction === 'htToTtc' ? money(res.ttc) : money(res.ht)
  };

  mount.innerHTML = `
    <div class="segmented">
      <button type="button" class="seg-btn${inp.direction === 'htToTtc' ? ' active' : ''}" data-dir="htToTtc">${t(state.lang, 'vatDirHtToTtc')}</button>
      <button type="button" class="seg-btn${inp.direction === 'ttcToHt' ? ' active' : ''}" data-dir="ttcToHt">${t(state.lang, 'vatDirTtcToHt')}</button>
    </div>

    <div class="field-grid">
      <div class="field">
        <label>${t(state.lang, 'vatAmountLabel')} (${state.currency})</label>
        <input id="vatAmount" type="number" step="any" class="num-input" value="${inp.amount}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'vatRateLabel')}</label>
        <input id="vatRate" type="number" step="any" class="num-input" value="${inp.vatRate}" />
      </div>
    </div>

    <div class="chip-row" id="vatPresetChips">
      ${VAT_PRESETS.map((r) => `<button type="button" class="chip-btn${Number(inp.vatRate) === r ? ' active' : ''}" data-rate="${r}">${r}%</button>`).join('')}
    </div>

    <div class="hero-result">
      <span class="hero-label">${inp.direction === 'htToTtc' ? t(state.lang, 'vatResultTtc') : t(state.lang, 'vatResultHt')}</span>
      <span class="hero-val" id="vatHeroVal">${inp.direction === 'htToTtc' ? money(res.ttc) : money(res.ht)}</span>
    </div>

    <div class="kpi-grid cols-3" id="vatKpis">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'vatResultHt')}</span><strong class="kpi-val">${money(res.ht)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'vatResultVat')}</span><strong class="kpi-val">${money(res.vatAmount)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'vatResultTtc')}</span><strong class="kpi-val">${money(res.ttc)}</strong></div>
    </div>

    <div class="section-sep">${t(state.lang, 'marginSectionTitle')}</div>
    <div class="field-grid">
      <div class="field">
        <label>${t(state.lang, 'costHtLabel')}</label>
        <input id="vatCostHt" type="number" step="any" class="num-input" value="${inp.costHt}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'sellHtLabel')}</label>
        <input id="vatSellHt" type="number" step="any" class="num-input" value="${inp.sellHt}" />
      </div>
    </div>
    <div class="kpi-grid" id="marginKpis">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'grossMargin')}</span><strong class="kpi-val">${money(res.grossMargin)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'marginRate')}</span><strong class="kpi-val">${res.marginRatePct}%</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'markupRate')}</span><strong class="kpi-val">${res.markupRatePct}%</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'coeffLabel')}</span><strong class="kpi-val">×${res.coefficient}</strong></div>
    </div>
  `;

  const updateOutputs = () => {
    saveState();
    const out = calcVatAndMargin(inp);
    lastOutputSummary = {
      summary: `${inp.direction === 'htToTtc' ? 'HT→TTC' : 'TTC→HT'} ${money(inp.amount)} @ ${inp.vatRate}%`,
      result: inp.direction === 'htToTtc' ? money(out.ttc) : money(out.ht)
    };
    mount.querySelector('#vatHeroVal').textContent = inp.direction === 'htToTtc' ? money(out.ttc) : money(out.ht);
    const kpis = mount.querySelectorAll('#vatKpis .kpi-val');
    kpis[0].textContent = money(out.ht);
    kpis[1].textContent = money(out.vatAmount);
    kpis[2].textContent = money(out.ttc);
    const mk = mount.querySelectorAll('#marginKpis .kpi-val');
    mk[0].textContent = money(out.grossMargin);
    mk[1].textContent = `${out.marginRatePct}%`;
    mk[2].textContent = `${out.markupRatePct}%`;
    mk[3].textContent = `×${out.coefficient}`;
  };

  mount.querySelectorAll('[data-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inp.direction = btn.dataset.dir;
      saveState();
      renderVatCalc(mount);
    });
  });

  mount.querySelectorAll('[data-rate]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inp.vatRate = Number(btn.dataset.rate);
      mount.querySelector('#vatRate').value = String(inp.vatRate);
      mount.querySelectorAll('[data-rate]').forEach((b) => b.classList.toggle('active', b === btn));
      updateOutputs();
    });
  });

  mount.querySelector('#vatAmount').addEventListener('input', (e) => { inp.amount = Number(e.target.value); updateOutputs(); });
  mount.querySelector('#vatRate').addEventListener('input', (e) => { inp.vatRate = Number(e.target.value); updateOutputs(); });
  mount.querySelector('#vatCostHt').addEventListener('input', (e) => { inp.costHt = Number(e.target.value); updateOutputs(); });
  mount.querySelector('#vatSellHt').addEventListener('input', (e) => { inp.sellHt = Number(e.target.value); updateOutputs(); });
}

// 2. MORTGAGE / LOAN CALCULATOR + SVG CHART + YEARLY AMORTIZATION
function renderMortgageCalc(mount) {
  const inp = state.inputs.mortgage;
  const pro = isProFinanceUnlocked(entitlements);
  const res = calcMortgage({ ...inp, extraMonthly: pro ? inp.extraMonthly : 0 });

  lastOutputSummary = {
    summary: `${money(inp.principal, 0)} · ${inp.annualRatePct}% · ${inp.years}y`,
    result: `${money(res.totalMonthly)}/m`
  };

  const pW = Math.max(0, res.principalSharePct);
  const iW = Math.max(0, res.interestSharePct);
  const insW = Math.max(0, 100 - pW - iW);

  mount.innerHTML = `
    <div class="field-grid">
      <div class="field">
        <label>${t(state.lang, 'loanPrincipal')} (${state.currency})</label>
        <input id="mPrincipal" type="number" step="1000" class="num-input" value="${inp.principal}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'loanRate')}</label>
        <input id="mRate" type="number" step="0.05" class="num-input" value="${inp.annualRatePct}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'loanYears')}</label>
        <input id="mYears" type="number" min="1" max="50" class="num-input" value="${inp.years}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'loanInsurance')}</label>
        <input id="mIns" type="number" step="0.05" class="num-input" value="${inp.insuranceRatePct}" />
      </div>
      <div class="field span-2">
        <label>${t(state.lang, 'loanExtraMonthly')} ${!pro ? '<span class="lock-pill">🔒 PRO</span>' : ''}</label>
        <input id="mExtra" type="number" step="50" class="num-input" value="${pro ? inp.extraMonthly : 0}" />
      </div>
    </div>

    <div class="hero-result">
      <span class="hero-label">${t(state.lang, 'monthlyTotal')}</span>
      <span class="hero-val">${money(res.totalMonthly)}</span>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'monthlyPI')}</span><strong class="kpi-val">${money(res.monthlyPI)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'totalInterest')}</span><strong class="kpi-val">${money(res.totalInterest, 0)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'totalInsurance')}</span><strong class="kpi-val">${money(res.totalInsurance, 0)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${pro && res.monthsSaved > 0 ? t(state.lang, 'monthsSaved') : t(state.lang, 'totalPaid')}</span>
        <strong class="kpi-val">${pro && res.monthsSaved > 0 ? `${res.monthsSaved} m` : money(res.totalCost, 0)}</strong>
      </div>
    </div>

    <div class="svg-chart-wrap">
      <svg viewBox="0 0 320 26" width="100%" height="26" role="img" aria-label="Principal vs Interest breakdown">
        <rect x="0" y="3" width="${(pW * 3.2).toFixed(1)}" height="20" rx="6" fill="#10B981" />
        <rect x="${(pW * 3.2).toFixed(1)}" y="3" width="${(iW * 3.2).toFixed(1)}" height="20" fill="#F59E0B" />
        <rect x="${((pW + iW) * 3.2).toFixed(1)}" y="3" width="${(insW * 3.2).toFixed(1)}" height="20" rx="4" fill="#3B82F6" />
      </svg>
      <div class="chart-legend">
        <span><i class="leg-dot" style="background:#10B981"></i>${t(state.lang, 'chartPrincipal')} ${pW}%</span>
        <span><i class="leg-dot" style="background:#F59E0B"></i>${t(state.lang, 'chartInterest')} ${iW}%</span>
        <span><i class="leg-dot" style="background:#3B82F6"></i>${t(state.lang, 'chartInsurance')} ${roundTo(insW, 1)}%</span>
      </div>
    </div>

    <div class="stage-head" style="margin:4px 0 0;">
      <span class="section-sep" style="border:none;padding:0;margin:0;">${t(state.lang, 'amortizationTitle')}</span>
      <button id="exportCsvBtn" type="button" class="btn-soft-sm">${t(state.lang, 'exportCsvBtn')}</button>
    </div>

    <div class="amort-table-wrap">
      <table class="amort-table">
        <thead>
          <tr>
            <th>${t(state.lang, 'colYear')}</th>
            <th>${t(state.lang, 'colPrincipal')}</th>
            <th>${t(state.lang, 'colInterest')}</th>
            <th>${t(state.lang, 'colBalance')}</th>
          </tr>
        </thead>
        <tbody>
          ${res.schedule
            .map(
              (row) => `
              <tr>
                <td>${row.year}</td>
                <td>${money(row.principalPaid, 0)}</td>
                <td>${money(row.interestPaid, 0)}</td>
                <td>${money(row.remainingBalance, 0)}</td>
              </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;

  const bindNum = (sel, key, isProField = false) => {
    mount.querySelector(sel).addEventListener('change', (e) => {
      if (isProField && !isProFinanceUnlocked(entitlements)) {
        e.target.value = '0';
        openProModal();
        return;
      }
      inp[key] = Number(e.target.value);
      saveState();
      renderMortgageCalc(mount);
    });
  };
  bindNum('#mPrincipal', 'principal');
  bindNum('#mRate', 'annualRatePct');
  bindNum('#mYears', 'years');
  bindNum('#mIns', 'insuranceRatePct');
  bindNum('#mExtra', 'extraMonthly', true);

  mount.querySelector('#exportCsvBtn').addEventListener('click', () => {
    if (!isProFinanceUnlocked(entitlements)) {
      openProModal();
      return;
    }
    const header = 'Year,Principal,Interest,RemainingBalance\n';
    const rows = res.schedule.map((r) => `${r.year},${r.principalPaid},${r.interestPaid},${r.remainingBalance}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calcprounit-amortization.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast(t(state.lang, 'copiedToast'));
  });
}

// 3. COMPOUND INTEREST & DCA SIMULATOR + SVG GROWTH CURVE
function renderCompoundCalc(mount) {
  const inp = state.inputs.compound;
  const pro = isProFinanceUnlocked(entitlements);
  const res = calcCompoundDca({ ...inp, inflationPct: pro ? inp.inflationPct : 0 });
  const chart = buildCompoundSvgModel(res.series, 320, 145, 14);

  lastOutputSummary = {
    summary: `DCA ${money(inp.initial, 0)} + ${money(inp.monthlyContribution, 0)}/m @ ${inp.annualReturnPct}% (${inp.years}y)`,
    result: money(res.finalBalance, 0)
  };

  mount.innerHTML = `
    <div class="field-grid">
      <div class="field">
        <label>${t(state.lang, 'initialCapital')}</label>
        <input id="cInit" type="number" step="500" class="num-input" value="${inp.initial}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'monthlyDca')}</label>
        <input id="cMonthly" type="number" step="50" class="num-input" value="${inp.monthlyContribution}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'annualReturn')}</label>
        <input id="cReturn" type="number" step="0.5" class="num-input" value="${inp.annualReturnPct}" />
      </div>
      <div class="field">
        <label>${t(state.lang, 'horizonYears')}</label>
        <input id="cYears" type="number" min="1" max="60" class="num-input" value="${inp.years}" />
      </div>
      <div class="field span-2">
        <label>${t(state.lang, 'inflationRate')} ${!pro ? '<span class="lock-pill">🔒 PRO</span>' : ''}</label>
        <input id="cInfl" type="number" step="0.2" class="num-input" value="${pro ? inp.inflationPct : 0}" />
      </div>
    </div>

    <div class="hero-result">
      <span class="hero-label">${t(state.lang, 'finalCapital')}</span>
      <span class="hero-val">${money(res.finalBalance, 0)}</span>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'totalInvested')}</span><strong class="kpi-val">${money(res.totalContributed, 0)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'totalGains')}</span><strong class="kpi-val" style="color:var(--accent)">+${money(res.totalEarnings, 0)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'growthMultiple')}</span><strong class="kpi-val">×${res.multiple}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'realCapital')}</span><strong class="kpi-val">${money(res.realFinalBalance, 0)}</strong></div>
    </div>

    <div class="svg-chart-wrap">
      <svg viewBox="0 0 320 145" width="100%" height="145" role="img" aria-label="Compound growth curve">
        <defs>
          <linearGradient id="dcaFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981" stop-opacity="0.35" />
            <stop offset="100%" stop-color="#10B981" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <path d="${chart.balanceArea}" fill="url(#dcaFill)" />
        <path d="${chart.balancePath}" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round" />
        <path d="${chart.contributedPath}" fill="none" stroke="#3B82F6" stroke-width="2.2" stroke-dasharray="5 3" stroke-linecap="round" />
      </svg>
      <div class="chart-legend">
        <span><i class="leg-dot" style="background:#10B981"></i>${t(state.lang, 'finalCapital')}</span>
        <span><i class="leg-dot" style="background:#3B82F6"></i>${t(state.lang, 'totalInvested')}</span>
      </div>
    </div>
  `;

  const bind = (sel, key, proOnly = false) => {
    mount.querySelector(sel).addEventListener('change', (e) => {
      if (proOnly && !isProFinanceUnlocked(entitlements)) {
        e.target.value = '0';
        openProModal();
        return;
      }
      inp[key] = Number(e.target.value);
      saveState();
      renderCompoundCalc(mount);
    });
  };
  bind('#cInit', 'initial');
  bind('#cMonthly', 'monthlyContribution');
  bind('#cReturn', 'annualReturnPct');
  bind('#cYears', 'years');
  bind('#cInfl', 'inflationPct', true);
}

// 4. 10-CATEGORY UNIT CONVERTER (mounted in both Calculator stage & dedicated Units tab)
function renderConverterUI(mount) {
  const inp = state.inputs.converter;
  const cat = UNIT_CATEGORIES[inp.category] || UNIT_CATEGORIES.length;
  const unitKeys = Object.keys(cat.units);
  if (!cat.units[inp.fromUnit]) inp.fromUnit = unitKeys[0];
  if (!cat.units[inp.toUnit]) inp.toUnit = unitKeys[1] || unitKeys[0];

  const outVal = convertUnit(inp.category, inp.value, inp.fromUnit, inp.toUnit);
  const formattedOut = Number.isFinite(outVal) ? roundTo(outVal, 4) : '—';
  const summaryStr = `${inp.value} ${cat.units[inp.fromUnit].label} = ${formattedOut} ${cat.units[inp.toUnit].label}`;
  lastOutputSummary = { summary: t(state.lang, `unitCats.${inp.category}`), result: summaryStr };

  mount.innerHTML = `
    <div class="chip-row" id="unitCatChips">
      ${Object.keys(UNIT_CATEGORIES)
        .map((k) => `<button type="button" class="chip-btn${inp.category === k ? ' active' : ''}" data-cat="${k}">${t(state.lang, `unitCats.${k}`)}</button>`)
        .join('')}
    </div>

    <div class="field">
      <label>${t(state.lang, 'convValue')}</label>
      <input id="convValInput" type="number" step="any" class="num-input" value="${inp.value}" />
    </div>

    <div class="conv-swap-row">
      <div class="field">
        <label>${t(state.lang, 'convFrom')}</label>
        <select id="convFromSel" class="select-input">
          ${unitKeys.map((u) => `<option value="${u}"${u === inp.fromUnit ? ' selected' : ''}>${cat.units[u].label}</option>`).join('')}
        </select>
      </div>
      <button id="convSwapBtn" type="button" class="swap-btn" aria-label="${t(state.lang, 'convSwap')}">⇄</button>
      <div class="field">
        <label>${t(state.lang, 'convTo')}</label>
        <select id="convToSel" class="select-input">
          ${unitKeys.map((u) => `<option value="${u}"${u === inp.toUnit ? ' selected' : ''}>${cat.units[u].label}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="hero-result">
      <span class="hero-label">${cat.units[inp.fromUnit].label} → ${cat.units[inp.toUnit].label}</span>
      <span class="hero-val" id="convHeroOut">${formattedOut} ${cat.units[inp.toUnit].label}</span>
    </div>

    <div class="section-sep">${t(state.lang, 'convQuickTable')}</div>
    <div class="quick-equivs" id="convQuickGrid">
      ${unitKeys
        .filter((u) => u !== inp.fromUnit)
        .slice(0, 6)
        .map((u) => {
          const v = roundTo(convertUnit(inp.category, inp.value, inp.fromUnit, u), 4);
          return `<div class="equiv-row"><span>${cat.units[u].label}</span><strong>${v}</strong></div>`;
        })
        .join('')}
    </div>
  `;

  mount.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerHaptic('light');
      inp.category = btn.dataset.cat;
      const keys = Object.keys(UNIT_CATEGORIES[inp.category].units);
      inp.fromUnit = keys[0];
      inp.toUnit = keys[1] || keys[0];
      saveState();
      renderConverterUI(mount);
      syncBothConverters(mount);
    });
  });

  const refreshLive = () => {
    saveState();
    const val = convertUnit(inp.category, inp.value, inp.fromUnit, inp.toUnit);
    const fmt = roundTo(val, 4);
    mount.querySelector('#convHeroOut').textContent = `${fmt} ${cat.units[inp.toUnit].label}`;
    lastOutputSummary = {
      summary: t(state.lang, `unitCats.${inp.category}`),
      result: `${inp.value} ${cat.units[inp.fromUnit].label} = ${fmt} ${cat.units[inp.toUnit].label}`
    };
    const grid = mount.querySelector('#convQuickGrid');
    grid.innerHTML = unitKeys
      .filter((u) => u !== inp.fromUnit)
      .slice(0, 6)
      .map((u) => `<div class="equiv-row"><span>${cat.units[u].label}</span><strong>${roundTo(convertUnit(inp.category, inp.value, inp.fromUnit, u), 4)}</strong></div>`)
      .join('');
  };

  mount.querySelector('#convValInput').addEventListener('input', (e) => { inp.value = Number(e.target.value); refreshLive(); });
  mount.querySelector('#convFromSel').addEventListener('change', (e) => { inp.fromUnit = e.target.value; saveState(); renderConverterUI(mount); });
  mount.querySelector('#convToSel').addEventListener('change', (e) => { inp.toUnit = e.target.value; saveState(); renderConverterUI(mount); });
  mount.querySelector('#convSwapBtn').addEventListener('click', () => {
    triggerHaptic('light');
    const tmp = inp.fromUnit;
    inp.fromUnit = inp.toUnit;
    inp.toUnit = tmp;
    saveState();
    renderConverterUI(mount);
  });
}

function syncBothConverters(sourceMount) {
  const other = sourceMount.id === 'converterMount' ? document.getElementById('calcStageBody') : document.getElementById('converterMount');
  if (other.id === 'converterMount' || state.activeCalc === 'converter') {
    if (other !== sourceMount) renderConverterUI(other);
  }
}

// 5. FUEL & EV TRIP COST SPLITTER
function renderTripCalc(mount) {
  const inp = state.inputs.trip;
  const res = calcTripCost(inp);
  const unit = inp.mode === 'ev' ? 'kWh' : 'L';
  lastOutputSummary = {
    summary: `${inp.distanceKm} km · ${inp.passengers} pax`,
    result: `${money(res.costPerPassenger)}/pax (${money(res.totalCost)})`
  };

  mount.innerHTML = `
    <div class="segmented">
      <button type="button" class="seg-btn${inp.mode === 'fuel' ? ' active' : ''}" data-tmode="fuel">${t(state.lang, 'tripModeFuel')}</button>
      <button type="button" class="seg-btn${inp.mode === 'ev' ? ' active' : ''}" data-tmode="ev">${t(state.lang, 'tripModeEv')}</button>
    </div>

    <div class="field-grid">
      <div class="field"><label>${t(state.lang, 'tripDistance')}</label><input id="tDist" type="number" step="10" class="num-input" value="${inp.distanceKm}" /></div>
      <div class="field"><label>${inp.mode === 'ev' ? t(state.lang, 'tripConsEv') : t(state.lang, 'tripConsFuel')}</label><input id="tCons" type="number" step="0.1" class="num-input" value="${inp.consumptionPer100}" /></div>
      <div class="field"><label>${inp.mode === 'ev' ? t(state.lang, 'tripPriceEv') : t(state.lang, 'tripPriceFuel')}</label><input id="tPrice" type="number" step="0.01" class="num-input" value="${inp.unitPrice}" /></div>
      <div class="field"><label>${t(state.lang, 'tripTolls')}</label><input id="tTolls" type="number" step="1" class="num-input" value="${inp.tolls}" /></div>
      <div class="field span-2"><label>${t(state.lang, 'tripPassengers')}</label><input id="tPax" type="number" min="1" max="12" class="num-input" value="${inp.passengers}" /></div>
    </div>

    <div class="hero-result">
      <span class="hero-label">${t(state.lang, 'tripPerPerson')}</span>
      <span class="hero-val">${money(res.costPerPassenger)}</span>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'tripTotal')}</span><strong class="kpi-val">${money(res.totalCost)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'tripEnergyCost')} (${res.totalEnergyUsed} ${unit})</span><strong class="kpi-val">${money(res.energyCost)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'tripPerKm')}</span><strong class="kpi-val">${money(res.costPerKm, 3)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'tripCo2')}</span><strong class="kpi-val">${res.co2Kg} kg</strong></div>
    </div>
  `;

  mount.querySelectorAll('[data-tmode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inp.mode = btn.dataset.tmode;
      if (inp.mode === 'ev' && inp.consumptionPer100 < 10) {
        inp.consumptionPer100 = 17.5;
        inp.unitPrice = 0.39;
      } else if (inp.mode === 'fuel' && inp.consumptionPer100 > 12) {
        inp.consumptionPer100 = 6.2;
        inp.unitPrice = 1.85;
      }
      saveState();
      renderTripCalc(mount);
    });
  });

  const bind = (sel, key) => {
    mount.querySelector(sel).addEventListener('change', (e) => {
      inp[key] = Number(e.target.value);
      saveState();
      renderTripCalc(mount);
    });
  };
  bind('#tDist', 'distanceKm');
  bind('#tCons', 'consumptionPer100');
  bind('#tPrice', 'unitPrice');
  bind('#tTolls', 'tolls');
  bind('#tPax', 'passengers');
}

// 6. DISCOUNT & TAX STACKER + TIP SPLITTER
function renderDiscountCalc(mount) {
  const inp = state.inputs.discount;
  const res = calcDiscountTip(inp);
  lastOutputSummary = {
    summary: `${money(inp.originalPrice)} (-${inp.discount1Pct}% -${inp.discount2Pct}% +${inp.tipPct}% tip)`,
    result: `${money(res.finalTotal)} (${money(res.perPerson)}/p)`
  };

  mount.innerHTML = `
    <div class="field-grid">
      <div class="field"><label>${t(state.lang, 'discPrice')}</label><input id="dOrig" type="number" step="any" class="num-input" value="${inp.originalPrice}" /></div>
      <div class="field"><label>${t(state.lang, 'discFirst')}</label><input id="d1" type="number" step="1" class="num-input" value="${inp.discount1Pct}" /></div>
      <div class="field"><label>${t(state.lang, 'discSecond')}</label><input id="d2" type="number" step="1" class="num-input" value="${inp.discount2Pct}" /></div>
      <div class="field"><label>${t(state.lang, 'discTax')}</label><input id="dTax" type="number" step="0.5" class="num-input" value="${inp.taxPct}" /></div>
      <div class="field"><label>${t(state.lang, 'discTip')}</label><input id="dTip" type="number" step="1" class="num-input" value="${inp.tipPct}" /></div>
      <div class="field"><label>${t(state.lang, 'discSplit')}</label><input id="dSplit" type="number" min="1" max="50" class="num-input" value="${inp.splitCount}" /></div>
    </div>

    <div class="hero-result">
      <span class="hero-label">${t(state.lang, 'discFinal')}</span>
      <span class="hero-val">${money(res.finalTotal)}</span>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'discPerPerson')}</span><strong class="kpi-val">${money(res.perPerson)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'discSaved')}</span><strong class="kpi-val" style="color:var(--accent)">-${money(res.totalSaved)}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'discEffective')}</span><strong class="kpi-val">-${res.effectiveDiscountPct}%</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'discTip')}</span><strong class="kpi-val">${money(res.tipAmount)}</strong></div>
    </div>
  `;

  const bind = (sel, key) => {
    mount.querySelector(sel).addEventListener('change', (e) => {
      inp[key] = Number(e.target.value);
      saveState();
      renderDiscountCalc(mount);
    });
  };
  bind('#dOrig', 'originalPrice');
  bind('#d1', 'discount1Pct');
  bind('#d2', 'discount2Pct');
  bind('#dTax', 'taxPct');
  bind('#dTip', 'tipPct');
  bind('#dSplit', 'splitCount');
}

// 7. RUNNING PACE & FINISH TIME PREDICTOR
function renderPaceCalc(mount) {
  const inp = state.inputs.pace;
  const totalSec = (inp.hours || 0) * 3600 + (inp.mins || 0) * 60 + (inp.secs || 0);
  const res = calcRunningPace({ distanceKm: inp.distanceKm, timeSeconds: Math.max(1, totalSec) });

  lastOutputSummary = {
    summary: `${inp.distanceKm} km`,
    result: `${res.paceKmFormatted} /km (${res.speedKmh} km/h)`
  };

  mount.innerHTML = `
    <div class="chip-row">
      ${[
        ['5K', 5],
        ['10K', 10],
        ['Semi 21.1K', 21.0975],
        ['Marathon', 42.195]
      ]
        .map(([lbl, d]) => `<button type="button" class="chip-btn${Math.abs(inp.distanceKm - d) < 0.05 ? ' active' : ''}" data-rdist="${d}">${lbl}</button>`)
        .join('')}
    </div>

    <div class="field">
      <label>${t(state.lang, 'paceDist')}</label>
      <input id="pDist" type="number" step="0.1" class="num-input" value="${inp.distanceKm}" />
    </div>

    <div class="field-grid cols-3">
      <div class="field"><label>${t(state.lang, 'paceHours')}</label><input id="pH" type="number" min="0" class="num-input" value="${inp.hours}" /></div>
      <div class="field"><label>${t(state.lang, 'paceMins')}</label><input id="pM" type="number" min="0" max="59" class="num-input" value="${inp.mins}" /></div>
      <div class="field"><label>${t(state.lang, 'paceSecs')}</label><input id="pS" type="number" min="0" max="59" class="num-input" value="${inp.secs}" /></div>
    </div>

    <div class="hero-result">
      <span class="hero-label">${t(state.lang, 'paceKm')}</span>
      <span class="hero-val">${res.paceKmFormatted} /km</span>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'paceMi')}</span><strong class="kpi-val">${res.paceMiFormatted} /mi</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">${t(state.lang, 'paceSpeed')}</span><strong class="kpi-val">${res.speedKmh} km/h</strong></div>
    </div>

    <div class="section-sep">${t(state.lang, 'pacePredictions')}</div>
    <div class="kpi-grid">
      <div class="kpi-box"><span class="kpi-lbl">5 km (${res.predictions.k5.paceKm}/km)</span><strong class="kpi-val">${res.predictions.k5.formatted}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">10 km (${res.predictions.k10.paceKm}/km)</span><strong class="kpi-val">${res.predictions.k10.formatted}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">Half 21.1 km</span><strong class="kpi-val">${res.predictions.half.formatted}</strong></div>
      <div class="kpi-box"><span class="kpi-lbl">Marathon 42.2 km</span><strong class="kpi-val">${res.predictions.marathon.formatted}</strong></div>
    </div>
  `;

  mount.querySelectorAll('[data-rdist]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inp.distanceKm = Number(btn.dataset.rdist);
      saveState();
      renderPaceCalc(mount);
    });
  });

  const bind = (sel, key) => {
    mount.querySelector(sel).addEventListener('change', (e) => {
      inp[key] = Number(e.target.value);
      saveState();
      renderPaceCalc(mount);
    });
  };
  bind('#pDist', 'distanceKm');
  bind('#pH', 'hours');
  bind('#pM', 'mins');
  bind('#pS', 'secs');
}

// 8. RECIPE PORTION SCALER
function renderRecipeCalc(mount) {
  const inp = state.inputs.recipe;
  const res = scaleRecipe(inp);

  lastOutputSummary = {
    summary: `${inp.baseServings} → ${inp.targetServings} (×${res.factor})`,
    result: res.ingredients.map((i) => `${i.displayQty} ${i.unit} ${i.name}`).join(', ')
  };

  mount.innerHTML = `
    <div class="field-grid">
      <div class="field"><label>${t(state.lang, 'recipeBase')}</label><input id="rBase" type="number" min="1" class="num-input" value="${inp.baseServings}" /></div>
      <div class="field"><label>${t(state.lang, 'recipeTarget')}</label><input id="rTarget" type="number" min="1" class="num-input" value="${inp.targetServings}" /></div>
    </div>

    <div class="chip-row">
      ${[0.5, 1.5, 2, 3].map((mult) => `<button type="button" class="chip-btn" data-rmult="${mult}">×${mult}</button>`).join('')}
      <span class="status-tag" style="margin-left:auto">${t(state.lang, 'recipeFactor')}: ×${res.factor}</span>
    </div>

    <div class="recipe-list">
      ${res.ingredients
        .map(
          (item, idx) => `
          <div class="recipe-row">
            <input type="text" class="num-input r-name" data-idx="${idx}" value="${item.name}" placeholder="${t(state.lang, 'recipeIngName')}" />
            <input type="number" step="any" class="num-input r-qty" data-idx="${idx}" value="${item.originalQty}" />
            <input type="text" class="num-input r-unit" data-idx="${idx}" value="${item.unit}" />
            <span class="recipe-scaled-badge">${item.displayQty} ${item.unit}</span>
            <button type="button" class="icon-btn r-del" data-idx="${idx}" aria-label="Remove">✕</button>
          </div>`
        )
        .join('')}
    </div>

    <button id="addIngBtn" type="button" class="btn-secondary full-w">${t(state.lang, 'recipeAddIng')}</button>
  `;

  mount.querySelector('#rBase').addEventListener('change', (e) => { inp.baseServings = Math.max(1, Number(e.target.value)); saveState(); renderRecipeCalc(mount); });
  mount.querySelector('#rTarget').addEventListener('change', (e) => { inp.targetServings = Math.max(1, Number(e.target.value)); saveState(); renderRecipeCalc(mount); });

  mount.querySelectorAll('[data-rmult]').forEach((btn) => {
    btn.addEventListener('click', () => {
      inp.targetServings = Math.max(1, roundTo(inp.baseServings * Number(btn.dataset.rmult), 1));
      saveState();
      renderRecipeCalc(mount);
    });
  });

  mount.querySelectorAll('.r-name').forEach((el) => {
    el.addEventListener('change', (e) => { inp.ingredients[Number(el.dataset.idx)].name = e.target.value; saveState(); });
  });
  mount.querySelectorAll('.r-qty').forEach((el) => {
    el.addEventListener('change', (e) => { inp.ingredients[Number(el.dataset.idx)].qty = Number(e.target.value); saveState(); renderRecipeCalc(mount); });
  });
  mount.querySelectorAll('.r-unit').forEach((el) => {
    el.addEventListener('change', (e) => { inp.ingredients[Number(el.dataset.idx)].unit = e.target.value; saveState(); renderRecipeCalc(mount); });
  });
  mount.querySelectorAll('.r-del').forEach((el) => {
    el.addEventListener('click', () => { inp.ingredients.splice(Number(el.dataset.idx), 1); saveState(); renderRecipeCalc(mount); });
  });

  mount.querySelector('#addIngBtn').addEventListener('click', () => {
    inp.ingredients.push({ name: 'Sucre / Sugar', qty: 100, unit: 'g' });
    saveState();
    renderRecipeCalc(mount);
  });
}

// ---------------------------------------------------------------------------
// History, Entitlements, Theme, Onboarding & Modals
// ---------------------------------------------------------------------------
function renderHistory() {
  const list = document.getElementById('historyList');
  list.innerHTML = '';
  if (state.history.length === 0) {
    list.innerHTML = `<p class="card-desc">${t(state.lang, 'historyEmpty')}</p>`;
    return;
  }

  state.history.forEach((item) => {
    const row = document.createElement('div');
    row.className = 'history-item';
    row.innerHTML = `
      <div>
        <div class="hist-badge">${CALC_ICONS[item.calcId] || '🧮'} ${t(state.lang, `calcs.${item.calcId}`)}</div>
        <div class="hist-summary">${item.summary}</div>
      </div>
      <div class="hist-result">${item.result}</div>
    `;
    row.addEventListener('click', () => copyText(`${item.summary} = ${item.result}`));
    list.appendChild(row);
  });
}

function renderEntitlementUI() {
  const pro = isProFinanceUnlocked(entitlements);
  const headerBtn = document.getElementById('proHeaderBtn');
  const headerLbl = document.getElementById('proHeaderLabel');
  const desc = document.getElementById('proStatusDesc');
  const buyBtn = document.getElementById('settingsBuyProBtn');

  headerBtn.classList.toggle('unlocked', pro);
  headerLbl.textContent = pro ? t(state.lang, 'paidBadge') : t(state.lang, 'proBadge');
  desc.textContent = pro ? t(state.lang, 'proActiveDesc') : t(state.lang, 'proInactiveDesc');
  buyBtn.textContent = pro ? t(state.lang, 'proUnlockedBtn') : t(state.lang, 'buyProBtn');
  buyBtn.disabled = pro;
}

function applyTheme() {
  document.body.classList.toggle('theme-light', state.theme === 'light');
  document.getElementById('setThemeDark').classList.toggle('active', state.theme === 'dark');
  document.getElementById('setThemeLight').classList.toggle('active', state.theme === 'light');
}

function applyTranslations() {
  document.documentElement.lang = state.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const val = t(state.lang, key);
    if (typeof val === 'string') el.textContent = val;
  });

  document.getElementById('langToggleBtn').textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';
  document.getElementById('setLangFr').classList.toggle('active', state.lang === 'fr');
  document.getElementById('setLangEn').classList.toggle('active', state.lang === 'en');
  document.querySelectorAll('.curr-btn').forEach((b) => b.classList.toggle('active', b.dataset.curr === state.currency));
  document.getElementById('legalBody').textContent = t(state.lang, 'legalModalBody');

  applyTheme();
  renderCalcStrip();
  renderActiveCalc();
  renderConverterUI(document.getElementById('converterMount'));
  renderHistory();
  renderEntitlementUI();
  if (!document.getElementById('onboardingModal').classList.contains('hidden')) {
    renderOnboarding();
  }
}

function renderOnboarding() {
  const cards = I18N[state.lang].onboarding;
  const card = cards[onboardingStep] || cards[0];
  document.getElementById('onboardingIcon').textContent = card.icon;
  document.getElementById('onboardingTitle').textContent = card.title;
  document.getElementById('onboardingBody').textContent = card.body;
  document.getElementById('onboardingDots').innerHTML = cards
    .map((_, idx) => `<span class="ob-dot${idx === onboardingStep ? ' active' : ''}"></span>`)
    .join('');
  document.getElementById('onboardingNextBtn').textContent =
    onboardingStep < cards.length - 1 ? t(state.lang, 'onboardingNext') : t(state.lang, 'onboardingStart');
}

function openOnboarding() {
  onboardingStep = 0;
  renderOnboarding();
  document.getElementById('onboardingModal').classList.remove('hidden');
}

function closeOnboarding() {
  state.onboardingDone = true;
  saveState();
  document.getElementById('onboardingModal').classList.add('hidden');
}

function openProModal() {
  document.getElementById('proModal').classList.remove('hidden');
}

function closeProModal() {
  document.getElementById('proModal').classList.add('hidden');
}

function openLegal() {
  document.getElementById('legalBody').textContent = t(state.lang, 'legalModalBody');
  document.getElementById('legalModal').classList.remove('hidden');
}

function closeLegal() {
  document.getElementById('legalModal').classList.add('hidden');
}

// ---------------------------------------------------------------------------
// Event Wiring
// ---------------------------------------------------------------------------
function bindEvents() {
  document.querySelectorAll('.nav-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      triggerHaptic('light');
      const tab = btn.dataset.tab;
      document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`));
      if (tab === 'converter') renderConverterUI(document.getElementById('converterMount'));
      if (tab === 'history') renderHistory();
    });
  });

  const setLang = (lang) => {
    triggerHaptic('light');
    state.lang = lang;
    saveState();
    applyTranslations();
  };
  document.getElementById('langToggleBtn').addEventListener('click', () => setLang(state.lang === 'fr' ? 'en' : 'fr'));
  document.getElementById('setLangFr').addEventListener('click', () => setLang('fr'));
  document.getElementById('setLangEn').addEventListener('click', () => setLang('en'));

  document.getElementById('setThemeDark').addEventListener('click', () => { state.theme = 'dark'; saveState(); applyTheme(); });
  document.getElementById('setThemeLight').addEventListener('click', () => { state.theme = 'light'; saveState(); applyTheme(); });

  document.querySelectorAll('.curr-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.currency = btn.dataset.curr;
      saveState();
      applyTranslations();
    });
  });

  document.getElementById('favToggleBtn').addEventListener('click', () => {
    triggerHaptic('light');
    const wasFav = state.favorites.includes(state.activeCalc);
    state.favorites = toggleFavoriteCalc(state.favorites, state.activeCalc);
    saveState();
    renderCalcStrip();
    renderActiveCalc();
    showToast(t(state.lang, wasFav ? 'favoriteRemoved' : 'favoriteAdded'));
  });

  document.getElementById('saveTapeBtn').addEventListener('click', () => {
    triggerHaptic('medium');
    state.history = addHistoryEntry(state.history, {
      calcId: state.activeCalc,
      summary: lastOutputSummary.summary,
      result: lastOutputSummary.result
    });
    saveState();
    renderHistory();
    showToast(t(state.lang, 'savedTapeToast'));
  });

  document.getElementById('copyResultBtn').addEventListener('click', () => {
    copyText(`${lastOutputSummary.summary} = ${lastOutputSummary.result}`);
  });

  document.getElementById('shareResultBtn').addEventListener('click', () => {
    shareText('CalcProUnit', `${lastOutputSummary.summary} → ${lastOutputSummary.result}`);
  });

  document.getElementById('copyConvBtn').addEventListener('click', () => {
    const inp = state.inputs.converter;
    const cat = UNIT_CATEGORIES[inp.category];
    const out = roundTo(convertUnit(inp.category, inp.value, inp.fromUnit, inp.toUnit), 4);
    copyText(`${inp.value} ${cat.units[inp.fromUnit].label} = ${out} ${cat.units[inp.toUnit].label}`);
  });

  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    state.history = [];
    saveState();
    renderHistory();
  });

  // Pro Finance Pack IAP
  document.getElementById('proHeaderBtn').addEventListener('click', () => {
    if (!isProFinanceUnlocked(entitlements)) openProModal();
    else showToast(t(state.lang, 'proUnlockedBtn'));
  });
  document.getElementById('settingsBuyProBtn').addEventListener('click', openProModal);
  document.getElementById('proCloseBtn').addEventListener('click', closeProModal);

  document.getElementById('purchaseProBtn').addEventListener('click', async () => {
    triggerHaptic('medium');
    entitlements = await purchaseProFinancePack(localStorage);
    closeProModal();
    renderEntitlementUI();
    renderActiveCalc();
    showToast(t(state.lang, 'paywall.unlockedToast'));
  });

  const handleRestore = async () => {
    const res = await restorePurchases(localStorage);
    entitlements = res.state;
    renderEntitlementUI();
    renderActiveCalc();
    showToast(t(state.lang, res.restored ? 'purchasesRestored' : 'noPurchasesFound'));
  };
  document.getElementById('restoreBtn').addEventListener('click', handleRestore);
  document.getElementById('pwRestoreBtn').addEventListener('click', handleRestore);

  // Legal & Onboarding
  document.getElementById('replayOnboardingBtn').addEventListener('click', openOnboarding);
  document.getElementById('openPrivacyBtn').addEventListener('click', openLegal);
  document.getElementById('pwLegalBtn').addEventListener('click', openLegal);
  document.getElementById('legalCloseBtn').addEventListener('click', closeLegal);
  document.getElementById('legalOkBtn').addEventListener('click', closeLegal);

  document.getElementById('onboardingSkipBtn').addEventListener('click', closeOnboarding);
  document.getElementById('onboardingNextBtn').addEventListener('click', () => {
    if (onboardingStep < I18N[state.lang].onboarding.length - 1) {
      onboardingStep += 1;
      renderOnboarding();
    } else {
      closeOnboarding();
    }
  });
}

bindEvents();
applyTranslations();
if (!state.onboardingDone) {
  openOnboarding();
}
