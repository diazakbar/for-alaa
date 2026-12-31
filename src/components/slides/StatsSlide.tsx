import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface StatsSlideProps {
  config: CoupleWrappedConfig;
}

const AnimatedNumber: React.FC<{ target: number; suffix?: string }> = ({
  target,
  suffix = '',
}) => {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let raf: number;
    let start: number | null = null;
    const duration = 1100;

    const tick = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(Math.round(eased * target));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span>
      {current.toLocaleString('id-ID')}
      {suffix}
    </span>
  );
};

export const StatsSlide: React.FC<StatsSlideProps> = ({ config }) => {
  const [activeCardId, setActiveCardId] = useState<string | null>(null);

  const handleToggleCard = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playPop(activeCardId === id ? 0.9 : 1.2);
    setActiveCardId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-2.5 px-5 py-4">
      {/* Header */}
      <div>
        <span className="inline-block rounded-full bg-[#CCFF00] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-black uppercase">
          {config.statsSlide.kicker}
        </span>
        <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white">
          {config.statsSlide.headline}
        </h2>
      </div>

      {/* Hero Big Counter */}
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="my-1.5 shrink-0 relative overflow-hidden rounded-3xl border border-[#CCFF00]/40 bg-gradient-to-br from-[#CCFF00]/20 via-[#122416] to-[#0b0d14] p-4 sm:p-5"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="font-mono-tech text-xs font-bold tracking-wider text-[#CCFF00] uppercase">
              TOTAL HARI BERSAMA TAHUN INI
            </p>
            <div className="mt-1 font-mono-tech text-5xl sm:text-6xl font-extrabold tracking-tight text-white">
              <AnimatedNumber target={config.statsSlide.totalDaysTogetherThisYear} />
              <span className="ml-2 text-lg font-bold text-[#CCFF00]">HARI</span>
            </div>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CCFF00] text-2xl text-black shadow-lg">
            🗓️
          </div>
        </div>
        <p className="mt-2 text-xs text-white/75">
          Setara dengan {(config.statsSlide.totalDaysTogetherThisYear * 24).toLocaleString('id-ID')} jam cerita & tumbuh bareng {config.partnerNickname}!
        </p>
      </motion.div>

      {/* 2x2 Interactive Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5 my-auto">
        {config.statsSlide.stats.map((item, idx) => {
          const isFlipped = activeCardId === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={(e) => handleToggleCard(item.id, e)}
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 + idx * 0.08 }}
              whileTap={{ scale: 0.96 }}
              className={`group relative flex min-h-[132px] flex-col justify-between rounded-2xl border p-3.5 text-left transition-colors cursor-pointer ${
                isFlipped
                  ? 'border-[#FF2E93] bg-gradient-to-br from-[#FF2E93]/25 to-[#261029]'
                  : 'border-white/12 bg-white/[0.06] hover:border-white/30 hover:bg-white/[0.1]'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span className="text-xl">{item.emoji}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/70">
                  {isFlipped ? 'Fakta Asli' : 'Tap aku'}
                </span>
              </div>

              <AnimatePresence mode="wait">
                {!isFlipped ? (
                  <motion.div
                    key="front"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-2"
                  >
                    <div className="font-mono-tech text-xl sm:text-2xl font-extrabold text-white">
                      <AnimatedNumber target={item.value} suffix={item.suffix} />
                    </div>
                    <p className="mt-0.5 text-xs font-bold text-white/90 leading-snug">
                      {item.label}
                    </p>
                    <p className="mt-1 text-[10px] leading-tight text-white/55 line-clamp-2">
                      {item.subtext}
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="back"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="mt-2"
                  >
                    <p className="text-xs font-semibold leading-relaxed text-white">
                      “{item.tapReveal}”
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-white/60">
        <Sparkles className="h-3.5 w-3.5 text-[#CCFF00]" />
        <span>Ketuk tiap kotak statistik buat buka komentar rahasianya!</span>
      </div>
    </div>
  );
};
