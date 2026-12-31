import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { downloadWrappedSummaryPoster } from '../../utils/shareCardRenderer';
import { soundEngine } from '../../utils/soundEngine';

interface FinaleSlideProps {
  config: CoupleWrappedConfig;
  onNextToBubbles?: () => void;
}

export const FinaleSlide: React.FC<FinaleSlideProps> = ({
  config,
  onNextToBubbles,
}) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPoster = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDownloading(true);
    soundEngine.playPop(1.15);
    try {
      await downloadWrappedSummaryPoster(config);
    } finally {
      setIsDownloading(false);
    }
  };

  const heroImg = config.photosSlide.memories[0]?.imageUrl;

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-center gap-3 px-5 py-3.5">
      {/* Official Spotify Wrapped Summary Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative my-auto shrink-0 overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-[#1b1228] via-[#10121c] to-[#0c1d18] p-4 sm:p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-[#CCFF00] px-3 py-1 font-mono-tech text-[10px] font-extrabold text-black">
            {config.finaleSlide.summaryTitle}
          </span>
          <span className="font-mono-tech text-[11px] font-bold text-white/65">
            {config.senderName} × {config.partnerName}
          </span>
        </div>

        {heroImg && (
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/15 aspect-[16/8.5] sm:aspect-[16/10] w-full bg-black/40">
            <img
              src={heroImg}
              alt=""
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="mt-4">
          <p className="text-[10px] font-bold tracking-wider text-[#FF2E93] uppercase">
            PERSONA KITA {config.year}
          </p>
          <h3 className="mt-0.5 font-display text-xl font-extrabold leading-tight text-white">
            {config.finaleSlide.topPersona}
          </h3>
        </div>

        {/* Top Vibes Mini List */}
        <div className="mt-3.5 space-y-1.5 border-t border-white/10 pt-3">
          {config.genresSlide.genres.slice(0, 3).map((g, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="font-mono-tech font-extrabold"
                  style={{ color: g.color || '#CCFF00' }}
                >
                  #{idx + 1}
                </span>
                <span className="truncate font-semibold text-white/90">{g.name}</span>
              </div>
              <span className="font-mono-tech text-[11px] font-bold text-white/55">
                {g.percentage}%
              </span>
            </div>
          ))}
        </div>

        <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
          <div>
            <p className="font-mono-tech text-sm font-extrabold text-white">
              {config.statsSlide.totalDaysTogetherThisYear}
            </p>
            <p className="text-[10px] text-white/55">Hari Bareng</p>
          </div>
          <div>
            <p className="font-mono-tech text-sm font-extrabold text-[#CCFF00] truncate px-1">
              {config.anthemSlide.songTitle}
            </p>
            <p className="text-[10px] text-white/55">Top Anthem</p>
          </div>
          <div>
            <p className="font-mono-tech text-sm font-extrabold text-[#00F0FF] truncate px-1">
              {config.auraSlide.auraTitle}
            </p>
            <p className="text-[10px] text-white/55">Aura Kita</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadPoster}
          disabled={isDownloading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#CCFF00] py-2.5 text-xs font-extrabold text-black transition-transform hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>{isDownloading ? 'Menyiapkan Gambar...' : 'Simpan Poster Wrapped (.PNG)'}</span>
        </button>
      </motion.div>

      {/* Cue to Swipe/Next to Final Bubble Gallery Slide */}
      {onNextToBubbles && (
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNextToBubbles();
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#00F0FF]/50 bg-[#00F0FF]/15 px-4 py-2 text-xs font-bold text-[#00F0FF] hover:bg-[#00F0FF]/25 cursor-pointer"
          >
            <span>Swipe ke Kejutan Terakhir: Galeri Bubble</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
