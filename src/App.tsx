import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CoupleWrappedConfig, defaultCoupleConfig } from './data/coupleConfig';
import {
  EDIT_LOCKED,
  getGiftMode,
  isEditUnlockedViaUrl,
  loadSavedConfig,
  resetSavedConfig,
  saveCustomConfig,
  setGiftMode,
} from './utils/storage';
import { soundEngine } from './utils/soundEngine';
import { IntroSlide } from './components/slides/IntroSlide';
import { StatsSlide } from './components/slides/StatsSlide';
import { GenresSlide } from './components/slides/GenresSlide';
import { QuizSlide } from './components/slides/QuizSlide';
import { PhotosSlide } from './components/slides/PhotosSlide';
import { AnthemSlide } from './components/slides/AnthemSlide';
import { AuraSlide } from './components/slides/AuraSlide';
import { ScratchSlide } from './components/slides/ScratchSlide';
import { LetterSlide } from './components/slides/LetterSlide';
import { FinaleSlide } from './components/slides/FinaleSlide';
import { ALL_SECRETS, SecretsVaultModal } from './components/SecretsVaultModal';
import { CreatorStudioModal } from './components/CreatorStudioModal';
import { BubbleGalleryTab, BubblesSvgIcon } from './components/BubbleGalleryTab';

interface SlideTheme {
  id: string;
  label: string;
  bgGradient: string;
  auraA: string;
  auraB: string;
  autoDurationMs: number;
  isWide?: boolean;
}

const SLIDE_THEMES: SlideTheme[] = [
  {
    id: 'intro',
    label: 'Intro',
    bgGradient: 'from-[#140923] via-[#0a0a12] to-[#0c1d13]',
    auraA: '#FF2E93',
    auraB: '#CCFF00',
    autoDurationMs: 0,
  },
  {
    id: 'stats',
    label: 'Statistik',
    bgGradient: 'from-[#0d1f14] via-[#090c12] to-[#171226]',
    auraA: '#CCFF00',
    auraB: '#1ED760',
    autoDurationMs: 11000,
  },
  {
    id: 'genres',
    label: 'Top Vibes',
    bgGradient: 'from-[#230b24] via-[#0c0a16] to-[#091c26]',
    auraA: '#FF2E93',
    auraB: '#00F0FF',
    autoDurationMs: 11000,
  },
  {
    id: 'quiz',
    label: 'Pop Quiz',
    bgGradient: 'from-[#071f29] via-[#0b0c17] to-[#1e0d29]',
    auraA: '#00F0FF',
    auraB: '#CCFF00',
    autoDurationMs: 14000,
  },
  {
    id: 'photos',
    label: 'Polaroid',
    bgGradient: 'from-[#241608] via-[#120d18] to-[#0b0d14]',
    auraA: '#FFB800',
    auraB: '#FF2E93',
    autoDurationMs: 14000,
  },
  {
    id: 'anthem',
    label: 'Anthem',
    bgGradient: 'from-[#072114] via-[#0a0e14] to-[#141024]',
    auraA: '#1ED760',
    auraB: '#CCFF00',
    autoDurationMs: 13000,
  },
  {
    id: 'aura',
    label: 'Aura Kita',
    bgGradient: 'from-[#1f0b2e] via-[#0c0a18] to-[#081d26]',
    auraA: '#FF2E93',
    auraB: '#00F0FF',
    autoDurationMs: 11000,
  },
  {
    id: 'scratch',
    label: 'Kejutan',
    bgGradient: 'from-[#261907] via-[#110d19] to-[#091614]',
    auraA: '#FFD166',
    auraB: '#FF2E93',
    autoDurationMs: 16000,
  },
  {
    id: 'letter',
    label: 'Surat',
    bgGradient: 'from-[#240a1c] via-[#0d0a16] to-[#101824]',
    auraA: '#FF2E93',
    auraB: '#FFD166',
    autoDurationMs: 18000,
  },
  {
    id: 'finale',
    label: '2027',
    bgGradient: 'from-[#112214] via-[#0e0b1a] to-[#240c1f]',
    auraA: '#CCFF00',
    auraB: '#FF2E93',
    autoDurationMs: 16000,
  },
  {
    id: 'bubbles',
    label: 'Galeri Bubble',
    bgGradient: 'from-[#0b1f2e] via-[#130c26] to-[#09151d]',
    auraA: '#00F0FF',
    auraB: '#FF2E93',
    autoDurationMs: 0,
    isWide: true,
  },
];

export const App: React.FC = () => {
  const [config, setConfig] = useState<CoupleWrappedConfig>(defaultCoupleConfig);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);

  // Start Easter Eggs fresh (0/5) on every page load so surprises are never pre-opened from previous test sessions
  const [unlockedSecrets, setUnlockedSecrets] = useState<string[]>([]);

  useEffect(() => {
    try {
      localStorage.removeItem('ourWrappedSecrets2026');
    } catch {
      // ignore
    }
  }, []);

  const [toastSecret, setToastSecret] = useState<string | null>(null);
  const [secretsModalOpen, setSecretsModalOpen] = useState(false);
  const [secretsInitialView, setSecretsInitialView] = useState<'list' | 'jar'>('list');

  const [studioOpen, setStudioOpen] = useState(false);
  const [studioTab, setStudioTab] = useState<
    'photos' | 'bubbles' | 'profile' | 'stats' | 'letter'
  >('photos');
  const [isGiftMode, setIsGiftModeState] = useState<boolean>(() => getGiftMode());

  const [heartTapCount, setHeartTapCount] = useState(0);
  const [logoTapCount, setLogoTapCount] = useState(0);
  const [floatingHearts, setFloatingHearts] = useState<Array<{ id: number; left: number }>>([]);
  const keyBufferRef = useRef('');
  const swipeStartRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  // Load saved custom config from IndexedDB
  useEffect(() => {
    loadSavedConfig().then((loaded) => {
      setConfig(loaded);
      soundEngine.setCustomAudioUrl(loaded.customAudioUrl || '');
      soundEngine.setAnthemAudioUrl(loaded.anthemSlide.audioUrl || '');
    });
  }, []);

  // Automatically switch between Track 1 (Main BGM) and Track 2 (Vinyl Anthem) when entering/leaving Slide 6 (index 5)
  useEffect(() => {
    soundEngine.setAnthemSlideActive(currentSlide === 5);
  }, [currentSlide]);

  const unlockSecret = useCallback((secretId: string) => {
    setUnlockedSecrets((prev) => {
      if (prev.includes(secretId)) return prev;
      const next = [...prev, secretId];
      const meta = ALL_SECRETS.find((s) => s.id === secretId);
      if (meta) {
        setToastSecret(`🔓 Easter Egg Ditemukan: ${meta.title}!`);
        window.setTimeout(() => setToastSecret(null), 3400);
      }
      return next;
    });
  }, []);

  const triggerLoveBomb = useCallback(() => {
    soundEngine.playSecretUnlock();
    unlockSecret('love_jar');

    const now = Date.now();
    const batch = Array.from({ length: 14 }, (_, i) => ({
      id: now + i,
      left: 8 + Math.random() * 84,
    }));
    setFloatingHearts(batch);
    window.setTimeout(() => setFloatingHearts([]), 2800);

    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#FF2E93', '#CCFF00', '#FFD166'],
    });

    setSecretsInitialView('jar');
    setSecretsModalOpen(true);
  }, [unlockSecret]);

  const navigateToSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(SLIDE_THEMES.length - 1, nextIndex));
      if (clamped === currentSlide) return;
      const dir: 'forward' | 'backward' = clamped > currentSlide ? 'forward' : 'backward';
      setDirection(dir);
      setSlideProgress(0);
      soundEngine.setAnthemSlideActive(clamped === 5);
      if (currentSlide === 0 && clamped > 0) {
        soundEngine.startBgm();
      }
      soundEngine.playPop(dir === 'forward' ? 1.08 : 0.92);

      const docWithVT = document as Document & {
        startViewTransition?: (arg: { update: () => void; types?: string[] }) => {
          finished?: Promise<void>;
          ready?: Promise<void>;
        };
      };

      if (typeof docWithVT.startViewTransition === 'function') {
        try {
          const vt = docWithVT.startViewTransition({
            update: () => setCurrentSlide(clamped),
            types: [dir],
          });
          vt?.finished?.catch(() => {});
          vt?.ready?.catch(() => {});
          return;
        } catch {
          // Fallback cleanly
        }
      }
      setCurrentSlide(clamped);
    },
    [currentSlide]
  );

  // Story Auto-Advance Progress Timer (gives enough time on Slide 6 for all lyrics & custom Anthem MP3!)
  useEffect(() => {
    const baseDuration = SLIDE_THEMES[currentSlide]?.autoDurationMs || 0;
    const lyricSec = config.anthemSlide.lyricSpeedSeconds ?? 5.5;
    const lyricsTotalMs =
      lyricSec > 0
        ? config.anthemSlide.lyricsSnippet.length * lyricSec * 1000 + 3500
        : 28000;
    const duration =
      currentSlide === 5
        ? Math.max(config.anthemSlide.audioUrl ? 28000 : baseDuration, lyricsTotalMs)
        : baseDuration;
    if (duration <= 0 || isPaused || studioOpen || secretsModalOpen) {
      return;
    }

    const intervalMs = 60;
    const stepPct = (intervalMs / duration) * 100;

    const timer = window.setInterval(() => {
      setSlideProgress((prev) => {
        if (prev + stepPct >= 100) {
          if (currentSlide < SLIDE_THEMES.length - 1) {
            navigateToSlide(currentSlide + 1);
          }
          return 0;
        }
        return prev + stepPct;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [
    currentSlide,
    config.anthemSlide.audioUrl,
    config.anthemSlide.lyricSpeedSeconds,
    config.anthemSlide.lyricsSnippet.length,
    isPaused,
    studioOpen,
    secretsModalOpen,
    navigateToSlide,
  ]);

  // Global Keyboard Shortcuts: Left/Right arrows, Space to pause, Shift+E for Studio, typing "SAYANG" or "LOVE"
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (
        e.shiftKey &&
        e.key.toLowerCase() === 'e' &&
        !isInput &&
        (!EDIT_LOCKED || isEditUnlockedViaUrl())
      ) {
        e.preventDefault();
        setStudioTab(currentSlide === 10 ? 'bubbles' : 'photos');
        setStudioOpen((prev) => !prev);
        return;
      }

      if (isInput || studioOpen || secretsModalOpen) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateToSlide(currentSlide + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToSlide(currentSlide - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        keyBufferRef.current = (keyBufferRef.current + e.key.toUpperCase()).slice(-10);
        if (
          keyBufferRef.current.endsWith('SAYANG') ||
          keyBufferRef.current.endsWith('LOVE')
        ) {
          keyBufferRef.current = '';
          triggerLoveBomb();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentSlide, studioOpen, secretsModalOpen, navigateToSlide, triggerLoveBomb]);

  const handleStartWrapped = () => {
    soundEngine.startBgm();
    navigateToSlide(1);
  };

  const handleToggleMute = () => {
    const muted = soundEngine.toggleMute();
    setIsMuted(muted);
  };

  const handleHeartButtonTap = () => {
    const next = heartTapCount + 1;
    setHeartTapCount(next);
    soundEngine.playHeartbeat();
    if (next >= 3) {
      setHeartTapCount(0);
      triggerLoveBomb();
    }
  };

  const handleSecretLogoTap = () => {
    if (EDIT_LOCKED && !isEditUnlockedViaUrl()) return;
    const next = logoTapCount + 1;
    setLogoTapCount(next);
    if (next >= 5) {
      setLogoTapCount(0);
      setStudioTab(currentSlide === 10 ? 'bubbles' : 'photos');
      setStudioOpen(true);
    }
  };

  // Horizontal Swipe Gesture Handler (disabled on Slide 11 Bubble Arena so dragging bubbles never swipes away)
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (currentSlide === 10) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('canvas, input, textarea, select')) return;
    swipeStartRef.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!swipeStartRef.current.active) return;
    swipeStartRef.current.active = false;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;

    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
      if (dx < 0 && currentSlide < SLIDE_THEMES.length - 1) {
        navigateToSlide(currentSlide + 1);
      } else if (dx > 0 && currentSlide > 0) {
        navigateToSlide(currentSlide - 1);
      }
    }
  };

  const theme = SLIDE_THEMES[currentSlide] || SLIDE_THEMES[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden bg-[#07070b] px-0 sm:px-4 py-0 sm:py-5">
        {/* Desktop Ambient Aura Backdrop */}
        <div className="pointer-events-none fixed inset-0 hidden sm:block overflow-hidden">
          <div
            className="absolute -top-28 left-1/4 h-[460px] w-[460px] rounded-full opacity-25 blur-[130px] transition-colors duration-700"
            style={{ backgroundColor: theme.auraA }}
          />
          <div
            className="absolute -bottom-28 right-1/4 h-[460px] w-[460px] rounded-full opacity-20 blur-[130px] transition-colors duration-700"
            style={{ backgroundColor: theme.auraB }}
          />
        </div>

        {/* Floating Love Bomb Hearts Overlay */}
        <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
          {floatingHearts.map((h) => (
            <motion.div
              key={h.id}
              initial={{ y: '100vh', opacity: 1, scale: 0.7 }}
              animate={{ y: '-15vh', opacity: 0, scale: 1.4 }}
              transition={{ duration: 2.3, ease: 'easeOut' }}
              style={{ left: `${h.left}%` }}
              className="absolute text-3xl"
            >
              💖
            </motion.div>
          ))}
        </div>

        {/* Secret Unlocked Toast Pill */}
        <AnimatePresence>
          {toastSecret && (
            <motion.div
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              className="fixed top-16 max-w-[calc(100vw-1.5rem)] text-center z-50 rounded-full border border-[#CCFF00] bg-[#10140d]/95 px-4 py-2 text-xs font-extrabold text-[#CCFF00] shadow-[0_0_30px_rgba(204,255,0,0.35)] backdrop-blur-md"
            >
              {toastSecret}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Spotify Wrapped Story Container */}
        <main
          style={{ viewTransitionName: 'story-stage' }}
          className={`relative flex h-[100dvh] sm:h-[min(860px,92dvh)] w-full ${
            theme.isWide ? 'sm:max-w-[780px]' : 'sm:max-w-[430px]'
          } flex-col overflow-hidden sm:rounded-[36px] sm:border sm:border-white/15 bg-gradient-to-b ${
            theme.bgGradient
          } shadow-[0_25px_90px_rgba(0,0,0,0.85)] transition-[max-width,background-color] duration-500`}
        >
          {/* Subtle Dot Noise Texture */}
          <div className="bg-noise pointer-events-none absolute inset-0 opacity-45" />

          {/* Top Story Progress Bars + Controls (with iPhone notch safe-area padding) */}
          <header className="relative z-30 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-1">
            {/* 11-Segment Story Progress Bars */}
            <div className="flex gap-1" role="tablist" aria-label="Slide cerita Wrapped">
              {SLIDE_THEMES.map((s, idx) => {
                let fillWidth = '0%';
                if (idx < currentSlide) fillWidth = '100%';
                else if (idx === currentSlide) {
                  fillWidth = s.autoDurationMs > 0 ? `${slideProgress}%` : '100%';
                }
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === currentSlide}
                    aria-label={`Slide ${idx + 1}: ${s.label}`}
                    onClick={() => navigateToSlide(idx)}
                    className="group relative h-2 flex-1 py-0.5 cursor-pointer"
                  >
                    <div className="h-1 w-full overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-white transition-[width] duration-75"
                        style={{ width: fillWidth }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Utility Bar */}
            <div className="mt-2.5 flex items-center justify-between gap-1.5">
              {/* Brand Pill (5 taps opens Studio even in Gift Mode!) */}
              <button
                type="button"
                onClick={handleSecretLogoTap}
                className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 font-mono-tech text-[11px] font-extrabold tracking-wider text-white/90 backdrop-blur-md cursor-pointer"
              >
                <span className="h-2 w-2 rounded-full bg-[#1ED760]" />
                <span>WRAPPED &apos;{String(config.year).slice(-2)}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {/* Quick Shortcut Icon to Final Slide (#11 Bubble Gallery) */}
                {currentSlide !== 10 && (
                  <button
                    type="button"
                    onClick={() => navigateToSlide(10)}
                    title="Lompat ke Slide Terakhir: Galeri Bubble"
                    aria-label="Buka slide terakhir Galeri Bubble"
                    className="inline-flex items-center gap-1 rounded-full border border-[#00F0FF]/35 bg-black/35 px-2 py-1 text-[10px] font-bold text-[#00F0FF] backdrop-blur-md hover:bg-[#00F0FF]/15 cursor-pointer"
                  >
                    <BubblesSvgIcon className="h-3 w-3" />
                    <span>{config.bubbleGallery.photos.length}</span>
                  </button>
                )}

                {/* Hidden Easter Egg Love Bomb Heart Button (Tap 3x!) */}
                <button
                  type="button"
                  onClick={handleHeartButtonTap}
                  title="Ketuk 3x untuk kejutan Love Bomb!"
                  aria-label="Tombol hati kejutan"
                  className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/35 text-[#FF2E93] backdrop-blur-md transition-transform hover:scale-110 active:scale-90 cursor-pointer"
                >
                  <Heart className="h-3.5 w-3.5 fill-[#FF2E93]" />
                  {heartTapCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#CCFF00] text-[9px] font-extrabold text-black">
                      {heartTapCount}
                    </span>
                  )}
                </button>

                {/* Easter Egg Counter Pill */}
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop(1.1);
                    setSecretsInitialView('list');
                    setSecretsModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/35 px-2.5 py-1 text-[11px] font-bold text-[#FFD166] backdrop-blur-md hover:bg-white/15 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>{unlockedSecrets.length}/5</span>
                </button>

                {/* Accessible Pause/Play Auto-Advance Control */}
                {theme.autoDurationMs > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsPaused((p) => !p)}
                    aria-label={isPaused ? 'Putar otomatis cerita' : 'Jeda otomatis cerita'}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white/85 backdrop-blur-md hover:bg-white/15 cursor-pointer"
                  >
                    {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                  </button>
                )}

                {/* Mute / Unmute Audio */}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white/85 backdrop-blur-md hover:bg-white/15 cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#CCFF00]" />
                  )}
                </button>

                {/* Creator Studio Button (hidden only when Gift Mode / ?gift=1 is active) */}
                {!isGiftMode && (
                  <button
                    type="button"
                    onClick={() => {
                      if (currentSlide === 10) setStudioTab('bubbles');
                      else if (currentSlide === 4) setStudioTab('photos');
                      else if (currentSlide === 0 || currentSlide === 5) setStudioTab('profile');
                      else if (currentSlide === 8 || currentSlide === 7 || currentSlide === 9)
                        setStudioTab('letter');
                      else setStudioTab('stats');
                      setStudioOpen(true);
                    }}
                    title="Edit Foto & Semua Teks (Shift + E)"
                    className="inline-flex items-center gap-1 rounded-full border border-[#CCFF00]/50 bg-[#CCFF00]/15 px-2.5 py-1 text-[11px] font-extrabold text-[#CCFF00] backdrop-blur-md hover:bg-[#CCFF00]/25 cursor-pointer"
                  >
                    <Settings2 className="h-3 w-3" />
                    <span>Edit</span>
                  </button>
                )}
              </div>
            </div>
          </header>

          {/* Active Story Slide Content */}
          <div
            onPointerDown={handleStagePointerDown}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={() => {
              swipeStartRef.current.active = false;
            }}
            className={`custom-scroll relative z-20 flex-1 min-h-0 ${
              currentSlide === 10 ? 'overflow-hidden flex flex-col' : 'overflow-y-auto overflow-x-hidden'
            }`}
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentSlide}
                custom={direction}
                initial={{
                  opacity: 0,
                  x: direction === 'forward' ? 32 : -32,
                }}
                animate={{ opacity: 1, x: 0 }}
                exit={{
                  opacity: 0,
                  x: direction === 'forward' ? -32 : 32,
                }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className={
                  currentSlide === 10
                    ? 'h-full min-h-0 w-full flex flex-col'
                    : 'min-h-full w-full flex flex-col'
                }
              >
                {currentSlide === 0 && (
                  <IntroSlide
                    config={config}
                    onStartWrapped={handleStartWrapped}
                    onUnlockSecret={unlockSecret}
                    unlockedSecrets={unlockedSecrets}
                  />
                )}
                {currentSlide === 1 && <StatsSlide config={config} />}
                {currentSlide === 2 && <GenresSlide config={config} />}
                {currentSlide === 3 && <QuizSlide config={config} />}
                {currentSlide === 4 && (
                  <PhotosSlide
                    config={config}
                    onUnlockSecret={unlockSecret}
                    isGiftMode={isGiftMode}
                    onOpenStudioPhotos={() => {
                      setStudioTab('photos');
                      setStudioOpen(true);
                    }}
                  />
                )}
                {currentSlide === 5 && (
                  <AnthemSlide
                    config={config}
                    onUnlockSecret={unlockSecret}
                    unlockedSecrets={unlockedSecrets}
                  />
                )}
                {currentSlide === 6 && <AuraSlide config={config} />}
                {currentSlide === 7 && <ScratchSlide config={config} />}
                {currentSlide === 8 && (
                  <LetterSlide
                    config={config}
                    onUnlockSecret={unlockSecret}
                    unlockedSecrets={unlockedSecrets}
                  />
                )}
                {currentSlide === 9 && (
                  <FinaleSlide
                    config={config}
                    onNextToBubbles={() => navigateToSlide(10)}
                  />
                )}
                {currentSlide === 10 && (
                  <BubbleGalleryTab
                    config={config}
                    isGiftMode={isGiftMode}
                    onOpenStudioBubbles={() => {
                      setStudioTab('bubbles');
                      setStudioOpen(true);
                    }}
                    onUpdateBubblePhotos={async (nextPhotos) => {
                      const updated: CoupleWrappedConfig = {
                        ...config,
                        bubbleGallery: {
                          ...config.bubbleGallery,
                          photos: nextPhotos,
                        },
                      };
                      setConfig(updated);
                      await saveCustomConfig(updated);
                    }}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Story Navigation Footer (with iPhone home-indicator safe-area padding) */}
          {currentSlide > 0 && (
            <footer className="relative z-30 flex items-center justify-between border-t border-white/10 bg-black/30 px-4 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] backdrop-blur-md">
              <button
                type="button"
                onClick={() => navigateToSlide(currentSlide - 1)}
                className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Balik</span>
              </button>

              <span className="font-mono-tech text-[11px] font-bold text-white/50">
                {currentSlide + 1} / {SLIDE_THEMES.length} • {theme.label.toUpperCase()}
              </span>

              {currentSlide < SLIDE_THEMES.length - 1 ? (
                <button
                  type="button"
                  onClick={() => navigateToSlide(currentSlide + 1)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#CCFF00] px-3.5 py-1.5 text-xs font-extrabold text-black shadow-md hover:bg-[#d7ff33] cursor-pointer"
                >
                  <span>Lanjut</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => navigateToSlide(0)}
                    title="Ulangi dari awal"
                    aria-label="Ulangi Wrapped dari awal"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/80 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={triggerLoveBomb}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FF2E93] px-3 py-1.5 text-xs font-extrabold text-white shadow-md hover:bg-[#ff4da3] cursor-pointer"
                  >
                    <Heart className="h-3.5 w-3.5 fill-white" />
                    <span>Love Jar</span>
                  </button>
                </div>
              )}
            </footer>
          )}
        </main>

        {/* Desktop Helper Hint Bar below Phone Stage */}
        <div className="mt-3 hidden sm:flex items-center gap-4 text-xs text-white/50">
          <span>← → atau Swipe Geser Slide</span>
          <span>•</span>
          <span>Ketik <strong className="text-white/75">SAYANG</strong> untuk Easter Egg</span>
          {!isGiftMode && (
            <>
              <span>•</span>
              <span>Klik <strong className="text-[#CCFF00]">Edit</strong> (atau Shift + E) untuk Ubah Teks & Foto</span>
            </>
          )}
        </div>

        {/* Modals */}
        <SecretsVaultModal
          open={secretsModalOpen}
          onClose={() => setSecretsModalOpen(false)}
          unlockedSecrets={unlockedSecrets}
          config={config}
          onJumpToSlide={(idx) => navigateToSlide(idx)}
          initialView={secretsInitialView}
        />

        <CreatorStudioModal
          open={studioOpen}
          onClose={() => setStudioOpen(false)}
          config={config}
          initialTab={studioTab}
          isGiftMode={isGiftMode}
          onToggleGiftMode={(enabled) => {
            setGiftMode(enabled);
            setIsGiftModeState(enabled);
          }}
          onSaveConfig={async (next) => {
            setConfig(next);
            soundEngine.setCustomAudioUrl(next.customAudioUrl || '');
            soundEngine.setAnthemAudioUrl(next.anthemSlide.audioUrl || '');
            await saveCustomConfig(next);
          }}
          onResetDefault={async () => {
            const def = await resetSavedConfig();
            setConfig(def);
            soundEngine.setCustomAudioUrl(def.customAudioUrl || '');
            soundEngine.setAnthemAudioUrl(def.anthemSlide.audioUrl || '');
          }}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
