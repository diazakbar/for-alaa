import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ImagePlus,
  Orbit,
  Pause,
  Play,
  Shuffle,
  Sparkles,
  Wand2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { BubblePhoto, CoupleWrappedConfig } from '../data/coupleConfig';
import { compressImageFile } from '../utils/storage';
import { soundEngine } from '../utils/soundEngine';
import { NativeModal } from './NativeModal';

interface BubbleNode {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  freq: number;
}

type PhysicsMode = 'float' | 'orbit' | 'magnet';

interface BubbleGalleryTabProps {
  config: CoupleWrappedConfig;
  isGiftMode?: boolean;
  onUpdateBubblePhotos?: (nextPhotos: BubblePhoto[]) => Promise<void>;
  onOpenStudioBubbles?: () => void;
}

export const BubblesSvgIcon: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={className} aria-hidden="true">
    <circle cx="9.5" cy="13.5" r="6.5" />
    <circle cx="17.5" cy="7" r="3.5" />
    <circle cx="18.5" cy="17" r="2.5" />
  </svg>
);

export const BubbleGalleryTab: React.FC<BubbleGalleryTabProps> = ({
  config,
  isGiftMode = false,
  onUpdateBubblePhotos,
  onOpenStudioBubbles,
}) => {
  const photos = config.bubbleGallery.photos;
  const arenaRef = useRef<HTMLDivElement>(null);
  const bubbleElsRef = useRef<Map<string, HTMLButtonElement>>(new Map());
  const nodesRef = useRef<BubbleNode[]>([]);
  const dragStateRef = useRef<{
    id: string | null;
    pointerId: number | null;
    offsetX: number;
    offsetY: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastTs: number;
    hasMoved: boolean;
  }>({
    id: null,
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastTs: 0,
    hasMoved: false,
  });

  const bgPointerRef = useRef<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 0,
    y: 0,
  });

  const [arenaSize, setArenaSize] = useState<{ w: number; h: number }>({ w: 380, h: 520 });
  const [physicsMode, setPhysicsMode] = useState<PhysicsMode>('float');
  const [isMotionPaused, setIsMotionPaused] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  const hasOnlyPlaceholders =
    photos.length > 0 && photos.every((p) => p.isPlaceholder === true);

  // Compute adaptive bubble radius based on arena dimensions and total photo count
  const computeRadiusForPhoto = useCallback(
    (size: 'sm' | 'md' | 'lg', w: number, h: number, count: number) => {
      const area = Math.max(120000, w * h);
      const baseAvg = Math.sqrt((area * 0.36) / (Math.PI * Math.max(1, count)));
      const clampedAvg = Math.max(26, Math.min(54, baseAvg));
      if (size === 'sm') return Math.round(clampedAvg * 0.82);
      if (size === 'lg') return Math.round(clampedAvg * 1.18);
      return Math.round(clampedAvg);
    },
    []
  );

  // Observe arena container size
  useEffect(() => {
    const el = arenaRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setArenaSize({ w: rect.width, h: rect.height });
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sync physics nodes when photo list or arena size changes
  useEffect(() => {
    const { w, h } = arenaSize;
    const existingMap = new Map(nodesRef.current.map((n) => [n.id, n]));
    const count = photos.length;

    const nextNodes: BubbleNode[] = photos.map((photo, idx) => {
      const r = computeRadiusForPhoto(photo.size || 'md', w, h, count);
      const prev = existingMap.get(photo.id);
      if (prev) {
        return {
          ...prev,
          r,
          x: Math.max(r + 6, Math.min(w - r - 6, prev.x)),
          y: Math.max(r + 6, Math.min(h - r - 6, prev.y)),
        };
      }
      // Golden-angle spiral initial placement so bubbles start evenly distributed
      const angle = idx * 2.39996;
      const dist = Math.min(w, h) * 0.12 * Math.sqrt(idx + 1);
      const rawX = w / 2 + Math.cos(angle) * dist;
      const rawY = h / 2 + Math.sin(angle) * dist;
      return {
        id: photo.id,
        x: Math.max(r + 8, Math.min(w - r - 8, rawX)),
        y: Math.max(r + 8, Math.min(h - r - 8, rawY)),
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        r,
        phase: Math.random() * Math.PI * 2,
        freq: 0.015 + Math.random() * 0.015,
      };
    });

    nodesRef.current = nextNodes;

    // Paint initial positions immediately
    nextNodes.forEach((n) => {
      const dom = bubbleElsRef.current.get(n.id);
      if (dom) {
        dom.style.width = `${n.r * 2}px`;
        dom.style.height = `${n.r * 2}px`;
        dom.style.transform = `translate3d(${n.x - n.r}px, ${n.y - n.r}px, 0)`;
      }
    });
  }, [photos, arenaSize, computeRadiusForPhoto]);

  // 60fps Zero-Gravity Bubble Physics Loop
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId: number;
    let tick = 0;

    const step = () => {
      tick += 1;
      const nodes = nodesRef.current;
      const { w, h } = arenaSize;
      const draggedId = dragStateRef.current.id;
      const animateAmbient = !prefersReduced && !isMotionPaused;

      // 1. Apply forces & velocity integration
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.id === draggedId) continue;

        if (animateAmbient) {
          if (physicsMode === 'float') {
            n.vx += Math.cos(tick * n.freq + n.phase) * 0.016;
            n.vy += Math.sin(tick * n.freq * 1.1 + n.phase) * 0.016;
          } else if (physicsMode === 'orbit') {
            const dx = n.x - w / 2;
            const dy = n.y - h / 2;
            const dist = Math.hypot(dx, dy) || 1;
            // Gentle tangential swirl + soft pull toward ring
            n.vx += (-dy / dist) * 0.055 - (dx / dist) * ((dist - Math.min(w, h) * 0.26) * 0.0006);
            n.vy += (dx / dist) * 0.055 - (dy / dist) * ((dist - Math.min(w, h) * 0.26) * 0.0006);
          } else if (physicsMode === 'magnet') {
            const targetX = bgPointerRef.current.active ? bgPointerRef.current.x : w / 2;
            const targetY = bgPointerRef.current.active ? bgPointerRef.current.y : h / 2;
            const dx = targetX - n.x;
            const dy = targetY - n.y;
            const dist = Math.hypot(dx, dy) || 1;
            n.vx += (dx / dist) * 0.065;
            n.vy += (dy / dist) * 0.065;
          }

          // Background swipe ripple in float mode
          if (physicsMode === 'float' && bgPointerRef.current.active) {
            const dx = n.x - bgPointerRef.current.x;
            const dy = n.y - bgPointerRef.current.y;
            const d = Math.hypot(dx, dy);
            if (d > 1 && d < 120) {
              const push = ((120 - d) / 120) * 0.35;
              n.vx += (dx / d) * push;
              n.vy += (dy / d) * push;
            }
          }
        }

        // Damping & speed cap
        n.vx *= animateAmbient ? 0.972 : 0.85;
        n.vy *= animateAmbient ? 0.972 : 0.85;
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 7.5) {
          n.vx = (n.vx / speed) * 7.5;
          n.vy = (n.vy / speed) * 7.5;
        }

        n.x += n.vx;
        n.y += n.vy;

        // Soft Arena Boundary Bounce
        const pad = 6;
        if (n.x < n.r + pad) {
          n.x = n.r + pad;
          n.vx = Math.abs(n.vx) * 0.78;
        } else if (n.x > w - n.r - pad) {
          n.x = w - n.r - pad;
          n.vx = -Math.abs(n.vx) * 0.78;
        }

        if (n.y < n.r + pad) {
          n.y = n.r + pad;
          n.vy = Math.abs(n.vy) * 0.78;
        } else if (n.y > h - n.r - pad) {
          n.y = h - n.r - pad;
          n.vy = -Math.abs(n.vy) * 0.78;
        }
      }

      // 2. Circle-Circle Soft Elastic Collisions
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minDist = a.r + b.r + 4;

          if (dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            if (a.id === draggedId) {
              b.x += nx * overlap;
              b.y += ny * overlap;
              b.vx += nx * overlap * 0.22;
              b.vy += ny * overlap * 0.22;
            } else if (b.id === draggedId) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              a.vx -= nx * overlap * 0.22;
              a.vy -= ny * overlap * 0.22;
            } else {
              const half = overlap * 0.5;
              a.x -= nx * half;
              a.y -= ny * half;
              b.x += nx * half;
              b.y += ny * half;

              // Soft impulse exchange
              const dvx = b.vx - a.vx;
              const dvy = b.vy - a.vy;
              const relVel = dvx * nx + dvy * ny;
              if (relVel < 0) {
                const impulse = relVel * 0.65;
                a.vx += nx * impulse;
                a.vy += ny * impulse;
                b.vx -= nx * impulse;
                b.vy -= ny * impulse;
              }
            }

            // Keep both clamped inside arena after collision resolution
            [a, b].forEach((node) => {
              node.x = Math.max(node.r + 4, Math.min(w - node.r - 4, node.x));
              node.y = Math.max(node.r + 4, Math.min(h - node.r - 4, node.y));
            });
          }
        }
      }

      // 3. Commit GPU-composited transforms directly to DOM nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const dom = bubbleElsRef.current.get(n.id);
        if (dom) {
          dom.style.transform = `translate3d(${n.x - n.r}px, ${n.y - n.r}px, 0)`;
        }
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [arenaSize, physicsMode, isMotionPaused]);

  // Individual Bubble Pointer Drag & Tap Handlers (modern-web-guidance compliant)
  const handleBubblePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    photo: BubblePhoto
  ) => {
    if (e.button !== 0) return;
    e.stopPropagation();

    const arena = arenaRef.current;
    const node = nodesRef.current.find((n) => n.id === photo.id);
    if (!arena || !node) return;

    const rect = arena.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: photo.id,
      pointerId: e.pointerId,
      offsetX: localX - node.x,
      offsetY: localY - node.y,
      startX: e.clientX,
      startY: e.clientY,
      lastX: localX,
      lastY: localY,
      lastTs: performance.now(),
      hasMoved: false,
    };
    node.vx = 0;
    node.vy = 0;
  };

  const handleBubblePointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    photo: BubblePhoto
  ) => {
    const st = dragStateRef.current;
    if (st.id !== photo.id || st.pointerId !== e.pointerId) return;
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    e.stopPropagation();

    const distMoved = Math.hypot(e.clientX - st.startX, e.clientY - st.startY);
    if (distMoved >= 6 && !st.hasMoved) {
      st.hasMoved = true;
      e.currentTarget.classList.add('cursor-grabbing');
    }

    const arena = arenaRef.current;
    const node = nodesRef.current.find((n) => n.id === photo.id);
    if (!arena || !node) return;

    const rect = arena.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;
    const pad = 6;

    const clampedX = Math.max(
      node.r + pad,
      Math.min(arenaSize.w - node.r - pad, localX - st.offsetX)
    );
    const clampedY = Math.max(
      node.r + pad,
      Math.min(arenaSize.h - node.r - pad, localY - st.offsetY)
    );

    const now = performance.now();
    const dt = Math.max(8, now - st.lastTs);
    node.vx = ((localX - st.lastX) / dt) * 14;
    node.vy = ((localY - st.lastY) / dt) * 14;
    node.x = clampedX;
    node.y = clampedY;

    st.lastX = localX;
    st.lastY = localY;
    st.lastTs = now;
  };

  const finishBubblePointer = (
    e: React.PointerEvent<HTMLButtonElement>,
    photo: BubblePhoto,
    idx: number,
    allowTapOpen: boolean
  ) => {
    const st = dragStateRef.current;
    if (st.id !== photo.id) return;
    e.currentTarget.classList.remove('cursor-grabbing');

    const wasDragged = st.hasMoved;
    dragStateRef.current.id = null;
    dragStateRef.current.pointerId = null;

    if (!wasDragged && allowTapOpen) {
      soundEngine.playPop(1.18);
      setSelectedIndex(idx);
    } else if (wasDragged) {
      soundEngine.playPop(0.92);
      setLiveAnnouncement(`Gelembung foto ${photo.caption} dipindahkan`);
      window.setTimeout(() => setLiveAnnouncement(''), 1000);
    }
  };

  // Keyboard Arrow-Key Movement on Focused Bubble
  const handleBubbleKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    photo: BubblePhoto,
    idx: number
  ) => {
    const node = nodesRef.current.find((n) => n.id === photo.id);
    if (!node) return;

    const stepPx = 18;
    const pad = 6;
    let dirLabel = '';

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      node.x = Math.max(node.r + pad, node.x - stepPx);
      dirLabel = 'ke kiri';
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      node.x = Math.min(arenaSize.w - node.r - pad, node.x + stepPx);
      dirLabel = 'ke kanan';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      node.y = Math.max(node.r + pad, node.y - stepPx);
      dirLabel = 'ke atas';
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      node.y = Math.min(arenaSize.h - node.r - pad, node.y + stepPx);
      dirLabel = 'ke bawah';
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      soundEngine.playPop(1.18);
      setSelectedIndex(idx);
      return;
    }

    if (dirLabel) {
      const dom = bubbleElsRef.current.get(node.id);
      if (dom) {
        dom.style.transform = `translate3d(${node.x - node.r}px, ${node.y - node.r}px, 0)`;
      }
      setLiveAnnouncement(`Gelembung foto ${photo.caption} digeser ${dirLabel}`);
      window.setTimeout(() => setLiveAnnouncement(''), 1000);
    }
  };

  const handleShuffleBubbles = () => {
    soundEngine.playSecretUnlock();
    nodesRef.current.forEach((n) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3.2 + Math.random() * 3.5;
      n.vx = Math.cos(angle) * speed;
      n.vy = Math.sin(angle) * speed;
    });
    setLiveAnnouncement('Semua gelembung foto dikocok menyebar');
    window.setTimeout(() => setLiveAnnouncement(''), 1000);
  };

  const handleQuickUploadFiles = async (
    files: FileList | null,
    replacePlaceholders: boolean
  ) => {
    if (!files || files.length === 0 || !onUpdateBubblePhotos) return;
    setIsUploading(true);
    try {
      const colors = ['#FF2E93', '#CCFF00', '#00F0FF', '#FFB800', '#1ED760'];
      const sizes: Array<'sm' | 'md' | 'lg'> = ['lg', 'md', 'sm', 'md', 'lg', 'sm'];
      const uploaded: BubblePhoto[] = [];

      for (let i = 0; i < files.length; i++) {
        const dataUrl = await compressImageFile(files[i], 820, 0.84);
        uploaded.push({
          id: `bub-user-${Date.now()}-${i}`,
          imageUrl: dataUrl,
          caption: `Momen Kita #${i + 1}`,
          dateLabel: `${config.year}`,
          size: sizes[i % sizes.length],
          accentColor: colors[i % colors.length],
          isPlaceholder: false,
        });
      }

      const baseList = replacePlaceholders
        ? photos.filter((p) => !p.isPlaceholder)
        : photos;
      await onUpdateBubblePhotos([...uploaded, ...baseList]);
      soundEngine.playSecretUnlock();
      confetti({
        particleCount: 45,
        spread: 60,
        origin: { y: 0.5 },
        colors: ['#CCFF00', '#00F0FF', '#FF2E93'],
      });
    } finally {
      setIsUploading(false);
    }
  };

  const selectedPhoto =
    selectedIndex !== null ? photos[selectedIndex] || null : null;

  const toggleLikeBubble = (id: string) => {
    soundEngine.playHeartbeat();
    if (!likedIds.includes(id)) {
      setLikedIds((prev) => [...prev, id]);
      confetti({
        particleCount: 24,
        spread: 45,
        origin: { y: 0.65 },
        colors: ['#FF2E93', '#FFD166'],
      });
    } else {
      setLikedIds((prev) => prev.filter((x) => x !== id));
    }
  };

  return (
    <div className="relative flex h-full min-h-0 flex-1 w-full flex-col justify-between gap-2.5 px-4 sm:px-6 py-4">
      {/* Screen-reader live region for accessible drag announcements */}
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      {/* Header & Quick Photo Uploader */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 pb-1">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-extrabold leading-tight text-white">
            {config.bubbleGallery.headline}
          </h2>
          <p className="text-[11px] sm:text-xs text-white/70">
            {config.bubbleGallery.subheadline} ({photos.length} foto)
          </p>
        </div>

        {!isGiftMode && onUpdateBubblePhotos && (
          <div className="flex items-center gap-1.5">
            {hasOnlyPlaceholders && (
              <label className="inline-flex items-center gap-1 rounded-full border border-[#FFD166]/50 bg-[#FFD166]/15 px-2.5 py-1.5 text-[11px] font-bold text-[#FFD166] hover:bg-[#FFD166]/25 cursor-pointer">
                <Sparkles className="h-3 w-3" />
                <span>{isUploading ? 'Upload...' : 'Ganti Contoh dgn Fotomu'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleQuickUploadFiles(e.target.files, true)}
                />
              </label>
            )}

            <label className="inline-flex items-center gap-1 rounded-full bg-[#CCFF00] px-3 py-1.5 text-[11px] font-extrabold text-black shadow-md hover:bg-[#d8ff38] cursor-pointer">
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{isUploading ? 'Memproses...' : '+ Tambah Banyak Foto'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleQuickUploadFiles(e.target.files, false)}
              />
            </label>
          </div>
        )}
      </div>

      {/* Interactive Zero-G Floating Bubble Arena */}
      <div
        ref={arenaRef}
        onPointerDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const rect = e.currentTarget.getBoundingClientRect();
          bgPointerRef.current = {
            active: true,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        }}
        onPointerMove={(e) => {
          if (!bgPointerRef.current.active && physicsMode !== 'magnet') return;
          const rect = e.currentTarget.getBoundingClientRect();
          bgPointerRef.current = {
            active: true,
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        }}
        onPointerUp={() => {
          bgPointerRef.current.active = false;
        }}
        onPointerLeave={() => {
          bgPointerRef.current.active = false;
        }}
        style={{
          touchAction: physicsMode === 'magnet' ? 'none' : 'pan-y',
          WebkitUserSelect: 'none',
          userSelect: 'none',
        }}
        className="relative my-0.5 flex-1 min-h-[250px] w-full overflow-hidden rounded-3xl border border-white/15 bg-[radial-gradient(circle_at_50%_45%,rgba(255,46,147,0.16),rgba(0,240,255,0.08)_45%,rgba(8,8,16,0.85)_100%)] shadow-inner"
      >
        {/* Subtle Decorative Floating Bubble Sparkles */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-15">
          <div className="h-56 w-56 rounded-full border border-dashed border-white/40" />
          <div className="absolute h-80 w-80 rounded-full border border-white/20" />
        </div>

        {photos.map((photo, idx) => {
          const isLiked = likedIds.includes(photo.id);
          return (
            <button
              key={photo.id}
              type="button"
              ref={(el) => {
                if (el) bubbleElsRef.current.set(photo.id, el);
                else bubbleElsRef.current.delete(photo.id);
              }}
              aria-label={`Gelembung foto ${idx + 1}: ${photo.caption}. Geser untuk memindahkan, gunakan tombol panah saat fokus, atau ketuk untuk memperbesar.`}
              onPointerDown={(e) => handleBubblePointerDown(e, photo)}
              onPointerMove={(e) => handleBubblePointerMove(e, photo)}
              onPointerUp={(e) => finishBubblePointer(e, photo, idx, true)}
              onLostPointerCapture={(e) => finishBubblePointer(e, photo, idx, false)}
              onKeyDown={(e) => handleBubbleKeyDown(e, photo, idx)}
              style={{
                touchAction: 'none',
                WebkitUserSelect: 'none',
                userSelect: 'none',
                boxShadow: `0 10px 28px rgba(0,0,0,0.5), inset 0 0 14px rgba(255,255,255,0.55), 0 0 16px ${
                  photo.accentColor || '#00F0FF'
                }40`,
                borderColor: `${photo.accentColor || '#ffffff'}99`,
              }}
              className="group absolute top-0 left-0 cursor-grab rounded-full border-2 bg-black/40 p-1 transition-shadow hover:z-20 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CCFF00]"
            >
              {/* Photo Circle */}
              <div className="relative h-full w-full overflow-hidden rounded-full">
                <img
                  src={photo.imageUrl}
                  alt={photo.caption}
                  draggable={false}
                  className="h-full w-full object-cover pointer-events-none select-none transition-transform duration-300 group-hover:scale-108"
                />

                {/* Iridescent Soap-Bubble Glass Reflection Overlay */}
                <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_28%_24%,rgba(255,255,255,0.55)_0%,rgba(255,255,255,0.12)_24%,transparent_54%)]" />
                <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_-10px_18px_rgba(0,0,0,0.42)]" />
              </div>

              {/* Tiny Heart Badge when Liked */}
              {isLiked && (
                <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF2E93] text-[10px] text-white shadow-md">
                  ❤️
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Interactive Physics Mode Toolbar */}
      <div className="relative z-20 mt-2 flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/40 p-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              soundEngine.playPop(1);
              setPhysicsMode('float');
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              physicsMode === 'float'
                ? 'bg-[#00F0FF] text-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <BubblesSvgIcon className="h-3 w-3" />
            <span>Melayang</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop(1.12);
              setPhysicsMode('orbit');
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              physicsMode === 'orbit'
                ? 'bg-[#FF2E93] text-white'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Orbit className="h-3 w-3" />
            <span>Orbit</span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playPop(1.24);
              setPhysicsMode('magnet');
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
              physicsMode === 'magnet'
                ? 'bg-[#CCFF00] text-black'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Wand2 className="h-3 w-3" />
            <span>Magnet</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleShuffleBubbles}
            className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 cursor-pointer"
          >
            <Shuffle className="h-3 w-3 text-[#CCFF00]" />
            <span>Kocok!</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMotionPaused((p) => !p)}
            aria-label={isMotionPaused ? 'Putar gerakan gelembung' : 'Jeda gerakan gelembung'}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/80 hover:bg-white/20 cursor-pointer"
          >
            {isMotionPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          </button>

          {!isGiftMode && onOpenStudioBubbles && (
            <button
              type="button"
              onClick={onOpenStudioBubbles}
              className="rounded-full border border-[#CCFF00]/40 bg-[#CCFF00]/10 px-2.5 py-1 text-[11px] font-bold text-[#CCFF00] hover:bg-[#CCFF00]/20 cursor-pointer"
            >
              Atur Caption
            </button>
          )}
        </div>
      </div>

      {/* Full-Size Photo Zoom Lightbox Modal when a Bubble is Tapped */}
      <NativeModal
        open={selectedPhoto !== null}
        onClose={() => setSelectedIndex(null)}
        title={selectedPhoto?.dateLabel || 'Kenangan Kita ✨'}
        subtitle={`Foto ${(selectedIndex ?? 0) + 1} dari ${photos.length}`}
        accentColor={selectedPhoto?.accentColor || '#00F0FF'}
      >
        {selectedPhoto && selectedIndex !== null && (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-black/60">
              <img
                src={selectedPhoto.imageUrl}
                alt={selectedPhoto.caption}
                className="max-h-[54vh] w-full object-contain mx-auto"
              />
            </div>

            <p className="text-center font-display text-base sm:text-lg font-bold leading-snug text-white">
              “{selectedPhoto.caption}”
            </p>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop(0.95);
                  setSelectedIndex((selectedIndex - 1 + photos.length) % photos.length);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Sebelumnya</span>
              </button>

              <button
                type="button"
                onClick={() => toggleLikeBubble(selectedPhoto.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition-transform active:scale-95 cursor-pointer ${
                  likedIds.includes(selectedPhoto.id)
                    ? 'bg-[#FF2E93] text-white shadow-[0_0_20px_rgba(255,46,147,0.5)]'
                    : 'border border-[#FF2E93]/50 bg-[#FF2E93]/15 text-[#FF90C8] hover:bg-[#FF2E93]/25'
                }`}
              >
                <Heart
                  className={`h-4 w-4 ${
                    likedIds.includes(selectedPhoto.id) ? 'fill-white' : ''
                  }`}
                />
                <span>
                  {likedIds.includes(selectedPhoto.id) ? 'Favorit! ♥' : 'Kasih Love'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop(1.08);
                  setSelectedIndex((selectedIndex + 1) % photos.length);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20 cursor-pointer"
              >
                <span>Berikutnya</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </NativeModal>
    </div>
  );
};
