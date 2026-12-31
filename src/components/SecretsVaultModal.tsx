import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Heart, Lock, Shuffle, Sparkles } from 'lucide-react';
import { NativeModal } from './NativeModal';
import { CoupleWrappedConfig } from '../data/coupleConfig';
import { soundEngine } from '../utils/soundEngine';

export interface SecretMeta {
  id: string;
  title: string;
  hint: string;
  slideIndex: number;
}

export const ALL_SECRETS: SecretMeta[] = [
  {
    id: 'intro_bts',
    title: 'Behind The Scenes Rahasia',
    hint: 'Ketuk badge "OUR WRAPPED" paling atas di slide pembuka sebanyak 3 kali.',
    slideIndex: 0,
  },
  {
    id: 'polaroid_back',
    title: 'Tulisan Tangan di Balik Foto',
    hint: 'Double-click atau tekan "Balik Foto" di slide Galeri Polaroid.',
    slideIndex: 4,
  },
  {
    id: 'vinyl_bonus_track',
    title: 'DJ Unreleased Bonus Track',
    hint: 'Geser & putar piringan hitam pakai jarimu di slide Top Anthem.',
    slideIndex: 5,
  },
  {
    id: 'letter_time_capsule',
    title: 'Kapsul Waktu 2027',
    hint: 'Ketuk semua kata yang bercahaya di dalam Surat Terima Kasih.',
    slideIndex: 8,
  },
  {
    id: 'love_jar',
    title: 'Love Bomb & Toples Alasan Sayang',
    hint: 'Ketik kata "SAYANG" / "LOVE" di keyboard, atau ketuk ikon Hati di pojok atas 3 kali!',
    slideIndex: -1,
  },
];

interface SecretsVaultModalProps {
  open: boolean;
  onClose: () => void;
  unlockedSecrets: string[];
  config: CoupleWrappedConfig;
  onJumpToSlide: (slideIndex: number) => void;
  initialView?: 'list' | 'jar';
}

export const SecretsVaultModal: React.FC<SecretsVaultModalProps> = ({
  open,
  onClose,
  unlockedSecrets,
  config,
  onJumpToSlide,
  initialView = 'list',
}) => {
  const [activeTab, setActiveTab] = useState<'list' | 'jar'>(initialView);
  const [reasonIdx, setReasonIdx] = useState(0);

  React.useEffect(() => {
    if (open) {
      setActiveTab(initialView);
    }
  }, [open, initialView]);

  const reasons = config.loveReasons.length > 0 ? config.loveReasons : ['Karena kamu selalu jadi rumah paling nyaman.'];

  const handleNextReason = () => {
    soundEngine.playPop(1.2);
    setReasonIdx((prev) => (prev + 1) % reasons.length);
  };

  return (
    <NativeModal
      open={open}
      onClose={onClose}
      title="🔮 Ruang Rahasia & Easter Eggs"
      subtitle={`Kamu sudah menemukan ${unlockedSecrets.length} dari ${ALL_SECRETS.length} fitur tersembunyi!`}
      accentColor="#FF2E93"
    >
      {/* Switch Tabs */}
      <div className="mb-4 flex gap-2 rounded-2xl bg-white/5 p-1">
        <button
          type="button"
          onClick={() => setActiveTab('list')}
          className={`flex-1 rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'list' ? 'bg-[#CCFF00] text-black' : 'text-white/70 hover:text-white'
          }`}
        >
          Daftar 5 Rahasia ({unlockedSecrets.length}/5)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('jar')}
          className={`flex-1 rounded-xl py-2 text-xs font-bold transition-colors cursor-pointer ${
            activeTab === 'jar' ? 'bg-[#FF2E93] text-white' : 'text-white/70 hover:text-white'
          }`}
        >
          💌 Toples Alasan Sayang
        </button>
      </div>

      {activeTab === 'list' ? (
        <div className="space-y-2.5">
          {ALL_SECRETS.map((sec) => {
            const isFound = unlockedSecrets.includes(sec.id);
            return (
              <div
                key={sec.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 ${
                  isFound
                    ? 'border-[#CCFF00]/45 bg-[#CCFF00]/10'
                    : 'border-white/10 bg-white/[0.04]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">
                    {isFound ? (
                      <CheckCircle2 className="h-5 w-5 text-[#CCFF00]" />
                    ) : (
                      <Lock className="h-5 w-5 text-white/40" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-white">
                      {isFound ? sec.title : '??? (Rahasia Terkunci)'}
                    </p>
                    <p className="mt-0.5 text-xs text-white/70">
                      <span className="font-semibold text-[#FFD166]">Clue:</span> {sec.hint}
                    </p>
                  </div>
                </div>

                {sec.slideIndex >= 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onJumpToSlide(sec.slideIndex);
                      onClose();
                    }}
                    className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-white/20 cursor-pointer"
                  >
                    Ke Slide →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-[#FF2E93]/40 bg-gradient-to-b from-[#FF2E93]/15 to-purple-950/30 p-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF2E93] text-white shadow-lg">
            <Heart className="h-6 w-6 fill-white" />
          </div>
          <p className="mt-2 font-mono-tech text-[11px] font-bold tracking-wider text-[#FF90C8] uppercase">
            ALASAN #{reasonIdx + 1} DARI {reasons.length} KENAPA AKU BERSYUKUR PUNYA KAMU
          </p>

          <AnimatePresence mode="wait">
            <motion.p
              key={reasonIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="my-5 font-display text-lg sm:text-xl font-extrabold leading-snug text-white"
            >
              “{reasons[reasonIdx]}”
            </motion.p>
          </AnimatePresence>

          <button
            type="button"
            onClick={handleNextReason}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#CCFF00] px-5 py-2.5 text-xs font-extrabold text-black transition-transform hover:scale-105 cursor-pointer"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Ambil Kertas Alasan Lainnya</span>
          </button>

          <p className="mt-3 inline-flex items-center gap-1 text-[11px] text-white/60">
            <Sparkles className="h-3 w-3 text-[#CCFF00]" />
            Ketik &ldquo;SAYANG&rdquo; kapan aja di keyboard buat hujan hati!
          </p>
        </div>
      )}
    </NativeModal>
  );
};
