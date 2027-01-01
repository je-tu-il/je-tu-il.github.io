// DoseGuard — Core Medication Schedule, Inventory & PDF-1.4 Engine (Zero Dependencies)

export const STORAGE_KEY = 'doseguard_state_v1';

export const PROFILE_TYPES = ['self', 'family', 'pet'];
export const SCHEDULE_TYPES = ['daily', 'weekly', 'interval_days', 'interval_hours'];
export const MEAL_INSTRUCTIONS = ['any', 'with_food', 'empty_stomach', 'bedtime'];

export function formatDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(dateKey, deltaDays) {
  const d = parseDateKey(dateKey);
  d.setDate(d.getDate() + deltaDays);
  return formatDateKey(d);
}

export function diffDays(startKey, endKey) {
  const a = parseDateKey(startKey);
  const b = parseDateKey(endKey);
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function addMinutesToTime(timeStr, minutesToAdd) {
  const [h, m] = timeStr.split(':').map(Number);
  const total = ((h * 60 + m + minutesToAdd) % 1440 + 1440) % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createDefaultState(now = new Date()) {
  const today = formatDateKey(now);
  const startKey = addDays(today, -14);
  const selfProfileId = 'prof_self';

  const medications = [
    {
      id: 'med_vitd3',
      profileId: selfProfileId,
      name: 'Vitamine D3',
      strength: '1000 UI',
      dosage: 1,
      unit: 'gélule',
      scheduleType: 'daily',
      times: ['08:00'],
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      intervalDays: 1,
      intervalHours: 24,
      meal: 'with_food',
      stock: 18,
      lowStockThresholdDays: 7,
      color: '#0D9488',
      startDate: startKey,
      notes: 'Au petit-déjeuner',
      active: true
    },
    {
      id: 'med_magnesium',
      profileId: selfProfileId,
      name: 'Magnésium Bisglycinate',
      strength: '300 mg',
      dosage: 1,
      unit: 'cp',
      scheduleType: 'daily',
      times: ['08:30', '20:30'],
      weekdays: [0, 1, 2, 3, 4, 5, 6],
      intervalDays: 1,
      intervalHours: 12,
      meal: 'with_food',
      stock: 10,
      lowStockThresholdDays: 7,
      color: '#2563EB',
      startDate: startKey,
      notes: 'Matin et soir',
      active: true
    },
    {
      id: 'med_omega3',
      profileId: selfProfileId,
      name: 'Oméga-3 EPA/DHA',
      strength: '1000 mg',
      dosage: 1,
      unit: 'capsule',
      scheduleType: 'weekly',
      times: ['12:30'],
      weekdays: [1, 3, 5, 0],
      intervalDays: 1,
      intervalHours: 24,
      meal: 'with_food',
      stock: 42,
      lowStockThresholdDays: 10,
      color: '#D97706',
      startDate: startKey,
      notes: 'Déjeuner (Lun/Mer/Ven/Dim)',
      active: true
    }
  ];

  // Seed 6 prior days of realistic adherence logs so analytics & PDF report are immediately useful
  const logs = {};
  for (let offset = -6; offset <= -1; offset++) {
    const dk = addDays(today, offset);
    for (const med of medications) {
      if (!isMedScheduledForDate(med, dk)) continue;
      for (const time of getScheduledTimesForMed(med)) {
        const slotKey = makeSlotKey(med.id, dk, time);
        const skipped = offset === -3 && med.id === 'med_magnesium' && time === '20:30';
        logs[slotKey] = {
          medId: med.id,
          profileId: med.profileId,
          dateKey: dk,
          scheduledTime: time,
          effectiveTime: time,
          status: skipped ? 'skipped' : 'taken',
          snoozeMinutes: 0,
          loggedAt: `${dk}T${time}:05.000Z`
        };
      }
    }
  }

  return {
    version: 1,
    lang: /^fr/i.test(navigator.language) ? 'fr' : 'en',
    theme: 'light',
    onboardingDone: true,
    disclaimerAccepted: false,
    activeProfileId: selfProfileId,
    profiles: [
      {
        id: selfProfileId,
        name: 'Moi',
        type: 'self',
        avatar: '🧑',
        notes: ''
      }
    ],
    medications,
    logs
  };
}

export function makeSlotKey(medId, dateKey, scheduledTime) {
  return `${medId}::${dateKey}::${scheduledTime}`;
}

export function getScheduledTimesForMed(med) {
  if (med.scheduleType === 'interval_hours') {
    const step = Math.max(1, Math.min(24, Number(med.intervalHours) || 8));
    const start = (med.times && med.times[0]) || '08:00';
    const [sh, sm] = start.split(':').map(Number);
    const startMin = sh * 60 + sm;
    const result = [];
    for (let m = startMin; m < 1440; m += step * 60) {
      const hh = String(Math.floor(m / 60)).padStart(2, '0');
      const mm = String(m % 60).padStart(2, '0');
      result.push(`${hh}:${mm}`);
    }
    return result.length ? result : [start];
  }
  const times = Array.isArray(med.times) && med.times.length ? med.times : ['08:00'];
  return [...times].sort();
}

export function isMedScheduledForDate(med, dateKey) {
  if (!med || med.active === false) return false;
  if (med.startDate && dateKey < med.startDate) return false;

  if (med.scheduleType === 'daily' || med.scheduleType === 'interval_hours') {
    return true;
  }
  if (med.scheduleType === 'weekly') {
    const dow = parseDateKey(dateKey).getDay(); // 0=Sun..6=Sat
    const days = Array.isArray(med.weekdays) ? med.weekdays : [0, 1, 2, 3, 4, 5, 6];
    return days.includes(dow);
  }
  if (med.scheduleType === 'interval_days') {
    const interval = Math.max(1, Number(med.intervalDays) || 2);
    const origin = med.startDate || dateKey;
    const delta = diffDays(origin, dateKey);
    return delta >= 0 && delta % interval === 0;
  }
  return true;
}

export function getDailyConsumptionRate(med) {
  const dosage = Math.max(0.25, Number(med.dosage) || 1);
  if (med.scheduleType === 'interval_hours') {
    const step = Math.max(1, Math.min(24, Number(med.intervalHours) || 8));
    return (24 / step) * dosage;
  }
  const timesCount = getScheduledTimesForMed(med).length;
  if (med.scheduleType === 'weekly') {
    const daysCount = Array.isArray(med.weekdays) ? med.weekdays.length : 0;
    return (daysCount / 7) * timesCount * dosage;
  }
  if (med.scheduleType === 'interval_days') {
    const interval = Math.max(1, Number(med.intervalDays) || 2);
    return (1 / interval) * timesCount * dosage;
  }
  return timesCount * dosage;
}

export function computeInventoryStatus(med, todayKey = formatDateKey()) {
  const stock = Math.max(0, Number(med.stock) || 0);
  const dailyRate = getDailyConsumptionRate(med);
  const thresholdDays = Math.max(1, Number(med.lowStockThresholdDays) || 7);

  if (stock <= 0) {
    return {
      stock: 0,
      dailyRate: Number(dailyRate.toFixed(2)),
      daysRemaining: 0,
      runOutDate: todayKey,
      level: 'empty'
    };
  }

  if (dailyRate <= 0) {
    return {
      stock,
      dailyRate: 0,
      daysRemaining: Infinity,
      runOutDate: null,
      level: 'ok'
    };
  }

  const daysRemaining = Math.floor(stock / dailyRate);
  const runOutDate = addDays(todayKey, daysRemaining);
  let level = 'ok';
  if (daysRemaining <= Math.max(2, Math.floor(thresholdDays / 2))) {
    level = 'critical';
  } else if (daysRemaining <= thresholdDays) {
    level = 'soon';
  }

  return {
    stock,
    dailyRate: Number(dailyRate.toFixed(2)),
    daysRemaining,
    runOutDate,
    level
  };
}

export function buildDailySchedule(state, profileId, dateKey = formatDateKey()) {
  const meds = state.medications.filter((m) => m.profileId === profileId && m.active !== false);
  const slots = [];

  for (const med of meds) {
    if (!isMedScheduledForDate(med, dateKey)) continue;
    for (const time of getScheduledTimesForMed(med)) {
      const slotKey = makeSlotKey(med.id, dateKey, time);
      const log = state.logs[slotKey] || null;
      const snoozeMinutes = log ? log.snoozeMinutes || 0 : 0;
      const effectiveTime = log && log.effectiveTime ? log.effectiveTime : addMinutesToTime(time, snoozeMinutes);
      slots.push({
        slotKey,
        medId: med.id,
        medication: med,
        dateKey,
        scheduledTime: time,
        effectiveTime,
        snoozeMinutes,
        status: log ? log.status : 'pending',
        loggedAt: log ? log.loggedAt : null
      });
    }
  }

  slots.sort((a, b) => a.effectiveTime.localeCompare(b.effectiveTime) || a.medication.name.localeCompare(b.medication.name));
  return slots;
}

export function getTimeBucket(timeStr) {
  const hour = Number(timeStr.split(':')[0]);
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

export function recordDoseAction(state, { medId, dateKey, scheduledTime, action, snoozeMinutes = 15, timestamp = new Date().toISOString() }) {
  const med = state.medications.find((m) => m.id === medId);
  if (!med) return state;

  const slotKey = makeSlotKey(medId, dateKey, scheduledTime);
  const prevLog = state.logs[slotKey] || null;
  const prevStatus = prevLog ? prevLog.status : 'pending';
  const dosage = Math.max(0.25, Number(med.dosage) || 1);

  let nextStock = Number(med.stock) || 0;
  let nextLog = null;

  if (action === 'taken') {
    if (prevStatus !== 'taken') {
      nextStock = Math.max(0, Number((nextStock - dosage).toFixed(2)));
    }
    nextLog = {
      medId,
      profileId: med.profileId,
      dateKey,
      scheduledTime,
      effectiveTime: prevLog ? prevLog.effectiveTime || scheduledTime : scheduledTime,
      status: 'taken',
      snoozeMinutes: prevLog ? prevLog.snoozeMinutes || 0 : 0,
      loggedAt: timestamp
    };
  } else if (action === 'snoozed') {
    if (prevStatus === 'taken') {
      nextStock = Number((nextStock + dosage).toFixed(2));
    }
    const totalSnooze = (prevLog ? prevLog.snoozeMinutes || 0 : 0) + snoozeMinutes;
    nextLog = {
      medId,
      profileId: med.profileId,
      dateKey,
      scheduledTime,
      effectiveTime: addMinutesToTime(scheduledTime, totalSnooze),
      status: 'snoozed',
      snoozeMinutes: totalSnooze,
      loggedAt: timestamp
    };
  } else if (action === 'skipped') {
    if (prevStatus === 'taken') {
      nextStock = Number((nextStock + dosage).toFixed(2));
    }
    nextLog = {
      medId,
      profileId: med.profileId,
      dateKey,
      scheduledTime,
      effectiveTime: prevLog ? prevLog.effectiveTime || scheduledTime : scheduledTime,
      status: 'skipped',
      snoozeMinutes: prevLog ? prevLog.snoozeMinutes || 0 : 0,
      loggedAt: timestamp
    };
  } else if (action === 'pending') {
    if (prevStatus === 'taken') {
      nextStock = Number((nextStock + dosage).toFixed(2));
    }
    nextLog = null;
  }

  const nextMeds = state.medications.map((m) => (m.id === medId ? { ...m, stock: nextStock } : m));
  const nextLogs = { ...state.logs };
  if (nextLog) {
    nextLogs[slotKey] = nextLog;
  } else {
    delete nextLogs[slotKey];
  }

  return {
    ...state,
    medications: nextMeds,
    logs: nextLogs
  };
}

export function refillMedication(state, medId, addedAmount) {
  const delta = Math.max(1, Number(addedAmount) || 0);
  return {
    ...state,
    medications: state.medications.map((m) =>
      m.id === medId ? { ...m, stock: Number(((Number(m.stock) || 0) + delta).toFixed(2)) } : m
    )
  };
}

export function addMedication(state, medInput) {
  const med = {
    id: medInput.id || generateId('med'),
    profileId: medInput.profileId || state.activeProfileId,
    name: String(medInput.name || '').trim(),
    strength: String(medInput.strength || '').trim(),
    dosage: Math.max(0.25, Number(medInput.dosage) || 1),
    unit: String(medInput.unit || 'cp').trim(),
    scheduleType: SCHEDULE_TYPES.includes(medInput.scheduleType) ? medInput.scheduleType : 'daily',
    times: Array.isArray(medInput.times) && medInput.times.length ? medInput.times : ['08:00'],
    weekdays: Array.isArray(medInput.weekdays) && medInput.weekdays.length ? medInput.weekdays : [0, 1, 2, 3, 4, 5, 6],
    intervalDays: Math.max(1, Number(medInput.intervalDays) || 2),
    intervalHours: Math.max(1, Number(medInput.intervalHours) || 8),
    meal: MEAL_INSTRUCTIONS.includes(medInput.meal) ? medInput.meal : 'any',
    stock: Math.max(0, Number(medInput.stock) || 30),
    lowStockThresholdDays: Math.max(1, Number(medInput.lowStockThresholdDays) || 7),
    color: medInput.color || '#0D9488',
    startDate: medInput.startDate || formatDateKey(),
    notes: String(medInput.notes || '').trim(),
    active: true
  };
  return {
    ...state,
    medications: [...state.medications, med]
  };
}

export function updateMedication(state, medId, patch) {
  return {
    ...state,
    medications: state.medications.map((m) => (m.id === medId ? { ...m, ...patch } : m))
  };
}

export function deleteMedication(state, medId) {
  const nextLogs = {};
  for (const [k, v] of Object.entries(state.logs)) {
    if (v.medId !== medId) nextLogs[k] = v;
  }
  return {
    ...state,
    medications: state.medications.filter((m) => m.id !== medId),
    logs: nextLogs
  };
}

export function addProfile(state, { name, type = 'family', avatar = '👤', notes = '' }) {
  const id = generateId('prof');
  const profile = {
    id,
    name: String(name || '').trim() || 'Profil',
    type: PROFILE_TYPES.includes(type) ? type : 'family',
    avatar: avatar || (type === 'pet' ? '🐾' : '👤'),
    notes: String(notes || '').trim()
  };
  return {
    ...state,
    activeProfileId: id,
    profiles: [...state.profiles, profile]
  };
}

export function deleteProfile(state, profileId) {
  if (state.profiles.length <= 1) return state;
  const remainingProfiles = state.profiles.filter((p) => p.id !== profileId);
  const removedMedIds = new Set(state.medications.filter((m) => m.profileId === profileId).map((m) => m.id));
  const nextLogs = {};
  for (const [k, v] of Object.entries(state.logs)) {
    if (!removedMedIds.has(v.medId)) nextLogs[k] = v;
  }
  return {
    ...state,
    activeProfileId: state.activeProfileId === profileId ? remainingProfiles[0].id : state.activeProfileId,
    profiles: remainingProfiles,
    medications: state.medications.filter((m) => m.profileId !== profileId),
    logs: nextLogs
  };
}

export function computeAdherenceStats(state, profileId, endDateKey = formatDateKey(), days = 30) {
  const meds = state.medications.filter((m) => m.profileId === profileId && m.active !== false);
  const dailySeries = [];
  const medMap = new Map(meds.map((m) => [m.id, { medId: m.id, name: m.name, color: m.color, expected: 0, taken: 0, skipped: 0 }]));

  let totalExpected = 0;
  let takenCount = 0;
  let skippedCount = 0;
  let snoozedCount = 0;
  let pendingCount = 0;

  for (let i = days - 1; i >= 0; i--) {
    const dk = addDays(endDateKey, -i);
    let dayExpected = 0;
    let dayTaken = 0;
    let daySkipped = 0;

    for (const med of meds) {
      if (!isMedScheduledForDate(med, dk)) continue;
      for (const time of getScheduledTimesForMed(med)) {
        const slotKey = makeSlotKey(med.id, dk, time);
        const log = state.logs[slotKey];
        dayExpected++;
        totalExpected++;
        const entry = medMap.get(med.id);
        entry.expected++;

        if (log && log.status === 'taken') {
          dayTaken++;
          takenCount++;
          entry.taken++;
        } else if (log && log.status === 'skipped') {
          daySkipped++;
          skippedCount++;
          entry.skipped++;
        } else if (log && log.status === 'snoozed') {
          snoozedCount++;
          pendingCount++;
        } else {
          pendingCount++;
        }
      }
    }

    dailySeries.push({
      dateKey: dk,
      expected: dayExpected,
      taken: dayTaken,
      skipped: daySkipped,
      pct: dayExpected > 0 ? Math.round((dayTaken / dayExpected) * 100) : null
    });
  }

  // Calculate current streak (counting backwards from today or yesterday if today still in progress)
  let currentStreak = 0;
  let bestStreak = 0;
  let run = 0;

  for (const day of dailySeries) {
    if (day.expected === 0) continue;
    if (day.taken === day.expected) {
      run++;
      if (run > bestStreak) bestStreak = run;
    } else {
      run = 0;
    }
  }

  for (let i = dailySeries.length - 1; i >= 0; i--) {
    const day = dailySeries[i];
    if (day.expected === 0) continue;
    // Allow today to be incomplete without breaking yesterday's streak
    if (i === dailySeries.length - 1 && day.taken < day.expected && day.skipped === 0) {
      continue;
    }
    if (day.taken === day.expected) {
      currentStreak++;
    } else {
      break;
    }
  }

  const adherencePct = totalExpected > 0 ? Math.round((takenCount / totalExpected) * 100) : 100;
  const byMedication = Array.from(medMap.values()).map((m) => ({
    ...m,
    pct: m.expected > 0 ? Math.round((m.taken / m.expected) * 100) : 100
  }));

  return {
    totalExpected,
    takenCount,
    skippedCount,
    snoozedCount,
    pendingCount,
    adherencePct,
    currentStreak,
    bestStreak,
    dailySeries,
    byMedication
  };
}

// --- Pure JS PDF-1.4 Doctor Adherence Report Generator ---

function pdfSafeText(str) {
  const map = {
    'é': 'e', 'è': 'e', 'ê': 'e', 'ë': 'e',
    'à': 'a', 'â': 'a', 'ä': 'a',
    'î': 'i', 'ï': 'i',
    'ô': 'o', 'ö': 'o',
    'ù': 'u', 'û': 'u', 'ü': 'u',
    'ç': 'c', 'ñ': 'n',
    'É': 'E', 'È': 'E', 'Ê': 'E', 'À': 'A', 'Ç': 'C', 'Ô': 'O', 'Ù': 'U',
    'œ': 'oe', 'Œ': 'OE', '€': 'EUR', '—': '-', '–': '-', '’': "'", '«': '"', '»': '"'
  };
  return String(str || '')
    .replace(/[éèêëàâäîïôöùûüçñÉÈÊÀÇÔÙœŒ€—–’«»]/g, (ch) => map[ch] || '')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text, maxChars) {
  const words = pdfSafeText(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if (!line) {
      line = w;
    } else if ((line + ' ' + w).length <= maxChars) {
      line += ' ' + w;
    } else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function generateAdherencePdf(state, profileId, lang = 'fr', endDateKey = formatDateKey()) {
  const profile = state.profiles.find((p) => p.id === profileId) || state.profiles[0];
  const meds = state.medications.filter((m) => m.profileId === profile.id && m.active !== false);
  const stats = computeAdherenceStats(state, profile.id, endDateKey, 30);
  const startDateKey = addDays(endDateKey, -29);
  const isFr = lang === 'fr';

  const pages = [];
  let cmds = [];
  let y = 785;

  const newPage = () => {
    if (cmds.length) pages.push(cmds.join('\n'));
    cmds = [];
    y = 795;
  };

  const ensureSpace = (needed) => {
    if (y - needed < 68) {
      newPage();
    }
  };

  const drawText = (x, yy, text, size = 10, bold = false, rgb = [0.06, 0.09, 0.16]) => {
    cmds.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg`);
    cmds.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x} ${yy} Tm (${pdfSafeText(text)}) Tj ET`);
  };

  const drawRect = (x, yy, w, h, rgb) => {
    cmds.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} rg`);
    cmds.push(`${x} ${yy} ${w} ${h} re f`);
  };

  const drawLine = (x1, y1, x2, y2, rgb = [0.85, 0.88, 0.92]) => {
    cmds.push(`${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)} RG 0.8 w ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top Header Banner
  drawRect(36, 754, 523, 54, [0.051, 0.58, 0.533]);
  drawText(50, 785, 'DoseGuard', 18, true, [1, 1, 1]);
  drawText(
    50,
    767,
    isFr ? 'Rapport de Suivi des Prises (30 jours) - Document Personnel' : '30-Day Adherence Log Report - Personal Record',
    10,
    false,
    [0.9, 0.98, 0.96]
  );
  drawText(420, 785, `${startDateKey} -> ${endDateKey}`, 9, true, [1, 1, 1]);
  y = 734;

  // Profile & Summary Box
  drawRect(36, y - 56, 523, 62, [0.95, 0.97, 0.98]);
  drawText(48, y - 10, `${isFr ? 'Profil' : 'Profile'}: ${profile.name} (${profile.type.toUpperCase()})`, 11, true);
  drawText(
    48,
    y - 28,
    isFr
      ? `Observance 30j: ${stats.adherencePct}% (${stats.takenCount}/${stats.totalExpected} prises) | Ignorees: ${stats.skippedCount} | Serie: ${stats.currentStreak}j`
      : `30-Day Adherence: ${stats.adherencePct}% (${stats.takenCount}/${stats.totalExpected} doses) | Skipped: ${stats.skippedCount} | Streak: ${stats.currentStreak}d`,
    10,
    false,
    [0.18, 0.25, 0.35]
  );
  drawText(
    48,
    y - 45,
    `${isFr ? 'Genere le' : 'Generated on'}: ${endDateKey} | ${isFr ? 'Stockage 100% local sur appareil' : '100% on-device local storage'}`,
    8.5,
    false,
    [0.4, 0.46, 0.54]
  );
  y -= 78;

  // Section 1: Active Medications & Stock Forecast
  drawText(36, y, isFr ? '1. Traitements actifs & Prevision de stock' : '1. Active Schedule & Refill Forecast', 12, true, [0.051, 0.58, 0.533]);
  y -= 10;
  drawLine(36, y, 559, y);
  y -= 16;

  drawText(40, y, isFr ? 'Nom / Dosage' : 'Name / Strength', 9, true);
  drawText(220, y, isFr ? 'Frequence / Horaires' : 'Schedule / Times', 9, true);
  drawText(390, y, isFr ? 'Stock' : 'Stock', 9, true);
  drawText(455, y, isFr ? 'Observance' : 'Adherence', 9, true);
  y -= 14;

  for (const med of meds) {
    ensureSpace(22);
    const inv = computeInventoryStatus(med, endDateKey);
    const mStat = stats.byMedication.find((x) => x.medId === med.id);
    const timesStr = getScheduledTimesForMed(med).join(', ');
    const daysText = Number.isFinite(inv.daysRemaining) ? `${inv.daysRemaining}j` : '-';
    drawText(40, y, `${med.name} ${med.strength}`.slice(0, 32), 9.5, true);
    drawText(220, y, `${med.dosage} ${med.unit} @ ${timesStr}`.slice(0, 30), 9, false);
    drawText(390, y, `${inv.stock} (${daysText})`, 9, false);
    drawText(455, y, `${mStat ? mStat.pct : 100}% (${mStat ? mStat.taken : 0}/${mStat ? mStat.expected : 0})`, 9, false);
    y -= 16;
  }

  y -= 14;
  ensureSpace(60);

  // Section 2: Recent Chronological Log (last 30 days)
  drawText(36, y, isFr ? '2. Journal detaille des prises recentes' : '2. Detailed Recent Dose Log', 12, true, [0.051, 0.58, 0.533]);
  y -= 10;
  drawLine(36, y, 559, y);
  y -= 16;

  const recentLogs = Object.values(state.logs)
    .filter((l) => l.profileId === profile.id && l.dateKey >= startDateKey && l.dateKey <= endDateKey)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey) || b.scheduledTime.localeCompare(a.scheduledTime))
    .slice(0, 45);

  if (recentLogs.length === 0) {
    drawText(40, y, isFr ? 'Aucune prise enregistree sur cette periode.' : 'No logged doses during this period.', 9.5, false, [0.45, 0.5, 0.58]);
    y -= 16;
  } else {
    drawText(40, y, isFr ? 'Date' : 'Date', 9, true);
    drawText(115, y, isFr ? 'Heure' : 'Time', 9, true);
    drawText(175, y, isFr ? 'Traitement' : 'Item', 9, true);
    drawText(395, y, isFr ? 'Statut' : 'Status', 9, true);
    y -= 14;

    const medNameById = new Map(state.medications.map((m) => [m.id, `${m.name} ${m.strength}`.trim()]));
    for (const log of recentLogs) {
      ensureSpace(16);
      const statusLabel =
        log.status === 'taken'
          ? isFr ? 'PRIS' : 'TAKEN'
          : log.status === 'skipped'
          ? isFr ? 'IGNORE' : 'SKIPPED'
          : isFr ? `REPORTE (+${log.snoozeMinutes}m)` : `SNOOZED (+${log.snoozeMinutes}m)`;
      const statusColor =
        log.status === 'taken' ? [0.05, 0.55, 0.35] : log.status === 'skipped' ? [0.78, 0.2, 0.2] : [0.75, 0.45, 0.05];
      drawText(40, y, log.dateKey, 8.5, false);
      drawText(115, y, log.effectiveTime || log.scheduledTime, 8.5, false);
      drawText(175, y, (medNameById.get(log.medId) || log.medId).slice(0, 38), 8.5, false);
      drawText(395, y, statusLabel, 8.5, true, statusColor);
      y -= 13;
    }
  }

  // Mandatory Medical Disclaimer Box (Apple Guideline 1.4.1)
  ensureSpace(64);
  y -= 10;
  const disclaimerText = isFr
    ? 'AVERTISSEMENT MEDICAL : DoseGuard est un outil d organisation et de rappel personnel. Ce rapport est auto-declare et ne constitue ni un avis medical, ni un diagnostic, ni une prescription. Consultez toujours votre medecin ou pharmacien avant toute modification de traitement.'
    : 'MEDICAL DISCLAIMER: DoseGuard is a personal organizational reminder tool. This report is self-logged and does not constitute medical advice, diagnosis, or clinical guidance. Always consult a licensed physician or pharmacist regarding your treatment.';
  const disclaimerLines = wrapText(disclaimerText, 92);
  const boxH = disclaimerLines.length * 11 + 14;
  drawRect(36, y - boxH + 6, 523, boxH, [1.0, 0.96, 0.92]);
  let dy = y - 8;
  for (const line of disclaimerLines) {
    drawText(44, dy, line, 8, false, [0.55, 0.22, 0.08]);
    dy -= 11;
  }

  pages.push(cmds.join('\n'));

  // Assemble PDF-1.4 objects with exact byte offsets
  const encoder = new TextEncoder();
  const objects = [];
  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold, then pairs (Page, Content)
  const pageObjNums = [];
  const baseObjNum = 5;
  for (let i = 0; i < pages.length; i++) {
    pageObjNums.push(baseObjNum + i * 2);
  }

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pages.length} >>\nendobj\n`);
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n`);

  for (let i = 0; i < pages.length; i++) {
    const pageNum = baseObjNum + i * 2;
    const contentNum = pageNum + 1;
    const streamStr = pages[i];
    const streamLen = encoder.encode(streamStr).length;
    objects.push(
      `${pageNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentNum} 0 R >>\nendobj\n`
    );
    objects.push(`${contentNum} 0 obj\n<< /Length ${streamLen} >>\nstream\n${streamStr}\nendstream\nendobj\n`);
  }

  const header = '%PDF-1.4\n%\xFF\xFF\xFF\xFF\n';
  const chunks = [encoder.encode(header)];
  let offset = chunks[0].length;
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(offset);
    const bytes = encoder.encode(obj);
    chunks.push(bytes);
    offset += bytes.length;
  }

  const xrefStart = offset;
  let xref = `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(encoder.encode(xref + trailer));

  const totalLen = chunks.reduce((s, c) => s + c.length, 0);
  const out = new Uint8Array(totalLen);
  let pos = 0;
  for (const c of chunks) {
    out.set(c, pos);
    pos += c.length;
  }
  return out;
}
