import { CoupleWrappedConfig, defaultCoupleConfig } from '../data/coupleConfig';

const DB_NAME = 'OurWrapped2026DB';
const STORE_NAME = 'configStore';
const CONFIG_KEY = 'activeCoupleConfig';
const GIFT_MODE_KEY = 'ourWrappedGiftMode';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadSavedConfig(): Promise<CoupleWrappedConfig> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(CONFIG_KEY);
      req.onsuccess = () => {
        if (req.result) {
          const { __codeSignature: _unused, ...saved } = req.result;
          const merged: CoupleWrappedConfig = {
            ...defaultCoupleConfig,
            ...saved,
            intro: {
              ...defaultCoupleConfig.intro,
              ...(saved.intro || {}),
              toLine: saved.intro?.toLine || defaultCoupleConfig.intro.toLine || 'TO ALAAAA',
            },
            anthemSlide: {
              ...defaultCoupleConfig.anthemSlide,
              ...(saved.anthemSlide || {}),
              lyricSpeedSeconds:
                saved.anthemSlide?.lyricSpeedSeconds ??
                defaultCoupleConfig.anthemSlide.lyricSpeedSeconds ??
                5.5,
            },
            bubbleGallery: {
              ...defaultCoupleConfig.bubbleGallery,
              ...(saved.bubbleGallery || {}),
              photos:
                saved.bubbleGallery?.photos?.length > 0
                  ? saved.bubbleGallery.photos
                  : defaultCoupleConfig.bubbleGallery.photos,
            },
          };

          // In local Vite dev mode, automatically sync custom IndexedDB config to src/data/coupleConfig.ts for hosting builds!
          const isDev = Boolean(
            (import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV
          );
          if (isDev) {
            fetch('/__sync_couple_config', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ tsSource: generateCoupleConfigTsSource(merged) }),
            }).catch(() => {});
          }

          resolve(merged);
        } else {
          resolve(defaultCoupleConfig);
        }
      };
      req.onerror = () => resolve(defaultCoupleConfig);
    });
  } catch {
    return defaultCoupleConfig;
  }
}

export async function saveCustomConfig(config: CoupleWrappedConfig): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(config, CONFIG_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Gagal menyimpan ke IndexedDB:', err);
  }
}

export async function resetSavedConfig(): Promise<CoupleWrappedConfig> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(CONFIG_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // ignore
  }
  return defaultCoupleConfig;
}

export const EDIT_LOCKED = true;

export function isEditUnlockedViaUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('unlock_edit') === '1';
}

export function getGiftMode(): boolean {
  if (typeof window === 'undefined') return true;
  if (isEditUnlockedViaUrl()) return false;
  if (EDIT_LOCKED) return true;
  const params = new URLSearchParams(window.location.search);
  if (params.get('edit') === '1' || params.get('studio') === '1') return false;
  if (params.get('gift') === '1') return true;
  return localStorage.getItem(GIFT_MODE_KEY) === 'true';
}

export function setGiftMode(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GIFT_MODE_KEY, enabled ? 'true' : 'false');
}

export function compressImageFile(file: File, maxDimension = 920, quality = 0.84): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Gagal membaca gambar'));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file'));
    reader.readAsDataURL(file);
  });
}

export function generateCoupleConfigTsSource(config: CoupleWrappedConfig): string {
  return `// File ini di-generate dari Studio Kustomisasi Our Wrapped 2026
// Taruh file ini di: src/data/coupleConfig.ts agar permanen saat di-deploy online!

export interface PhotoMemory {
  id: string;
  imageUrl: string;
  title: string;
  dateLabel: string;
  caption: string;
  secretBackNote: string;
  rotation: number;
  accentColor: string;
}

export interface BubblePhoto {
  id: string;
  imageUrl: string;
  caption: string;
  dateLabel: string;
  size: 'sm' | 'md' | 'lg';
  accentColor: string;
  isPlaceholder?: boolean;
}

export interface StatItem {
  id: string;
  label: string;
  value: number;
  suffix: string;
  subtext: string;
  tapReveal: string;
  emoji: string;
}

export interface GenreItem {
  name: string;
  percentage: number;
  description: string;
  color: string;
  badge: string;
}

export interface LoveCoupon {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  validUntil: string;
}

export interface CoupleWrappedConfig {
  year: number;
  senderName: string;
  partnerName: string;
  partnerNickname: string;
  relationshipTagline: string;
  customAudioUrl: string;
  intro: {
    toLine?: string;
    badge: string;
    headline: string;
    subheadline: string;
    holdInstruction: string;
    behindTheScenesNote: string;
  };
  statsSlide: {
    kicker: string;
    headline: string;
    totalDaysTogetherThisYear: number;
    stats: StatItem[];
  };
  genresSlide: {
    kicker: string;
    headline: string;
    subtitle: string;
    genres: GenreItem[];
  };
  quizSlide: {
    kicker: string;
    question: string;
    options: string[];
    correctIndex: number;
    correctMessage: string;
    wrongMessage: string;
  };
  photosSlide: {
    kicker: string;
    headline: string;
    hint: string;
    memories: PhotoMemory[];
  };
  anthemSlide: {
    kicker: string;
    songTitle: string;
    artistName: string;
    albumLabel: string;
    audioUrl?: string;
    lyricSpeedSeconds?: number;
    lyricsSnippet: string[];
    secretBonusTrackTitle: string;
    secretBonusTrackMessage: string;
  };
  auraSlide: {
    kicker: string;
    auraTitle: string;
    auraKeywords: [string, string, string];
    auraColors: [string, string, string];
    auraDescription: string;
  };
  scratchSlide: {
    kicker: string;
    headline: string;
    scratchPrizeTitle: string;
    scratchPrizeBody: string;
    coupons: LoveCoupon[];
  };
  letterSlide: {
    kicker: string;
    headline: string;
    paragraphs: string[];
    signOff: string;
    secretTimeCapsuleTitle: string;
    secretTimeCapsuleWishes: string[];
  };
  finaleSlide: {
    summaryTitle: string;
    topPersona: string;
    nextYearQuestion: string;
    yesButtonText: string;
    celebrationMessage: string;
  };
  bubbleGallery: {
    headline: string;
    subheadline: string;
    photos: BubblePhoto[];
  };
  loveReasons: string[];
}

export const defaultCoupleConfig: CoupleWrappedConfig = ${JSON.stringify(config, null, 2)};
`;
}

export function downloadCoupleConfigTs(config: CoupleWrappedConfig): void {
  const tsSource = generateCoupleConfigTsSource(config);
  const blob = new Blob([tsSource], { type: 'text/typescript;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'coupleConfig.ts';
  a.click();
  URL.revokeObjectURL(url);
}
