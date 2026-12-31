import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Gift, Sparkles, TicketCheck } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface ScratchSlideProps {
  config: CoupleWrappedConfig;
}

export const ScratchSlide: React.FC<ScratchSlideProps> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [claimedIds, setClaimedIds] = useState<string[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Shimmering Holographic Metallic Foil
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#D4AF37');
    grad.addColorStop(0.32, '#FFF3B0');
    grad.addColorStop(0.55, '#FF85C0');
    grad.addColorStop(0.78, '#A5F3FC');
    grad.addColorStop(1, '#F59E0B');

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal pattern
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let x = -h; x < w + h; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    // Center prompt pill
    ctx.fillStyle = 'rgba(12, 12, 20, 0.78)';
    ctx.beginPath();
    ctx.roundRect(w / 2 - 142, h / 2 - 24, 284, 48, 24);
    ctx.fill();

    ctx.fillStyle = '#CCFF00';
    ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('✨ GOSOK KARTU INI PAKAI JARI ✨', w / 2, h / 2);
  }, [isRevealed]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
  };

  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas || isRevealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparentPixels = 0;
    const totalSampled = data.length / (4 * 8);
    for (let i = 3; i < data.length; i += 32) {
      if (data[i] < 128) transparentPixels++;
    }

    if (transparentPixels / totalSampled >= 0.36) {
      setIsRevealed(true);
      soundEngine.playSecretUnlock();
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.45 },
        colors: ['#FFD166', '#CCFF00', '#FF2E93'],
      });
    }
  };

  const handleClaimCoupon = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (claimedIds.includes(id)) return;
    setClaimedIds((prev) => [...prev, id]);
    soundEngine.playPop(1.3);
    confetti({
      particleCount: 25,
      spread: 45,
      origin: { y: 0.75 },
    });
  };

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-2.5 px-5 py-4 select-none">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD166] px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-black uppercase">
          <Gift className="h-3.5 w-3.5" />
          {config.scratchSlide.kicker}
        </span>
        <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold leading-tight text-white">
          {config.scratchSlide.headline}
        </h2>
      </div>

      {/* Scratch-Off Card Area */}
      <div className="relative my-1 min-h-[132px] shrink-0 flex items-center justify-center overflow-hidden rounded-3xl border-2 border-[#FFD166]/60 bg-gradient-to-br from-[#2a1a08] via-[#1c1124] to-[#0f101a] p-4 shadow-[0_12px_40px_rgba(255,209,102,0.18)]">
        <div className="flex flex-col items-center text-center py-1">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFD166]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#FFD166]">
            <Sparkles className="h-3 w-3" /> HADIAH UTAMA TERBUKA
          </span>
          <h3 className="mt-1.5 font-display text-base sm:text-lg font-extrabold text-white">
            {config.scratchSlide.scratchPrizeTitle}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-white/80">
            {config.scratchSlide.scratchPrizeBody}
          </p>
        </div>

        {!isRevealed && (
          <canvas
            ref={canvasRef}
            width={420}
            height={165}
            style={{ touchAction: 'none' }}
            onPointerDown={(e) => {
              e.stopPropagation();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              e.stopPropagation();
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              isDrawingRef.current = false;
              checkScratchPercentage();
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
              checkScratchPercentage();
            }}
            className="absolute inset-0 h-full w-full cursor-pointer transition-opacity"
          />
        )}
      </div>

      {/* 3 Claimable Love Coupons */}
      <div className="flex flex-col gap-2 my-auto">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[11px] font-bold tracking-wider text-white/70 uppercase">
            BONUS KUPON CINTA (TAP UNTUK KLAIM!)
          </span>
          {!isRevealed && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsRevealed(true);
                soundEngine.playSecretUnlock();
              }}
              className="text-[11px] font-bold text-[#FFD166] underline cursor-pointer"
            >
              Buka Instan
            </button>
          )}
        </div>

        {config.scratchSlide.coupons.map((coupon) => {
          const isClaimed = claimedIds.includes(coupon.id);
          return (
            <motion.button
              key={coupon.id}
              type="button"
              onClick={(e) => handleClaimCoupon(coupon.id, e)}
              whileTap={{ scale: 0.98 }}
              className={`relative flex items-center justify-between gap-3 rounded-2xl border border-dashed p-3 text-left transition-all cursor-pointer ${
                isClaimed
                  ? 'border-[#CCFF00] bg-[#CCFF00]/15'
                  : 'border-white/25 bg-white/[0.06] hover:border-[#FFD166]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">
                  {coupon.emoji}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-bold text-white">{coupon.title}</p>
                  <p className="text-[11px] text-white/65 line-clamp-1">{coupon.subtitle}</p>
                </div>
              </div>

              <div className="shrink-0">
                {isClaimed ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#CCFF00] px-2.5 py-1 font-mono-tech text-[10px] font-extrabold text-black">
                    <TicketCheck className="h-3 w-3" /> DIKLAIM
                  </span>
                ) : (
                  <span className="rounded-full border border-[#FFD166]/60 px-2.5 py-1 text-[10px] font-bold text-[#FFD166]">
                    Klaim
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      <p className="text-center text-[11px] text-white/55">
        Screenshot kupon yang udah diklaim buat ditagih kapan aja! 📸
      </p>
    </div>
  );
};
