import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface PhotosSlideProps {
  config: CoupleWrappedConfig;
  onUnlockSecret: (id: string) => void;
  onOpenStudioPhotos?: () => void;
  isGiftMode?: boolean;
}

export const PhotosSlide: React.FC<PhotosSlideProps> = ({
  config,
  onUnlockSecret,
  onOpenStudioPhotos,
  isGiftMode = false,
}) => {
  const memories = config.photosSlide.memories;
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentMemory = memories[activeIndex] || memories[0];

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextFlip = !isFlipped;
    setIsFlipped(nextFlip);
    soundEngine.playPop(nextFlip ? 1.25 : 0.95);
    if (nextFlip) {
      onUnlockSecret('polaroid_back');
    }
  };

  const goPhoto = (dir: -1 | 1, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsFlipped(false);
    soundEngine.playPop(1.05);
    setActiveIndex((prev) => (prev + dir + memories.length) % memories.length);
  };

  if (!currentMemory) return null;

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-2.5 px-5 py-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="inline-block rounded-full bg-[#FFB800] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-black uppercase">
            {config.photosSlide.kicker}
          </span>
          <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight text-white">
            {config.photosSlide.headline}
          </h2>
        </div>

        {!isGiftMode && onOpenStudioPhotos && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenStudioPhotos();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-[#CCFF00] hover:bg-white/20 cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Upload Foto</span>
          </button>
        )}
      </div>

      {/* Center 3D Flippable Polaroid Frame */}
      <div className="my-auto flex flex-col items-center py-2">
        <div className="perspective-1000 relative w-full max-w-[286px]">
          <motion.div
            key={currentMemory.id}
            initial={{ opacity: 0, scale: 0.92, rotate: currentMemory.rotation * 1.5 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotate: isFlipped ? 0 : currentMemory.rotation,
            }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              onDoubleClick={handleFlip}
              className={`preserve-3d relative w-full transition-transform duration-500 ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT OF POLAROID */}
              <div className="backface-hidden rounded-2xl bg-[#FAF8F5] p-3 pb-4 text-neutral-900 shadow-[0_22px_50px_rgba(0,0,0,0.65)]">
                {/* Decorative Washi Tape */}
                <div
                  className="mx-auto -mt-5 mb-2 h-4 w-24 -rotate-2 rounded-sm opacity-85 shadow-sm"
                  style={{ backgroundColor: currentMemory.accentColor }}
                />

                <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-lg bg-neutral-900">
                  <img
                    src={currentMemory.imageUrl}
                    alt={currentMemory.title}
                    className="h-full w-full object-cover select-none"
                    draggable={false}
                  />
                  <div className="absolute top-2 left-2 rounded-full bg-black/65 px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-white backdrop-blur-sm">
                    {currentMemory.dateLabel}
                  </div>
                  <button
                    type="button"
                    onClick={handleFlip}
                    className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-bold text-[#CCFF00] backdrop-blur-md transition-transform hover:scale-105 cursor-pointer"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Balik Foto</span>
                  </button>
                </div>

                <div className="mt-3 px-1">
                  <p className="font-hand text-2xl font-bold leading-none text-neutral-900">
                    {currentMemory.title}
                  </p>
                  <p className="mt-1.5 text-xs leading-snug text-neutral-600">
                    {currentMemory.caption}
                  </p>
                </div>
              </div>

              {/* BACK OF POLAROID (SECRET HANDWRITTEN NOTE!) */}
              <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-2xl border-2 border-dashed border-amber-900/20 bg-[#F5EFE6] p-5 text-neutral-800 shadow-[0_22px_50px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between border-b border-neutral-300 pb-2">
                  <span className="font-mono-tech text-[10px] font-bold tracking-widest text-rose-600 uppercase">
                    🔓 CATATAN DI BALIK FOTO
                  </span>
                  <span className="text-base">💌</span>
                </div>

                <div className="my-auto py-3">
                  <p className="font-hand text-2xl leading-relaxed text-neutral-900">
                    “{currentMemory.secretBackNote}”
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-neutral-300 pt-2.5">
                  <span className="font-hand text-lg font-bold text-neutral-600">
                    — {config.senderName} ♥
                  </span>
                  <button
                    type="button"
                    onClick={handleFlip}
                    className="inline-flex items-center gap-1 rounded-full bg-neutral-900 px-3 py-1 text-[11px] font-bold text-white hover:bg-neutral-700 cursor-pointer"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span>Lihat Foto</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Filmstrip Controls */}
      <div className="flex flex-col items-center gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={(e) => goPhoto(-1, e)}
            aria-label="Foto sebelumnya"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {memories.map((m, idx) => (
              <button
                key={m.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(false);
                  setActiveIndex(idx);
                  soundEngine.playPop(1);
                }}
                aria-label={`Pilih foto ${idx + 1}`}
                className={`h-9 w-9 overflow-hidden rounded-lg border-2 transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'scale-110 border-[#CCFF00] shadow-md'
                    : 'border-white/20 opacity-55 hover:opacity-90'
                }`}
              >
                <img src={m.imageUrl} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={(e) => goPhoto(1, e)}
            aria-label="Foto berikutnya"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="text-center text-[11px] text-white/60">{config.photosSlide.hint}</p>
      </div>
    </div>
  );
};
