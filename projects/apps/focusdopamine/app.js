import {
  TIMER_MODES,
  SOUNDSCAPES,
  BREATHING_PATTERNS,
  XP_REWARDS,
  toISODate,
  addDaysISO,
  formatTimer,
  computeRingProgress,
  computeSessionXp,
  chunkTask,
  toggleMicroStep,
  addCustomMicroStep,
  computeLevel,
  computeStreak,
  buildWeeklyHeatmap,
  buildWeeklyHeatmapSVG,
  getBreathingPhase,
  createSoundEngine
} from './core.js';

import {
  getEntitlement,
  isSoundUnlocked,
  getAdConsent,
  restorePurchases,
  showRewardedAdForSound,
  renderConsentModal,
  renderPaywallModal
} from './monetization.js';

const STORAGE_KEY = 'focusdopamine_state_v1';

const I18N = {
  fr: {
    headerSub: 'Micro-Sprints 5m & Bruit Brun',
    nav_focus: 'Focus',
    nav_tasks: 'Découper',
    nav_rescue: 'Secours',
    nav_progress: 'Progrès',
    start: 'Démarrer',
    pause: 'Pause',
    resume: 'Reprendre',
    reset: 'Réinitialiser',
    finishNow: 'Valider (+XP)',
    soundTitle: 'Synthétiseur WebAudio (100 % hors-ligne)',
    soundSub: 'Zéro MP3 • Généré en temps réel',
    volume: 'Volume',
    free: 'GRATUIT',
    playing: 'EN LECTURE',
    unlockAd: '🎁 24h Vidéo / PRO',
    chunkHeader: 'Découpeur de tâches TDAH',
    chunkSub: 'Une tâche trop grosse fige le cerveau. Coupe-la en micro-étapes de 5 min !',
    chunkPlaceholder: 'Ex: Répondre aux mails, Ranger le bureau, Rédiger le rapport…',
    chunkBtn: '⚡ Couper en micro-étapes de 5 min',
    addStepPlaceholder: 'Ajouter une micro-étape personnalisée…',
    addStepBtn: '+ Ajouter',
    launch5m: '▶ 5 min',
    activeFocusStep: 'Micro-étape active',
    rescueTitle: 'Secours Anti-Surcharge',
    rescueSub: 'Ton cerveau sature ? Respire avec l’orbe pendant 60 secondes pour casser la paralysie.',
    startBreath: 'Lancer la respiration',
    stopBreath: 'Terminer (+35 XP)',
    groundingTitle: 'Ancrage sensoriel rapide (5-4-3-2-1)',
    progressTitle: 'Dopamine & Régularité',
    heatmapTitle: 'Heatmap de concentration (7 jours)',
    streakLabel: 'Série (jours)',
    minutesLabel: 'Minutes focus',
    sessionsLabel: 'Sessions',
    settingsTitle: 'Abonnement & Confidentialité',
    upgradePro: 'Passer à FocusDopamine Pro',
    proActive: 'FocusDopamine Pro actif ✓',
    restoreBtn: 'Restaurer mes achats',
    privacyBtn: 'Politique de confidentialité',
    termsBtn: 'Conditions d’utilisation',
    resetDataBtn: 'Effacer les données locales',
    resetConfirm: 'Effacer toutes vos tâches, sessions et XP ?'
  },
  en: {
    headerSub: '5-Min Sprints & Brown Noise',
    nav_focus: 'Focus',
    nav_tasks: 'Chunker',
    nav_rescue: 'Rescue',
    nav_progress: 'Progress',
    start: 'Start',
    pause: 'Pause',
    resume: 'Resume',
    reset: 'Reset',
    finishNow: 'Complete (+XP)',
    soundTitle: 'Offline WebAudio Synthesizer',
    soundSub: 'Zero MP3s • Live procedural audio',
    volume: 'Volume',
    free: 'FREE',
    playing: 'PLAYING',
    unlockAd: '🎁 24h Ad / PRO',
    chunkHeader: 'ADHD Task Chunker',
    chunkSub: 'Big tasks trigger paralysis. Slice any task into tiny 5-minute wins!',
    chunkPlaceholder: 'e.g. Reply to emails, Clean desk, Write quarterly report…',
    chunkBtn: '⚡ Slice into 5-min micro-steps',
    addStepPlaceholder: 'Add a custom micro-step…',
    addStepBtn: '+ Add',
    launch5m: '▶ 5 min',
    activeFocusStep: 'Active micro-step',
    rescueTitle: 'Panic Overwhelm Rescue',
    rescueSub: 'Feeling frozen or overstimulated? Follow the orb for 60 seconds to reset.',
    startBreath: 'Start Breathing',
    stopBreath: 'Finish (+35 XP)',
    groundingTitle: 'Quick Sensory Grounding (5-4-3-2-1)',
    progressTitle: 'Dopamine & Consistency',
    heatmapTitle: '7-Day Focus Heatmap',
    streakLabel: 'Day Streak',
    minutesLabel: 'Focus Mins',
    sessionsLabel: 'Sessions',
    settingsTitle: 'Subscription & Privacy',
    upgradePro: 'Upgrade to FocusDopamine Pro',
    proActive: 'FocusDopamine Pro Active ✓',
    restoreBtn: 'Restore Purchases',
    privacyBtn: 'Privacy Policy',
    termsBtn: 'Terms of Use',
    resetDataBtn: 'Erase All Local Data',
    resetConfirm: 'Erase all tasks, sessions, and XP?'
  }
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function hapticLight() {
  try {
    const Haptics = window.Capacitor?.Plugins?.Haptics;
    if (Haptics && typeof Haptics.impact === 'function') {
      Haptics.impact({ style: 'LIGHT' }).catch(() => {});
    }
  } catch {}
}

function buildDefaultState() {
  const today = toISODate(new Date());
  const sampleTask = chunkTask('Répondre aux mails urgents', 'fr');
  return {
    lang: /^fr/i.test(navigator.language) ? 'fr' : 'en',
    theme: 'dark',
    onboarded: true,
    xp: 125,
    activeStepLabel: sampleTask.steps[0].label,
    tasks: [sampleTask],
    sessions: [
      { id: 'seed_1', date: addDaysISO(today, -2), minutes: 15, mode: 'micro', xp: 50 },
      { id: 'seed_2', date: addDaysISO(today, -1), minutes: 25, mode: 'pomodoro', xp: 120 }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildDefaultState();
    const parsed = JSON.parse(raw);
    return { ...buildDefaultState(), ...parsed };
  } catch {
    return buildDefaultState();
  }
}

let state = loadState();
let currentTab = 'focus';
let timerMode = 'micro';
let timerElapsed = 0;
let timerRunning = false;
let timerInterval = null;

let breathPattern = '478';
let breathRunning = false;
let breathElapsed = 0;
let breathInterval = null;

const soundEngine = createSoundEngine();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.fr[key] || key;
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

function burstConfetti() {
  const layer = document.getElementById('confetti-layer');
  if (!layer) return;
  const colors = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#EC4899'];
  for (let i = 0; i < 26; i += 1) {
    const bit = document.createElement('div');
    bit.className = 'confetti-bit';
    bit.style.left = `${15 + Math.random() * 70}%`;
    bit.style.top = `${18 + Math.random() * 25}%`;
    bit.style.background = colors[i % colors.length];
    bit.style.animationDelay = `${Math.random() * 0.18}s`;
    layer.appendChild(bit);
    setTimeout(() => bit.remove(), 1100);
  }
}

function applyThemeAndLang() {
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.lang = state.lang;
  const themeBtn = document.getElementById('btn-theme');
  const langBtn = document.getElementById('btn-lang');
  const sub = document.getElementById('header-sub');
  const proBtn = document.getElementById('btn-pro-header');
  if (themeBtn) themeBtn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  if (langBtn) langBtn.textContent = state.lang === 'fr' ? '🇫🇷' : '🇬🇧';
  if (sub) sub.textContent = t('headerSub');

  const isPro = getEntitlement().isPro;
  if (proBtn) {
    proBtn.textContent = isPro ? 'PRO ✓' : 'PRO';
    proBtn.classList.toggle('active-pro', isPro);
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}

function completeFocusSession(manual = false) {
  const mode = TIMER_MODES[timerMode];
  const spentSec = manual ? Math.max(60, timerElapsed) : (mode.countUp ? Math.max(60, timerElapsed) : mode.seconds);
  const mins = Math.max(1, Math.round(spentSec / 60));
  const earnedXp = computeSessionXp(timerMode, spentSec);

  state.xp += earnedXp;
  state.sessions.push({
    id: `sess_${Date.now().toString(36)}`,
    date: toISODate(new Date()),
    minutes: mins,
    mode: timerMode,
    xp: earnedXp
  });
  saveState();

  stopTimer(true);
  soundEngine.playChime();
  burstConfetti();
  hapticLight();
  showToast(state.lang === 'fr'
    ? `Bravo ! +${earnedXp} XP (${mins} min de focus)`
    : `Awesome! +${earnedXp} XP (${mins} min focused)`);
  render();
}

function startTimer() {
  if (timerRunning) return;
  timerRunning = true;
  hapticLight();
  timerInterval = setInterval(() => {
    timerElapsed += 1;
    const prog = computeRingProgress(timerMode, timerElapsed);
    if (prog.completed) {
      completeFocusSession(false);
      return;
    }
    updateTimerDom();
  }, 1000);
  render();
}

function stopTimer(resetElapsed = false) {
  timerRunning = false;
  clearInterval(timerInterval);
  timerInterval = null;
  if (resetElapsed) timerElapsed = 0;
}

function updateTimerDom() {
  const digits = document.getElementById('timer-digits');
  const ring = document.getElementById('ring-progress');
  if (!digits || !ring) return;
  const prog = computeRingProgress(timerMode, timerElapsed);
  digits.textContent = formatTimer(prog.displaySeconds);
  ring.setAttribute('stroke-dashoffset', String(prog.dashOffset));
}

function toggleSoundscape(soundId) {
  const st = soundEngine.getState();
  if (st.isPlaying && st.activeSoundId === soundId) {
    soundEngine.stop();
    hapticLight();
    render();
    return;
  }

  if (!isSoundUnlocked(soundId)) {
    const startUnlockFlow = () => {
      showRewardedAdForSound(soundId, state.lang, () => {
        soundEngine.play(soundId, st.volume);
        showToast(state.lang === 'fr' ? 'Ambiance débloquée pour 24 h !' : 'Soundscape unlocked for 24h!');
        render();
      });
    };

    if (!getAdConsent()) {
      renderConsentModal(state.lang, () => startUnlockFlow());
    } else {
      startUnlockFlow();
    }
    return;
  }

  soundEngine.play(soundId, st.volume);
  hapticLight();
  render();
}

function renderFocusTab() {
  const prog = computeRingProgress(timerMode, timerElapsed);
  const mode = TIMER_MODES[timerMode];
  const sState = soundEngine.getState();
  const isFr = state.lang === 'fr';
  const lvl = computeLevel(state.xp);

  const modePills = Object.values(TIMER_MODES).map((m) => `
    <button type="button" class="mode-pill ${timerMode === m.id ? 'active' : ''}" data-mode="${m.id}">
      <span>${isFr ? m.labelFr : m.labelEn}</span>
      <span class="mode-sub">${m.countUp ? '∞' : `${m.minutes}m`}</span>
    </button>
  `).join('');

  const soundCards = SOUNDSCAPES.map((s) => {
    const playing = sState.isPlaying && sState.activeSoundId === s.id;
    const unlocked = isSoundUnlocked(s.id);
    let badgeHtml = `<span class="sound-badge badge-free">${t('free')}</span>`;
    if (playing) badgeHtml = `<span class="sound-badge badge-playing">● ${t('playing')}</span>`;
    else if (!unlocked) badgeHtml = `<span class="sound-badge badge-lock">${t('unlockAd')}</span>`;

    return `
      <button type="button" class="sound-card ${playing ? 'playing' : ''}" data-sound="${s.id}">
        <div class="sound-left">
          <div class="sound-ico">${s.icon}</div>
          <div>
            <div class="sound-title">${isFr ? s.nameFr : s.nameEn}</div>
            <div class="sound-desc">${isFr ? s.descFr : s.descEn}</div>
          </div>
        </div>
        ${badgeHtml}
      </button>
    `;
  }).join('');

  return `
    <section class="card hero-card">
      <div class="section-head">
        <span class="eyebrow">${isFr ? `Niv. ${lvl.level} • ${lvl.titleFr}` : `Lvl ${lvl.level} • ${lvl.titleEn}`}</span>
        <span class="eyebrow" style="color:var(--warn)">⚡ ${state.xp} XP</span>
      </div>

      <div class="mode-pills">${modePills}</div>

      ${state.activeStepLabel ? `
        <div class="active-step-pill">
          <span>🎯 <strong>${esc(t('activeFocusStep'))}:</strong> ${esc(state.activeStepLabel)}</span>
        </div>
      ` : ''}

      <div class="timer-ring-wrap">
        <svg viewBox="0 0 240 240" class="timer-svg">
          <defs>
            <linearGradient id="timerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#8B5CF6" />
              <stop offset="55%" stop-color="#06B6D4" />
              <stop offset="100%" stop-color="#10B981" />
            </linearGradient>
          </defs>
          <circle cx="120" cy="120" r="104" class="ring-bg" />
          <circle cx="120" cy="120" r="104" class="ring-progress" id="ring-progress"
            stroke-dasharray="${prog.circumference}"
            stroke-dashoffset="${prog.dashOffset}" />
        </svg>
        <div class="timer-center">
          <div class="timer-digits" id="timer-digits">${formatTimer(prog.displaySeconds)}</div>
          <div class="timer-caption">${isFr ? mode.labelFr : mode.labelEn} ${timerRunning ? '• LIVE' : ''}</div>
        </div>
      </div>

      <div class="timer-controls">
        <button type="button" class="btn btn-primary" id="btn-timer-toggle" style="flex:1.4">
          ${timerRunning ? `⏸ ${t('pause')}` : (timerElapsed > 0 ? `▶ ${t('resume')}` : `▶ ${t('start')}`)}
        </button>
        <button type="button" class="btn btn-secondary" id="btn-timer-reset">↺</button>
        ${timerElapsed >= 10 ? `<button type="button" class="btn btn-emerald" id="btn-timer-done">✓ ${t('finishNow')}</button>` : ''}
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <div>
          <h2 class="section-title">🎧 ${t('soundTitle')}</h2>
          <div class="muted-text" style="margin:2px 0 0">${t('soundSub')}</div>
        </div>
        ${sState.isPlaying ? `<button type="button" class="btn btn-sm btn-danger" id="btn-sound-stop">■ Stop</button>` : ''}
      </div>

      <div class="sound-grid">${soundCards}</div>

      <div class="volume-row">
        <span>🔈 ${t('volume')}</span>
        <input type="range" id="sound-volume" min="0.05" max="1" step="0.05" value="${sState.volume}" />
        <span>${Math.round(sState.volume * 100)}%</span>
      </div>
    </section>
  `;
}

function renderTasksTab() {
  const isFr = state.lang === 'fr';
  const presets = isFr
    ? ['Répondre aux mails', 'Ranger mon bureau', 'Rédiger un rapport', 'Réviser un cours', 'Payer mes factures']
    : ['Reply to emails', 'Tidy my desk', 'Write project report', 'Study chapter', 'Handle admin bills'];

  const tasksHtml = state.tasks.map((task) => {
    const doneCount = task.steps.filter((s) => s.done).length;
    const pct = task.steps.length ? Math.round((doneCount / task.steps.length) * 100) : 0;

    const stepsHtml = task.steps.map((step) => `
      <div class="step-item ${step.done ? 'done' : ''}">
        <button type="button" class="step-check" data-toggle-task="${esc(task.id)}" data-toggle-step="${esc(step.id)}" aria-label="Toggle step">
          ${step.done ? '✓' : ''}
        </button>
        <div class="step-body">
          <div class="step-text">${esc(step.label)}</div>
          <div class="step-meta">
            <span>⏱ ${step.minutes} min</span>
            <span>⚡ +${step.xp} XP</span>
            ${!step.done ? `<button type="button" class="link-btn" data-launch-step="${esc(step.label)}">${t('launch5m')}</button>` : ''}
          </div>
        </div>
      </div>
    `).join('');

    return `
      <section class="card">
        <div class="section-head">
          <div>
            <h3 class="section-title">${esc(task.title)}</h3>
            <div class="muted-text" style="margin:2px 0 0">${doneCount}/${task.steps.length} • ${pct}%</div>
          </div>
          <button type="button" class="btn btn-sm btn-danger" data-del-task="${esc(task.id)}">✕</button>
        </div>
        <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${pct}%"></div></div>
        <div class="step-list">${stepsHtml}</div>
        <form class="add-step-form" data-add-step-task="${esc(task.id)}" style="display:flex;gap:8px;margin-top:10px;">
          <input type="text" class="text-input" style="padding:9px 12px;font-size:13px;" placeholder="${t('addStepPlaceholder')}" required />
          <button type="submit" class="btn btn-sm btn-secondary">${t('addStepBtn')}</button>
        </form>
      </section>
    `;
  }).join('');

  return `
    <section class="card hero-card">
      <div class="eyebrow">✂️ ${t('chunkHeader')}</div>
      <p class="muted-text">${t('chunkSub')}</p>
      <form id="chunk-form" class="input-row">
        <input type="text" id="chunk-input" class="text-input" placeholder="${t('chunkPlaceholder')}" required />
        <button type="submit" class="btn btn-primary btn-full">${t('chunkBtn')}</button>
      </form>
      <div class="preset-chips">
        ${presets.map((p) => `<button type="button" class="chip" data-preset="${esc(p)}">${esc(p)}</button>`).join('')}
      </div>
    </section>

    ${tasksHtml}
  `;
}

function renderRescueTab() {
  const isFr = state.lang === 'fr';
  const phase = getBreathingPhase(breathPattern, breathElapsed);
  const pat = BREATHING_PATTERNS[breathPattern];
  const grounding = isFr
    ? [
        ['5', 'choses que tu peux VOIR autour de toi maintenant'],
        ['4', 'textures que tu peux TOUCHER (bureau, pull, sol)'],
        ['3', 'sons que tu peux ENTENDRE au loin'],
        ['2', 'odeurs ou sensations d’air frais'],
        ['1', 'micro-action de 2 minutes que tu feras après']
      ]
    : [
        ['5', 'things you can SEE around you right now'],
        ['4', 'textures you can physically TOUCH'],
        ['3', 'sounds you can HEAR in the background'],
        ['2', 'scents or cool air sensations'],
        ['1', 'tiny 2-minute step you will try next']
      ];

  return `
    <section class="card hero-card">
      <div class="eyebrow">🫧 ${t('rescueTitle')}</div>
      <p class="muted-text">${t('rescueSub')}</p>

      <div class="mode-pills" style="grid-template-columns:repeat(2,1fr);margin-top:10px;">
        <button type="button" class="mode-pill ${breathPattern === '478' ? 'active' : ''}" data-breath="478">
          <span>4-7-8 Calm</span>
          <span class="mode-sub">${isFr ? 'Anti-Panique' : 'Anti-Panic'}</span>
        </button>
        <button type="button" class="mode-pill ${breathPattern === 'box' ? 'active' : ''}" data-breath="box">
          <span>4-4-4-4 Box</span>
          <span class="mode-sub">${isFr ? 'Recentrage' : 'Re-center'}</span>
        </button>
      </div>

      <div class="muted-text" style="text-align:center;">${isFr ? pat.descFr : pat.descEn}</div>

      <div class="orb-stage">
        <div class="breath-orb" id="breath-orb" style="transform:scale(${breathRunning ? phase.orbScale : 0.85})">
          <div class="orb-secs" id="orb-secs">${breathRunning ? phase.secondsLeft : '4-7-8'}</div>
          <div class="orb-label" id="orb-label">${breathRunning ? (isFr ? phase.labelFr : phase.labelEn) : (isFr ? 'Prêt à souffler' : 'Ready to reset')}</div>
        </div>
      </div>

      <div class="timer-controls">
        ${!breathRunning
          ? `<button type="button" class="btn btn-primary btn-full" id="btn-breath-start">🫧 ${t('startBreath')}</button>`
          : `<button type="button" class="btn btn-emerald btn-full" id="btn-breath-stop">✓ ${t('stopBreath')}</button>`
        }
      </div>
    </section>

    <section class="card">
      <h3 class="section-title" style="margin-bottom:10px;">🌿 ${t('groundingTitle')}</h3>
      <div class="grounding-list">
        ${grounding.map(([n, txt]) => `
          <div class="grounding-row">
            <span class="grounding-num">${n}</span>
            <span>${esc(txt)}</span>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function renderProgressTab() {
  const isFr = state.lang === 'fr';
  const lvl = computeLevel(state.xp);
  const streak = computeStreak(state.sessions);
  const heatmap = buildWeeklyHeatmap(state.sessions);
  const totalMins = state.sessions.reduce((acc, s) => acc + (Number(s.minutes) || 0), 0);
  const isPro = getEntitlement().isPro;

  return `
    <section class="card hero-card">
      <div class="section-head">
        <div>
          <div class="eyebrow">🔥 ${t('progressTitle')}</div>
          <h2 style="margin:4px 0 0;font-size:22px;">${isFr ? `Niveau ${lvl.level} — ${lvl.titleFr}` : `Level ${lvl.level} — ${lvl.titleEn}`}</h2>
        </div>
        <span style="font-size:26px;">🏆</span>
      </div>

      <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${lvl.progressPct}%"></div></div>
      <div class="muted-text" style="display:flex;justify-content:space-between;">
        <span>${lvl.currentXpInLevel} / ${lvl.nextLevelXp} XP</span>
        <span>${state.xp} XP total</span>
      </div>

      <div class="kpi-row">
        <div class="kpi-box">
          <div class="kpi-val" style="color:var(--warn)">${streak.currentStreak}🔥</div>
          <div class="kpi-label">${t('streakLabel')}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:var(--accent-2)">${totalMins}m</div>
          <div class="kpi-label">${t('minutesLabel')}</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:var(--emerald)">${state.sessions.length}</div>
          <div class="kpi-label">${t('sessionsLabel')}</div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <h3 class="section-title">📅 ${t('heatmapTitle')}</h3>
        <span class="muted-text" style="margin:0;">${isFr ? `Record : ${streak.longestStreak}j` : `Best: ${streak.longestStreak}d`}</span>
      </div>
      ${buildWeeklyHeatmapSVG(heatmap, state.lang)}
    </section>

    <section class="card">
      <h3 class="section-title" style="margin-bottom:8px;">⚙️ ${t('settingsTitle')}</h3>
      <div class="setting-row">
        <span>${isPro ? t('proActive') : t('upgradePro')}</span>
        ${!isPro ? `<button type="button" class="btn btn-sm btn-primary" id="btn-open-paywall">PRO</button>` : `<span class="sound-badge badge-free">PRO</span>`}
      </div>
      <div class="setting-row">
        <span>${t('restoreBtn')}</span>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-restore-settings">↺</button>
      </div>
      <div class="setting-row">
        <span>${t('privacyBtn')}</span>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-privacy-modal">📄</button>
      </div>
      <div class="setting-row">
        <span>${t('termsBtn')}</span>
        <button type="button" class="btn btn-sm btn-secondary" id="btn-terms-modal">⚖️</button>
      </div>
      <div class="setting-row">
        <span style="color:var(--danger)">${t('resetDataBtn')}</span>
        <button type="button" class="btn btn-sm btn-danger" id="btn-reset-all">🗑️</button>
      </div>
    </section>
  `;
}

function openLegalModal(kind = 'privacy') {
  const existing = document.getElementById('legal-modal');
  if (existing) existing.remove();
  const isFr = state.lang === 'fr';
  const isTerms = kind === 'terms';

  const overlay = document.createElement('div');
  overlay.id = 'legal-modal';
  overlay.className = 'modal-overlay open';
  overlay.innerHTML = `
    <div class="modal-sheet" role="dialog" aria-modal="true">
      <button type="button" class="modal-close" id="legal-close" aria-label="Close">✕</button>
      <div class="sheet-handle"></div>
      <h2 style="margin-top:0;">${isTerms ? t('termsBtn') : t('privacyBtn')}</h2>
      <p class="muted-text">
        ${isTerms
          ? (isFr
            ? 'FocusDopamine est un outil de productivité et de concentration. Il ne constitue pas un dispositif médical ni un traitement clinique du TDAH. Les abonnements Pro (€4,99/sem, €9,99/mois ou €39,99/an avec essai gratuit de 3 jours) sont gérés via Apple App Store ou Google Play et se renouvellent automatiquement sauf annulation 24 h avant l’échéance.'
            : 'FocusDopamine is a productivity companion and not a medical device or clinical ADHD treatment. Pro subscriptions (€4.99/wk, €9.99/mo, or €39.99/yr with 3-day free trial) are billed via Apple App Store or Google Play and auto-renew unless canceled 24h before renewal.')
          : (isFr
            ? 'Toutes vos tâches, micro-étapes, sessions, XP et séries sont enregistrées exclusivement sur votre appareil (localStorage). Tous les sons (Bruit Brun, Rose, Blanc, Pluie, 40 Hz Gamma) sont synthétisés localement par WebAudio sans aucun micro ni serveur. Les vidéos récompensées AdMob sont strictement optionnelles et soumises à votre consentement ATT/UMP.'
            : 'All tasks, micro-steps, sessions, XP, and streaks stay exclusively on your device. All soundscapes are synthesized locally via WebAudio with zero microphone access or server upload. Optional AdMob rewarded videos respect your ATT/UMP privacy choice.')}
      </p>
      <button type="button" class="btn btn-primary btn-full" id="legal-ok" style="margin-top:12px;">OK</button>
    </div>
  `;
  document.body.appendChild(overlay);
  const close = () => overlay.remove();
  overlay.querySelector('#legal-close').addEventListener('click', close);
  overlay.querySelector('#legal-ok').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
}

function showOnboardingIfNeeded() {
  if (state.onboarded) return;
  const existing = document.getElementById('onboarding-modal');
  if (existing) existing.remove();

  let slide = 0;
  const getSlides = () => (state.lang === 'fr'
    ? [
        { ico: '⚡', title: 'Brisez la paralysie en 5 min', body: 'Quand une tâche paraît énorme, démarrez juste un Micro-Sprint de 5 minutes. La friction disparaît.' },
        { ico: '🌊', title: 'Bruit Brun & 40 Hz Gamma hors-ligne', body: 'Synthétiseur WebAudio généré en direct sur votre téléphone : Bruit Brun, Bruit Rose, Pluie et Binaural 40 Hz.' },
        { ico: '✂️', title: 'Découpage TDAH & Secours 4-7-8', body: 'Découpez vos corvées en micro-étapes récompensées en XP, et calmez la surcharge en 60 secondes.' }
      ]
    : [
        { ico: '⚡', title: 'Beat Paralysis in 5 Minutes', body: 'When a task feels impossible, just launch a 5-minute Micro-Sprint to crush starting friction.' },
        { ico: '🌊', title: 'Offline Brown Noise & 40Hz Gamma', body: 'Real-time procedural WebAudio synthesizer: Brown Noise, Pink Noise, Soft Rain & 40Hz Binaural Beats.' },
        { ico: '✂️', title: 'ADHD Chunker & 4-7-8 Rescue', body: 'Slice big tasks into bite-sized XP wins and calm overwhelm in 60 seconds with guided breathing.' }
      ]);

  const overlay = document.createElement('div');
  overlay.id = 'onboarding-modal';
  overlay.className = 'modal-overlay open';
  document.body.appendChild(overlay);

  const draw = () => {
    const slides = getSlides();
    const s = slides[slide];
    const isLast = slide === slides.length - 1;
    overlay.innerHTML = `
      <div class="modal-sheet consent-sheet" role="dialog" aria-modal="true" style="text-align:center;">
        <div class="sheet-handle"></div>
        <div class="paywall-icon">${s.ico}</div>
        <h2>${s.title}</h2>
        <p class="muted-text">${s.body}</p>
        <div class="ob-dots">
          ${slides.map((_, idx) => `<span class="ob-dot ${idx === slide ? 'active' : ''}"></span>`).join('')}
        </div>
        <button type="button" class="btn btn-primary btn-full btn-lg" id="ob-next">
          ${isLast ? (state.lang === 'fr' ? 'C’est parti !' : 'Let’s Focus!') : (state.lang === 'fr' ? 'Suivant →' : 'Next →')}
        </button>
        <button type="button" class="link-btn" id="ob-skip" style="margin-top:12px;">
          ${state.lang === 'fr' ? 'Passer' : 'Skip'}
        </button>
      </div>
    `;
    overlay.querySelector('#ob-next').addEventListener('click', () => {
      if (isLast) {
        state.onboarded = true;
        saveState();
        overlay.remove();
      } else {
        slide += 1;
        draw();
      }
    });
    overlay.querySelector('#ob-skip').addEventListener('click', () => {
      state.onboarded = true;
      saveState();
      overlay.remove();
    });
  };
  draw();
}

function startBreathing() {
  if (breathRunning) return;
  breathRunning = true;
  breathElapsed = 0;
  hapticLight();
  breathInterval = setInterval(() => {
    breathElapsed += 0.25;
    const phase = getBreathingPhase(breathPattern, breathElapsed);
    const orb = document.getElementById('breath-orb');
    const secs = document.getElementById('orb-secs');
    const lbl = document.getElementById('orb-label');
    if (orb) orb.style.transform = `scale(${phase.orbScale})`;
    if (secs) secs.textContent = String(phase.secondsLeft);
    if (lbl) lbl.textContent = state.lang === 'fr' ? phase.labelFr : phase.labelEn;
  }, 250);
  render();
}

function stopBreathing(awardXp = false) {
  breathRunning = false;
  clearInterval(breathInterval);
  breathInterval = null;
  if (awardXp && breathElapsed >= 4) {
    state.xp += XP_REWARDS.panicRescue;
    saveState();
    soundEngine.playChime();
    burstConfetti();
    showToast(state.lang === 'fr'
      ? `Système nerveux apaisé ! +${XP_REWARDS.panicRescue} XP`
      : `Nervous system reset! +${XP_REWARDS.panicRescue} XP`);
  }
  breathElapsed = 0;
  render();
}

function openPaywall(reason = '') {
  renderPaywallModal({
    lang: state.lang,
    reason,
    onSubscribed: () => {
      applyThemeAndLang();
      showToast(state.lang === 'fr' ? 'FocusDopamine Pro activé !' : 'FocusDopamine Pro activated!');
      render();
    },
    onOpenLegal: (kind) => openLegalModal(kind)
  });
}

function bindEvents() {
  const main = document.getElementById('main-content');
  if (!main) return;

  main.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopTimer(true);
      timerMode = btn.dataset.mode;
      hapticLight();
      render();
    });
  });

  main.querySelector('#btn-timer-toggle')?.addEventListener('click', () => {
    if (timerRunning) {
      stopTimer(false);
      render();
    } else {
      startTimer();
    }
  });

  main.querySelector('#btn-timer-reset')?.addEventListener('click', () => {
    stopTimer(true);
    render();
  });

  main.querySelector('#btn-timer-done')?.addEventListener('click', () => {
    completeFocusSession(true);
  });

  main.querySelectorAll('[data-sound]').forEach((btn) => {
    btn.addEventListener('click', () => toggleSoundscape(btn.dataset.sound));
  });

  main.querySelector('#btn-sound-stop')?.addEventListener('click', () => {
    soundEngine.stop();
    render();
  });

  main.querySelector('#sound-volume')?.addEventListener('input', (e) => {
    soundEngine.setVolume(Number(e.target.value));
    const span = e.target.nextElementSibling;
    if (span) span.textContent = `${Math.round(Number(e.target.value) * 100)}%`;
  });

  // Task Chunker events
  main.querySelector('#chunk-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = main.querySelector('#chunk-input');
    const val = input?.value?.trim();
    if (!val) return;
    const created = chunkTask(val, state.lang);
    state.tasks.unshift(created);
    state.activeStepLabel = created.steps[0].label;
    saveState();
    hapticLight();
    showToast(state.lang === 'fr' ? 'Découpée en 4 micro-étapes de 5 min !' : 'Sliced into 4 five-minute micro-steps!');
    render();
  });

  main.querySelectorAll('[data-preset]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const input = main.querySelector('#chunk-input');
      if (input) {
        input.value = chip.dataset.preset;
        input.focus();
      }
    });
  });

  main.querySelectorAll('[data-toggle-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const taskId = btn.dataset.toggleTask;
      const stepId = btn.dataset.toggleStep;
      state.tasks = state.tasks.map((task) => {
        if (task.id !== taskId) return task;
        const res = toggleMicroStep(task, stepId);
        state.xp = Math.max(0, state.xp + res.deltaXp);
        if (res.deltaXp > 0) {
          soundEngine.playChime();
          burstConfetti();
          hapticLight();
          showToast(`+${res.deltaXp} XP ! ${res.allDone ? '🎉' : '⚡'}`);
        }
        return res.task;
      });
      saveState();
      render();
    });
  });

  main.querySelectorAll('[data-launch-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeStepLabel = btn.dataset.launchStep;
      saveState();
      stopTimer(true);
      timerMode = 'micro';
      currentTab = 'focus';
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.tab === 'focus'));
      render();
      startTimer();
    });
  });

  main.querySelectorAll('[data-del-task]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.tasks = state.tasks.filter((tk) => tk.id !== btn.dataset.delTask);
      saveState();
      render();
    });
  });

  main.querySelectorAll('[data-add-step-task]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input');
      const val = input?.value?.trim();
      if (!val) return;
      const taskId = form.dataset.addStepTask;
      state.tasks = state.tasks.map((tk) => (tk.id === taskId ? addCustomMicroStep(tk, val) : tk));
      saveState();
      render();
    });
  });

  // Rescue breathing events
  main.querySelectorAll('[data-breath]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopBreathing(false);
      breathPattern = btn.dataset.breath;
      render();
    });
  });

  main.querySelector('#btn-breath-start')?.addEventListener('click', () => startBreathing());
  main.querySelector('#btn-breath-stop')?.addEventListener('click', () => stopBreathing(true));

  // Progress / Settings events
  main.querySelector('#btn-open-paywall')?.addEventListener('click', () => openPaywall());
  main.querySelector('#btn-restore-settings')?.addEventListener('click', async () => {
    const res = await restorePurchases();
    applyThemeAndLang();
    showToast(res.restored
      ? (state.lang === 'fr' ? 'Abonnement restauré ✓' : 'Subscription restored ✓')
      : (state.lang === 'fr' ? 'Aucun achat actif trouvé.' : 'No active purchase found.'));
    render();
  });
  main.querySelector('#btn-privacy-modal')?.addEventListener('click', () => openLegalModal('privacy'));
  main.querySelector('#btn-terms-modal')?.addEventListener('click', () => openLegalModal('terms'));
  main.querySelector('#btn-reset-all')?.addEventListener('click', () => {
    if (confirm(t('resetConfirm'))) {
      soundEngine.stop();
      stopTimer(true);
      stopBreathing(false);
      localStorage.removeItem(STORAGE_KEY);
      state = buildDefaultState();
      state.onboarded = true;
      saveState();
      applyThemeAndLang();
      render();
      showToast(state.lang === 'fr' ? 'Données réinitialisées.' : 'Data erased.');
    }
  });
}

function render() {
  const main = document.getElementById('main-content');
  if (!main) return;
  if (currentTab === 'focus') main.innerHTML = renderFocusTab();
  else if (currentTab === 'tasks') main.innerHTML = renderTasksTab();
  else if (currentTab === 'rescue') main.innerHTML = renderRescueTab();
  else main.innerHTML = renderProgressTab();
  bindEvents();
}

// Wire static chrome
document.getElementById('btn-theme')?.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  saveState();
  applyThemeAndLang();
});

document.getElementById('btn-lang')?.addEventListener('click', () => {
  state.lang = state.lang === 'fr' ? 'en' : 'fr';
  saveState();
  applyThemeAndLang();
  render();
});

document.getElementById('btn-pro-header')?.addEventListener('click', () => openPaywall());

document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (currentTab === 'rescue' && btn.dataset.tab !== 'rescue' && breathRunning) {
      stopBreathing(false);
    }
    currentTab = btn.dataset.tab;
    document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n === btn));
    hapticLight();
    render();
  });
});

applyThemeAndLang();
render();
showOnboardingIfNeeded();
