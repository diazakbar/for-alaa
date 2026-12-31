import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface QuizSlideProps {
  config: CoupleWrappedConfig;
}

export const QuizSlide: React.FC<QuizSlideProps> = ({ config }) => {
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);

  const handlePick = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (pickedIndex !== null) return;
    setPickedIndex(idx);

    if (idx === config.quizSlide.correctIndex) {
      soundEngine.playSecretUnlock();
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ['#CCFF00', '#FF2E93', '#00F0FF', '#FFB800'],
      });
    } else {
      soundEngine.playGenreChord(2);
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#FF2E93', '#FFB800'],
      });
    }
  };

  const isCorrect = pickedIndex === config.quizSlide.correctIndex;

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-3 px-5 py-4">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00F0FF] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-black uppercase">
          <HelpCircle className="h-3.5 w-3.5" />
          {config.quizSlide.kicker}
        </span>
        <h2 className="mt-3 font-display text-xl sm:text-2xl font-extrabold leading-snug text-white">
          {config.quizSlide.question}
        </h2>
      </div>

      <div className="my-auto flex flex-col gap-2.5 py-2">
        {config.quizSlide.options.map((option, idx) => {
          const isChosen = pickedIndex === idx;
          const isTrueAnswer = idx === config.quizSlide.correctIndex;

          let cardStyle = 'border-white/15 bg-white/[0.06] hover:border-white/35 hover:bg-white/10';
          if (pickedIndex !== null) {
            if (isTrueAnswer) {
              cardStyle = 'border-[#CCFF00] bg-[#CCFF00]/20 text-white shadow-[0_0_24px_rgba(204,255,0,0.22)]';
            } else if (isChosen) {
              cardStyle = 'border-[#FF2E93] bg-[#FF2E93]/20 text-white';
            } else {
              cardStyle = 'border-white/10 bg-white/[0.03] opacity-55';
            }
          }

          return (
            <motion.button
              key={idx}
              type="button"
              onClick={(e) => handlePick(idx, e)}
              initial={{ y: 15, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.08 * idx }}
              whileTap={pickedIndex === null ? { scale: 0.98 } : undefined}
              className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${cardStyle}`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/25 font-mono-tech text-xs font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-xs sm:text-sm font-semibold leading-snug">{option}</span>
              </div>
              {pickedIndex !== null && isTrueAnswer && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#CCFF00]" />
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="min-h-[88px] flex items-end">
        <AnimatePresence mode="wait">
          {pickedIndex === null ? (
            <motion.p
              key="waiting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full text-center text-xs text-white/60"
            >
              Pilih salah satu jawaban di atas buat lihat hasilnya!
            </motion.p>
          ) : (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className="w-full rounded-2xl border border-[#CCFF00]/40 bg-gradient-to-r from-[#CCFF00]/15 to-[#00F0FF]/15 p-3.5 backdrop-blur-md"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#CCFF00] uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isCorrect ? 'Jawaban Sempurna!' : 'Plot Twist Manis!'}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPickedIndex(null);
                  }}
                  className="text-[11px] text-white/65 underline hover:text-white cursor-pointer"
                >
                  Ulangi
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-white/95">
                {isCorrect ? config.quizSlide.correctMessage : config.quizSlide.wrongMessage}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
