import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { CoupleWrappedConfig } from '../../data/coupleConfig';
import { soundEngine } from '../../utils/soundEngine';

interface AuraSlideProps {
  config: CoupleWrappedConfig;
}

export const AuraSlide: React.FC<AuraSlideProps> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0.5, y: 0.5 });
  const [pulseLabel, setPulseLabel] = useState<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number;
    let t = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Dark base
      ctx.fillStyle = '#0c0918';
      ctx.fillRect(0, 0, w, h);

      const colors = config.auraSlide.auraColors;
      const px = pointerRef.current.x * w;
      const py = pointerRef.current.y * h;

      const orbs = [
        {
          x: w * 0.35 + Math.cos(t * 0.018) * 48 + (px - w * 0.5) * 0.35,
          y: h * 0.38 + Math.sin(t * 0.021) * 42 + (py - h * 0.5) * 0.35,
          r: w * 0.58,
          color: colors[0] || '#FF2E93',
        },
        {
          x: w * 0.65 + Math.sin(t * 0.015) * 52 - (px - w * 0.5) * 0.25,
          y: h * 0.55 + Math.cos(t * 0.019) * 45 - (py - h * 0.5) * 0.25,
          r: w * 0.54,
          color: colors[1] || '#FFB800',
        },
        {
          x: px,
          y: py,
          r: w * 0.52,
          color: colors[2] || '#00F0FF',
        },
      ];

      ctx.globalCompositeOperation = 'screen';
      orbs.forEach((orb) => {
        const grad = ctx.createRadialGradient(orb.x, orb.y, 6, orb.x, orb.y, orb.r);
        grad.addColorStop(0, `${orb.color}ee`);
        grad.addColorStop(0.5, `${orb.color}66`);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalCompositeOperation = 'source-over';

      if (!prefersReduced) {
        t += 1;
        rafId = requestAnimationFrame(render);
      }
    };

    render();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [config.auraSlide.auraColors]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    pointerRef.current = {
      x: Math.max(0.1, Math.min(0.9, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0.1, Math.min(0.9, (e.clientY - rect.top) / rect.height)),
    };
  };

  return (
    <div className="relative flex min-h-full flex-1 w-full flex-col justify-between gap-3 px-5 py-4">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono-tech text-[11px] font-bold tracking-wider text-[#00F0FF] uppercase backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" />
          {config.auraSlide.kicker}
        </span>
        <h2 className="mt-2.5 font-display text-2xl sm:text-3xl font-extrabold leading-tight text-white">
          {config.auraSlide.auraTitle}
        </h2>
      </div>

      {/* Interactive Aura Sphere */}
      <div className="my-auto flex flex-col items-center py-2">
        <div
          onPointerMove={handlePointerMove}
          onPointerDown={(e) => {
            handlePointerMove(e);
            soundEngine.playGenreChord(pulseLabel);
            setPulseLabel((p) => (p + 1) % 3);
          }}
          style={{ touchAction: 'none' }}
          className="relative h-60 w-60 overflow-hidden rounded-full border-2 border-white/25 shadow-[0_0_60px_rgba(255,46,147,0.35)] cursor-crosshair"
        >
          <canvas ref={canvasRef} width={320} height={320} className="h-full w-full" />
          <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/30" />
          <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center">
            <span className="rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold tracking-wider text-white/90 backdrop-blur-md">
              Sentuh & gerakkan aura ✨
            </span>
          </div>
        </div>

        {/* 3 Aura Color Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {config.auraSlide.auraKeywords.map((kw, idx) => {
            const c = config.auraSlide.auraColors[idx] || '#CCFF00';
            return (
              <motion.button
                key={kw}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  soundEngine.playGenreChord(idx);
                }}
                whileTap={{ scale: 0.94 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-white backdrop-blur-md cursor-pointer"
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c }} />
                <span>{kw}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-4 backdrop-blur-md">
        <p className="text-xs sm:text-sm leading-relaxed text-white/90">
          {config.auraSlide.auraDescription}
        </p>
      </div>
    </div>
  );
};
