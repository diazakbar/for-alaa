import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Disc3, RotateCcw, Sparkles } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface AnthemSlideProps {
  config: CoupleWrappedConfig;
  onUnlockSecret: (id: string) => void;
  unlockedSecrets: string[];
}

export const AnthemSlide: React.FC<AnthemSlideProps> = ({
  config,
  onUnlockSecret,
  unlockedSecrets,
}) => {
  const [rotation, setRotation] = useState(0);
  const [isScratching, setIsScratching] = useState(false);
  const [scratchCount, setScratchCount] = useState(0);
  const [activeLyric, setActiveLyric] = useState(0);
  const lastAngleRef = useRef<number | null>(null);
  const discRef = useRef<HTMLDivElement>(null);

  // Gentle auto-rotation & karaoke lyric highlight
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number;
    const spin = () => {
      if (!isScratching && !prefersReduced) {
        setRotation((r) => (r + 0.55) % 360);
      }
      rafId = requestAnimationFrame(spin);
    };
    rafId = requestAnimationFrame(spin);

    const speedSec = config.anthemSlide.lyricSpeedSeconds ?? 5.5;
    let lyricTimer: number | null = null;
    if (speedSec > 0) {
      lyricTimer = window.setInterval(() => {
        setActiveLyric(
          (prev) => (prev + 1) % Math.max(1, config.anthemSlide.lyricsSnippet.length)
        );
      }, speedSec * 1000);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (lyricTimer !== null) clearInterval(lyricTimer);
    };
  }, [
    isScratching,
    config.anthemSlide.lyricsSnippet.length,
    config.anthemSlide.lyricSpeedSeconds,
  ]);

  const getPointerAngle = (clientX: number, clientY: number) => {
    if (!discRef.current) return 0;
    const rect = discRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setIsScratching(true);
    lastAngleRef.current = getPointerAngle(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isScratching || lastAngleRef.current === null) return;
    e.stopPropagation();
    const angle = getPointerAngle(e.clientX, e.clientY);
    let delta = angle - lastAngleRef.current;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    if (Math.abs(delta) > 8) {
      setRotation((r) => r + delta);
      lastAngleRef.current = angle;
      setScratchCount((prev) => {
        const next = prev + 1;
        if (next % 6 === 0) {
          soundEngine.playVinylScratch();
        }
        if (next >= 18) {
          onUnlockSecret('vinyl_bonus_track');
        }
        return next;
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    e.stopPropagation();
    setIsScratching(false);
    lastAngleRef.current = null;
  };

  const bonusUnlocked = scratchCount >= 18;
  const coverArt = config.photosSlide.memories[0]?.imageUrl;

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-2.5 px-5 py-4 select-none">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1ED760] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-black uppercase">
            <Disc3 className="h-3.5 w-3.5" />
            {config.anthemSlide.kicker}
          </span>
          <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white">
            {config.anthemSlide.songTitle}
          </h2>
          <p className="text-xs font-semibold text-[#1ED760]">{config.anthemSlide.artistName}</p>
        </div>

        {config.anthemSlide.audioUrl && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveLyric(0);
              soundEngine.restartAnthemTrack();
            }}
            title="Ulangi lagu piringan hitam dari awal"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#1ED760]/40 bg-[#1ED760]/15 px-2.5 py-1 text-[10px] font-bold text-[#1ED760] hover:bg-[#1ED760]/25 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Ulang Lagu</span>
          </button>
        )}
      </div>

      {/* Interactive Vinyl Turntable */}
      <div className="relative my-auto flex flex-col items-center justify-center py-2">
        <div className="relative flex items-center justify-center">
          {/* Outer Glow */}
          <div className="pointer-events-none absolute h-56 w-56 rounded-full bg-[#1ED760]/20 blur-2xl" />

          {/* Vinyl Disc */}
          <div
            ref={discRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ transform: `rotate(${rotation}deg)`, touchAction: 'none' }}
            className="relative flex h-52 w-52 items-center justify-center rounded-full border-4 border-white/15 bg-[radial-gradient(circle,#22232c_0%,#0d0d12_38%,#1b1c24_40%,#09090d_58%,#1d1e27_60%,#0a0a0e_100%)] shadow-[0_18px_45px_rgba(0,0,0,0.75)] cursor-grab active:cursor-grabbing"
          >
            {/* Vinyl Sheen */}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_45deg,transparent_0deg,rgba(255,255,255,0.12)_40deg,transparent_85deg,transparent_180deg,rgba(255,255,255,0.12)_220deg,transparent_265deg)]" />

            {/* Center Album Label */}
            <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-[#1ED760] shadow-inner">
              {coverArt ? (
                <img src={coverArt} alt="" className="h-full w-full object-cover" draggable={false} />
              ) : (
                <div className="h-full w-full bg-gradient-to-br from-[#1ED760] to-emerald-900" />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="h-3.5 w-3.5 rounded-full border border-white/50 bg-[#09090d]" />
              </div>
            </div>
          </div>

          {/* Tonearm Needle */}
          <div className="pointer-events-none absolute -top-2 -right-3 h-28 w-10 origin-top-right rotate-18">
            <div className="ml-auto h-5 w-5 rounded-full border-2 border-white/30 bg-neutral-700" />
            <div className="mx-auto h-20 w-1 bg-gradient-to-b from-neutral-300 to-neutral-500 rounded-full" />
            <div className="mx-auto -mt-1 h-3 w-2.5 rounded-xs bg-[#1ED760]" />
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-white/60">
          {bonusUnlocked
            ? '✨ DJ Bonus Track sudah terbuka!'
            : `💡 Geser & putar piringan hitam pakai jarimu! (${Math.min(100, Math.round((scratchCount / 18) * 100))}%)`}
        </p>
      </div>

      {/* Karaoke Lyrics or Secret Bonus Track */}
      <div className="flex flex-col gap-2">
        <div className="rounded-2xl border border-white/12 bg-black/45 p-3.5 backdrop-blur-md">
          {config.anthemSlide.lyricsSnippet.map((line, idx) => (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveLyric(idx);
                soundEngine.playPop(1 + idx * 0.08);
              }}
              className={`block w-full text-left py-0.5 text-xs sm:text-sm transition-all cursor-pointer ${
                idx === activeLyric
                  ? 'font-bold text-[#1ED760] scale-[1.01]'
                  : 'font-medium text-white/45 hover:text-white/75'
              }`}
            >
              {line}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {bonusUnlocked && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl border border-[#1ED760]/50 bg-[#1ED760]/15 p-3 text-left"
            >
              <p className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1ED760]">
                <Sparkles className="h-3.5 w-3.5" />
                {config.anthemSlide.secretBonusTrackTitle}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/90">
                {config.anthemSlide.secretBonusTrackMessage}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
