// CleanSwipe — Core Photo Triage, Resize/Savings Math, JPEG EXIF Inspector & Trophy Engine

export const STATS_STORAGE_KEY = 'cleanswipe_stats_v1';

export const SAMPLE_GALLERY_RECIPES = [
  {
    id: 'sample_sunset',
    name: 'IMG_4821_Sunset_Beach.jpg',
    titleFr: 'Coucher de soleil — Plage',
    titleEn: 'Sunset Beach',
    tagFr: 'Belle photo',
    tagEn: 'Keep Candidate',
    camera: 'iPhone 15 Pro · GPS 43.296°N, 5.369°E',
    palette: ['#FF6B6B', '#FCA311', '#1D3557', '#F77F00'],
    scene: 'sunset'
  },
  {
    id: 'sample_receipt',
    name: 'IMG_4822_Receipt_Blur.jpg',
    titleFr: 'Ticket de caisse flou',
    titleEn: 'Blurry Store Receipt',
    tagFr: 'Flou / Inutile',
    tagEn: 'Blurry Clutter',
    camera: 'iPhone 15 Pro · GPS 48.856°N, 2.352°E',
    palette: ['#CBD5E1', '#94A3B8', '#475569', '#E2E8F0'],
    scene: 'receipt'
  },
  {
    id: 'sample_coffee',
    name: 'IMG_4823_Espresso_Dup.jpg',
    titleFr: 'Doublon — Café matin',
    titleEn: 'Duplicate — Morning Coffee',
    tagFr: 'Doublon probable',
    tagEn: 'Likely Duplicate',
    camera: 'Galaxy S24 · GPS 45.764°N, 4.835°E',
    palette: ['#6F4E37', '#C8A27A', '#3B2314', '#F5E6D3'],
    scene: 'coffee'
  },
  {
    id: 'sample_alpine',
    name: 'IMG_4824_Alpine_Peak.jpg',
    titleFr: 'Panorama Alpin',
    titleEn: 'Alpine Mountain Panorama',
    tagFr: 'Haute résolution',
    tagEn: 'High Resolution',
    camera: 'iPhone 15 Pro · GPS 45.923°N, 6.869°E',
    palette: ['#0EA5E9', '#38BDF8', '#1E3A5F', '#F8FAFC'],
    scene: 'mountain'
  },
  {
    id: 'sample_screenshot',
    name: 'Screenshot_2026_Promo.jpg',
    titleFr: 'Capture d’écran expirée',
    titleEn: 'Old Promo Screenshot',
    tagFr: 'Capture inutile',
    tagEn: 'Old Screenshot',
    camera: 'Screen Capture · Metadata Tag',
    palette: ['#1E293B', '#334155', '#6366F1', '#0F172A'],
    scene: 'screenshot'
  },
  {
    id: 'sample_nightcity',
    name: 'IMG_4826_Neon_Street.jpg',
    titleFr: 'Rue nocturne néon',
    titleEn: 'Neon Night Cityscape',
    tagFr: 'Lourd — à compresser',
    tagEn: 'Heavy — Compressible',
    camera: 'Pixel 9 Pro · GPS 35.676°N, 139.650°E',
    palette: ['#0F172A', '#EC4899', '#6366F1', '#22D3EE'],
    scene: 'night'
  },
  {
    id: 'sample_pocket',
    name: 'IMG_4827_Pocket_Shot.jpg',
    titleFr: 'Photo accidentelle (poche)',
    titleEn: 'Accidental Pocket Shot',
    tagFr: 'Accidentelle',
    tagEn: 'Accidental Shot',
    camera: 'iPhone 15 Pro · GPS 48.870°N, 2.331°E',
    palette: ['#111827', '#1F2937', '#374151', '#030712'],
    scene: 'pocket'
  },
  {
    id: 'sample_pet',
    name: 'IMG_4828_Golden_Dog.jpg',
    titleFr: 'Portrait — Balade parc',
    titleEn: 'Park Walk Portrait',
    tagFr: 'Souvenir précieux',
    tagEn: 'Favorite Memory',
    camera: 'iPhone 15 Pro · GPS 44.837°N, 0.579°W',
    palette: ['#10B981', '#F59E0B', '#047857', '#FEF3C7'],
    scene: 'park'
  }
];

export const TROPHY_DEFS = [
  { id: 'first_clean', icon: '✨', bytesTarget: 200 * 1024, titleFr: 'Premier Nettoyage', titleEn: 'First Declutter' },
  { id: 'privacy_shield', icon: '🛡️', exifTarget: 1, titleFr: 'Bouclier EXIF/GPS', titleEn: 'EXIF Privacy Shield' },
  { id: 'compression_lab', icon: '🗜️', compressedTarget: 3, titleFr: 'Maître Compression', titleEn: 'Compression Master' },
  { id: 'space_saver_5', icon: '🚀', bytesTarget: 5 * 1024 * 1024, titleFr: '5 Mo Libérés', titleEn: '5 MB Reclaimed' },
  { id: 'space_hero_50', icon: '🏆', bytesTarget: 50 * 1024 * 1024, titleFr: 'Héros du Stockage (50 Mo)', titleEn: 'Storage Hero (50 MB)' }
];

export function formatBytes(bytes, lang = 'fr') {
  const n = Math.max(0, Number(bytes) || 0);
  const units = lang === 'fr' ? ['o', 'Ko', 'Mo', 'Go'] : ['B', 'KB', 'MB', 'GB'];
  if (n < 1024) return `${Math.round(n)} ${units[0]}`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} ${units[1]}`;
  if (n < 1024 * 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} ${units[2]}`;
  return `${(n / (1024 * 1024 * 1024)).toFixed(2)} ${units[3]}`;
}

export function computeSavings(originalBytes, compressedBytes) {
  const orig = Math.max(0, Number(originalBytes) || 0);
  const comp = Math.max(0, Number(compressedBytes) || 0);
  const savedBytes = Math.max(0, orig - comp);
  const reductionPct = orig > 0 ? Number(((savedBytes / orig) * 100).toFixed(1)) : 0;
  return { originalBytes: orig, compressedBytes: comp, savedBytes, reductionPct };
}

export function computeResizeDimensions(width, height, maxDim = 0) {
  const w = Math.max(1, Math.round(Number(width) || 1));
  const h = Math.max(1, Math.round(Number(height) || 1));
  const limit = Number(maxDim) || 0;
  if (!limit || (w <= limit && h <= limit)) {
    return { width: w, height: h, resized: false };
  }
  const scale = limit / Math.max(w, h);
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
    resized: true
  };
}

/**
 * Real binary JPEG APP1 / EXIF segment inspector.
 * Scans JPEG markers without external libraries to detect whether EXIF metadata is present.
 */
export function inspectJpegExif(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) {
    return { isJpeg: false, hasExif: false, app1Bytes: 0, segments: [] };
  }

  let offset = 2;
  let hasExif = false;
  let app1Bytes = 0;
  const segments = [];

  while (offset + 4 <= data.length) {
    if (data[offset] !== 0xff) break;
    while (offset < data.length && data[offset] === 0xff) offset++;
    if (offset >= data.length) break;
    const marker = data[offset++];

    // SOS (0xDA) or EOI (0xD9) -> image entropy stream begins
    if (marker === 0xda || marker === 0xd9) break;
    if (marker >= 0xd0 && marker <= 0xd7) continue; // RST markers have no length

    if (offset + 2 > data.length) break;
    const segLen = (data[offset] << 8) | data[offset + 1];
    if (segLen < 2 || offset + segLen > data.length) break;

    segments.push(`0xFF${marker.toString(16).toUpperCase().padStart(2, '0')}`);

    // APP1 = 0xE1 -> check "Exif\0\0" ASCII header
    if (marker === 0xe1 && segLen >= 8) {
      const sig =
        data[offset + 2] === 0x45 && // E
        data[offset + 3] === 0x78 && // x
        data[offset + 4] === 0x69 && // i
        data[offset + 5] === 0x66 && // f
        data[offset + 6] === 0x00 &&
        data[offset + 7] === 0x00;
      if (sig) {
        hasExif = true;
        app1Bytes += segLen + 2;
      }
    }

    offset += segLen;
  }

  return { isJpeg: true, hasExif, app1Bytes, segments };
}

/**
 * Injects a valid JPEG APP1 Exif header right after SOI (FF D8) for built-in sample photos
 * so users can verify authentic EXIF detection before and complete stripping after Canvas re-encode.
 */
export function injectMinimalExifMarker(jpegBytes, label = 'CleanSwipe Sample Camera GPS') {
  const data = jpegBytes instanceof Uint8Array ? jpegBytes : new Uint8Array(jpegBytes);
  if (data.length < 4 || data[0] !== 0xff || data[1] !== 0xd8) return data;
  if (inspectJpegExif(data).hasExif) return data;

  const enc = new TextEncoder();
  const payloadText = enc.encode(String(label).slice(0, 64));
  // APP1 header: FF E1 + 2-byte length + "Exif\0\0" (6 bytes) + minimal TIFF little-endian header (8 bytes) + payloadText
  const exifSig = new Uint8Array([0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00]);
  const segBodyLen = exifSig.length + payloadText.length;
  const segLen = segBodyLen + 2;

  const out = new Uint8Array(data.length + 2 + segLen);
  out[0] = 0xff;
  out[1] = 0xd8;
  out[2] = 0xff;
  out[3] = 0xe1;
  out[4] = (segLen >> 8) & 0xff;
  out[5] = segLen & 0xff;
  out.set(exifSig, 6);
  out.set(payloadText, 6 + exifSig.length);
  out.set(data.subarray(2), 6 + segBodyLen);
  return out;
}

// --- Pure Swipe Deck & Undo Engine ---

export function createDeckState(items = []) {
  return {
    queue: [...items],
    kept: [],
    trash: [],
    history: []
  };
}

export function swipeItem(deckState, direction) {
  if (!deckState.queue.length) return deckState;
  const [current, ...rest] = deckState.queue;
  const dir = direction === 'left' ? 'left' : 'right';

  return {
    queue: rest,
    kept: dir === 'right' ? [...deckState.kept, current] : deckState.kept,
    trash: dir === 'left' ? [...deckState.trash, current] : deckState.trash,
    history: [...deckState.history, { item: current, direction: dir }]
  };
}

export function undoLastSwipe(deckState) {
  if (!deckState.history.length) return deckState;
  const last = deckState.history[deckState.history.length - 1];
  const nextHistory = deckState.history.slice(0, -1);

  return {
    queue: [last.item, ...deckState.queue],
    kept: last.direction === 'right' ? deckState.kept.filter((x) => x.id !== last.item.id) : deckState.kept,
    trash: last.direction === 'left' ? deckState.trash.filter((x) => x.id !== last.item.id) : deckState.trash,
    history: nextHistory
  };
}

export function restoreFromTrash(deckState, itemId) {
  const target = deckState.trash.find((x) => x.id === itemId);
  if (!target) return deckState;
  return {
    ...deckState,
    trash: deckState.trash.filter((x) => x.id !== itemId),
    kept: [...deckState.kept, target],
    history: deckState.history.filter((h) => h.item.id !== itemId)
  };
}

// --- Persistent Stats & Trophies Engine ---

export function createDefaultStats() {
  return {
    version: 1,
    lang: /^fr/i.test(navigator.language) ? 'fr' : 'en',
    onboardingDone: true,
    totalBytesReclaimed: 0,
    trashBytesReclaimed: 0,
    compressionBytesReclaimed: 0,
    photosTriaged: 0,
    photosDeleted: 0,
    photosCompressed: 0,
    exifStrippedCount: 0,
    historyLog: []
  };
}

export function emptyTrashQueue(deckState, statsState, timestamp = new Date().toISOString()) {
  if (!deckState.trash.length) {
    return { deckState, statsState, deletedCount: 0, freedBytes: 0 };
  }

  const deletedCount = deckState.trash.length;
  const freedBytes = deckState.trash.reduce((sum, item) => sum + (Number(item.size) || 0), 0);
  const entry = {
    id: `log_${Date.now().toString(36)}`,
    type: 'trash_cleanup',
    count: deletedCount,
    savedBytes: freedBytes,
    timestamp
  };

  const nextDeck = {
    ...deckState,
    trash: [],
    history: deckState.history.filter((h) => h.direction !== 'left')
  };

  const nextStats = {
    ...statsState,
    totalBytesReclaimed: (statsState.totalBytesReclaimed || 0) + freedBytes,
    trashBytesReclaimed: (statsState.trashBytesReclaimed || 0) + freedBytes,
    photosDeleted: (statsState.photosDeleted || 0) + deletedCount,
    historyLog: [entry, ...(statsState.historyLog || [])].slice(0, 40)
  };

  return { deckState: nextDeck, statsState: nextStats, deletedCount, freedBytes };
}

export function recordCompressionResult(
  statsState,
  { fileName, originalBytes, compressedBytes, exifStripped = false, format = 'image/jpeg', timestamp = new Date().toISOString() }
) {
  const { savedBytes, reductionPct } = computeSavings(originalBytes, compressedBytes);
  const entry = {
    id: `cmp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
    type: 'compression',
    fileName,
    originalBytes,
    compressedBytes,
    savedBytes,
    reductionPct,
    exifStripped,
    format,
    timestamp
  };

  return {
    ...statsState,
    totalBytesReclaimed: (statsState.totalBytesReclaimed || 0) + savedBytes,
    compressionBytesReclaimed: (statsState.compressionBytesReclaimed || 0) + savedBytes,
    photosCompressed: (statsState.photosCompressed || 0) + 1,
    exifStrippedCount: (statsState.exifStrippedCount || 0) + (exifStripped ? 1 : 0),
    historyLog: [entry, ...(statsState.historyLog || [])].slice(0, 40)
  };
}

export function evaluateTrophies(statsState) {
  const unlocked = [];
  const locked = [];

  for (const def of TROPHY_DEFS) {
    let ok = false;
    if (def.bytesTarget != null) ok = (statsState.totalBytesReclaimed || 0) >= def.bytesTarget;
    else if (def.exifTarget != null) ok = (statsState.exifStrippedCount || 0) >= def.exifTarget;
    else if (def.compressedTarget != null) ok = (statsState.photosCompressed || 0) >= def.compressedTarget;

    if (ok) unlocked.push(def);
    else locked.push(def);
  }

  const goals = [5 * 1024 * 1024, 25 * 1024 * 1024, 100 * 1024 * 1024, 500 * 1024 * 1024, 1024 * 1024 * 1024];
  const bytes = statsState.totalBytesReclaimed || 0;
  const nextGoalBytes = goals.find((g) => bytes < g) || goals[goals.length - 1];
  const goalPct = Math.min(100, Math.round((bytes / nextGoalBytes) * 100));

  return { unlocked, locked, nextGoalBytes, goalPct };
}
