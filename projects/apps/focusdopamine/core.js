/**
 * FocusDopamine — ADHD Micro-Sprint Timer, Procedural WebAudio Soundscapes,
 * ADHD Task Chunker, 4-7-8 Overwhelm Rescue & Dopamine Gamification Engine.
 * 100% offline, zero external dependencies, runs in Node.js & Capacitor WebView.
 */

export const TIMER_MODES = {
  micro: { id: 'micro', minutes: 5, seconds: 300, xp: 50, labelFr: 'Micro-Sprint', labelEn: 'Micro-Sprint' },
  pomodoro: { id: 'pomodoro', minutes: 25, seconds: 1500, xp: 120, labelFr: 'Pomodoro', labelEn: 'Pomodoro' },
  deep: { id: 'deep', minutes: 45, seconds: 2700, xp: 200, labelFr: 'Deep Work', labelEn: 'Deep Work' },
  flow: { id: 'flow', minutes: 0, seconds: 0, xp: 5, countUp: true, labelFr: 'Flowtime', labelEn: 'Flowtime' }
};

export const XP_REWARDS = {
  microStep: 25,
  microSprint: 50,
  pomodoro: 120,
  deepWork: 200,
  flowPerMin: 5,
  panicRescue: 35
};

export const SOUNDSCAPES = [
  {
    id: 'brown',
    free: true,
    icon: '🌊',
    nameFr: 'Bruit Brun Profond',
    nameEn: 'Deep Brown Noise',
    descFr: 'Basses douces anti-distraction (idéal TDAH)',
    descEn: 'Warm low-pass rumble to quiet racing thoughts',
    color: '#8B5CF6'
  },
  {
    id: 'pink',
    free: true,
    icon: '🌸',
    nameFr: 'Bruit Rose Équilibré',
    nameEn: 'Balanced Pink Noise',
    descFr: 'Spectre naturel -3 dB/octave très apaisant',
    descEn: 'Natural -3 dB/octave acoustic masking',
    color: '#EC4899'
  },
  {
    id: 'white',
    free: false,
    icon: '❄️',
    nameFr: 'Bruit Blanc Pur',
    nameEn: 'Pure White Noise',
    descFr: 'Masque les bruits ambiants instantanément',
    descEn: 'Masks sudden office or cafe interruptions',
    color: '#06B6D4'
  },
  {
    id: 'rain',
    free: false,
    icon: '🌧️',
    nameFr: 'Pluie Douce Procédurale',
    nameEn: 'Procedural Soft Rain',
    descFr: 'Nappe de pluie + micro-gouttes générées en direct',
    descEn: 'Filtered rainfall bed with live synthesized droplets',
    color: '#3B82F6'
  },
  {
    id: 'gamma40',
    free: false,
    icon: '⚡',
    nameFr: '40 Hz Gamma Binaural',
    nameEn: '40Hz Gamma Binaural',
    descFr: 'Stéréo 200 Hz G / 240 Hz D (casque conseillé)',
    descEn: 'Stereo 200Hz L / 240Hz R focus tone (use headphones)',
    color: '#F59E0B'
  }
];

export const BREATHING_PATTERNS = {
  '478': {
    id: '478',
    nameFr: 'Respiration 4-7-8 (Anti-Surcharge)',
    nameEn: '4-7-8 Calming Breath',
    descFr: 'Ralentit le rythme cardiaque et coupe la panique en 60 s',
    descEn: 'Down-regulates overwhelm and resets focus in 60s',
    phases: [
      { key: 'inhale', seconds: 4, labelFr: 'Inspirez doucement', labelEn: 'Inhale gently', fromScale: 0.65, toScale: 1.15 },
      { key: 'hold', seconds: 7, labelFr: 'Retenez votre souffle', labelEn: 'Hold softly', fromScale: 1.15, toScale: 1.15 },
      { key: 'exhale', seconds: 8, labelFr: 'Expirez longuement', labelEn: 'Exhale slowly', fromScale: 1.15, toScale: 0.65 }
    ]
  },
  box: {
    id: 'box',
    nameFr: 'Respiration Carrée 4-4-4-4',
    nameEn: '4-4-4-4 Box Breathing',
    descFr: 'Stabilise l’attention avant un Micro-Sprint',
    descEn: 'Balances attention before starting a sprint',
    phases: [
      { key: 'inhale', seconds: 4, labelFr: 'Inspirez', labelEn: 'Inhale', fromScale: 0.65, toScale: 1.12 },
      { key: 'hold1', seconds: 4, labelFr: 'Bloquez (poumons pleins)', labelEn: 'Hold (full)', fromScale: 1.12, toScale: 1.12 },
      { key: 'exhale', seconds: 4, labelFr: 'Expirez', labelEn: 'Exhale', fromScale: 1.12, toScale: 0.65 },
      { key: 'hold2', seconds: 4, labelFr: 'Pause (poumons vides)', labelEn: 'Hold (empty)', fromScale: 0.65, toScale: 0.65 }
    ]
  }
};

export function toISODate(date = new Date()) {
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) return date.slice(0, 10);
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

export function addDaysISO(isoDate, deltaDays) {
  const m = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const base = m ? new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))) : new Date();
  base.setUTCDate(base.getUTCDate() + (Number(deltaDays) || 0));
  return toISODate(base);
}

export function formatTimer(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeRingProgress(modeId, elapsedSec, radius = 104) {
  const circumference = 2 * Math.PI * radius;
  const mode = TIMER_MODES[modeId] || TIMER_MODES.micro;
  const elapsed = Math.max(0, Number(elapsedSec) || 0);

  if (mode.countUp) {
    // Flowtime loops smoothly every 60 seconds with subtle fill progress up to 45m
    const ratio = Math.min(1, elapsed / 2700);
    return {
      ratio,
      circumference: Number(circumference.toFixed(2)),
      dashOffset: Number((circumference * (1 - ratio)).toFixed(2)),
      displaySeconds: elapsed,
      completed: false
    };
  }

  const target = mode.seconds;
  const remaining = Math.max(0, target - elapsed);
  const ratio = target > 0 ? Math.min(1, elapsed / target) : 0;
  return {
    ratio,
    circumference: Number(circumference.toFixed(2)),
    dashOffset: Number((circumference * (1 - ratio)).toFixed(2)),
    displaySeconds: remaining,
    completed: remaining === 0 && elapsed >= target
  };
}

export function computeSessionXp(modeId, elapsedSec) {
  const mins = Math.max(1, Math.round((Number(elapsedSec) || 0) / 60));
  if (modeId === 'micro') return XP_REWARDS.microSprint;
  if (modeId === 'pomodoro') return XP_REWARDS.pomodoro;
  if (modeId === 'deep') return XP_REWARDS.deepWork;
  return Math.max(15, mins * XP_REWARDS.flowPerMin);
}

// ---------------------------------------------------------------------------
// ADHD TASK CHUNKER ("Couper en micro-étapes de 5 min")
// ---------------------------------------------------------------------------

const CHUNK_TEMPLATES = [
  {
    match: /(mail|email|inbox|message|courriel|répondre|reply)/i,
    fr: [
      'Ouvrir la boîte mail et archiver 5 mails inutiles (sans réfléchir)',
      'Identifier les 2 messages les plus urgents uniquement',
      'Répondre au message n°1 en 3 phrases courtes maximum',
      'Répondre au message n°2 et fermer l’onglet pour souffler'
    ],
    en: [
      'Open inbox and archive 5 obvious newsletters/spam immediately',
      'Star only the top 2 messages that actually need a reply',
      'Send a 3-sentence reply to message #1 (done beats perfect)',
      'Reply to message #2 and close the inbox tab to celebrate'
    ]
  },
  {
    match: /(ranger|ménage|bureau|chambre|clean|tidy|desk|room|appart|vaisselle|laundry)/i,
    fr: [
      'Mettre 1 musique motivante et ramasser uniquement les déchets visibles',
      'Empiler tous les objets qui ne sont pas à leur place dans un coin',
      'Dégager entièrement une seule petite surface (bureau ou table)',
      'Remettre 5 objets à leur place et s’arrêter si l’énergie baisse'
    ],
    en: [
      'Pick up only obvious trash or dishes and put them aside',
      'Gather misplaced items into one small pile without sorting yet',
      'Clear just one visible surface completely (desk or counter)',
      'Put away 5 items from the pile — bonus points if you keep going'
    ]
  },
  {
    match: /(rapport|rédiger|écrire|article|mémoire|write|report|essay|doc|présentation|slides)/i,
    fr: [
      'Créer le document vierge et écrire uniquement le titre + 3 puces moches',
      'Rédiger le premier paragraphe en mode « brouillon imparfait » sans corriger',
      'Développer la partie principale en 5 minutes chrono (zéro relecture)',
      'Relire rapidement et noter la prochaine micro-action pour demain'
    ],
    en: [
      'Open a blank doc and type the title plus 3 messy bullet points',
      'Write the first rough paragraph without touching Backspace',
      'Fill in one core section in a 5-minute ugly draft sprint',
      'Do a quick pass and write a 1-line bookmark for where to resume'
    ]
  },
  {
    match: /(réviser|étudier|cours|examen|study|exam|learn|lecture|chapitre|maths)/i,
    fr: [
      'Ouvrir le chapitre et survoler uniquement les titres et schémas (2 min)',
      'Écrire 3 questions clés sur une feuille blanche de mémoire',
      'Relire le passage flou et résumer l’idée en une phrase simple',
      'Faire 2 mini-exercices ou flashcards pour ancrer la dopamine'
    ],
    en: [
      'Open the chapter and skim only headings and diagrams (2 min)',
      'Write 3 key questions from memory on scratch paper',
      'Read the tricky section and summarize it in one plain sentence',
      'Test yourself on 2 quick practice questions for a fast win'
    ]
  },
  {
    match: /(code|bug|feature|dev|app|git|pr|refactor|script|api)/i,
    fr: [
      'Ouvrir le fichier cible et reproduire le problème en une commande',
      'Écrire un commentaire TODO clair sur la ligne exacte à modifier',
      'Implémenter la plus petite version qui fonctionne (sans perfectionnisme)',
      'Lancer les tests et valider le micro-progrès'
    ],
    en: [
      'Open the target file and reproduce the issue in one command',
      'Drop a 1-line comment at the exact spot that needs changing',
      'Write the smallest working change without refactoring extras',
      'Run the test command and enjoy the green pass'
    ]
  },
  {
    match: /(admin|impôt|facture|banque|papier|tax|bill|paperwork|appel|call|rdv)/i,
    fr: [
      'Rassembler uniquement le document ou l’identifiant nécessaire devant soi',
      'Ouvrir le site / formulaire sans encore tout remplir',
      'Compléter la première section ou passer l’appel en mode chrono 5 min',
      'Sauvegarder la preuve / confirmation et cocher la victoire'
    ],
    en: [
      'Gather just the one document or login needed on your desk',
      'Open the portal or form without pressuring yourself to finish',
      'Complete section 1 or make the 5-minute call right away',
      'Save the confirmation screenshot and mark this done'
    ]
  }
];

export function chunkTask(rawTitle, lang = 'fr') {
  const cleanTitle = String(rawTitle || '').trim();
  const isFr = lang !== 'en';
  const fallbackTitle = cleanTitle || (isFr ? 'Ma tâche prioritaire' : 'My priority task');

  let labels = null;
  for (const tpl of CHUNK_TEMPLATES) {
    if (tpl.match.test(fallbackTitle)) {
      labels = isFr ? tpl.fr : tpl.en;
      break;
    }
  }

  if (!labels) {
    labels = isFr
      ? [
          `Préparer l’espace pour « ${fallbackTitle} » (ouvrir 1 seul outil)`,
          `Faire les 2 premières minutes les plus faciles de « ${fallbackTitle} »`,
          `Avancer d’un bloc imparfait de 5 min sans viser la perfection`,
          `Noter ce qui est fait et décider si on enchaîne un 2e Micro-Sprint`
        ]
      : [
          `Set up your space for "${fallbackTitle}" (open just 1 tab/tool)`,
          `Do the easiest 2-minute starting action on "${fallbackTitle}"`,
          `Push one messy 5-minute block forward (progress over perfection)`,
          `Log what moved forward and choose whether to run one more sprint`
        ];
  }

  const baseId = `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: baseId,
    title: fallbackTitle,
    createdAt: new Date().toISOString(),
    steps: labels.map((label, idx) => ({
      id: `${baseId}_s${idx + 1}`,
      label,
      minutes: 5,
      done: false,
      xp: XP_REWARDS.microStep
    }))
  };
}

export function toggleMicroStep(task, stepId) {
  if (!task || !Array.isArray(task.steps)) return { task, deltaXp: 0, allDone: false };
  let deltaXp = 0;
  const steps = task.steps.map((s) => {
    if (s.id !== stepId) return s;
    const nextDone = !s.done;
    deltaXp = nextDone ? (s.xp || XP_REWARDS.microStep) : -(s.xp || XP_REWARDS.microStep);
    return { ...s, done: nextDone };
  });
  const allDone = steps.length > 0 && steps.every((s) => s.done);
  return {
    task: { ...task, steps },
    deltaXp,
    allDone
  };
}

export function addCustomMicroStep(task, label) {
  const clean = String(label || '').trim();
  if (!task || !clean) return task;
  const nextStep = {
    id: `${task.id}_s${Date.now().toString(36)}`,
    label: clean,
    minutes: 5,
    done: false,
    xp: XP_REWARDS.microStep
  };
  return {
    ...task,
    steps: [...(task.steps || []), nextStep]
  };
}

// ---------------------------------------------------------------------------
// GAMIFICATION: XP, LEVELS, STREAKS & 7-DAY FOCUS HEATMAP SVG
// ---------------------------------------------------------------------------

const LEVEL_TITLES = [
  { fr: 'Étincelle', en: 'Spark' },
  { fr: 'Démarreur Rapide', en: 'Quick Starter' },
  { fr: 'Sprinteur Dopamine', en: 'Dopamine Sprinter' },
  { fr: 'Pilote de Flow', en: 'Flow Pilot' },
  { fr: 'Architecte Calme', en: 'Calm Architect' },
  { fr: 'Maître Hyperfocus', en: 'Hyperfocus Master' }
];

export function computeLevel(totalXp = 0) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  let remaining = xp;
  let needed = 150;

  while (remaining >= needed) {
    remaining -= needed;
    level += 1;
    needed = 150 + (level - 1) * 75;
  }

  const titleObj = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
  return {
    level,
    totalXp: xp,
    titleFr: titleObj.fr,
    titleEn: titleObj.en,
    currentXpInLevel: remaining,
    nextLevelXp: needed,
    progressPct: Math.min(100, Math.round((remaining / needed) * 100))
  };
}

export function computeStreak(sessions = [], refDate = toISODate(new Date())) {
  const today = toISODate(refDate);
  const activeDates = new Set();
  for (const s of sessions) {
    if (s && s.date) activeDates.add(toISODate(s.date));
  }

  if (activeDates.size === 0) {
    return { currentStreak: 0, longestStreak: 0, activeToday: false };
  }

  const activeToday = activeDates.has(today);
  const yesterday = addDaysISO(today, -1);

  // Current streak counts backward from today if active today, else from yesterday
  let currentStreak = 0;
  let cursor = activeToday ? today : (activeDates.has(yesterday) ? yesterday : null);
  while (cursor && activeDates.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysISO(cursor, -1);
  }

  // Longest streak across all sorted dates
  const sorted = Array.from(activeDates).sort();
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i += 1) {
    if (addDaysISO(sorted[i - 1], 1) === sorted[i]) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak, activeToday };
}

const DAY_LABELS_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function buildWeeklyHeatmap(sessions = [], refDate = toISODate(new Date())) {
  const today = toISODate(refDate);
  const byDate = new Map();

  for (const s of sessions) {
    if (!s || !s.date) continue;
    const key = toISODate(s.date);
    const prev = byDate.get(key) || { minutes: 0, sessionsCount: 0 };
    prev.minutes += Math.max(0, Number(s.minutes) || 0);
    prev.sessionsCount += 1;
    byDate.set(key, prev);
  }

  const days = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const iso = addDaysISO(today, offset);
    const [y, m, d] = iso.split('-').map(Number);
    const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const stat = byDate.get(iso) || { minutes: 0, sessionsCount: 0 };
    let intensity = 0;
    if (stat.minutes >= 60) intensity = 4;
    else if (stat.minutes >= 30) intensity = 3;
    else if (stat.minutes >= 15) intensity = 2;
    else if (stat.minutes > 0) intensity = 1;

    days.push({
      date: iso,
      dayLabelFr: DAY_LABELS_FR[dow],
      dayLabelEn: DAY_LABELS_EN[dow],
      minutes: Math.round(stat.minutes),
      sessionsCount: stat.sessionsCount,
      intensity,
      isToday: offset === 0
    });
  }
  return days;
}

export function buildWeeklyHeatmapSVG(heatmap = [], lang = 'fr') {
  const w = 336;
  const h = 104;
  const cellW = 38;
  const cellH = 44;
  const gap = 8;
  const startX = 11;
  const palette = [
    'rgba(148, 163, 184, 0.14)',
    'rgba(139, 92, 246, 0.34)',
    'rgba(139, 92, 246, 0.58)',
    'rgba(6, 182, 212, 0.78)',
    '#10B981'
  ];

  const cells = heatmap.map((day, idx) => {
    const x = startX + idx * (cellW + gap);
    const fill = palette[Math.max(0, Math.min(4, day.intensity))];
    const stroke = day.isToday ? '#F59E0B' : 'rgba(255,255,255,0.08)';
    const strokeW = day.isToday ? 2 : 1;
    const lbl = lang === 'fr' ? day.dayLabelFr : day.dayLabelEn;
    const minText = day.minutes > 0 ? `${day.minutes}m` : '·';
    return `
      <g>
        <rect x="${x}" y="18" width="${cellW}" height="${cellH}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}" />
        <text x="${x + cellW / 2}" y="45" text-anchor="middle" fill="var(--text)" font-size="11" font-weight="800">${minText}</text>
        <text x="${x + cellW / 2}" y="82" text-anchor="middle" fill="${day.isToday ? '#F59E0B' : 'var(--muted)'}" font-size="10.5" font-weight="${day.isToday ? '800' : '600'}">${lbl}</text>
      </g>
    `;
  }).join('');

  return `<svg viewBox="0 0 ${w} ${h}" class="heatmap-svg" role="img" aria-label="7-day focus heatmap">${cells}</svg>`;
}

// ---------------------------------------------------------------------------
// PANIC OVERWHELM RESCUE — 4-7-8 & BOX BREATHING ENGINE
// ---------------------------------------------------------------------------

export function getBreathingPhase(patternKey = '478', elapsedSec = 0) {
  const pattern = BREATHING_PATTERNS[patternKey] || BREATHING_PATTERNS['478'];
  const totalCycle = pattern.phases.reduce((acc, p) => acc + p.seconds, 0);
  const safeElapsed = Math.max(0, Number(elapsedSec) || 0);
  const cyclePos = safeElapsed % totalCycle;
  const completedCycles = Math.floor(safeElapsed / totalCycle);

  let cursor = 0;
  for (const phase of pattern.phases) {
    if (cyclePos < cursor + phase.seconds) {
      const inPhase = cyclePos - cursor;
      const progress = Math.min(1, inPhase / phase.seconds);
      const orbScale = phase.fromScale + (phase.toScale - phase.fromScale) * progress;
      return {
        patternId: pattern.id,
        phaseKey: phase.key,
        labelFr: phase.labelFr,
        labelEn: phase.labelEn,
        secondsLeft: Math.max(1, Math.ceil(phase.seconds - inPhase)),
        phaseProgress: Number(progress.toFixed(3)),
        orbScale: Number(orbScale.toFixed(3)),
        completedCycles,
        totalCycleSeconds: totalCycle
      };
    }
    cursor += phase.seconds;
  }

  const first = pattern.phases[0];
  return {
    patternId: pattern.id,
    phaseKey: first.key,
    labelFr: first.labelFr,
    labelEn: first.labelEn,
    secondsLeft: first.seconds,
    phaseProgress: 0,
    orbScale: first.fromScale,
    completedCycles,
    totalCycleSeconds: totalCycle
  };
}

// ---------------------------------------------------------------------------
// REAL PROCEDURAL WEBAUDIO API SOUND SYNTHESIZER (ZERO EXTERNAL MP3s)
// ---------------------------------------------------------------------------

/**
 * Pure PCM generator functions — testable in Node.js and fed directly into WebAudio AudioBuffers.
 */
export function fillNoiseBuffer(type, output, rand = Math.random) {
  const len = output.length;
  if (type === 'white') {
    for (let i = 0; i < len; i += 1) {
      output[i] = (rand() * 2 - 1) * 0.45;
    }
    return output;
  }

  if (type === 'brown') {
    let lastOut = 0;
    for (let i = 0; i < len; i += 1) {
      const white = rand() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      output[i] = Math.max(-0.95, Math.min(0.95, lastOut * 3.5));
    }
    return output;
  }

  if (type === 'pink') {
    // Paul Kellet's refined 7-stage -3dB/octave pink noise filter
    let b0 = 0; let b1 = 0; let b2 = 0; let b3 = 0; let b4 = 0; let b5 = 0; let b6 = 0;
    for (let i = 0; i < len; i += 1) {
      const white = rand() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      const sample = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
      output[i] = Math.max(-0.95, Math.min(0.95, sample));
    }
    return output;
  }

  // Procedural soft rain: warm pink base + sparse soft raindrop transients
  fillNoiseBuffer('pink', output, rand);
  for (let i = 0; i < len; i += 1) {
    output[i] *= 0.72;
    if (rand() < 0.0008) {
      const dropAmp = 0.25 + rand() * 0.35;
      const dropLen = Math.min(len - i, 42);
      for (let k = 0; k < dropLen; k += 1) {
        const env = Math.exp(-k / 9);
        output[i + k] = Math.max(-0.95, Math.min(0.95, output[i + k] + Math.sin(k * 0.9) * dropAmp * env));
      }
    }
  }
  return output;
}

export function createSoundEngine(AudioContextCtor = null) {
  let ctx = null;
  let masterGain = null;
  let activeNodes = [];
  let activeSoundId = null;
  let volume = 0.55;
  let isPlaying = false;

  function ensureContext() {
    if (ctx) return ctx;
    const Ctor = AudioContextCtor ||
      (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext));
    if (!Ctor) return null;
    ctx = new Ctor();
    masterGain = ctx.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ctx.destination);
    return ctx;
  }

  function stopNodes() {
    for (const node of activeNodes) {
      try {
        if (typeof node.stop === 'function') node.stop();
      } catch {}
      try {
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {}
    }
    activeNodes = [];
  }

  function play(soundId, nextVolume = volume) {
    const c = ensureContext();
    if (!c) return { ok: false, reason: 'no_webaudio' };
    if (c.state === 'suspended' && typeof c.resume === 'function') {
      c.resume().catch(() => {});
    }

    stopNodes();
    volume = Math.max(0, Math.min(1, Number(nextVolume) || 0.55));
    if (masterGain && masterGain.gain) {
      const now = c.currentTime || 0;
      if (typeof masterGain.gain.setValueAtTime === 'function' && typeof masterGain.gain.linearRampToValueAtTime === 'function') {
        masterGain.gain.setValueAtTime(0.001, now);
        masterGain.gain.linearRampToValueAtTime(volume, now + 0.35);
      } else {
        masterGain.gain.value = volume;
      }
    }

    const sampleRate = c.sampleRate || 44100;

    if (soundId === 'gamma40') {
      // True 40Hz Gamma Binaural Beats: 200Hz Left ear, 240Hz Right ear + subtle pink noise floor
      const oscL = c.createOscillator();
      const oscR = c.createOscillator();
      const toneGain = c.createGain();
      oscL.type = 'sine';
      oscR.type = 'sine';
      oscL.frequency.value = 200;
      oscR.frequency.value = 240;
      toneGain.gain.value = 0.24;

      if (typeof c.createStereoPanner === 'function') {
        const panL = c.createStereoPanner();
        const panR = c.createStereoPanner();
        panL.pan.value = -1;
        panR.pan.value = 1;
        oscL.connect(panL);
        oscR.connect(panR);
        panL.connect(toneGain);
        panR.connect(toneGain);
        activeNodes.push(panL, panR);
      } else {
        oscL.connect(toneGain);
        oscR.connect(toneGain);
      }
      toneGain.connect(masterGain);

      // Gentle pink cushion so pure sine never feels harsh
      const buf = c.createBuffer(1, sampleRate * 2, sampleRate);
      fillNoiseBuffer('pink', buf.getChannelData(0));
      const bedSrc = c.createBufferSource();
      bedSrc.buffer = buf;
      bedSrc.loop = true;
      const bedGain = c.createGain();
      bedGain.gain.value = 0.16;
      bedSrc.connect(bedGain);
      bedGain.connect(masterGain);

      oscL.start();
      oscR.start();
      bedSrc.start();
      activeNodes.push(oscL, oscR, toneGain, bedSrc, bedGain);
    } else {
      const durationSec = 3;
      const buffer = c.createBuffer(2, sampleRate * durationSec, sampleRate);
      fillNoiseBuffer(soundId, buffer.getChannelData(0));
      fillNoiseBuffer(soundId, buffer.getChannelData(1));

      const source = c.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      if (typeof c.createBiquadFilter === 'function' && (soundId === 'brown' || soundId === 'rain')) {
        const filter = c.createBiquadFilter();
        filter.type = soundId === 'brown' ? 'lowpass' : 'bandpass';
        filter.frequency.value = soundId === 'brown' ? 420 : 1200;
        filter.Q.value = soundId === 'brown' ? 0.7 : 0.45;
        source.connect(filter);
        filter.connect(masterGain);
        activeNodes.push(filter);
      } else {
        source.connect(masterGain);
      }

      source.start();
      activeNodes.push(source);
    }

    activeSoundId = soundId;
    isPlaying = true;
    return { ok: true, soundId, volume };
  }

  function stop() {
    stopNodes();
    isPlaying = false;
    activeSoundId = null;
  }

  function setVolume(nextVolume) {
    volume = Math.max(0, Math.min(1, Number(nextVolume) || 0));
    if (masterGain && masterGain.gain) {
      masterGain.gain.value = volume;
    }
    return volume;
  }

  function playChime() {
    const c = ensureContext();
    if (!c) return;
    try {
      if (c.state === 'suspended' && typeof c.resume === 'function') c.resume().catch(() => {});
      const now = c.currentTime || 0;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.09);
      osc.frequency.setValueAtTime(783.99, now + 0.18);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    } catch {}
  }

  return {
    play,
    stop,
    setVolume,
    playChime,
    getState: () => ({ isPlaying, activeSoundId, volume, activeNodeCount: activeNodes.length })
  };
}
