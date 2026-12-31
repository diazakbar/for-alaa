import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LockOpen, Mail, Sparkles } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface LetterSlideProps {
  config: CoupleWrappedConfig;
  onUnlockSecret: (id: string) => void;
  unlockedSecrets: string[];
}

export const LetterSlide: React.FC<LetterSlideProps> = ({
  config,
  onUnlockSecret,
  unlockedSecrets,
}) => {
  const [clickedWords, setClickedWords] = useState<string[]>([]);
  const [showCapsule, setShowCapsule] = useState(false);

  // Extract all [[glowing]] tokens across paragraphs
  const allSecretTokens = useMemo(() => {
    const tokens: string[] = [];
    const regex = /\[\[([^\]]+)\]\]/g;
    config.letterSlide.paragraphs.forEach((p, pIdx) => {
      let match: RegExpExecArray | null;
      while ((match = regex.exec(p)) !== null) {
        tokens.push(`${pIdx}-${match[1]}`);
      }
    });
    return tokens;
  }, [config.letterSlide.paragraphs]);

  const handleWordClick = (tokenKey: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!clickedWords.includes(tokenKey)) {
      const next = [...clickedWords, tokenKey];
      setClickedWords(next);
      soundEngine.playPop(1.1 + next.length * 0.15);

      if (allSecretTokens.length > 0 && next.length >= allSecretTokens.length) {
        soundEngine.playSecretUnlock();
        onUnlockSecret('letter_time_capsule');
        setShowCapsule(true);
      }
    } else {
      soundEngine.playPop(1.1);
      if (unlockedSecrets.includes('letter_time_capsule')) {
        setShowCapsule(true);
      }
    }
  };

  const renderParagraphWithSecretWords = (paragraph: string, pIdx: number) => {
    const parts = paragraph.split(/(\[\[[^\]]+\]\])/g);
    return parts.map((part, idx) => {
      const match = part.match(/^\[\[([^\]]+)\]\]$/);
      if (!match) {
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      }
      const word = match[1];
      const tokenKey = `${pIdx}-${word}`;
      const isFound = clickedWords.includes(tokenKey);

      return (
        <button
          key={idx}
          type="button"
          onClick={(e) => handleWordClick(tokenKey, e)}
          className={`mx-0.5 inline-flex items-center rounded-md px-1.5 py-0.5 font-bold transition-all cursor-pointer ${
            isFound
              ? 'bg-[#CCFF00] text-black shadow-[0_0_14px_rgba(204,255,0,0.65)]'
              : 'border-b border-dashed border-[#FFD166] bg-[#FFD166]/15 text-[#FFD166] hover:bg-[#FFD166]/30'
          }`}
        >
          {word}
        </button>
      );
    });
  };

  const capsuleUnlocked = unlockedSecrets.includes('letter_time_capsule');

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-2.5 px-5 py-4">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF2E93] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-white uppercase">
          <Mail className="h-3.5 w-3.5" />
          {config.letterSlide.kicker}
        </span>
        <h2 className="mt-2.5 font-display text-2xl font-extrabold leading-tight text-white">
          {config.letterSlide.headline}
        </h2>
      </div>

      {/* Main Letter Card */}
      <div className="my-2 rounded-3xl border border-white/15 bg-gradient-to-b from-white/[0.09] to-white/[0.03] p-5 backdrop-blur-md">
        <div className="space-y-3 text-xs sm:text-[13.5px] leading-relaxed text-white/90">
          {config.letterSlide.paragraphs.map((para, idx) => (
            <motion.p
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 * idx }}
            >
              {renderParagraphWithSecretWords(para, idx)}
            </motion.p>
          ))}
        </div>

        <div className="mt-4 border-t border-white/10 pt-3 flex items-center justify-between">
          <div>
            <p className="font-hand text-2xl font-bold text-[#CCFF00]">
              {config.senderName} ♥
            </p>
          </div>

          {allSecretTokens.length > 0 && (
            <div className="text-right">
              {capsuleUnlocked ? (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCapsule((s) => !s);
                  }}
                  className="inline-flex items-center gap-1 rounded-full bg-[#CCFF00] px-3 py-1 text-[11px] font-extrabold text-black cursor-pointer"
                >
                  <LockOpen className="h-3 w-3" />
                  <span>{showCapsule ? 'Tutup Kapsul' : 'Buka Kapsul 2027'}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FFD166]/40 bg-[#FFD166]/10 px-2.5 py-1 text-[10px] font-semibold text-[#FFD166]">
                  <Sparkles className="h-3 w-3" />
                  Kata bercahaya: {clickedWords.length}/{allSecretTokens.length}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Secret 2027 Time Capsule Reveal */}
        <AnimatePresence>
          {showCapsule && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-3 overflow-hidden rounded-2xl border border-[#CCFF00]/50 bg-[#0b1911]/90 p-3.5"
            >
              <p className="text-xs font-extrabold text-[#CCFF00]">
                {config.letterSlide.secretTimeCapsuleTitle}
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-white/90">
                {config.letterSlide.secretTimeCapsuleWishes.map((w, i) => (
                  <li key={i} className="leading-snug">
                    {w}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-center text-[11px] text-white/55">
        Psst... ada kata yang bercahaya di dalam surat, coba ketuk semuanya! ✨
      </p>
    </div>
  );
};
