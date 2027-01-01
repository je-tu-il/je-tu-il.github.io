// CalcProUnit — Pure precision calculation engine for 8 calculators, 10-category unit converter,
// SVG chart data builders, history tape, favorites & complete FR/EN i18n.

export const CALCULATOR_IDS = [
  'vat',
  'mortgage',
  'compound',
  'converter',
  'trip',
  'discount',
  'pace',
  'recipe'
];

export const VAT_PRESETS = [20, 10, 5.5, 2.1, 19, 8.1];

export function safeNum(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function roundTo(value, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round((safeNum(value, 0) + Number.EPSILON) * factor) / factor;
}

export function formatMoney(value, currency = '€', decimals = 2) {
  const num = roundTo(value, decimals);
  const formatted = num.toLocaleString('fr-FR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return currency === '$' || currency === '£' ? `${currency}${formatted}` : `${formatted} ${currency}`;
}

// ---------------------------------------------------------------------------
// 1. TVA / HT-TTC & Margin / Markup
// ---------------------------------------------------------------------------
export function calcVatAndMargin({
  direction = 'htToTtc', // 'htToTtc' | 'ttcToHt'
  amount = 100,
  vatRate = 20,
  costHt = 60,
  sellHt = 100
} = {}) {
  const amt = Math.max(0, safeNum(amount, 0));
  const rate = Math.max(0, safeNum(vatRate, 0));
  const mult = 1 + rate / 100;

  let ht;
  let ttc;
  if (direction === 'ttcToHt') {
    ttc = amt;
    ht = mult > 0 ? amt / mult : amt;
  } else {
    ht = amt;
    ttc = amt * mult;
  }
  const vatAmount = ttc - ht;

  const cost = Math.max(0, safeNum(costHt, 0));
  const sell = Math.max(0, safeNum(sellHt, 0));
  const grossMargin = sell - cost;
  const marginRatePct = sell > 0 ? (grossMargin / sell) * 100 : 0;
  const markupRatePct = cost > 0 ? (grossMargin / cost) * 100 : 0;
  const coefficient = cost > 0 ? sell / cost : 0;

  return {
    ht: roundTo(ht, 2),
    ttc: roundTo(ttc, 2),
    vatAmount: roundTo(vatAmount, 2),
    vatRate: roundTo(rate, 2),
    grossMargin: roundTo(grossMargin, 2),
    marginRatePct: roundTo(marginRatePct, 2),
    markupRatePct: roundTo(markupRatePct, 2),
    coefficient: roundTo(coefficient, 3)
  };
}

// ---------------------------------------------------------------------------
// 2. Mortgage / Loan Calculator + Yearly Amortization Schedule
// ---------------------------------------------------------------------------
export function calcMortgage({
  principal = 250000,
  annualRatePct = 3.6,
  years = 20,
  insuranceRatePct = 0.34,
  extraMonthly = 0
} = {}) {
  const P = Math.max(0, safeNum(principal, 0));
  const y = Math.max(1, Math.min(50, Math.round(safeNum(years, 20))));
  const annualRate = Math.max(0, safeNum(annualRatePct, 0));
  const insRate = Math.max(0, safeNum(insuranceRatePct, 0));
  const extra = Math.max(0, safeNum(extraMonthly, 0));

  const n = y * 12;
  const r = annualRate / 100 / 12;
  const monthlyInsurance = (P * (insRate / 100)) / 12;

  let baseMonthlyPI = 0;
  if (P > 0) {
    if (r === 0) {
      baseMonthlyPI = P / n;
    } else {
      const pow = (1 + r) ** n;
      baseMonthlyPI = (P * (r * pow)) / (pow - 1);
    }
  }

  let balance = P;
  let totalInterest = 0;
  let totalPrincipal = 0;
  let totalInsurance = 0;
  let actualMonths = 0;
  const schedule = [];

  for (let year = 1; year <= y && balance > 0.01; year++) {
    let yearInterest = 0;
    let yearPrincipal = 0;
    let yearInsurance = 0;

    for (let m = 0; m < 12 && balance > 0.01; m++) {
      actualMonths++;
      const interest = balance * r;
      let principalPaid = baseMonthlyPI + extra - interest;
      if (principalPaid > balance) {
        principalPaid = balance;
      }
      balance = Math.max(0, balance - principalPaid);
      yearInterest += interest;
      yearPrincipal += principalPaid;
      yearInsurance += monthlyInsurance;
    }

    totalInterest += yearInterest;
    totalPrincipal += yearPrincipal;
    totalInsurance += yearInsurance;

    schedule.push({
      year,
      principalPaid: roundTo(yearPrincipal, 2),
      interestPaid: roundTo(yearInterest, 2),
      remainingBalance: roundTo(balance, 2),
      cumulativePrincipal: roundTo(totalPrincipal, 2),
      cumulativeInterest: roundTo(totalInterest, 2)
    });
  }

  const totalCost = totalPrincipal + totalInterest + totalInsurance;
  const principalSharePct = totalCost > 0 ? (totalPrincipal / totalCost) * 100 : 100;
  const interestSharePct = totalCost > 0 ? (totalInterest / totalCost) * 100 : 0;
  const insuranceSharePct = totalCost > 0 ? (totalInsurance / totalCost) * 100 : 0;

  return {
    monthlyPI: roundTo(baseMonthlyPI, 2),
    monthlyInsurance: roundTo(monthlyInsurance, 2),
    totalMonthly: roundTo(baseMonthlyPI + monthlyInsurance + extra, 2),
    totalPrincipal: roundTo(totalPrincipal, 2),
    totalInterest: roundTo(totalInterest, 2),
    totalInsurance: roundTo(totalInsurance, 2),
    totalCost: roundTo(totalCost, 2),
    actualMonths,
    monthsSaved: Math.max(0, n - actualMonths),
    principalSharePct: roundTo(principalSharePct, 1),
    interestSharePct: roundTo(interestSharePct, 1),
    insuranceSharePct: roundTo(insuranceSharePct, 1),
    schedule
  };
}

// ---------------------------------------------------------------------------
// 3. Compound Interest & DCA Investment Simulator
// ---------------------------------------------------------------------------
export function calcCompoundDca({
  initial = 5000,
  monthlyContribution = 300,
  annualReturnPct = 7,
  years = 15,
  inflationPct = 0
} = {}) {
  const init = Math.max(0, safeNum(initial, 0));
  const monthly = Math.max(0, safeNum(monthlyContribution, 0));
  const y = Math.max(1, Math.min(60, Math.round(safeNum(years, 15))));
  const annualR = safeNum(annualReturnPct, 0) / 100;
  const infl = Math.max(0, safeNum(inflationPct, 0)) / 100;
  const monthlyR = annualR / 12;

  let balance = init;
  let contributed = init;
  const series = [
    {
      year: 0,
      contributed: roundTo(contributed, 2),
      balance: roundTo(balance, 2),
      realBalance: roundTo(balance, 2),
      earnings: 0
    }
  ];

  for (let year = 1; year <= y; year++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyR) + monthly;
      contributed += monthly;
    }
    const realFactor = infl > 0 ? (1 + infl) ** year : 1;
    const realBalance = balance / realFactor;
    series.push({
      year,
      contributed: roundTo(contributed, 2),
      balance: roundTo(balance, 2),
      realBalance: roundTo(realBalance, 2),
      earnings: roundTo(balance - contributed, 2)
    });
  }

  const last = series[series.length - 1];
  const multiple = last.contributed > 0 ? last.balance / last.contributed : 1;

  return {
    finalBalance: last.balance,
    realFinalBalance: last.realBalance,
    totalContributed: last.contributed,
    totalEarnings: last.earnings,
    multiple: roundTo(multiple, 2),
    series
  };
}

export function buildCompoundSvgModel(series = [], width = 320, height = 148, pad = 16) {
  if (!Array.isArray(series) || series.length < 2) {
    return { balancePath: '', contributedPath: '', balanceArea: '', maxVal: 0 };
  }
  const maxVal = Math.max(1, ...series.map((s) => Math.max(s.balance, s.contributed)));
  const innerW = width - pad * 2;
  const innerH = height - pad * 2;
  const stepX = innerW / (series.length - 1);

  const mapY = (v) => Number((pad + innerH - (v / maxVal) * innerH).toFixed(1));
  const mapX = (i) => Number((pad + i * stepX).toFixed(1));

  const balancePath = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapX(i)} ${mapY(s.balance)}`).join(' ');
  const contributedPath = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${mapX(i)} ${mapY(s.contributed)}`).join(' ');
  const bottomY = Number((height - pad).toFixed(1));
  const balanceArea = `${balancePath} L ${mapX(series.length - 1)} ${bottomY} L ${mapX(0)} ${bottomY} Z`;

  return { balancePath, contributedPath, balanceArea, maxVal };
}

// ---------------------------------------------------------------------------
// 4. 10-Category Unit Converter
// ---------------------------------------------------------------------------
export const UNIT_CATEGORIES = {
  length: {
    base: 'm',
    units: {
      mm: { label: 'mm', factor: 0.001 },
      cm: { label: 'cm', factor: 0.01 },
      m: { label: 'm', factor: 1 },
      km: { label: 'km', factor: 1000 },
      in: { label: 'in', factor: 0.0254 },
      ft: { label: 'ft', factor: 0.3048 },
      yd: { label: 'yd', factor: 0.9144 },
      mi: { label: 'mi', factor: 1609.344 },
      nmi: { label: 'nmi', factor: 1852 }
    }
  },
  mass: {
    base: 'kg',
    units: {
      mg: { label: 'mg', factor: 0.000001 },
      g: { label: 'g', factor: 0.001 },
      kg: { label: 'kg', factor: 1 },
      t: { label: 't', factor: 1000 },
      oz: { label: 'oz', factor: 0.028349523125 },
      lb: { label: 'lb', factor: 0.45359237 },
      st: { label: 'st', factor: 6.35029318 }
    }
  },
  temperature: {
    base: 'C',
    special: true,
    units: {
      C: { label: '°C' },
      F: { label: '°F' },
      K: { label: 'K' }
    }
  },
  volume: {
    base: 'L',
    units: {
      mL: { label: 'mL', factor: 0.001 },
      cL: { label: 'cL', factor: 0.01 },
      L: { label: 'L', factor: 1 },
      m3: { label: 'm³', factor: 1000 },
      floz: { label: 'fl oz (US)', factor: 0.0295735295625 },
      cup: { label: 'cup (US)', factor: 0.2365882365 },
      pt: { label: 'pt (US)', factor: 0.473176473 },
      gal: { label: 'gal (US)', factor: 3.785411784 }
    }
  },
  area: {
    base: 'm2',
    units: {
      cm2: { label: 'cm²', factor: 0.0001 },
      m2: { label: 'm²', factor: 1 },
      ha: { label: 'ha', factor: 10000 },
      km2: { label: 'km²', factor: 1000000 },
      sqft: { label: 'ft²', factor: 0.09290304 },
      acre: { label: 'acre', factor: 4046.8564224 },
      sqmi: { label: 'mi²', factor: 2589988.110336 }
    }
  },
  speed: {
    base: 'ms',
    units: {
      ms: { label: 'm/s', factor: 1 },
      kmh: { label: 'km/h', factor: 1 / 3.6 },
      mph: { label: 'mph', factor: 0.44704 },
      kn: { label: 'knots', factor: 1852 / 3600 }
    }
  },
  data: {
    base: 'B',
    units: {
      B: { label: 'B', factor: 1 },
      KB: { label: 'KB', factor: 1000 },
      MB: { label: 'MB', factor: 1e6 },
      GB: { label: 'GB', factor: 1e9 },
      TB: { label: 'TB', factor: 1e12 },
      KiB: { label: 'KiB', factor: 1024 },
      MiB: { label: 'MiB', factor: 1024 ** 2 },
      GiB: { label: 'GiB', factor: 1024 ** 3 }
    }
  },
  pressure: {
    base: 'Pa',
    units: {
      Pa: { label: 'Pa', factor: 1 },
      kPa: { label: 'kPa', factor: 1000 },
      bar: { label: 'bar', factor: 100000 },
      psi: { label: 'psi', factor: 6894.757293168 },
      atm: { label: 'atm', factor: 101325 }
    }
  },
  energy: {
    base: 'J',
    units: {
      J: { label: 'J', factor: 1 },
      kJ: { label: 'kJ', factor: 1000 },
      cal: { label: 'cal', factor: 4.184 },
      kcal: { label: 'kcal', factor: 4184 },
      Wh: { label: 'Wh', factor: 3600 },
      kWh: { label: 'kWh', factor: 3600000 },
      BTU: { label: 'BTU', factor: 1055.05585262 }
    }
  },
  cooking: {
    base: 'mL',
    units: {
      mL: { label: 'mL', factor: 1 },
      tsp: { label: 'tsp (5 mL)', factor: 5 },
      tbsp: { label: 'tbsp (15 mL)', factor: 15 },
      cup: { label: 'cup (240 mL)', factor: 240 },
      floz: { label: 'fl oz', factor: 29.5735 },
      g_flour: { label: 'g (Flour)', factor: 1 / 0.53 },
      g_sugar: { label: 'g (Sugar)', factor: 1 / 0.85 },
      g_butter: { label: 'g (Butter)', factor: 1 / 0.91 }
    }
  }
};

export function convertUnit(categoryKey, value, fromUnit, toUnit) {
  const cat = UNIT_CATEGORIES[categoryKey];
  if (!cat) return NaN;
  const val = safeNum(value, 0);
  if (!cat.units[fromUnit] || !cat.units[toUnit]) return NaN;
  if (fromUnit === toUnit) return val;

  if (categoryKey === 'temperature') {
    let celsius;
    if (fromUnit === 'C') celsius = val;
    else if (fromUnit === 'F') celsius = ((val - 32) * 5) / 9;
    else celsius = val - 273.15;

    if (toUnit === 'C') return celsius;
    if (toUnit === 'F') return (celsius * 9) / 5 + 32;
    return celsius + 273.15;
  }

  const baseVal = val * cat.units[fromUnit].factor;
  return baseVal / cat.units[toUnit].factor;
}

// ---------------------------------------------------------------------------
// 5. Fuel & EV Trip Cost Splitter
// ---------------------------------------------------------------------------
export function calcTripCost({
  distanceKm = 450,
  consumptionPer100 = 6.2,
  unitPrice = 1.85,
  tolls = 32,
  passengers = 3,
  mode = 'fuel' // 'fuel' | 'ev'
} = {}) {
  const dist = Math.max(0, safeNum(distanceKm, 0));
  const cons = Math.max(0, safeNum(consumptionPer100, 0));
  const price = Math.max(0, safeNum(unitPrice, 0));
  const toll = Math.max(0, safeNum(tolls, 0));
  const pax = Math.max(1, Math.round(safeNum(passengers, 1)));

  const totalEnergyUsed = (dist * cons) / 100;
  const energyCost = totalEnergyUsed * price;
  const totalCost = energyCost + toll;
  const costPerPassenger = totalCost / pax;
  const costPerKm = dist > 0 ? totalCost / dist : 0;
  // Average lifecycle CO2 factor: ~2.31 kg/L gasoline vs ~0.06 kg/kWh EU/FR grid average
  const co2Kg = mode === 'ev' ? totalEnergyUsed * 0.06 : totalEnergyUsed * 2.31;

  return {
    mode,
    totalEnergyUsed: roundTo(totalEnergyUsed, 2),
    energyCost: roundTo(energyCost, 2),
    tolls: roundTo(toll, 2),
    totalCost: roundTo(totalCost, 2),
    costPerPassenger: roundTo(costPerPassenger, 2),
    costPerKm: roundTo(costPerKm, 3),
    co2Kg: roundTo(co2Kg, 1)
  };
}

// ---------------------------------------------------------------------------
// 6. Discount & Tax Stacker + Tip Splitter
// ---------------------------------------------------------------------------
export function calcDiscountTip({
  originalPrice = 120,
  discount1Pct = 20,
  discount2Pct = 10,
  taxPct = 0,
  tipPct = 10,
  splitCount = 2
} = {}) {
  const orig = Math.max(0, safeNum(originalPrice, 0));
  const d1 = Math.max(0, Math.min(100, safeNum(discount1Pct, 0)));
  const d2 = Math.max(0, Math.min(100, safeNum(discount2Pct, 0)));
  const tax = Math.max(0, safeNum(taxPct, 0));
  const tip = Math.max(0, safeNum(tipPct, 0));
  const split = Math.max(1, Math.round(safeNum(splitCount, 1)));

  const afterD1 = orig * (1 - d1 / 100);
  const afterD2 = afterD1 * (1 - d2 / 100);
  const totalSaved = orig - afterD2;
  const effectiveDiscountPct = orig > 0 ? (totalSaved / orig) * 100 : 0;
  const taxAmount = afterD2 * (tax / 100);
  const subtotalWithTax = afterD2 + taxAmount;
  const tipAmount = subtotalWithTax * (tip / 100);
  const finalTotal = subtotalWithTax + tipAmount;
  const perPerson = finalTotal / split;

  return {
    afterDiscounts: roundTo(afterD2, 2),
    totalSaved: roundTo(totalSaved, 2),
    effectiveDiscountPct: roundTo(effectiveDiscountPct, 2),
    taxAmount: roundTo(taxAmount, 2),
    tipAmount: roundTo(tipAmount, 2),
    finalTotal: roundTo(finalTotal, 2),
    perPerson: roundTo(perPerson, 2)
  };
}

// ---------------------------------------------------------------------------
// 7. Running Pace & Race Finish Time Predictor (Riegel Formula)
// ---------------------------------------------------------------------------
export function formatHms(totalSeconds) {
  const secs = Math.max(0, Math.round(safeNum(totalSeconds, 0)));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function calcRunningPace({ distanceKm = 10, timeSeconds = 3000 } = {}) {
  const dist = Math.max(0.1, safeNum(distanceKm, 10));
  const secs = Math.max(1, safeNum(timeSeconds, 3000));

  const paceSecPerKm = secs / dist;
  const paceSecPerMi = paceSecPerKm * 1.609344;
  const speedKmh = (dist / secs) * 3600;
  const speedMph = speedKmh / 1.609344;

  // Riegel race endurance formula: T2 = T1 * (D2 / D1)^1.06
  const predict = (targetKm) => {
    const predictedSec = secs * (targetKm / dist) ** 1.06;
    return {
      distanceKm: targetKm,
      seconds: Math.round(predictedSec),
      formatted: formatHms(predictedSec),
      paceKm: formatHms(predictedSec / targetKm)
    };
  };

  return {
    paceSecPerKm: roundTo(paceSecPerKm, 1),
    paceKmFormatted: formatHms(paceSecPerKm),
    paceMiFormatted: formatHms(paceSecPerMi),
    speedKmh: roundTo(speedKmh, 2),
    speedMph: roundTo(speedMph, 2),
    predictions: {
      k5: predict(5),
      k10: predict(10),
      half: predict(21.0975),
      marathon: predict(42.195)
    }
  };
}

// ---------------------------------------------------------------------------
// 8. Recipe Portion Scaler
// ---------------------------------------------------------------------------
export function formatSmartQuantity(value) {
  const v = Math.max(0, safeNum(value, 0));
  if (v === 0) return '0';
  if (v >= 100) return String(Math.round(v));
  if (v >= 10) return String(roundTo(v, 1));
  // Culinary fractions for small quantities
  const whole = Math.floor(v);
  const frac = v - whole;
  const fractions = [
    [0.125, '⅛'],
    [0.25, '¼'],
    [0.333, '⅓'],
    [0.5, '½'],
    [0.667, '⅔'],
    [0.75, '¾']
  ];
  for (const [target, sym] of fractions) {
    if (Math.abs(frac - target) < 0.03) {
      return whole > 0 ? `${whole} ${sym}` : sym;
    }
  }
  return String(roundTo(v, 2));
}

export function scaleRecipe({ baseServings = 4, targetServings = 6, ingredients = [] } = {}) {
  const base = Math.max(1, safeNum(baseServings, 4));
  const target = Math.max(1, safeNum(targetServings, 4));
  const factor = target / base;

  const scaled = (Array.isArray(ingredients) ? ingredients : []).map((item) => {
    const qty = Math.max(0, safeNum(item.qty, 0));
    const newQty = qty * factor;
    return {
      name: String(item.name || '').trim(),
      unit: String(item.unit || '').trim(),
      originalQty: qty,
      scaledQty: roundTo(newQty, 3),
      displayQty: formatSmartQuantity(newQty)
    };
  });

  return {
    baseServings: base,
    targetServings: target,
    factor: roundTo(factor, 3),
    ingredients: scaled
  };
}

// ---------------------------------------------------------------------------
// History Tape & Favorites
// ---------------------------------------------------------------------------
export function addHistoryEntry(history = [], entry, maxItems = 50) {
  const next = [
    {
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      calcId: entry.calcId || 'vat',
      summary: String(entry.summary || '').slice(0, 120),
      result: String(entry.result || '').slice(0, 80),
      createdAt: entry.createdAt || new Date().toISOString()
    },
    ...(Array.isArray(history) ? history : [])
  ];
  return next.slice(0, maxItems);
}

export function toggleFavoriteCalc(favorites = [], calcId) {
  const set = new Set(Array.isArray(favorites) ? favorites : []);
  if (set.has(calcId)) set.delete(calcId);
  else set.add(calcId);
  return [...set];
}

// ---------------------------------------------------------------------------
// Complete FR / EN Localization
// ---------------------------------------------------------------------------
export const I18N = {
  fr: {
    appName: 'CalcProUnit',
    tagline: '8 Calculateurs Pro · Zéro Pub',
    tabs: {
      calculators: 'Calculateurs',
      converter: 'Unités',
      history: 'Historique',
      settings: 'Réglages'
    },
    calcs: {
      vat: 'TVA & Marge',
      mortgage: 'Prêt Immo',
      compound: 'Intérêts & DCA',
      converter: 'Unités (10)',
      trip: 'Trajet Carbu/VE',
      discount: 'Remise & Pourboire',
      pace: 'Allure Course',
      recipe: 'Recettes xN'
    },
    unitCats: {
      length: 'Longueur',
      mass: 'Masse',
      temperature: 'Température',
      volume: 'Volume',
      area: 'Surface',
      speed: 'Vitesse',
      data: 'Données',
      pressure: 'Pression',
      energy: 'Énergie',
      cooking: 'Cuisine'
    },
    favoritesTitle: 'Favoris',
    allCalcsTitle: 'Tous les outils',
    copyResult: 'Copier',
    shareResult: 'Partager',
    saveTape: 'Mémoriser',
    copiedToast: 'Résultat copié !',
    savedTapeToast: 'Ajouté à l’historique !',
    favoriteAdded: 'Ajouté aux favoris',
    favoriteRemoved: 'Retiré des favoris',
    proBadge: 'PRO PACK',
    paidBadge: 'COMPLET',
    zeroAdsBadge: '0 PUB',
    // VAT
    vatDirHtToTtc: 'HT → TTC',
    vatDirTtcToHt: 'TTC → HT',
    vatAmountLabel: 'Montant',
    vatRateLabel: 'Taux TVA (%)',
    vatResultHt: 'Montant HT',
    vatResultVat: 'TVA',
    vatResultTtc: 'Montant TTC',
    marginSectionTitle: 'Marge & Coefficient',
    costHtLabel: 'Prix d’achat HT',
    sellHtLabel: 'Prix de vente HT',
    grossMargin: 'Marge brute',
    marginRate: 'Taux de marge',
    markupRate: 'Taux de marque',
    coeffLabel: 'Coefficient',
    // Mortgage
    loanPrincipal: 'Montant emprunté',
    loanRate: 'Taux annuel (%)',
    loanYears: 'Durée (ans)',
    loanInsurance: 'Assurance annuelle (%)',
    loanExtraMonthly: 'Remb. anticipé / mois (Pro Pack)',
    monthlyTotal: 'Mensualité totale',
    monthlyPI: 'Capital + Intérêts',
    monthlyIns: 'Assurance / mois',
    totalInterest: 'Coût des intérêts',
    totalInsurance: 'Coût assurance',
    totalPaid: 'Coût total crédit',
    monthsSaved: 'Mois économisés',
    chartPrincipal: 'Capital',
    chartInterest: 'Intérêts',
    chartInsurance: 'Assurance',
    amortizationTitle: 'Tableau d’amortissement annuel',
    colYear: 'An',
    colPrincipal: 'Capital',
    colInterest: 'Intérêts',
    colBalance: 'Restant',
    exportCsvBtn: 'Exporter tableau CSV (Pro Pack)',
    // Compound
    initialCapital: 'Capital initial',
    monthlyDca: 'Versement mensuel (DCA)',
    annualReturn: 'Rendement annuel (%)',
    horizonYears: 'Horizon (ans)',
    inflationRate: 'Inflation annuelle (%) (Pro Pack)',
    finalCapital: 'Capital final',
    realCapital: 'Pouvoir d’achat réel',
    totalInvested: 'Total versé',
    totalGains: 'Intérêts composés',
    growthMultiple: 'Multiplicateur',
    // Converter
    convCategory: 'Catégorie',
    convValue: 'Valeur',
    convFrom: 'De',
    convTo: 'Vers',
    convSwap: 'Inverser',
    convQuickTable: 'Équivalences rapides',
    // Trip
    tripModeFuel: 'Thermique (L/100)',
    tripModeEv: 'Électrique (kWh/100)',
    tripDistance: 'Distance (km)',
    tripConsFuel: 'Conso (L/100 km)',
    tripConsEv: 'Conso (kWh/100 km)',
    tripPriceFuel: 'Prix carburant (/L)',
    tripPriceEv: 'Prix recharge (/kWh)',
    tripTolls: 'Péages',
    tripPassengers: 'Passagers',
    tripPerPerson: 'Par passager',
    tripTotal: 'Coût total trajet',
    tripEnergyCost: 'Énergie / Carburant',
    tripPerKm: 'Coût au km',
    tripCo2: 'CO₂ estimé',
    // Discount
    discPrice: 'Prix initial',
    discFirst: '1ère remise (%)',
    discSecond: '2ème remise (%)',
    discTax: 'Taxe (%)',
    discTip: 'Pourboire (%)',
    discSplit: 'Partage (pers.)',
    discFinal: 'Total à payer',
    discPerPerson: 'Par personne',
    discSaved: 'Économie totale',
    discEffective: 'Remise réelle',
    // Pace
    paceDist: 'Distance (km)',
    paceHours: 'Heures',
    paceMins: 'Minutes',
    paceSecs: 'Secondes',
    paceKm: 'Allure / km',
    paceMi: 'Allure / mile',
    paceSpeed: 'Vitesse',
    pacePredictions: 'Prédictions chrono (Formule Riegel)',
    // Recipe
    recipeBase: 'Portions recette',
    recipeTarget: 'Portions voulues',
    recipeFactor: 'Facteur',
    recipeAddIng: '+ Ajouter un ingrédient',
    recipeIngName: 'Ingrédient',
    recipeQty: 'Qté',
    recipeUnit: 'Unité',
    // History
    historyTitle: 'Bande d’historique',
    historyEmpty: 'Appuyez sur « Mémoriser » sur n’importe quel calculateur pour conserver un calcul ici.',
    clearHistory: 'Effacer',
    // Settings
    settingsTitle: 'Réglages & Pack Pro',
    language: 'Langue',
    themeLabel: 'Thème d’affichage',
    themeDark: 'Sombre',
    themeLight: 'Clair',
    currencyLabel: 'Devise par défaut',
    proCardTitle: 'Pack Finance Pro (Achat unique 1,99 €)',
    proActiveDesc: 'Pack Finance Pro débloqué à vie : export CSV d’amortissement, ajustement inflation DCA et simulation de remboursement anticipé actifs.',
    proInactiveDesc: 'CalcProUnit est 100% sans pub. Débloquez à vie l’ajustement inflation DCA, la simulation de remboursement anticipé et l’export CSV.',
    buyProBtn: 'Débloquer à vie · 1,99 €',
    proUnlockedBtn: 'Pack Finance Pro actif ✓',
    restorePurchases: 'Restaurer les achats',
    purchasesRestored: 'Achat vérifié et restauré.',
    noPurchasesFound: 'Aucun achat additionnel trouvé sur ce compte.',
    replayOnboarding: 'Revoir l’introduction',
    privacyTerms: 'Confidentialité & Conditions',
    versionLabel: 'Version 1.0.0 · App Payante Sans Pub · 100% Hors-ligne',
    paywall: {
      title: 'Pack Finance Pro',
      subtitle: 'Paiement unique 1,99 € · Aucun abonnement · À vie',
      feat1: 'Simulation de remboursement anticipé mensuel sur prêt immobilier',
      feat2: 'Export CSV complet du tableau d’amortissement annuel',
      feat3: 'Pouvoir d’achat réel ajusté à l’inflation sur le simulateur DCA',
      feat4: 'Zéro publicité, zéro abonnement, utilisable 100% hors-ligne',
      cta: 'Débloquer le Pack Pro · 1,99 €',
      legal: 'Achat intégré unique non renouvelable facturé via Apple App Store ou Google Play. Restaurable à tout moment sur tous vos appareils.',
      unlockedToast: 'Pack Finance Pro débloqué à vie !'
    },
    onboarding: [
      {
        icon: '🧮',
        title: '8 Calculateurs Haute Précision',
        body: 'TVA/Marge, Prêt immobilier avec graphique, Intérêts composés DCA, Trajet Carbu/VE, Remises, Allure course et Recettes.'
      },
      {
        icon: '📐',
        title: 'Convertisseur 10 Catégories',
        body: 'Longueur, Masse, Température, Volume, Surface, Vitesse, Données, Pression, Énergie et Cuisine instantanément hors-ligne.'
      },
      {
        icon: '⚡',
        title: 'Rapide, Privé & Sans Publicité',
        body: 'Zéro tracking, zéro pub. Épinglez vos outils favoris, copiez en un geste et retrouvez tous vos calculs dans l’historique.'
      }
    ],
    onboardingSkip: 'Passer',
    onboardingNext: 'Suivant',
    onboardingStart: 'Ouvrir CalcProUnit',
    legalModalTitle: 'Confidentialité & Conditions',
    legalModalBody: `CalcProUnit est un utilitaire 100% hors-ligne et sans publicité.

1. Zéro collecte de données : Vos calculs, favoris, historique et préférences restent strictement enregistrés sur votre appareil. Aucune télémétrie, aucun traceur publicitaire, aucune création de compte.

2. Précision financière : Les résultats financiers (prêt, TVA, intérêts composés) sont fournis à titre informatif et d'aide à la décision. Vérifiez toujours les offres contractuelles auprès de votre établissement financier ou comptable.

3. Achats intégrés : Le Pack Finance Pro est un achat unique (1,99 €) géré par Apple App Store ou Google Play, restaurable à tout moment.

4. Contact : support@jetuil.app`
  },
  en: {
    appName: 'CalcProUnit',
    tagline: '8 Precision Calculators · Zero Ads',
    tabs: {
      calculators: 'Calculators',
      converter: 'Units',
      history: 'History',
      settings: 'Settings'
    },
    calcs: {
      vat: 'VAT & Margin',
      mortgage: 'Mortgage',
      compound: 'Compound DCA',
      converter: 'Units (10)',
      trip: 'Fuel & EV Trip',
      discount: 'Discount & Tip',
      pace: 'Running Pace',
      recipe: 'Recipe Scaler'
    },
    unitCats: {
      length: 'Length',
      mass: 'Mass',
      temperature: 'Temperature',
      volume: 'Volume',
      area: 'Area',
      speed: 'Speed',
      data: 'Data',
      pressure: 'Pressure',
      energy: 'Energy',
      cooking: 'Cooking'
    },
    favoritesTitle: 'Pinned Favorites',
    allCalcsTitle: 'All Calculators',
    copyResult: 'Copy',
    shareResult: 'Share',
    saveTape: 'Save',
    copiedToast: 'Result copied!',
    savedTapeToast: 'Saved to history tape!',
    favoriteAdded: 'Pinned to favorites',
    favoriteRemoved: 'Removed from favorites',
    proBadge: 'PRO PACK',
    paidBadge: 'FULL APP',
    zeroAdsBadge: 'AD-FREE',
    vatDirHtToTtc: 'Net → Gross',
    vatDirTtcToHt: 'Gross → Net',
    vatAmountLabel: 'Amount',
    vatRateLabel: 'VAT / Tax Rate (%)',
    vatResultHt: 'Net (Excl. Tax)',
    vatResultVat: 'Tax Amount',
    vatResultTtc: 'Gross (Incl. Tax)',
    marginSectionTitle: 'Margin & Markup',
    costHtLabel: 'Unit Cost (Net)',
    sellHtLabel: 'Selling Price (Net)',
    grossMargin: 'Gross Profit',
    marginRate: 'Profit Margin',
    markupRate: 'Markup',
    coeffLabel: 'Multiplier',
    loanPrincipal: 'Loan Amount',
    loanRate: 'Annual Interest (%)',
    loanYears: 'Term (Years)',
    loanInsurance: 'Annual Insurance (%)',
    loanExtraMonthly: 'Extra Monthly Payment (Pro Pack)',
    monthlyTotal: 'Total Monthly Payment',
    monthlyPI: 'Principal & Interest',
    monthlyIns: 'Monthly Insurance',
    totalInterest: 'Total Interest',
    totalInsurance: 'Total Insurance',
    totalPaid: 'Total Loan Cost',
    monthsSaved: 'Months Saved',
    chartPrincipal: 'Principal',
    chartInterest: 'Interest',
    chartInsurance: 'Insurance',
    amortizationTitle: 'Yearly Amortization Schedule',
    colYear: 'Yr',
    colPrincipal: 'Principal',
    colInterest: 'Interest',
    colBalance: 'Balance',
    exportCsvBtn: 'Export Schedule CSV (Pro Pack)',
    initialCapital: 'Starting Principal',
    monthlyDca: 'Monthly Contribution (DCA)',
    annualReturn: 'Annual Return (%)',
    horizonYears: 'Time Horizon (Years)',
    inflationRate: 'Annual Inflation (%) (Pro Pack)',
    finalCapital: 'Final Balance',
    realCapital: 'Inflation-Adjusted Value',
    totalInvested: 'Total Contributed',
    totalGains: 'Compound Earnings',
    growthMultiple: 'Growth Multiple',
    convCategory: 'Category',
    convValue: 'Value',
    convFrom: 'From',
    convTo: 'To',
    convSwap: 'Swap',
    convQuickTable: 'Quick Equivalents',
    tripModeFuel: 'Gas / Diesel (L/100)',
    tripModeEv: 'Electric EV (kWh/100)',
    tripDistance: 'Distance (km)',
    tripConsFuel: 'Fuel Economy (L/100 km)',
    tripConsEv: 'EV Efficiency (kWh/100 km)',
    tripPriceFuel: 'Fuel Price (/L)',
    tripPriceEv: 'Charging Rate (/kWh)',
    tripTolls: 'Tolls / Fees',
    tripPassengers: 'Passengers',
    tripPerPerson: 'Per Passenger',
    tripTotal: 'Total Trip Cost',
    tripEnergyCost: 'Fuel / Energy Cost',
    tripPerKm: 'Cost per km',
    tripCo2: 'Est. CO₂',
    discPrice: 'Original Price',
    discFirst: '1st Discount (%)',
    discSecond: 'Extra Discount (%)',
    discTax: 'Sales Tax (%)',
    discTip: 'Tip (%)',
    discSplit: 'Split Between',
    discFinal: 'Final Total',
    discPerPerson: 'Per Person',
    discSaved: 'Total Savings',
    discEffective: 'Effective Discount',
    paceDist: 'Distance (km)',
    paceHours: 'Hours',
    paceMins: 'Minutes',
    paceSecs: 'Seconds',
    paceKm: 'Pace / km',
    paceMi: 'Pace / mile',
    paceSpeed: 'Speed',
    pacePredictions: 'Finish Time Predictions (Riegel)',
    recipeBase: 'Original Servings',
    recipeTarget: 'Target Servings',
    recipeFactor: 'Scale Factor',
    recipeAddIng: '+ Add Ingredient',
    recipeIngName: 'Ingredient',
    recipeQty: 'Qty',
    recipeUnit: 'Unit',
    historyTitle: 'Calculation Tape',
    historyEmpty: 'Tap “Save” inside any calculator to keep calculations in your tape.',
    clearHistory: 'Clear',
    settingsTitle: 'Settings & Pro Pack',
    language: 'Language',
    themeLabel: 'Appearance',
    themeDark: 'Dark',
    themeLight: 'Light',
    currencyLabel: 'Default Currency',
    proCardTitle: 'Pro Finance Pack (One-Time €1.99)',
    proActiveDesc: 'Pro Finance Pack unlocked for life: amortization CSV export, inflation-adjusted DCA, and extra-payment mortgage simulations are active.',
    proInactiveDesc: 'CalcProUnit is 100% ad-free. Unlock lifetime inflation-adjusted DCA, mortgage extra-payment modeling, and CSV schedule exports.',
    buyProBtn: 'Unlock Lifetime · €1.99',
    proUnlockedBtn: 'Pro Finance Pack Active ✓',
    restorePurchases: 'Restore Purchases',
    purchasesRestored: 'Purchases verified and restored.',
    noPurchasesFound: 'No additional purchases found for this account.',
    replayOnboarding: 'Replay Onboarding',
    privacyTerms: 'Privacy Policy & Terms',
    versionLabel: 'Version 1.0.0 · Paid Ad-Free Utility · 100% Offline',
    paywall: {
      title: 'Pro Finance Pack',
      subtitle: 'One-time purchase €1.99 · No subscription · Lifetime access',
      feat1: 'Extra monthly mortgage prepayment & months-saved modeling',
      feat2: 'Full yearly amortization schedule CSV export',
      feat3: 'Inflation-adjusted real purchasing power in Compound DCA',
      feat4: 'Zero ads, zero recurring fees, 100% offline forever',
      cta: 'Unlock Pro Pack · €1.99',
      legal: 'One-time non-consumable in-app purchase processed securely by Apple App Store or Google Play. Restorable anytime across your devices.',
      unlockedToast: 'Pro Finance Pack unlocked for life!'
    },
    onboarding: [
      {
        icon: '🧮',
        title: '8 Precision Calculators',
        body: 'VAT & Margin, Mortgage with charts, Compound DCA, Fuel/EV trip splitter, stacked discounts, running pace, and recipe scaling.'
      },
      {
        icon: '📐',
        title: '10-Category Unit Converter',
        body: 'Convert Length, Mass, Temperature, Volume, Area, Speed, Data, Pressure, Energy, and Cooking instantly offline.'
      },
      {
        icon: '⚡',
        title: 'Fast, Private & Zero Ads',
        body: 'Zero tracking, zero banner clutter. Pin favorite calculators, copy results in one tap, and review your history tape.'
      }
    ],
    onboardingSkip: 'Skip',
    onboardingNext: 'Next',
    onboardingStart: 'Start Calculating',
    legalModalTitle: 'Privacy Policy & Terms',
    legalModalBody: `CalcProUnit is a 100% offline, ad-free precision utility.

1. Zero Data Collection: All calculations, pinned favorites, history tape entries, and settings are stored strictly on your device. No analytics trackers, no ad SDKs, and no account required.

2. Financial Accuracy: Financial estimates (mortgage, VAT, compound returns) are provided for planning convenience. Always confirm final figures with your lender or tax advisor.

3. In-App Purchases: The optional Pro Finance Pack is a one-time €1.99 non-consumable purchase handled by Apple App Store or Google Play and restorable anytime.

4. Contact: support@jetuil.app`
  }
};

export function t(lang, path) {
  const dict = I18N[lang] || I18N.fr;
  const parts = String(path).split('.');
  let cur = dict;
  for (const part of parts) {
    if (cur && Object.prototype.hasOwnProperty.call(cur, part)) {
      cur = cur[part];
    } else {
      return path;
    }
  }
  return cur;
}
