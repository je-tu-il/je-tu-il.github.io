/**
 * QuitPuff — Core Nicotine Cessation & Recovery Engine
 * Zero-dependency deterministic ES module for unit testing & offline mobile runtime.
 */

export const MS_PER_MINUTE = 60_000;
export const MS_PER_HOUR = 3_600_000;
export const MS_PER_DAY = 86_400_000;

export const CURRENCY_SYMBOLS = {
  EUR: '€',
  USD: '$',
  GBP: '£',
  CHF: 'CHF ',
  CAD: 'CA$',
};

/**
 * WHO & clinical public-health physiological recovery milestones after stopping nicotine/smoke.
 */
export const WHO_MILESTONES = [
  {
    id: 'm20min',
    durationMinutes: 20,
    category: 'cardio',
    titleFr: 'Pouls et tension apaisés',
    titleEn: 'Heart Rate & Blood Pressure Drop',
    descFr: 'Votre rythme cardiaque et votre pression artérielle commencent à redescendre vers un niveau normal.',
    descEn: 'Your elevated heart rate and blood pressure begin returning toward normal resting levels.',
  },
  {
    id: 'm8h',
    durationMinutes: 8 * 60,
    category: 'oxygen',
    titleFr: 'Oxygénation restaurée',
    titleEn: 'Oxygen Levels Normalize',
    descFr: 'Le monoxyde de carbone chute de moitié et l’oxygène circule plus efficacement dans le sang.',
    descEn: 'Carbon monoxide levels drop by half and blood oxygen saturation returns toward optimal levels.',
  },
  {
    id: 'm24h',
    durationMinutes: 24 * 60,
    category: 'cardio',
    titleFr: 'Stress cardiovasculaire réduit',
    titleEn: 'Acute Cardiovascular Stress Eases',
    descFr: 'Le monoxyde de carbone est éliminé ; le cœur travaille déjà avec moins d’effort.',
    descEn: 'Carbon monoxide clears from the bloodstream and acute strain on the heart starts decreasing.',
  },
  {
    id: 'm48h',
    durationMinutes: 48 * 60,
    category: 'senses',
    titleFr: 'Goût et odorat ravivés',
    titleEn: 'Taste & Smell Reawaken',
    descFr: 'Les terminaisons nerveuses olfactives et gustatives commencent à se régénérer.',
    descEn: 'Damaged nerve endings begin regenerating, sharpening flavors and everyday scents.',
  },
  {
    id: 'm72h',
    durationMinutes: 72 * 60,
    category: 'lungs',
    titleFr: 'Nicotine éliminée & bronches détendues',
    titleEn: 'Nicotine Cleared & Airways Relax',
    descFr: 'La quasi-totalité de la nicotine a quitté votre organisme ; la respiration devient plus fluide.',
    descEn: 'Almost all nicotine has left your body and bronchial tubes relax, making breathing feel lighter.',
  },
  {
    id: 'm2w',
    durationMinutes: 14 * 24 * 60,
    category: 'lungs',
    titleFr: 'Circulation et souffle améliorés',
    titleEn: 'Circulation & Lung Function Boost',
    descFr: 'La circulation périphérique s’améliore nettement ; marcher et faire du sport devient plus facile.',
    descEn: 'Blood circulation improves markedly and physical activity starts feeling noticeably easier.',
  },
  {
    id: 'm1m',
    durationMinutes: 30 * 24 * 60,
    category: 'lungs',
    titleFr: 'Cils bronchiques en régénération',
    titleEn: 'Lung Cilia Regrowth Begins',
    descFr: 'Les cils pulmonaires reprennent leur rôle de nettoyage : moins de toux et d’essoufflement.',
    descEn: 'Tiny lung cilia recover their cleansing function, reducing coughing and morning congestion.',
  },
  {
    id: 'm3m',
    durationMinutes: 90 * 24 * 60,
    category: 'lungs',
    titleFr: 'Capacité pulmonaire +10 à 30 %',
    titleEn: 'Lung Capacity Up to +10–30%',
    descFr: 'Votre fonction respiratoire progresse durablement et l’énergie quotidienne se stabilise.',
    descEn: 'Measurable lung function improves significantly and overall daily stamina stabilizes.',
  },
  {
    id: 'm1y',
    durationMinutes: 365 * 24 * 60,
    category: 'cardio',
    titleFr: 'Risque coronarien divisé par deux',
    titleEn: 'Coronary Heart Risk Halved',
    descFr: 'Selon l’OMS, le sur-risque de maladie coronarienne diminue d’environ 50 % après 1 an sans tabac.',
    descEn: 'Per WHO data, excess risk of coronary heart disease drops to roughly half that of a smoker after 1 year.',
  },
];

export const TRIGGER_TYPES = [
  { id: 'stress', icon: '⚡', labelFr: 'Stress', labelEn: 'Stress' },
  { id: 'coffee', icon: '☕', labelFr: 'Café', labelEn: 'Coffee' },
  { id: 'social', icon: '🥂', labelFr: 'Social', labelEn: 'Social' },
  { id: 'boredom', icon: '⏳', labelFr: 'Ennui', labelEn: 'Boredom' },
  { id: 'meal', icon: '🍽️', labelFr: 'Après repas', labelEn: 'After Meal' },
  { id: 'commute', icon: '🚗', labelFr: 'Trajet', labelEn: 'Commute' },
];

export const DEFAULT_PROFILE = {
  habitType: 'vape', // 'vape' | 'cigarettes' | 'both'
  planMode: 'cold_turkey', // 'cold_turkey' | 'taper'
  quitTimestamp: Date.now() - 3 * MS_PER_HOUR,
  dailyUnits: 180, // puffs/day for vape or cigarettes/day
  unitsPerPackOrPod: 600, // e.g., 600 puffs per puff/pod or 20 cigs per pack
  costPerPackOrPod: 9.5,
  currency: 'EUR',
  taperStartDate: Date.now(),
  taperDays: 30,
  taperStartPuffs: 180,
};

/**
 * Clamp and normalize a user profile so calculations are always safe and finite.
 */
export function validateProfile(raw = {}) {
  const habitType = ['vape', 'cigarettes', 'both'].includes(raw.habitType) ? raw.habitType : 'vape';
  const planMode = ['cold_turkey', 'taper'].includes(raw.planMode) ? raw.planMode : 'cold_turkey';
  const currency = CURRENCY_SYMBOLS[raw.currency] ? raw.currency : 'EUR';
  const dailyUnits = Math.max(1, Math.min(2000, Number(raw.dailyUnits) || (habitType === 'cigarettes' ? 15 : 180)));
  const unitsPerPackOrPod = Math.max(1, Math.min(5000, Number(raw.unitsPerPackOrPod) || (habitType === 'cigarettes' ? 20 : 600)));
  const costPerPackOrPod = Math.max(0.5, Math.min(500, Number(raw.costPerPackOrPod) || 9.5));
  const quitTimestamp = Number.isFinite(Number(raw.quitTimestamp)) ? Number(raw.quitTimestamp) : Date.now();
  const taperDays = Math.max(7, Math.min(180, Math.round(Number(raw.taperDays) || 30)));
  const taperStartPuffs = Math.max(5, Math.min(2000, Math.round(Number(raw.taperStartPuffs) || dailyUnits)));
  const taperStartDate = Number.isFinite(Number(raw.taperStartDate)) ? Number(raw.taperStartDate) : quitTimestamp;

  return {
    habitType,
    planMode,
    quitTimestamp,
    dailyUnits,
    unitsPerPackOrPod,
    costPerPackOrPod,
    currency,
    taperStartDate,
    taperDays,
    taperStartPuffs,
  };
}

/**
 * Compute real-time quit statistics: elapsed breakdown, money saved, puffs/cigs avoided, life reclaimed.
 */
export function computeQuitStats(rawProfile, nowMs = Date.now()) {
  const profile = validateProfile(rawProfile);
  const elapsedMs = Math.max(0, nowMs - profile.quitTimestamp);
  const elapsedDays = elapsedMs / MS_PER_DAY;

  const totalSeconds = Math.floor(elapsedMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const unitsAvoidedExact = elapsedDays * profile.dailyUnits;
  const unitsAvoided = Math.floor(unitsAvoidedExact);
  const dailyCost = (profile.dailyUnits / profile.unitsPerPackOrPod) * profile.costPerPackOrPod;
  const moneySaved = elapsedDays * dailyCost;
  const podsOrPacksAvoided = unitsAvoidedExact / profile.unitsPerPackOrPod;

  // Epidemiological reference heuristic: ~11 min per cigarette avoided, ~0.45 min per vape puff avoided
  const minsPerUnit = profile.habitType === 'cigarettes' ? 11 : profile.habitType === 'both' ? 3.5 : 0.45;
  const lifeMinutesRegained = Math.floor(unitsAvoidedExact * minsPerUnit);

  const projectedYearlySavings = dailyCost * 365;

  return {
    elapsedMs,
    elapsedDays,
    days,
    hours,
    minutes,
    seconds,
    streakDays: days,
    unitsAvoided,
    podsOrPacksAvoided: Number(podsOrPacksAvoided.toFixed(2)),
    moneySaved: Number(moneySaved.toFixed(2)),
    dailyCost: Number(dailyCost.toFixed(2)),
    projectedYearlySavings: Number(projectedYearlySavings.toFixed(2)),
    lifeMinutesRegained,
  };
}

/**
 * Compute progress across all 9 WHO physiological recovery milestones.
 */
export function computeHealthMilestones(quitTimestampMs, nowMs = Date.now()) {
  const elapsedMinutes = Math.max(0, (nowMs - quitTimestampMs) / MS_PER_MINUTE);
  return WHO_MILESTONES.map((m) => {
    const progress = Math.min(1, Math.max(0, elapsedMinutes / m.durationMinutes));
    const unlocked = elapsedMinutes >= m.durationMinutes;
    const remainingMs = unlocked ? 0 : Math.max(0, (m.durationMinutes - elapsedMinutes) * MS_PER_MINUTE);
    return {
      ...m,
      progress,
      percent: Math.round(progress * 100),
      unlocked,
      remainingMs,
    };
  });
}

/**
 * Compute gradual puff-taper daily limit planner using a smooth nonlinear ease-out reduction curve
 * that reaches 0 puffs on the final target day.
 */
export function computeTaperSchedule(startDailyPuffs, totalDays, startTimestampMs, nowMs = Date.now()) {
  const start = Math.max(5, Math.round(Number(startDailyPuffs) || 100));
  const daysCount = Math.max(7, Math.round(Number(totalDays) || 30));
  const elapsedDays = Math.max(0, Math.floor((nowMs - startTimestampMs) / MS_PER_DAY));
  const currentDay = Math.min(daysCount, elapsedDays + 1);

  const schedule = [];
  for (let day = 1; day <= daysCount; day++) {
    const t = (day - 1) / (daysCount - 1); // 0 on day 1 -> 1 on last day
    // Smooth convex taper: gentle start, steady drop, 0 on final day
    const rawLimit = day === daysCount ? 0 : Math.round(start * Math.pow(1 - t, 1.15));
    const limit = day === daysCount ? 0 : Math.max(1, rawLimit);
    schedule.push({ day, limit });
  }

  const todayEntry = schedule[currentDay - 1] || { day: daysCount, limit: 0 };
  const isFinished = elapsedDays >= daysCount - 1;
  const percentReduction = Math.round(((start - todayEntry.limit) / start) * 100);

  return {
    startDailyPuffs: start,
    totalDays: daysCount,
    currentDay,
    todayLimit: todayEntry.limit,
    percentReduction: Math.max(0, Math.min(100, percentReduction)),
    isFinished,
    schedule,
  };
}

/**
 * Analyze craving logs to expose trigger frequencies, resistance rate, intensity, and peak time bucket.
 */
export function computeCravingAnalytics(cravings = []) {
  const list = Array.isArray(cravings) ? cravings : [];
  const total = list.length;
  let resisted = 0;
  let slipped = 0;
  let intensitySum = 0;

  const byTrigger = {};
  for (const t of TRIGGER_TYPES) {
    byTrigger[t.id] = { id: t.id, count: 0, resisted: 0, slipped: 0, share: 0 };
  }

  const hourBuckets = { morning: 0, afternoon: 0, evening: 0, night: 0 };

  for (const c of list) {
    const trigger = byTrigger[c.trigger] ? c.trigger : 'stress';
    const isResisted = c.outcome !== 'slipped';
    if (isResisted) {
      resisted++;
      byTrigger[trigger].resisted++;
    } else {
      slipped++;
      byTrigger[trigger].slipped++;
    }
    byTrigger[trigger].count++;
    intensitySum += Math.max(1, Math.min(5, Number(c.intensity) || 3));

    const dt = new Date(Number(c.timestamp) || Date.now());
    const h = dt.getHours();
    if (h >= 6 && h < 12) hourBuckets.morning++;
    else if (h >= 12 && h < 18) hourBuckets.afternoon++;
    else if (h >= 18 && h < 23) hourBuckets.evening++;
    else hourBuckets.night++;
  }

  const triggerList = Object.values(byTrigger)
    .map((item) => ({
      ...item,
      share: total > 0 ? Math.round((item.count / total) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const topTrigger = total > 0 && triggerList[0].count > 0 ? triggerList[0].id : null;
  const peakHourBucket =
    total > 0
      ? Object.entries(hourBuckets).sort((a, b) => b[1] - a[1])[0][0]
      : null;

  return {
    total,
    resisted,
    slipped,
    resistanceRate: total > 0 ? Math.round((resisted / total) * 100) : 100,
    avgIntensity: total > 0 ? Number((intensitySum / total).toFixed(1)) : 0,
    byTrigger: triggerList,
    topTrigger,
    peakHourBucket,
    hourBuckets,
  };
}

/**
 * 4-7-8 clinical breathing cycle helper for the 60-second Panic Craving Rescue orb.
 * Cycle = 4s Inhale + 7s Hold + 8s Exhale = 19s per cycle.
 */
export function getBreathingPhase(elapsedSeconds) {
  const sec = Math.max(0, Number(elapsedSeconds) || 0);
  const CYCLE = 19;
  const cycleNumber = Math.floor(sec / CYCLE) + 1;
  const inCycle = sec % CYCLE;

  if (inCycle < 4) {
    return {
      phase: 'inhale',
      phaseElapsed: inCycle,
      phaseDuration: 4,
      phaseRemaining: Math.ceil(4 - inCycle),
      progress: inCycle / 4,
      cycleNumber,
    };
  }
  if (inCycle < 11) {
    const e = inCycle - 4;
    return {
      phase: 'hold',
      phaseElapsed: e,
      phaseDuration: 7,
      phaseRemaining: Math.ceil(7 - e),
      progress: e / 7,
      cycleNumber,
    };
  }
  const e = inCycle - 11;
  return {
    phase: 'exhale',
    phaseElapsed: e,
    phaseDuration: 8,
    phaseRemaining: Math.ceil(8 - e),
    progress: e / 8,
    cycleNumber,
  };
}

export function formatMoney(amount, currency = 'EUR') {
  const sym = CURRENCY_SYMBOLS[currency] || '€';
  const val = (Number(amount) || 0).toFixed(2);
  if (currency === 'EUR') return `${val} ${sym}`;
  return `${sym}${val}`;
}

export function formatShortDuration(ms, lang = 'fr') {
  const totalMin = Math.max(0, Math.ceil(ms / MS_PER_MINUTE));
  if (totalMin < 60) return lang === 'fr' ? `${totalMin} min` : `${totalMin}m`;
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours < 24) return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return lang === 'fr'
    ? (remHours > 0 ? `${days}j ${remHours}h` : `${days}j`)
    : (remHours > 0 ? `${days}d ${remHours}h` : `${days}d`);
}

export function getDateKey(ts = Date.now()) {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
