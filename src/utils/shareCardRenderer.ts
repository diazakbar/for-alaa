import { CoupleWrappedConfig } from '../data/coupleConfig';

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function downloadWrappedSummaryPoster(config: CoupleWrappedConfig): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Deep obsidian background
  ctx.fillStyle = '#090910';
  ctx.fillRect(0, 0, 1080, 1920);

  // Vibrant Spotify Wrapped gradient blobs
  const blobs = [
    { x: 180, y: 250, r: 520, color: config.auraSlide.auraColors[0] || '#FF2E93' },
    { x: 920, y: 580, r: 560, color: '#6C1DF5' },
    { x: 260, y: 1580, r: 540, color: config.auraSlide.auraColors[2] || '#00F0FF' },
    { x: 900, y: 1700, r: 460, color: '#CCFF00' },
  ];

  blobs.forEach((b) => {
    const grad = ctx.createRadialGradient(b.x, b.y, 10, b.x, b.y, b.r);
    grad.addColorStop(0, `${b.color}88`);
    grad.addColorStop(1, 'rgba(9,9,16,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1920);
  });

  // Main glass card
  roundRect(ctx, 64, 76, 952, 1768, 52);
  ctx.fillStyle = 'rgba(16, 16, 26, 0.84)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.stroke();

  // Top Header Pill
  roundRect(ctx, 116, 132, 390, 58, 29);
  ctx.fillStyle = '#CCFF00';
  ctx.fill();
  ctx.fillStyle = '#090910';
  ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`OUR ${config.year} WRAPPED`, 148, 170);

  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '700 24px "Space Grotesk", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${config.senderName.toUpperCase()} × ${config.partnerName.toUpperCase()}`, 960, 170);
  ctx.textAlign = 'left';

  // Hero Photo Frame
  const photoX = 116;
  const photoY = 232;
  const photoW = 848;
  const photoH = 560;

  roundRect(ctx, photoX, photoY, photoW, photoH, 36);
  ctx.save();
  ctx.clip();

  const firstPhoto = config.photosSlide.memories[0]?.imageUrl;
  if (firstPhoto) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = firstPhoto;
      });
      const scale = Math.max(photoW / img.width, photoH / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const dx = photoX + (photoW - drawW) / 2;
      const dy = photoY + (photoH - drawH) / 2;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } catch {
      ctx.fillStyle = '#24143a';
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }
  }
  ctx.restore();

  roundRect(ctx, photoX, photoY, photoW, photoH, 36);
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.stroke();

  // Headline Names
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 58px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${config.senderName} & ${config.partnerName}`, 116, 876);

  ctx.fillStyle = '#CCFF00';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Persona: ${config.finaleSlide.topPersona}`, 116, 924);

  // Two Columns: Top Genres & Key Stats
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '700 22px "Space Grotesk", sans-serif';
  ctx.fillText('TOP VIBES KITA', 116, 1004);
  ctx.fillText('HIGHLIGHT TAHUN INI', 580, 1004);

  config.genresSlide.genres.slice(0, 4).forEach((g, idx) => {
    const y = 1058 + idx * 78;
    ctx.fillStyle = g.color || '#FF2E93';
    ctx.font = '800 32px "Space Grotesk", sans-serif';
    ctx.fillText(`#${idx + 1}`, 116, y);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    const trimmed = g.name.length > 21 ? `${g.name.slice(0, 20)}…` : g.name;
    ctx.fillText(trimmed, 174, y);
  });

  config.statsSlide.stats.slice(0, 3).forEach((st, idx) => {
    const y = 1058 + idx * 102;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 40px "Space Grotesk", sans-serif';
    ctx.fillText(`${st.value.toLocaleString('id-ID')}${st.suffix}`, 580, y);

    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '600 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(st.label, 580, y + 34);
  });

  // Top Anthem Banner
  roundRect(ctx, 116, 1410, 848, 170, 32);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.fill();

  ctx.fillStyle = '#FF2E93';
  ctx.font = '700 22px "Space Grotesk", sans-serif';
  ctx.fillText('TOP ANTHEM & AURA', 156, 1462);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`♪ ${config.anthemSlide.songTitle}`, 156, 1514);

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Aura: ${config.auraSlide.auraTitle}`, 156, 1554);

  // Footer
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Terima kasih untuk ${config.statsSlide.totalDaysTogetherThisYear} hari terbaik di ${config.year} ♥`, 116, 1775);

  ctx.fillStyle = '#CCFF00';
  ctx.font = '800 26px "Space Grotesk", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`READY FOR ${config.year + 1} →`, 964, 1775);

  const link = document.createElement('a');
  link.download = `our-${config.year}-wrapped.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
