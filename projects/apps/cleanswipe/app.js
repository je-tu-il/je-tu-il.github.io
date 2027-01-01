import {
  STATS_STORAGE_KEY,
  SAMPLE_GALLERY_RECIPES,
  formatBytes,
  computeSavings,
  computeResizeDimensions,
  inspectJpegExif,
  injectMinimalExifMarker,
  createDeckState,
  swipeItem,
  undoLastSwipe,
  restoreFromTrash,
  createDefaultStats,
  emptyTrashQueue,
  recordCompressionResult,
  evaluateTrophies
} from './core.js';

import {
  SUBSCRIPTION_PLANS,
  ADMOB_CONFIG,
  loadEntitlement,
  getRemainingAllowances,
  canSwipe,
  consumeSwipe,
  canCompress,
  consumeCompressions,
  subscribePlan,
  showRewardedAdUnlock,
  restorePurchases
} from './monetization.js';

const I18N = {
  fr: {
    subtitle: 'Tri photo & labo compression EXIF',
    navSwipe: 'Trier',
    navCompress: 'Compresser',
    navStats: 'Trophées',
    navSettings: 'Réglages',
    importPhotos: '+ Photos appareil',
    trashBin: 'Corbeille',
    keepStamp: 'GARDER',
    trashStamp: 'CORBEILLE',
    remaining: 'restantes',
    deckDoneTitle: 'Galerie entièrement triée !',
    deckDoneSub: 'Importez vos photos d’appareil ou rechargez la galerie intégrée pour continuer.',
    reloadSamples: 'Recharger la galerie intégrée',
    reviewTrashTitle: 'Vérifier la corbeille',
    restore: 'Restaurer',
    confirmDelete: 'Vider la corbeille et libérer',
    trashEmpty: 'Aucune photo dans la corbeille.',
    exifPresent: 'EXIF / GPS détecté',
    exifClean: 'EXIF / GPS supprimé',
    compressTitle: 'Labo Compression & Nettoyage EXIF',
    compressSub: 'Ré-encodage Canvas 100 % local : réduit le poids réel et efface les métadonnées GPS/caméra.',
    qualityLabel: 'Qualité',
    maxResLabel: 'Résolution max',
    formatLabel: 'Format de sortie',
    compressNow: 'Compresser & Supprimer EXIF',
    batchCompress: 'Compresser tout le lot',
    beforeLabel: 'Avant (Original)',
    afterLabel: 'Après (Nettoyé)',
    savedLabel: 'Espace économisé',
    downloadClean: 'Télécharger / Partager la photo propre',
    noPhotoSelected: 'Sélectionnez ou importez une photo pour la compresser.',
    statsTitle: 'Espace total libéré',
    nextGoal: 'Prochain palier',
    deletedCount: 'Supprimées',
    compressedCount: 'Compressées',
    exifStripped: 'EXIF effacés',
    trophiesTitle: 'Trophées débloqués',
    historyTitle: 'Historique récent',
    noHistory: 'Triez ou compressez une photo pour enregistrer votre premier gain d’espace.',
    proSection: 'CleanSwipe Pro',
    proActiveDesc: 'Abonnement actif : swipes illimités, compressions par lot illimitées et labo WebP.',
    proFreeDesc: 'Débloquez les swipes illimités et la compression par lot avec essai gratuit 3 jours.',
    rewardAdBtn: 'Vidéo récompensée (+10 compressions / +25 swipes)',
    openPaywall: 'Essai gratuit 3 jours — Pro',
    restoreBtn: 'Restaurer les achats',
    langLabel: 'Langue',
    privacyBtn: 'Politique de confidentialité & CGU',
    resetStatsBtn: 'Réinitialiser statistiques',
    resetConfirm: 'Réinitialiser vos statistiques locales CleanSwipe ?',
    paywallTitle: 'Passez à CleanSwipe Pro',
    paywallSub: 'Tri illimité, compression par lot et suppression EXIF en 1 clic — 100 % sur votre appareil.',
    yearlyBadge: 'ESSAI 3 JOURS GRATUIT · -90 %',
    weeklyBadge: 'Flexible',
    startTrial: 'Démarrer l’essai gratuit (3 jours)',
    subscribeWeekly: 'S’abonner (4,99 € / semaine)',
    autoRenewNotice: 'L’abonnement se renouvelle automatiquement sauf annulation au moins 24 h avant la fin de la période en cours dans les réglages de votre compte App Store / Google Play.',
    toastImported: 'photo(s) chargée(s) localement',
    toastFreed: 'libérés avec succès !',
    toastCompressed: 'Compressé et EXIF/GPS effacé !',
    toastRewardOk: '+10 compressions et +25 swipes ajoutés !',
    toastProOk: 'CleanSwipe Pro activé !',
    toastRestoredOk: 'Abonnement restauré.',
    toastRestoredNone: 'Aucun abonnement actif trouvé.',
    toastUndo: 'Dernier swipe annulé',
    onbSlides: [
      {
        icon: '👆',
        title: 'Triez vos photos en un geste',
        text: 'Glissez à gauche pour placer en corbeille, à droite pour garder. Annulez à tout moment et vérifiez la corbeille avant validation.'
      },
      {
        icon: '🗜️',
        title: 'Compression réelle & Suppression EXIF',
        text: 'Réduisez jusqu’à 80 % le poids de vos photos en local et supprimez automatiquement les coordonnées GPS et données caméra.'
      },
      {
        icon: '🔒',
        title: '100 % hors-ligne sur votre appareil',
        text: 'Aucune photo n’est jamais envoyée sur Internet. Testez tout de suite avec la galerie intégrée ou importez vos photos.'
      }
    ],
    onbNext: 'Suivant',
    onbStart: 'Commencer le tri'
  },
  en: {
    subtitle: 'Photo Triage & EXIF Compression Lab',
    navSwipe: 'Swipe',
    navCompress: 'Compress',
    navStats: 'Trophies',
    navSettings: 'Settings',
    importPhotos: '+ Device Photos',
    trashBin: 'Trash',
    keepStamp: 'KEEP',
    trashStamp: 'TRASH',
    remaining: 'left',
    deckDoneTitle: 'All caught up!',
    deckDoneSub: 'Import photos from your device or reload the built-in gallery to keep triaging.',
    reloadSamples: 'Reload Built-In Gallery',
    reviewTrashTitle: 'Review Trash Queue',
    restore: 'Restore',
    confirmDelete: 'Empty Trash & Free',
    trashEmpty: 'Your trash queue is empty.',
    exifPresent: 'EXIF / GPS detected',
    exifClean: 'EXIF / GPS stripped',
    compressTitle: 'Compression & EXIF Stripper Lab',
    compressSub: '100% on-device Canvas re-encoding: shrinks file size and permanently removes GPS/camera EXIF metadata.',
    qualityLabel: 'Quality',
    maxResLabel: 'Max Dimension',
    formatLabel: 'Output Format',
    compressNow: 'Compress & Strip EXIF',
    batchCompress: 'Batch Compress All',
    beforeLabel: 'Before (Original)',
    afterLabel: 'After (Clean)',
    savedLabel: 'Storage Saved',
    downloadClean: 'Download / Share Clean Photo',
    noPhotoSelected: 'Select or import a photo to compress.',
    statsTitle: 'Total Space Reclaimed',
    nextGoal: 'Next Milestone',
    deletedCount: 'Deleted',
    compressedCount: 'Compressed',
    exifStripped: 'EXIF Stripped',
    trophiesTitle: 'Unlocked Trophies',
    historyTitle: 'Recent Activity',
    noHistory: 'Swipe or compress a photo to bank your first storage savings.',
    proSection: 'CleanSwipe Pro',
    proActiveDesc: 'Active subscription: unlimited swipes, unlimited batch compression, and WebP lab.',
    proFreeDesc: 'Unlock unlimited swipes and batch compression with a 3-day free trial.',
    rewardAdBtn: 'Watch Rewarded Ad (+10 compressions / +25 swipes)',
    openPaywall: 'Start 3-Day Free Trial — Pro',
    restoreBtn: 'Restore Purchases',
    langLabel: 'Language',
    privacyBtn: 'Privacy Policy & Terms',
    resetStatsBtn: 'Reset Local Stats',
    resetConfirm: 'Reset all local CleanSwipe statistics?',
    paywallTitle: 'Upgrade to CleanSwipe Pro',
    paywallSub: 'Unlimited triage, batch compression, and 1-tap EXIF privacy stripping — 100% on-device.',
    yearlyBadge: '3-DAY FREE TRIAL · SAVE 90%',
    weeklyBadge: 'Flexible',
    startTrial: 'Start 3-Day Free Trial',
    subscribeWeekly: 'Subscribe (€4.99 / week)',
    autoRenewNotice: 'Subscription automatically renews unless canceled at least 24 hours before the end of the current period in your App Store / Google Play account settings.',
    toastImported: 'photo(s) loaded locally',
    toastFreed: 'reclaimed!',
    toastCompressed: 'Compressed & EXIF/GPS stripped!',
    toastRewardOk: '+10 compressions & +25 swipes unlocked!',
    toastProOk: 'CleanSwipe Pro activated!',
    toastRestoredOk: 'Subscription restored.',
    toastRestoredNone: 'No active subscription found.',
    toastUndo: 'Last swipe undone',
    onbSlides: [
      {
        icon: '👆',
        title: 'Swipe through photo clutter',
        text: 'Swipe left to queue for Trash, right to Keep. Undo any decision and review your Trash Bin before finalizing.'
      },
      {
        icon: '🗜️',
        title: 'Real Compression & EXIF Stripping',
        text: 'Shrink photo sizes up to 80% on-device while stripping hidden GPS coordinates and camera metadata.'
      },
      {
        icon: '🔒',
        title: '100% Offline & Private',
        text: 'Your photos never leave your device. Try immediately with our built-in sample gallery or load your own photos.'
      }
    ],
    onbNext: 'Next',
    onbStart: 'Start Cleaning'
  }
};

let stats = loadStats();
let entitlement = loadEntitlement();
let deck = createDeckState([]);
let allLoadedPhotos = [];
let currentTab = 'swipe';
let onboardingStep = 0;

// Compression lab state
let selectedPhotoId = null;
let compQuality = 75;
let compMaxDim = 1280;
let compFormat = 'image/jpeg';
let lastCompResult = null;
let isCompressing = false;
let selectedPlanKey = 'YEARLY';

function t(key) {
  return I18N[stats.lang]?.[key] ?? I18N.fr[key] ?? key;
}

function loadStats() {
  try {
    const raw = localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return createDefaultStats();
    return { ...createDefaultStats(), ...JSON.parse(raw) };
  } catch {
    return createDefaultStats();
  }
}

function persistStats() {
  try {
    localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore
  }
}

async function triggerHaptic(style = 'Light') {
  try {
    await globalThis.Capacitor?.Plugins?.Haptics?.impact?.({ style });
  } catch {
    if (navigator.vibrate) navigator.vibrate(14);
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// --- Built-in High-Res Canvas Procedural Photo Gallery ---

function drawProceduralScene(ctx, w, h, recipe) {
  const [c1, c2, c3, c4] = recipe.palette;
  const grad = ctx.createLinearGradient(0, 0, w * 0.6, h);
  grad.addColorStop(0, c1);
  grad.addColorStop(0.55, c2);
  grad.addColorStop(1, c3);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Add subtle film grain / photographic detail so JPEG sizes are realistic (180 KB - 450 KB)
  if (recipe.scene === 'sunset') {
    ctx.fillStyle = '#FFF7AE';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.44, 110, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(29, 53, 87, 0.78)';
    ctx.fillRect(0, h * 0.58, w, h * 0.42);
    for (let i = 0; i < 42; i++) {
      ctx.fillStyle = `rgba(255, 220, 140, ${0.14 + (i % 5) * 0.06})`;
      ctx.fillRect(w * 0.15 + (i * 23) % (w * 0.7), h * 0.6 + i * 9, 140 - (i % 4) * 20, 5);
    }
  } else if (recipe.scene === 'mountain') {
    ctx.fillStyle = '#1E3A5F';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.8);
    ctx.lineTo(w * 0.28, h * 0.32);
    ctx.lineTo(w * 0.52, h * 0.62);
    ctx.lineTo(w * 0.76, h * 0.24);
    ctx.lineTo(w, h * 0.75);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.fill();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.moveTo(w * 0.28, h * 0.32);
    ctx.lineTo(w * 0.21, h * 0.46);
    ctx.lineTo(w * 0.35, h * 0.45);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.76, h * 0.24);
    ctx.lineTo(w * 0.68, h * 0.42);
    ctx.lineTo(w * 0.83, h * 0.41);
    ctx.fill();
  } else if (recipe.scene === 'receipt') {
    ctx.fillStyle = '#F8FAFC';
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.rotate(-0.08);
    ctx.fillRect(-260, -380, 520, 760);
    ctx.fillStyle = '#64748B';
    for (let y = -300; y < 320; y += 36) {
      ctx.fillRect(-200, y, 220 + ((y * 17) % 160), 12);
    }
    ctx.restore();
  } else if (recipe.scene === 'coffee') {
    ctx.fillStyle = c4;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 290, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4A2C1A';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 225, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F5E6D3';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.48, 85, 0, Math.PI * 2);
    ctx.fill();
  } else if (recipe.scene === 'night') {
    for (let i = 0; i < 14; i++) {
      const bx = i * 110;
      const bh = 320 + ((i * 97) % 420);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(bx, h - bh, 98, bh);
      ctx.fillStyle = i % 2 === 0 ? '#22D3EE' : '#EC4899';
      for (let wy = h - bh + 24; wy < h - 40; wy += 42) {
        ctx.fillRect(bx + 18, wy, 22, 18);
        ctx.fillRect(bx + 56, wy, 22, 18);
      }
    }
  } else if (recipe.scene === 'screenshot') {
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(140, 80, w - 280, h - 160);
    ctx.fillStyle = '#6366F1';
    ctx.fillRect(180, 140, w - 360, 140);
    ctx.fillStyle = '#334155';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(180, 320 + i * 95, w - 360, 68);
    }
  } else if (recipe.scene === 'park') {
    ctx.fillStyle = '#059669';
    ctx.fillRect(0, h * 0.56, w, h * 0.44);
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.56, 155, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.arc(w * 0.44, h * 0.52, 18, 0, Math.PI * 2);
    ctx.arc(w * 0.56, h * 0.52, 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Photographic organic noise layer so JPEG compression produces authentic real-world savings
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let i = 0; i < 1600; i++) {
    const x = (i * 197) % w;
    const y = (i * 353) % h;
    ctx.fillRect(x, y, 4, 4);
  }
}

async function generateSamplePhotoItem(recipe) {
  const w = 1440;
  const h = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  drawProceduralScene(ctx, w, h, recipe);

  const rawBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.94));
  const rawBytes = new Uint8Array(await rawBlob.arrayBuffer());
  const withExif = injectMinimalExifMarker(rawBytes, recipe.camera);
  const finalBlob = new Blob([withExif], { type: 'image/jpeg' });
  const exifInfo = inspectJpegExif(withExif);

  return {
    id: recipe.id,
    name: recipe.name,
    titleFr: recipe.titleFr,
    titleEn: recipe.titleEn,
    tagFr: recipe.tagFr,
    tagEn: recipe.tagEn,
    camera: recipe.camera,
    width: w,
    height: h,
    size: finalBlob.size,
    mimeType: 'image/jpeg',
    hasExif: exifInfo.hasExif,
    exifBytes: exifInfo.app1Bytes,
    blob: finalBlob,
    url: URL.createObjectURL(finalBlob),
    source: 'gallery'
  };
}

async function loadBuiltInSampleGallery() {
  const items = [];
  for (const recipe of SAMPLE_GALLERY_RECIPES) {
    items.push(await generateSamplePhotoItem(recipe));
  }
  allLoadedPhotos = [...items];
  deck = createDeckState(items);
  if (!selectedPhotoId && items.length) selectedPhotoId = items[0].id;
  renderApp();
}

async function loadUserFiles(fileList) {
  const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
  if (!files.length) return;

  const newItems = [];
  for (const file of files) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const exifInfo = inspectJpegExif(bytes);
    const url = URL.createObjectURL(file);
    const dims = await getImageDimensions(url);

    newItems.push({
      id: `user_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      titleFr: file.name,
      titleEn: file.name,
      tagFr: 'Photo appareil',
      tagEn: 'Device Photo',
      camera: exifInfo.hasExif ? 'EXIF / GPS Metadata' : file.type.replace('image/', '').toUpperCase(),
      width: dims.width,
      height: dims.height,
      size: file.size,
      mimeType: file.type || 'image/jpeg',
      hasExif: exifInfo.hasExif,
      exifBytes: exifInfo.app1Bytes,
      blob: file,
      url,
      source: 'device'
    });
  }

  allLoadedPhotos = [...newItems, ...allLoadedPhotos];
  deck = {
    ...deck,
    queue: [...newItems, ...deck.queue]
  };
  selectedPhotoId = newItems[0].id;
  lastCompResult = null;
  showToast(`${newItems.length} ${t('toastImported')}`);
  renderApp();
}

function getImageDimensions(url) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1000, height: img.naturalHeight || 1000 });
    img.onerror = () => resolve({ width: 1000, height: 1000 });
    img.src = url;
  });
}

// --- Real HTML5 Canvas Compression & EXIF Stripping Engine ---

async function compressPhotoItem(item, { qualityPct, maxDim, format }) {
  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = item.url;
  });

  const dims = computeResizeDimensions(img.naturalWidth || item.width, img.naturalHeight || item.height, maxDim);
  const canvas = document.createElement('canvas');
  canvas.width = dims.width;
  canvas.height = dims.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, dims.width, dims.height);

  const q = Math.max(0.25, Math.min(0.98, qualityPct / 100));
  const outBlob = await new Promise((resolve) => canvas.toBlob(resolve, format, q));
  const outBytes = new Uint8Array(await outBlob.arrayBuffer());
  const outExif = inspectJpegExif(outBytes);
  const savings = computeSavings(item.size, outBlob.size);

  const ext = format === 'image/webp' ? 'webp' : 'jpg';
  const baseName = item.name.replace(/\.[^.]+$/, '');

  return {
    photoId: item.id,
    fileName: `${baseName}_clean.${ext}`,
    originalUrl: item.url,
    compressedUrl: URL.createObjectURL(outBlob),
    compressedBlob: outBlob,
    originalWidth: item.width,
    originalHeight: item.height,
    newWidth: dims.width,
    newHeight: dims.height,
    originalBytes: item.size,
    compressedBytes: outBlob.size,
    savedBytes: savings.savedBytes,
    reductionPct: savings.reductionPct,
    hadExif: item.hasExif,
    exifAfter: outExif.hasExif,
    exifStripped: item.hasExif && !outExif.hasExif,
    format
  };
}

// --- Rendering ---

function applyShellStrings() {
  document.documentElement.lang = stats.lang;
  document.getElementById('headerSubtitle').textContent = t('subtitle');
  document.getElementById('langToggle').textContent = stats.lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN';

  const proBtn = document.getElementById('proHeaderBadge');
  proBtn.textContent = entitlement.isPro ? '✓ PRO' : 'PRO';
  proBtn.classList.toggle('active-pro', entitlement.isPro);

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.getAttribute('data-i18n'));
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === currentTab);
  });
}

function renderSwipeTab(container) {
  const trashBytes = deck.trash.reduce((sum, x) => sum + (x.size || 0), 0);
  const { swipesLeft } = getRemainingAllowances(entitlement);

  let html = `
    <div class="swipe-toolbar">
      <button id="btnImportDeck" class="pill-btn accent-pill">📷 ${escapeHtml(t('importPhotos'))}</button>
      <button id="btnOpenTrash" class="pill-btn trash-pill">🗑️ ${escapeHtml(t('trashBin'))} (${deck.trash.length} · ${formatBytes(trashBytes, stats.lang)})</button>
    </div>
  `;

  if (!deck.queue.length) {
    html += `
      <div class="card" style="text-align:center;padding:34px 20px;margin-top:16px;">
        <div style="font-size:2.6rem;margin-bottom:10px;">🎉</div>
        <h3 style="margin:0 0 6px;">${escapeHtml(t('deckDoneTitle'))}</h3>
        <p style="margin:0 0 18px;font-size:0.86rem;color:var(--text-muted);">${escapeHtml(t('deckDoneSub'))}</p>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button id="btnEmptyImport" class="btn btn-primary btn-full">📷 ${escapeHtml(t('importPhotos'))}</button>
          <button id="btnReloadSamples" class="btn btn-soft btn-full">🔄 ${escapeHtml(t('reloadSamples'))}</button>
        </div>
      </div>
    `;
  } else {
    const top = deck.queue[0];
    const next = deck.queue[1];
    const title = stats.lang === 'fr' ? top.titleFr : top.titleEn;
    const tag = stats.lang === 'fr' ? top.tagFr : top.tagEn;

    html += `
      <div class="deck-stage" id="deckStage">
        ${
          next
            ? `<div class="photo-card behind">
                <div class="photo-media"><img src="${next.url}" alt="" /></div>
              </div>`
            : ''
        }
        <div class="photo-card" id="activeCard">
          <div class="photo-media">
            <img src="${top.url}" alt="${escapeHtml(title)}" />
            <div class="card-badges">
              <span class="badge">${formatBytes(top.size, stats.lang)} · ${top.width}×${top.height}</span>
              <span class="badge ${top.hasExif ? 'exif-warn' : 'exif-clean'}">${top.hasExif ? '📍 EXIF' : '✓ Clean'}</span>
            </div>
            <div class="stamp keep" id="stampKeep">${escapeHtml(t('keepStamp'))}</div>
            <div class="stamp trash" id="stampTrash">${escapeHtml(t('trashStamp'))}</div>
          </div>
          <div class="photo-footer">
            <div style="min-width:0;">
              <h3>${escapeHtml(title)}</h3>
              <p>${escapeHtml(tag)} · ${escapeHtml(top.camera)}</p>
            </div>
            <span class="badge">${deck.queue.length} ${escapeHtml(t('remaining'))}</span>
          </div>
        </div>
      </div>

      <div class="action-dock">
        <button class="circle-btn trash" id="btnSwipeLeft" aria-label="Trash">✕</button>
        <button class="circle-btn small" id="btnUndoSwipe" aria-label="Undo" ${deck.history.length ? '' : 'style="opacity:0.4;"'}>↩</button>
        <button class="circle-btn small compress" id="btnQuickCompress" aria-label="Compress">🗜️</button>
        <button class="circle-btn keep" id="btnSwipeRight" aria-label="Keep">♥</button>
      </div>
      <p style="text-align:center;font-size:0.74rem;color:var(--text-muted);margin:4px 0 0;">
        ${entitlement.isPro ? '✨ CleanSwipe Pro · Unlimited' : `${swipesLeft} swipes ${t('remaining')}`}
      </p>
    `;
  }

  container.innerHTML = html;

  container.querySelector('#btnImportDeck')?.addEventListener('click', () => document.getElementById('photoFileInput').click());
  container.querySelector('#btnEmptyImport')?.addEventListener('click', () => document.getElementById('photoFileInput').click());
  container.querySelector('#btnReloadSamples')?.addEventListener('click', loadBuiltInSampleGallery);
  container.querySelector('#btnOpenTrash')?.addEventListener('click', openTrashModal);

  container.querySelector('#btnSwipeLeft')?.addEventListener('click', () => performSwipe('left'));
  container.querySelector('#btnSwipeRight')?.addEventListener('click', () => performSwipe('right'));
  container.querySelector('#btnUndoSwipe')?.addEventListener('click', () => {
    if (!deck.history.length) return;
    deck = undoLastSwipe(deck);
    triggerHaptic('Light');
    showToast(t('toastUndo'));
    renderApp();
  });
  container.querySelector('#btnQuickCompress')?.addEventListener('click', () => {
    if (deck.queue[0]) {
      selectedPhotoId = deck.queue[0].id;
      lastCompResult = null;
      currentTab = 'compress';
      renderApp();
    }
  });

  bindCardPointerDrag();
}

function bindCardPointerDrag() {
  const card = document.getElementById('activeCard');
  if (!card) return;
  const keepStamp = document.getElementById('stampKeep');
  const trashStamp = document.getElementById('stampTrash');

  let startX = 0;
  let startY = 0;
  let dx = 0;
  let dy = 0;
  let dragging = false;

  card.addEventListener('pointerdown', (e) => {
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    dx = 0;
    dy = 0;
    card.classList.remove('animating');
    card.setPointerCapture(e.pointerId);
  });

  card.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    dy = (e.clientY - startY) * 0.25;
    const rot = dx * 0.055;
    card.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${rot}deg)`;
    const intensity = Math.min(1, Math.abs(dx) / 95);
    if (dx > 12) {
      keepStamp.style.opacity = intensity;
      trashStamp.style.opacity = 0;
    } else if (dx < -12) {
      trashStamp.style.opacity = intensity;
      keepStamp.style.opacity = 0;
    } else {
      keepStamp.style.opacity = 0;
      trashStamp.style.opacity = 0;
    }
  });

  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    if (dx > 92) {
      performSwipe('right');
    } else if (dx < -92) {
      performSwipe('left');
    } else {
      card.classList.add('animating');
      card.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
      keepStamp.style.opacity = 0;
      trashStamp.style.opacity = 0;
    }
  };

  card.addEventListener('pointerup', endDrag);
  card.addEventListener('pointercancel', endDrag);
}

function performSwipe(direction) {
  if (!deck.queue.length) return;
  const gate = canSwipe(entitlement);
  if (!gate.allowed) {
    openPaywallModal('swipe_limit');
    return;
  }

  const card = document.getElementById('activeCard');
  if (card) {
    card.classList.add('animating');
    const flyX = direction === 'right' ? 460 : -460;
    const rot = direction === 'right' ? 24 : -24;
    card.style.transform = `translate3d(${flyX}px, -30px, 0) rotate(${rot}deg)`;
    card.style.opacity = '0';
  }

  entitlement = consumeSwipe(entitlement);
  stats.photosTriaged = (stats.photosTriaged || 0) + 1;
  persistStats();
  triggerHaptic(direction === 'left' ? 'Medium' : 'Light');

  setTimeout(() => {
    deck = swipeItem(deck, direction);
    renderApp();
  }, 200);
}

function renderCompressTab(container) {
  const photos = allLoadedPhotos;
  const selected = photos.find((p) => p.id === selectedPhotoId) || photos[0] || null;
  if (selected) selectedPhotoId = selected.id;
  const { compressionsLeft } = getRemainingAllowances(entitlement);

  const thumbsHtml = photos
    .map(
      (p) => `
      <div class="thumb-item ${selected && p.id === selected.id ? 'active' : ''}" data-pick-photo="${escapeHtml(p.id)}">
        <img src="${p.url}" alt="${escapeHtml(p.name)}" />
      </div>
    `
    )
    .join('');

  let resultHtml = '';
  if (lastCompResult && selected && lastCompResult.photoId === selected.id) {
    const r = lastCompResult;
    resultHtml = `
      <div class="card">
        <div class="savings-banner">
          <div>
            <strong style="font-size:1.1rem;color:var(--keep);">-${r.reductionPct}% (${formatBytes(r.savedBytes, stats.lang)})</strong>
            <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(t('savedLabel'))}</div>
          </div>
          <span class="badge exif-clean">🛡️ ${escapeHtml(t('exifClean'))}</span>
        </div>
        <div class="compare-grid">
          <div class="compare-box">
            <img src="${r.originalUrl}" alt="Before" />
            <strong>${formatBytes(r.originalBytes, stats.lang)}</strong>
            <span>${escapeHtml(t('beforeLabel'))}<br/>${r.originalWidth}×${r.originalHeight} · ${r.hadExif ? 'EXIF ⚠️' : 'No EXIF'}</span>
          </div>
          <div class="compare-box">
            <img src="${r.compressedUrl}" alt="After" />
            <strong style="color:var(--keep);">${formatBytes(r.compressedBytes, stats.lang)}</strong>
            <span>${escapeHtml(t('afterLabel'))}<br/>${r.newWidth}×${r.newHeight} · 0 B EXIF ✓</span>
          </div>
        </div>
        <button id="btnDownloadClean" class="btn btn-keep btn-full">⬇️ ${escapeHtml(t('downloadClean'))}</button>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <h3 style="margin:0;font-size:1rem;">🗜️ ${escapeHtml(t('compressTitle'))}</h3>
        <button id="btnImportCompress" class="pill-btn accent-pill">+ ${stats.lang === 'fr' ? 'Importer' : 'Import'}</button>
      </div>
      <p style="margin:0 0 12px;font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t('compressSub'))}</p>

      ${photos.length ? `<div class="thumb-strip">${thumbsHtml}</div>` : `<p style="color:var(--text-muted);font-size:0.84rem;">${escapeHtml(t('noPhotoSelected'))}</p>`}

      ${
        selected
          ? `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:0.8rem;">
          <span><strong>${escapeHtml(selected.name)}</strong> (${formatBytes(selected.size, stats.lang)})</span>
          <span class="badge ${selected.hasExif ? 'exif-warn' : 'exif-clean'}">${selected.hasExif ? `📍 ${t('exifPresent')} (${selected.exifBytes} B)` : `✓ ${t('exifClean')}`}</span>
        </div>

        <div class="control-row">
          <label><span>${escapeHtml(t('qualityLabel'))}</span><strong>${compQuality}%</strong></label>
          <input id="qualitySlider" type="range" min="30" max="95" step="5" value="${compQuality}" />
        </div>

        <div class="control-row">
          <label><span>${escapeHtml(t('maxResLabel'))}</span><strong>${compMaxDim === 0 ? 'Original' : `${compMaxDim}px`}</strong></label>
          <div class="preset-row">
            ${[0, 2048, 1600, 1280, 800]
              .map((px) => `<button type="button" class="preset-chip ${compMaxDim === px ? 'active' : ''}" data-maxdim="${px}">${px === 0 ? 'Original' : `${px}px`}</button>`)
              .join('')}
          </div>
        </div>

        <div class="control-row">
          <label><span>${escapeHtml(t('formatLabel'))}</span></label>
          <div class="preset-row">
            <button type="button" class="preset-chip ${compFormat === 'image/jpeg' ? 'active' : ''}" data-fmt="image/jpeg">JPEG (.jpg)</button>
            <button type="button" class="preset-chip ${compFormat === 'image/webp' ? 'active' : ''}" data-fmt="image/webp">WebP (.webp)</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px;">
          <button id="btnRunCompress" class="btn btn-primary btn-full" ${isCompressing ? 'disabled' : ''}>⚡ ${escapeHtml(t('compressNow'))}</button>
          <button id="btnBatchCompress" class="btn btn-soft btn-full" ${isCompressing ? 'disabled' : ''}>📦 ${escapeHtml(t('batchCompress'))} (${photos.length})</button>
        </div>
        <p style="text-align:center;font-size:0.74rem;color:var(--text-muted);margin:8px 0 0;">
          ${entitlement.isPro ? '✨ CleanSwipe Pro · Unlimited' : `${compressionsLeft} ${stats.lang === 'fr' ? 'compressions restantes' : 'compressions left'}`}
        </p>
      `
          : ''
      }
    </div>
    ${resultHtml}
  `;

  container.querySelector('#btnImportCompress')?.addEventListener('click', () => document.getElementById('photoFileInput').click());
  container.querySelectorAll('[data-pick-photo]').forEach((el) => {
    el.addEventListener('click', () => {
      selectedPhotoId = el.dataset.pickPhoto;
      lastCompResult = null;
      renderApp();
    });
  });

  container.querySelector('#qualitySlider')?.addEventListener('input', (e) => {
    compQuality = Number(e.target.value);
    renderApp();
  });

  container.querySelectorAll('[data-maxdim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      compMaxDim = Number(btn.dataset.maxdim);
      renderApp();
    });
  });

  container.querySelectorAll('[data-fmt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      compFormat = btn.dataset.fmt;
      renderApp();
    });
  });

  container.querySelector('#btnRunCompress')?.addEventListener('click', async () => {
    if (!selected) return;
    const gate = canCompress(entitlement, 1);
    if (!gate.allowed) {
      openPaywallModal('compress_limit');
      return;
    }
    isCompressing = true;
    renderApp();
    try {
      const res = await compressPhotoItem(selected, { qualityPct: compQuality, maxDim: compMaxDim, format: compFormat });
      lastCompResult = res;
      entitlement = consumeCompressions(entitlement, 1);
      stats = recordCompressionResult(stats, {
        fileName: res.fileName,
        originalBytes: res.originalBytes,
        compressedBytes: res.compressedBytes,
        exifStripped: res.exifStripped,
        format: res.format
      });
      persistStats();
      triggerHaptic('Medium');
      showToast(`${t('toastCompressed')} (-${res.reductionPct}%)`);
    } finally {
      isCompressing = false;
      renderApp();
    }
  });

  container.querySelector('#btnBatchCompress')?.addEventListener('click', async () => {
    if (!photos.length) return;
    const gate = canCompress(entitlement, photos.length);
    if (!gate.allowed) {
      openPaywallModal('compress_limit');
      return;
    }
    isCompressing = true;
    renderApp();
    let totalSaved = 0;
    try {
      for (const item of photos) {
        const res = await compressPhotoItem(item, { qualityPct: compQuality, maxDim: compMaxDim, format: compFormat });
        totalSaved += res.savedBytes;
        if (item.id === selected?.id) lastCompResult = res;
        stats = recordCompressionResult(stats, {
          fileName: res.fileName,
          originalBytes: res.originalBytes,
          compressedBytes: res.compressedBytes,
          exifStripped: res.exifStripped,
          format: res.format
        });
      }
      entitlement = consumeCompressions(entitlement, photos.length);
      persistStats();
      triggerHaptic('Medium');
      showToast(`${formatBytes(totalSaved, stats.lang)} ${t('toastFreed')}`);
    } finally {
      isCompressing = false;
      renderApp();
    }
  });

  container.querySelector('#btnDownloadClean')?.addEventListener('click', () => {
    if (lastCompResult) downloadOrShareBlob(lastCompResult.compressedBlob, lastCompResult.fileName);
  });
}

async function downloadOrShareBlob(blob, filename) {
  const fs = globalThis.Capacitor?.Plugins?.Filesystem;
  const share = globalThis.Capacitor?.Plugins?.Share;
  if (fs && share) {
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const written = await fs.writeFile({ path: filename, data: btoa(bin), directory: 'CACHE' });
      await share.share({ title: filename, url: written.uri });
      return;
    } catch {
      // Fallback to web download
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function renderStatsTab(container) {
  const { unlocked, locked, nextGoalBytes, goalPct } = evaluateTrophies(stats);
  const r = 44;
  const circ = 2 * Math.PI * r;
  const offset = circ - (goalPct / 100) * circ;

  const trophyHtml = [...unlocked.map((x) => ({ ...x, ok: true })), ...locked.map((x) => ({ ...x, ok: false }))]
    .map(
      (tr) => `
      <div class="trophy-card ${tr.ok ? 'unlocked' : 'locked'}">
        <div style="font-size:1.75rem;margin-bottom:4px;">${tr.icon}</div>
        <strong style="font-size:0.82rem;display:block;">${escapeHtml(stats.lang === 'fr' ? tr.titleFr : tr.titleEn)}</strong>
      </div>
    `
    )
    .join('');

  const historyHtml = (stats.historyLog || []).length
    ? stats.historyLog
        .slice(0, 15)
        .map((h) => {
          const isTrash = h.type === 'trash_cleanup';
          const label = isTrash
            ? `🗑️ ${h.count} photo(s)`
            : `🗜️ ${escapeHtml(h.fileName)} (-${h.reductionPct}%)`;
          return `
            <div class="setting-row">
              <div>
                <h4>${label}</h4>
                <p>${new Date(h.timestamp).toLocaleString(stats.lang === 'fr' ? 'fr-FR' : 'en-US')}</p>
              </div>
              <strong style="color:var(--keep);">+${formatBytes(h.savedBytes, stats.lang)}</strong>
            </div>
          `;
        })
        .join('')
    : `<p style="font-size:0.84rem;color:var(--text-muted);margin:0;">${escapeHtml(t('noHistory'))}</p>`;

  container.innerHTML = `
    <div class="card hero-stat">
      <div class="ring-wrap">
        <svg width="106" height="106" viewBox="0 0 106 106">
          <circle cx="53" cy="53" r="${r}" fill="none" stroke="var(--border)" stroke-width="10"></circle>
          <circle cx="53" cy="53" r="${r}" fill="none" stroke="var(--keep)" stroke-width="10" stroke-linecap="round"
            stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" transform="rotate(-90 53 53)"></circle>
        </svg>
        <div class="ring-label">${goalPct}%<small>${formatBytes(nextGoalBytes, stats.lang)}</small></div>
      </div>
      <div>
        <div style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(t('statsTitle'))}</div>
        <h2 style="margin:2px 0 6px;font-size:1.55rem;color:var(--keep);">${formatBytes(stats.totalBytesReclaimed, stats.lang)}</h2>
        <div style="font-size:0.76rem;color:var(--text-muted);">${escapeHtml(t('nextGoal'))}: ${formatBytes(nextGoalBytes, stats.lang)}</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-box"><strong>${stats.photosDeleted}</strong><span>${escapeHtml(t('deletedCount'))}</span></div>
      <div class="kpi-box"><strong>${stats.photosCompressed}</strong><span>${escapeHtml(t('compressedCount'))}</span></div>
      <div class="kpi-box"><strong>${stats.exifStrippedCount}</strong><span>${escapeHtml(t('exifStripped'))}</span></div>
    </div>

    <div class="card">
      <h4 style="margin:0 0 10px;">🏆 ${escapeHtml(t('trophiesTitle'))} (${unlocked.length}/${unlocked.length + locked.length})</h4>
      <div class="trophy-grid">${trophyHtml}</div>
    </div>

    <div class="card">
      <h4 style="margin:0 0 8px;">📜 ${escapeHtml(t('historyTitle'))}</h4>
      ${historyHtml}
    </div>
  `;
}

function renderSettingsTab(container) {
  container.innerHTML = `
    <div class="card">
      <h4 style="margin:0 0 4px;">✨ ${escapeHtml(t('proSection'))}</h4>
      <p style="margin:0 0 12px;font-size:0.8rem;color:var(--text-muted);">${escapeHtml(entitlement.isPro ? t('proActiveDesc') : t('proFreeDesc'))}</p>
      ${
        entitlement.isPro
          ? `<span class="badge exif-clean">✓ CleanSwipe Pro Active</span>`
          : `
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button id="btnOpenPaywallSettings" class="btn btn-primary btn-full">${escapeHtml(t('openPaywall'))}</button>
          <button id="btnRewardedAdSettings" class="btn btn-warn btn-full">🎬 ${escapeHtml(t('rewardAdBtn'))}</button>
          <button id="btnRestoreSettings" class="btn btn-soft btn-full">${escapeHtml(t('restoreBtn'))}</button>
        </div>
      `
      }
    </div>

    <div class="card">
      <div class="setting-row">
        <div><h4>${escapeHtml(t('langLabel'))}</h4></div>
        <button id="btnLangSettings" class="btn btn-soft">${stats.lang === 'fr' ? '🇫🇷 Français' : '🇬🇧 English'}</button>
      </div>
      <div class="setting-row">
        <div><h4>${escapeHtml(t('reloadSamples'))}</h4></div>
        <button id="btnReloadSettings" class="btn btn-soft">🔄</button>
      </div>
      <div class="setting-row">
        <div><h4>${escapeHtml(t('privacyBtn'))}</h4></div>
        <button id="btnPrivacySettings" class="btn btn-soft">→</button>
      </div>
      <div class="setting-row">
        <div><h4>${escapeHtml(t('resetStatsBtn'))}</h4></div>
        <button id="btnResetStats" class="btn btn-trash">${escapeHtml(t('resetStatsBtn'))}</button>
      </div>
    </div>
  `;

  container.querySelector('#btnOpenPaywallSettings')?.addEventListener('click', () => openPaywallModal(null));
  container.querySelector('#btnRewardedAdSettings')?.addEventListener('click', handleRewardedAd);
  container.querySelector('#btnRestoreSettings')?.addEventListener('click', handleRestore);
  container.querySelector('#btnLangSettings')?.addEventListener('click', toggleLanguage);
  container.querySelector('#btnReloadSettings')?.addEventListener('click', () => {
    loadBuiltInSampleGallery();
    currentTab = 'swipe';
  });
  container.querySelector('#btnPrivacySettings')?.addEventListener('click', openPrivacyModal);
  container.querySelector('#btnResetStats')?.addEventListener('click', () => {
    if (confirm(t('resetConfirm'))) {
      const lang = stats.lang;
      stats = createDefaultStats();
      stats.lang = lang;
      stats.onboardingDone = true;
      persistStats();
      renderApp();
    }
  });
}

// --- Modals ---

function openModal(html) {
  const root = document.getElementById('modalRoot');
  root.innerHTML = `<div class="sheet">${html}</div>`;
  root.classList.remove('hidden');
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
  root.querySelector('[data-close-modal]')?.addEventListener('click', closeModal);
  return root;
}

function closeModal() {
  const root = document.getElementById('modalRoot');
  root.classList.add('hidden');
  root.innerHTML = '';
}

function openTrashModal() {
  const totalBytes = deck.trash.reduce((sum, x) => sum + (x.size || 0), 0);
  const itemsHtml = deck.trash.length
    ? deck.trash
        .map(
          (item) => `
        <div class="trash-item">
          <img src="${item.url}" alt="${escapeHtml(item.name)}" />
          <div style="flex:1;min-width:0;">
            <div style="font-weight:700;font-size:0.84rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(stats.lang === 'fr' ? item.titleFr : item.titleEn)}</div>
            <div style="font-size:0.74rem;color:var(--text-muted);">${formatBytes(item.size, stats.lang)}</div>
          </div>
          <button class="btn btn-soft" data-restore-id="${escapeHtml(item.id)}">${escapeHtml(t('restore'))}</button>
        </div>
      `
        )
        .join('')
    : `<p style="color:var(--text-muted);text-align:center;padding:20px 0;">${escapeHtml(t('trashEmpty'))}</p>`;

  const root = openModal(`
    <div class="sheet-header">
      <h3>🗑️ ${escapeHtml(t('reviewTrashTitle'))} (${deck.trash.length})</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    <div style="max-height:48dvh;overflow-y:auto;margin-bottom:14px;">${itemsHtml}</div>
    ${
      deck.trash.length
        ? `<button id="btnConfirmEmptyTrash" class="btn btn-trash btn-full">${escapeHtml(t('confirmDelete'))} ${formatBytes(totalBytes, stats.lang)}</button>`
        : ''
    }
  `);

  root.querySelectorAll('[data-restore-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deck = restoreFromTrash(deck, btn.dataset.restoreId);
      triggerHaptic('Light');
      openTrashModal();
      renderApp();
    });
  });

  root.querySelector('#btnConfirmEmptyTrash')?.addEventListener('click', () => {
    const res = emptyTrashQueue(deck, stats);
    deck = res.deckState;
    stats = res.statsState;
    persistStats();
    closeModal();
    triggerHaptic('Medium');
    showToast(`${formatBytes(res.freedBytes, stats.lang)} ${t('toastFreed')}`);
    renderApp();
  });
}

function openPaywallModal(reason) {
  const isFr = stats.lang === 'fr';
  const root = openModal(`
    <div class="sheet-header">
      <h3>✨ ${escapeHtml(t('paywallTitle'))}</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    <p style="margin:0 0 14px;font-size:0.84rem;color:var(--text-muted);">${escapeHtml(t('paywallSub'))}</p>

    <div class="plan-card ${selectedPlanKey === 'YEARLY' ? 'selected' : ''}" data-select-plan="YEARLY">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${isFr ? 'Annuel' : 'Annual'}</strong>
        <span class="badge exif-clean">${escapeHtml(t('yearlyBadge'))}</span>
      </div>
      <div style="font-size:1.15rem;font-weight:800;margin-top:4px;">${isFr ? SUBSCRIPTION_PLANS.YEARLY.displayFr : SUBSCRIPTION_PLANS.YEARLY.displayEn}</div>
    </div>

    <div class="plan-card ${selectedPlanKey === 'WEEKLY' ? 'selected' : ''}" data-select-plan="WEEKLY">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>${isFr ? 'Hebdomadaire' : 'Weekly'}</strong>
        <span class="badge">${escapeHtml(t('weeklyBadge'))}</span>
      </div>
      <div style="font-size:1.15rem;font-weight:800;margin-top:4px;">${isFr ? SUBSCRIPTION_PLANS.WEEKLY.displayFr : SUBSCRIPTION_PLANS.WEEKLY.displayEn}</div>
    </div>

    <button id="btnConfirmSub" class="btn btn-primary btn-full" style="margin-top:6px;">
      ${escapeHtml(selectedPlanKey === 'YEARLY' ? t('startTrial') : t('subscribeWeekly'))}
    </button>
    <button id="btnRewardedAdPaywall" class="btn btn-warn btn-full" style="margin-top:8px;">
      🎬 ${escapeHtml(t('rewardAdBtn'))}
    </button>
    <button id="btnRestorePaywall" class="btn btn-soft btn-full" style="margin-top:8px;">
      ${escapeHtml(t('restoreBtn'))}
    </button>
    <p style="font-size:0.7rem;color:var(--text-muted);line-height:1.45;margin:12px 0 0;">${escapeHtml(t('autoRenewNotice'))}</p>
  `);

  root.querySelectorAll('[data-select-plan]').forEach((card) => {
    card.addEventListener('click', () => {
      selectedPlanKey = card.dataset.selectPlan;
      openPaywallModal(reason);
    });
  });

  root.querySelector('#btnConfirmSub').addEventListener('click', async () => {
    const res = await subscribePlan(selectedPlanKey);
    if (res.ok) {
      entitlement = res.entitlement;
      closeModal();
      triggerHaptic('Medium');
      showToast(t('toastProOk'));
      renderApp();
    }
  });

  root.querySelector('#btnRewardedAdPaywall').addEventListener('click', async () => {
    await handleRewardedAd();
    closeModal();
  });

  root.querySelector('#btnRestorePaywall').addEventListener('click', async () => {
    await handleRestore();
    closeModal();
  });
}

async function handleRewardedAd() {
  const res = await showRewardedAdUnlock();
  if (res.ok) {
    entitlement = res.entitlement;
    triggerHaptic('Medium');
    showToast(t('toastRewardOk'));
    renderApp();
  }
}

async function handleRestore() {
  const res = await restorePurchases();
  entitlement = res.entitlement;
  showToast(res.restored ? t('toastRestoredOk') : t('toastRestoredNone'));
  renderApp();
}

function openPrivacyModal() {
  const isFr = stats.lang === 'fr';
  const body = isFr
    ? `<p><strong>100 % traitement local :</strong> CleanSwipe trie, compresse et retire les métadonnées EXIF/GPS de vos photos exclusivement sur votre appareil via HTML5 Canvas. Aucune photo n'est jamais envoyée vers un serveur.</p>
       <p><strong>Accès Photos :</strong> Utilisé uniquement lorsque vous sélectionnez des photos à nettoyer ou compresser.</p>
       <p><strong>Abonnements & Publicités récompensées :</strong> Les abonnements sont facturés et gérés par Apple App Store / Google Play (renouvellement automatique annulable à tout moment). Les vidéos récompensées sont strictement optionnelles.</p>`
    : `<p><strong>100% On-Device Processing:</strong> CleanSwipe triages, compresses, and strips EXIF/GPS metadata exclusively locally on your device via HTML5 Canvas. No photo is ever uploaded to any server.</p>
       <p><strong>Photo Library Access:</strong> Used solely when you pick local photos to triage or compress.</p>
       <p><strong>Subscriptions & Rewarded Ads:</strong> Subscriptions are billed and managed by Apple App Store / Google Play (auto-renewing, cancel anytime). Rewarded videos are strictly opt-in.</p>`;

  openModal(`
    <div class="sheet-header">
      <h3>🔒 ${escapeHtml(t('privacyBtn'))}</h3>
      <button class="close-btn" data-close-modal aria-label="Close">✕</button>
    </div>
    <div style="font-size:0.86rem;line-height:1.6;">${body}</div>
  `);
}

function renderOnboarding() {
  const root = document.getElementById('onboardingRoot');
  if (stats.onboardingDone) {
    root.classList.add('hidden');
    return;
  }
  const slides = t('onbSlides');
  const slide = slides[onboardingStep] || slides[0];
  const isLast = onboardingStep >= slides.length - 1;

  root.classList.remove('hidden');
  root.innerHTML = `
    <div class="onboarding-card">
      <div style="display:flex;justify-content:flex-end;">
        <button id="onbLangBtn" class="icon-pill">${stats.lang === 'fr' ? '🇫🇷 FR' : '🇬🇧 EN'}</button>
      </div>
      <div class="onb-badge">${slide.icon}</div>
      <h2 style="margin:0 0 8px;font-size:1.25rem;">${escapeHtml(slide.title)}</h2>
      <p style="margin:0;font-size:0.88rem;line-height:1.55;color:var(--text-muted);">${escapeHtml(slide.text)}</p>
      <div class="onb-dots">
        ${slides.map((_, i) => `<span class="onb-dot ${i === onboardingStep ? 'active' : ''}"></span>`).join('')}
      </div>
      <button id="onbNextBtn" class="btn btn-primary btn-full">${escapeHtml(isLast ? t('onbStart') : t('onbNext'))}</button>
    </div>
  `;

  root.querySelector('#onbLangBtn').addEventListener('click', toggleLanguage);
  root.querySelector('#onbNextBtn').addEventListener('click', () => {
    triggerHaptic('Light');
    if (isLast) {
      stats.onboardingDone = true;
      persistStats();
      root.classList.add('hidden');
      renderApp();
    } else {
      onboardingStep++;
      renderOnboarding();
    }
  });
}

function toggleLanguage() {
  stats.lang = stats.lang === 'fr' ? 'en' : 'fr';
  persistStats();
  renderApp();
  if (!stats.onboardingDone) renderOnboarding();
}

function renderApp() {
  applyShellStrings();
  const main = document.getElementById('mainContent');
  if (currentTab === 'swipe') renderSwipeTab(main);
  else if (currentTab === 'compress') renderCompressTab(main);
  else if (currentTab === 'stats') renderStatsTab(main);
  else renderSettingsTab(main);
}

// Wire Global Controls
document.getElementById('langToggle').addEventListener('click', toggleLanguage);
document.getElementById('proHeaderBadge').addEventListener('click', () => openPaywallModal(null));
document.getElementById('photoFileInput').addEventListener('change', (e) => {
  loadUserFiles(e.target.files);
  e.target.value = '';
});
document.querySelectorAll('.nav-item').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentTab = btn.dataset.tab;
    triggerHaptic('Light');
    renderApp();
  });
});

document.addEventListener('keydown', (e) => {
  if (currentTab !== 'swipe' || !stats.onboardingDone) return;
  if (e.key === 'ArrowLeft') performSwipe('left');
  else if (e.key === 'ArrowRight') performSwipe('right');
});

renderOnboarding();
loadBuiltInSampleGallery();
