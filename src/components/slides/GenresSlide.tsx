import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music2 } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface GenresSlideProps {
  config: CoupleWrappedConfig;
}

export const GenresSlide: React.FC<GenresSlideProps> = ({ config }) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const handleSelectGenre = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedIndex(idx);
    soundEngine.playGenreChord(idx);
  };

  const activeGenre = config.genresSlide.genres[selectedIndex] || config.genresSlide.genres[0];

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-3 px-5 py-4">
      {/* Header */}
      <div>
        <span className="inline-block rounded-full bg-[#FF2E93] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-white uppercase">
          {config.genresSlide.kicker}
        </span>
        <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white">
          {config.genresSlide.headline}
        </h2>
        <p className="mt-1 text-xs text-white/70">{config.genresSlide.subtitle}</p>
      </div>

      {/* Interactive Genre Bars */}
      <div className="my-auto flex flex-col gap-3 py-2">
        {config.genresSlide.genres.map((genre, idx) => {
          const isSelected = selectedIndex === idx;
          return (
            <motion.button
              key={genre.name}
              type="button"
              onClick={(e) => handleSelectGenre(idx, e)}
              initial={{ x: -24, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.08 * idx, duration: 0.45 }}
              whileTap={{ scale: 0.98 }}
              className={`relative overflow-hidden rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                isSelected
                  ? 'border-white/50 bg-white/14 shadow-lg'
                  : 'border-white/10 bg-white/5 hover:border-white/25'
              }`}
            >
              {/* Animated Progress Fill Background */}
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${genre.percentage}%` }}
                transition={{ delay: 0.15 + idx * 0.1, duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 opacity-25"
                style={{
                  background: `linear-gradient(90deg, ${genre.color} 0%, transparent 100%)`,
                }}
              />

              <div className="relative z-10 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono-tech text-sm font-extrabold text-black"
                    style={{ backgroundColor: genre.color }}
                  >
                    #{idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{genre.name}</p>
                    <span
                      className="inline-block text-[10px] font-bold tracking-wider uppercase"
                      style={{ color: genre.color }}
                    >
                      {genre.badge}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono-tech text-base font-extrabold text-white">
                    {genre.percentage}%
                  </span>
                  <Music2
                    className={`h-4 w-4 transition-transform ${
                      isSelected ? 'scale-125 text-[#CCFF00]' : 'text-white/40'
                    }`}
                  />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Selected Genre Detail & Mini Equalizer */}
      {activeGenre && (
        <AnimatePresence mode="wait">
          <motion.div
            key={activeGenre.name}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="rounded-2xl border border-white/15 bg-black/40 p-4 backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono-tech text-xs font-bold uppercase"
                style={{ color: activeGenre.color }}
              >
                ♪ NOW PLAYING VIBE #{selectedIndex + 1}
              </span>
              {/* Mini CSS Equalizer Bars */}
              <div className="flex items-end gap-1 h-4" aria-hidden="true">
                {[0.55, 1, 0.7, 0.9, 0.45].map((h, i) => (
                  <motion.span
                    key={i}
                    animate={{ scaleY: [h, 1.15 - h * 0.5, h] }}
                    transition={{ repeat: Infinity, duration: 0.65 + i * 0.12 }}
                    style={{ backgroundColor: activeGenre.color, originY: 1 }}
                    className="w-1 h-3.5 rounded-full inline-block"
                  />
                ))}
              </div>
            </div>
            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/90">
              {activeGenre.description}
            </p>
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};
