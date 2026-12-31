import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Volume2 } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface IntroSlideProps {
  config: CoupleWrappedConfig;
  onStartWrapped: () => void;
  onUnlockSecret: (id: string) => void;
  unlockedSecrets: string[];
}

export const IntroSlide: React.FC<IntroSlideProps> = ({
  config,
  onStartWrapped,
  onUnlockSecret,
  unlockedSecrets,
}) => {
  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [badgeTaps, setBadgeTaps] = useState(0);
  const [showBtsCard, setShowBtsCard] = useState(false);
  const rafRef = useRef<number | null>(null);
  const lastBeatRef = useRef<number>(0);

  useEffect(() => {
    if (!isHolding) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setHoldProgress((prev) => (prev >= 100 ? 100 : 0));
      return;
    }

    let startTs: number | null = null;
    const duration = 1050; // ms

    const step = (ts: number) => {
      if (startTs === null) startTs = ts;
      const elapsed = ts - startTs;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setHoldProgress(pct);

      if (ts - lastBeatRef.current > 360) {
        lastBeatRef.current = ts;
        soundEngine.playHeartbeat();
      }

      if (pct >= 100) {
        setIsHolding(false);
        soundEngine.playSecretUnlock();
        onStartWrapped();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isHolding, onStartWrapped]);

  const handleYearBadgeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = badgeTaps + 1;
    setBadgeTaps(next);
    soundEngine.playPop(1 + next * 0.14);
    if (next >= 3) {
      setShowBtsCard(true);
      onUnlockSecret('intro_bts');
    }
  };

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (holdProgress / 100) * circumference;

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col items-center justify-between gap-3 px-6 py-4 text-center select-none">
      {/* Decorative Kinetic Geometric Ribbons */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute -top-20 -left-20 h-72 w-72 rounded-full bg-[#FF2E93]/30 blur-3xl" />
        <div className="animate-pulse-glow absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-[#CCFF00]/25 blur-3xl" />
        <svg
          className="absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 400 700"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-60 120 C 120 40, 260 260, 460 150"
            stroke="#CCFF00"
            strokeWidth="2.5"
            strokeDasharray="8 8"
          />
          <path
            d="M-50 560 C 140 450, 250 670, 460 510"
            stroke="#FF2E93"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Top Interactive 2026 Badge (Easter Egg #1 Trigger!) */}
      <div className="relative z-10 flex flex-col items-center gap-2 pt-2">
        <motion.button
          type="button"
          onClick={handleYearBadgeClick}
          whileTap={{ scale: 0.92, rotate: -6 }}
          whileHover={{ scale: 1.04 }}
          title="Ketuk 3x untuk kejutan tersembunyi..."
          className="group inline-flex items-center gap-2 rounded-full border border-[#CCFF00]/50 bg-[#CCFF00]/15 px-4 py-1.5 text-xs font-bold tracking-widest text-[#CCFF00] uppercase backdrop-blur-md transition-colors hover:bg-[#CCFF00]/25 cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
          <span>{config.intro.badge}</span>
          {badgeTaps > 0 && badgeTaps < 3 && (
            <span className="ml-1 rounded-full bg-[#CCFF00] px-1.5 py-0.2 text-[10px] text-black">
              {3 - badgeTaps}x lagi!
            </span>
          )}
        </motion.button>

        <p className="font-mono-tech text-xs tracking-wider text-white/60 uppercase">
          {config.intro.toLine || 'TO ALAAAA'}
        </p>
      </div>

      {/* Center Kinetic Headline */}
      <div className="relative z-10 my-auto flex flex-col items-center max-w-sm">
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mb-4 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-4 py-2 backdrop-blur-md"
        >
          <span className="font-mono-tech text-3xl font-extrabold tracking-tight text-white">
            {config.year}
          </span>
          <span className="h-6 w-[1.5px] bg-white/20" />
          <span className="text-left text-[11px] leading-tight font-semibold text-white/80">
            {config.relationshipTagline}
          </span>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.55 }}
          className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.12] tracking-tight text-white"
        >
          {config.intro.headline}
        </motion.h1>

        <motion.p
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.22, duration: 0.55 }}
          className="mt-3.5 text-sm leading-relaxed text-white/75"
        >
          {config.intro.subheadline}
        </motion.p>

        {/* Secret Behind The Scenes Card ONLY when badge is tapped 3x */}
        <AnimatePresence>
          {showBtsCard && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="mt-4 rounded-2xl border border-[#FF2E93]/50 bg-gradient-to-br from-[#FF2E93]/20 to-purple-900/30 p-3.5 text-left backdrop-blur-md"
            >
              <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-[#FF90C8] uppercase">
                <span>🔓 Easter Egg #1: Behind The Scenes</span>
                <button
                  type="button"
                  onClick={() => setShowBtsCard(false)}
                  className="text-white/60 hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-white/90">
                {config.intro.behindTheScenesNote}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Interactive Heartbeat Scanner */}
      <div className="relative z-10 flex flex-col items-center gap-2.5 pb-1">
        <div className="relative flex items-center justify-center">
          {isHolding && (
            <motion.div
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 0.8 }}
              className="pointer-events-none absolute h-24 w-24 rounded-full bg-[#FF2E93]/50"
            />
          )}

          <svg className="h-28 w-28 -rotate-90" viewBox="0 0 112 112">
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="5"
              fill="transparent"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              stroke="#CCFF00"
              strokeWidth="5.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              fill="transparent"
              className="transition-all duration-75"
            />
          </svg>

          <button
            type="button"
            aria-label="Tahan tombol hati untuk membuka Wrapped kita"
            onPointerDown={(e) => {
              e.stopPropagation();
              setIsHolding(true);
            }}
            onPointerUp={() => setIsHolding(false)}
            onPointerLeave={() => setIsHolding(false)}
            onPointerCancel={() => setIsHolding(false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsHolding(true);
              }
            }}
            onKeyUp={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                setIsHolding(false);
              }
            }}
            className={`absolute flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-[#FF2E93] to-[#FF6B4A] text-white shadow-[0_0_35px_rgba(255,46,147,0.55)] transition-transform cursor-pointer ${
              isHolding ? 'scale-95' : 'hover:scale-105'
            }`}
          >
            <Heart className={`h-9 w-9 fill-white ${isHolding ? 'animate-ping' : ''}`} />
          </button>
        </div>

        <p className="text-xs font-semibold text-white/85">
          {isHolding
            ? `Sinkronisasi hati... ${Math.round(holdProgress)}%`
            : config.intro.holdInstruction}
        </p>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-[11px] text-white/55">
            <Volume2 className="h-3.5 w-3.5 text-[#CCFF00]" /> Nyalakan suara untuk musik
          </span>
          <span className="text-white/25">•</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              soundEngine.playSecretUnlock();
              onStartWrapped();
            }}
            className="text-[11px] font-bold text-[#CCFF00] underline underline-offset-2 hover:text-white cursor-pointer"
          >
            Langsung Buka →
          </button>
        </div>
      </div>
    </div>
  );
};
