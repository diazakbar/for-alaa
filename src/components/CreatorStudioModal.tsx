import React, { useState } from 'react';
import {
  Camera,
  Download,
  EyeOff,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { NativeModal } from './NativeModal';
import { BubblePhoto, CoupleWrappedConfig, PhotoMemory } from '../data/coupleConfig';
import { compressImageFile, downloadCoupleConfigTs } from '../utils/storage';

interface CreatorStudioModalProps {
  open: boolean;
  onClose: () => void;
  config: CoupleWrappedConfig;
  onSaveConfig: (nextConfig: CoupleWrappedConfig) => Promise<void>;
  onResetDefault: () => Promise<void>;
  isGiftMode: boolean;
  onToggleGiftMode: (enabled: boolean) => void;
  initialTab?: 'photos' | 'bubbles' | 'profile' | 'stats' | 'letter';
}

export const CreatorStudioModal: React.FC<CreatorStudioModalProps> = ({
  open,
  onClose,
  config,
  onSaveConfig,
  onResetDefault,
  isGiftMode,
  onToggleGiftMode,
  initialTab = 'photos',
}) => {
  const [draft, setDraft] = useState<CoupleWrappedConfig>(config);
  const [tab, setTab] = useState<'photos' | 'bubbles' | 'profile' | 'stats' | 'letter'>(
    initialTab
  );
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  React.useEffect(() => {
    if (open) {
      setDraft(config);
      setTab(initialTab);
      setStatusMsg('');
    }
  }, [open, config, initialTab]);

  const handlePhotoUpload = async (memId: string, file: File | undefined) => {
    if (!file) return;
    setUploadingId(memId);
    try {
      const compressedDataUrl = await compressImageFile(file, 960, 0.85);
      setDraft((prev) => ({
        ...prev,
        photosSlide: {
          ...prev.photosSlide,
          memories: prev.photosSlide.memories.map((m) =>
            m.id === memId ? { ...m, imageUrl: compressedDataUrl } : m
          ),
        },
      }));
      setStatusMsg('Foto Polaroid berhasil diganti! Jangan lupa klik Simpan Perubahan.');
    } catch {
      setStatusMsg('Gagal memproses foto. Coba file JPG/PNG lain.');
    } finally {
      setUploadingId(null);
    }
  };

  const handleBatchAddPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingId('batch');
    try {
      const colors = ['#FF2E93', '#CCFF00', '#00F0FF', '#FFB800'];
      const newMemories: PhotoMemory[] = [];
      for (let i = 0; i < files.length; i++) {
        const dataUrl = await compressImageFile(files[i], 960, 0.85);
        const idx = draft.photosSlide.memories.length + i + 1;
        newMemories.push({
          id: `mem-${Date.now()}-${i}`,
          imageUrl: dataUrl,
          title: `Momen Spesial #${idx}`,
          dateLabel: `Momen #0${idx} • ${draft.year}`,
          caption: 'Tulis cerita singkat tentang foto ini...',
          secretBackNote: 'Catatan rahasia di balik foto buat pasanganmu ♥',
          rotation: i % 2 === 0 ? -2.5 : 2.5,
          accentColor: colors[i % colors.length],
        });
      }
      setDraft((prev) => ({
        ...prev,
        photosSlide: {
          ...prev.photosSlide,
          memories: [...prev.photosSlide.memories, ...newMemories],
        },
      }));
      setStatusMsg(`${newMemories.length} foto Polaroid baru ditambahkan!`);
    } finally {
      setUploadingId(null);
    }
  };

  const updateMemory = (id: string, patch: Partial<PhotoMemory>) => {
    setDraft((prev) => ({
      ...prev,
      photosSlide: {
        ...prev.photosSlide,
        memories: prev.photosSlide.memories.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      },
    }));
  };

  const deleteMemory = (id: string) => {
    if (draft.photosSlide.memories.length <= 1) {
      setStatusMsg('Minimal harus ada 1 foto Polaroid.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      photosSlide: {
        ...prev.photosSlide,
        memories: prev.photosSlide.memories.filter((m) => m.id !== id),
      },
    }));
  };

  const handleBatchAddBubblePhotos = async (
    files: FileList | null,
    clearPlaceholdersFirst = false
  ) => {
    if (!files || files.length === 0) return;
    setUploadingId('batch-bubbles');
    try {
      const colors = ['#FF2E93', '#CCFF00', '#00F0FF', '#FFB800', '#1ED760'];
      const sizes: Array<'sm' | 'md' | 'lg'> = ['lg', 'md', 'sm', 'md', 'lg', 'sm'];
      const newBubbles: BubblePhoto[] = [];
      for (let i = 0; i < files.length; i++) {
        const dataUrl = await compressImageFile(files[i], 820, 0.84);
        newBubbles.push({
          id: `bub-${Date.now()}-${i}`,
          imageUrl: dataUrl,
          caption: `Momen Kita #${i + 1}`,
          dateLabel: `${draft.year}`,
          size: sizes[i % sizes.length],
          accentColor: colors[i % colors.length],
          isPlaceholder: false,
        });
      }
      setDraft((prev) => {
        const existing = clearPlaceholdersFirst
          ? prev.bubbleGallery.photos.filter((b) => !b.isPlaceholder)
          : prev.bubbleGallery.photos;
        return {
          ...prev,
          bubbleGallery: {
            ...prev.bubbleGallery,
            photos: [...newBubbles, ...existing],
          },
        };
      });
      setStatusMsg(
        `${newBubbles.length} foto bubble berhasil dimasukkan! Jangan lupa klik Simpan Perubahan.`
      );
    } finally {
      setUploadingId(null);
    }
  };

  const updateBubbleItem = (id: string, patch: Partial<BubblePhoto>) => {
    setDraft((prev) => ({
      ...prev,
      bubbleGallery: {
        ...prev.bubbleGallery,
        photos: prev.bubbleGallery.photos.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      },
    }));
  };

  const deleteBubbleItem = (id: string) => {
    if (draft.bubbleGallery.photos.length <= 1) {
      setStatusMsg('Minimal harus ada 1 gelembung foto.');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      bubbleGallery: {
        ...prev.bubbleGallery,
        photos: prev.bubbleGallery.photos.filter((b) => b.id !== id),
      },
    }));
  };

  const handleSave = async () => {
    await onSaveConfig(draft);
    setStatusMsg('✨ Tersimpan! Semua foto & ucapan sudah diupdate.');
    window.setTimeout(() => {
      onClose();
    }, 500);
  };

  return (
    <NativeModal
      open={open}
      onClose={onClose}
      title="🎨 Studio Kustomisasi & Upload Foto"
      subtitle="Ubah semua foto, nama, angka, kuis, lirik, kupon, dan surat langsung dari sini."
      maxWidthClass="max-w-2xl"
      accentColor="#CCFF00"
    >
      {/* Navigation Tabs */}
      <div className="mb-4 grid grid-cols-5 gap-1 rounded-2xl bg-white/5 p-1">
        {[
          { key: 'photos', label: '📷 Polaroid' },
          { key: 'bubbles', label: '✨ Bubble' },
          { key: 'profile', label: '💑 Intro & Lagu' },
          { key: 'stats', label: '📊 Isi Slide' },
          { key: 'letter', label: '💌 Surat & Akhir' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as typeof tab)}
            className={`rounded-xl py-2 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              tab === item.key ? 'bg-[#CCFF00] text-black' : 'text-white/70 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: POLAROID PHOTOS */}
      {tab === 'photos' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#CCFF00]/35 bg-[#CCFF00]/10 p-3.5">
            <div>
              <p className="text-xs font-bold text-[#CCFF00]">
                Upload Foto Polaroid (Slide 5)
              </p>
              <p className="text-[11px] text-white/75">
                Klik Ganti di tiap foto atau Tambah Foto Baru dari HP/laptop.
              </p>
            </div>

            <label className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFF00] px-3.5 py-2 text-xs font-extrabold text-black hover:bg-[#d8ff38] cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              <span>{uploadingId === 'batch' ? 'Memproses...' : 'Tambah Foto Baru'}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleBatchAddPhotos(e.target.files)}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={draft.photosSlide.headline}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  photosSlide: { ...draft.photosSlide, headline: e.target.value },
                })
              }
              placeholder="Judul Slide Polaroid"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            <input
              type="text"
              value={draft.photosSlide.hint}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  photosSlide: { ...draft.photosSlide, hint: e.target.value },
                })
              }
              placeholder="Teks petunjuk bawah Polaroid"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
          </div>

          <div className="space-y-3">
            {draft.photosSlide.memories.map((mem, idx) => (
              <div
                key={mem.id}
                className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5 space-y-3"
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-black">
                    <img src={mem.imageUrl} alt="" className="h-full w-full object-cover" />
                    <label className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-black/75 py-1 text-[10px] font-bold text-[#CCFF00] hover:bg-black cursor-pointer">
                      <Camera className="h-3 w-3" />
                      <span>{uploadingId === mem.id ? '...' : 'Ganti'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(mem.id, e.target.files?.[0])}
                      />
                    </label>
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[11px] font-bold text-[#CCFF00]">
                        POLAROID #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteMemory(mem.id)}
                        className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={mem.title}
                        onChange={(e) => updateMemory(mem.id, { title: e.target.value })}
                        placeholder="Judul Foto"
                        className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
                      />
                      <input
                        type="text"
                        value={mem.dateLabel}
                        onChange={(e) => updateMemory(mem.id, { dateLabel: e.target.value })}
                        placeholder="Tanggal / Label"
                        className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
                      />
                    </div>

                    <input
                      type="text"
                      value={mem.caption}
                      onChange={(e) => updateMemory(mem.id, { caption: e.target.value })}
                      placeholder="Caption di bagian depan Polaroid"
                      className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[#FFD166] mb-1">
                    🔓 Pesan Rahasia di Balik Foto (Muncul saat Polaroid dibalik!):
                  </label>
                  <textarea
                    rows={2}
                    value={mem.secretBackNote}
                    onChange={(e) => updateMemory(mem.id, { secretBackNote: e.target.value })}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: BUBBLE GALLERY */}
      {tab === 'bubbles' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[#00F0FF]/35 bg-[#00F0FF]/10 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#00F0FF]">
                  ✨ Koleksi Foto Galeri Bubble ({draft.bubbleGallery.photos.length} Foto)
                </p>
                <p className="text-[11px] text-white/75">
                  Pilih belasan atau puluhan foto sekaligus untuk dijadikan gelembung melayang!
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <label className="inline-flex items-center gap-1 rounded-xl border border-[#FFD166]/50 bg-[#FFD166]/15 px-3 py-2 text-[11px] font-bold text-[#FFD166] hover:bg-[#FFD166]/25 cursor-pointer">
                  <span>Ganti Semua Contoh</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleBatchAddBubblePhotos(e.target.files, true)}
                  />
                </label>

                <label className="inline-flex items-center gap-1 rounded-xl bg-[#CCFF00] px-3.5 py-2 text-xs font-extrabold text-black hover:bg-[#d8ff38] cursor-pointer">
                  <Plus className="h-3.5 w-3.5" />
                  <span>
                    {uploadingId === 'batch-bubbles' ? 'Memproses...' : 'Tambah Banyak Foto'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleBatchAddBubblePhotos(e.target.files, false)}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <input
                type="text"
                value={draft.bubbleGallery.headline}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bubbleGallery: { ...draft.bubbleGallery, headline: e.target.value },
                  })
                }
                placeholder="Judul Galeri Bubble"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
              />
              <input
                type="text"
                value={draft.bubbleGallery.subheadline}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bubbleGallery: { ...draft.bubbleGallery, subheadline: e.target.value },
                  })
                }
                placeholder="Subjudul petunjuk"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {draft.bubbleGallery.photos.map((bub, idx) => (
              <div
                key={bub.id}
                className="flex items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-2.5"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white/30 bg-black">
                  <img src={bub.imageUrl} alt="" className="h-full w-full object-cover" />
                  <label className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-black/75 py-0.5 text-[9px] font-bold text-[#CCFF00] cursor-pointer">
                    <span>Ganti</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const dataUrl = await compressImageFile(f, 820, 0.84);
                        updateBubbleItem(bub.id, { imageUrl: dataUrl, isPlaceholder: false });
                      }}
                    />
                  </label>
                </div>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono-tech text-[10px] font-bold text-[#00F0FF]">
                      BUBBLE #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={bub.size}
                        onChange={(e) =>
                          updateBubbleItem(bub.id, {
                            size: e.target.value as 'sm' | 'md' | 'lg',
                          })
                        }
                        className="rounded-md border border-white/15 bg-black/70 px-1.5 py-0.5 text-[10px] text-white"
                      >
                        <option value="sm">Kecil</option>
                        <option value="md">Sedang</option>
                        <option value="lg">Besar</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => deleteBubbleItem(bub.id)}
                        aria-label={`Hapus bubble ${idx + 1}`}
                        className="text-rose-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={bub.caption}
                    onChange={(e) => updateBubbleItem(bub.id, { caption: e.target.value })}
                    placeholder="Caption momen ini..."
                    className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={bub.dateLabel}
                    onChange={(e) => updateBubbleItem(bub.id, { dateLabel: e.target.value })}
                    placeholder="Tanggal (misal: Juni 2026)"
                    className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] text-white/80"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE, INTRO & ANTHEM */}
      {tab === 'profile' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Nama Kamu (Pengirim)</label>
              <input
                type="text"
                value={draft.senderName}
                onChange={(e) => setDraft({ ...draft, senderName: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Nama Pasanganmu</label>
              <input
                type="text"
                value={draft.partnerName}
                onChange={(e) => setDraft({ ...draft, partnerName: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Panggilan Sayang</label>
              <input
                type="text"
                value={draft.partnerNickname}
                onChange={(e) => setDraft({ ...draft, partnerNickname: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Sapaan Atas Intro (misal: TO ALAAAA)</label>
              <input
                type="text"
                value={draft.intro.toLine ?? 'TO ALAAAA'}
                onChange={(e) =>
                  setDraft({ ...draft, intro: { ...draft.intro, toLine: e.target.value } })
                }
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Tagline Tahun Ini</label>
              <input
                type="text"
                value={draft.relationshipTagline}
                onChange={(e) => setDraft({ ...draft, relationshipTagline: e.target.value })}
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-white/80 mb-1">Badge Pembuka</label>
              <input
                type="text"
                value={draft.intro.badge}
                onChange={(e) =>
                  setDraft({ ...draft, intro: { ...draft.intro, badge: e.target.value } })
                }
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-white/80 mb-1">Headline Pembuka</label>
            <input
              type="text"
              value={draft.intro.headline}
              onChange={(e) =>
                setDraft({ ...draft, intro: { ...draft.intro, headline: e.target.value } })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-white/80 mb-1">Sub-headline Pembuka</label>
            <textarea
              rows={2}
              value={draft.intro.subheadline}
              onChange={(e) =>
                setDraft({ ...draft, intro: { ...draft.intro, subheadline: e.target.value } })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#FF90C8] mb-1">
              🔓 Easter Egg #1: Pesan Behind The Scenes (saat badge diklik 3x)
            </label>
            <textarea
              rows={2}
              value={draft.intro.behindTheScenesNote}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  intro: { ...draft.intro, behindTheScenesNote: e.target.value },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="rounded-2xl border border-[#1ED760]/30 bg-[#1ED760]/5 p-3 space-y-2.5">
            <p className="text-xs font-bold text-[#1ED760]">🎵 Musik Latar & Slide 6 (Top Anthem)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={draft.anthemSlide.songTitle}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    anthemSlide: { ...draft.anthemSlide, songTitle: e.target.value },
                  })
                }
                placeholder="Judul Lagu Top Anthem"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
              <input
                type="text"
                value={draft.anthemSlide.artistName}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    anthemSlide: { ...draft.anthemSlide, artistName: e.target.value },
                  })
                }
                placeholder="Nama Artis / Kalian"
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-white/75 mb-1">
                Lirik Karaoke (1 baris per kalimat):
              </label>
              <textarea
                rows={3}
                value={draft.anthemSlide.lyricsSnippet.join('\n')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    anthemSlide: {
                      ...draft.anthemSlide,
                      lyricsSnippet: e.target.value.split('\n').filter(Boolean),
                    },
                  })
                }
                className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
              />
            </div>

            <div className="rounded-xl border border-white/10 bg-black/35 p-2.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <label className="text-[11px] font-bold text-[#CCFF00]">
                  ⏱️ Kecepatan Pindah Lirik:
                </label>
                <span className="rounded-full bg-[#1ED760]/20 px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-[#1ED760]">
                  {(draft.anthemSlide.lyricSpeedSeconds ?? 5.5) === 0
                    ? 'Manual (Klik Sendiri)'
                    : `${draft.anthemSlide.lyricSpeedSeconds ?? 5.5} detik / baris`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={15}
                step={0.5}
                value={draft.anthemSlide.lyricSpeedSeconds ?? 5.5}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    anthemSlide: {
                      ...draft.anthemSlide,
                      lyricSpeedSeconds: Number(e.target.value),
                    },
                  })
                }
                className="w-full accent-[#1ED760] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-white/45">
                <span>0s (Manual)</span>
                <span>5.5s (Pas)</span>
                <span>10s (Santai)</span>
                <span>15s (Lama)</span>
              </div>
            </div>

            <div className="space-y-3 border-t border-white/10 pt-2.5">
              {/* LAGU 1: MUSIK LATAR UTAMA */}
              <div>
                <label className="block text-[11px] font-bold text-[#CCFF00] mb-1">
                  🎵 Lagu 1 — Musik Latar Utama (Semua Slide Lainnya):
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={draft.customAudioUrl}
                    onChange={(e) => setDraft({ ...draft, customAudioUrl: e.target.value })}
                    placeholder="Kosongkan = musik synth romantis otomatis (atau /audio/lagu1.mp3)"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
                  />
                  <label
                    title="Upload file MP3 Lagu Utama"
                    className="flex shrink-0 items-center gap-1 rounded-xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-[#CCFF00] hover:bg-white/20 cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          setDraft((prev) => ({
                            ...prev,
                            customAudioUrl: reader.result as string,
                          }));
                          setStatusMsg('Lagu 1 (Musik Latar Utama) berhasil dimuat!');
                        };
                        reader.readAsDataURL(f);
                      }}
                    />
                  </label>
                  {draft.customAudioUrl && (
                    <button
                      type="button"
                      onClick={() => setDraft({ ...draft, customAudioUrl: '' })}
                      title="Hapus Lagu 1"
                      className="flex shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 px-2.5 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* LAGU 2: KHUSUS SLIDE PIRINGAN HITAM */}
              <div>
                <label className="block text-[11px] font-bold text-[#1ED760] mb-0.5">
                  💿 Lagu 2 — Khusus Slide Piringan Hitam & Lirik (Slide 6):
                </label>
                <p className="text-[10px] text-white/60 mb-1">
                  Otomatis terputar khusus waktu masuk ke Slide Piringan Hitam, lalu balik ke Lagu 1 waktu pindah slide!
                </p>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={draft.anthemSlide.audioUrl || ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        anthemSlide: { ...draft.anthemSlide, audioUrl: e.target.value },
                      })
                    }
                    placeholder="Upload MP3 atau ketik /audio/lagu-piringan.mp3"
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
                  />
                  <label
                    title="Upload file MP3 khusus Piringan Hitam"
                    className="flex shrink-0 items-center gap-1 rounded-xl bg-[#1ED760] px-2.5 text-[11px] font-extrabold text-black hover:bg-[#3be377] cursor-pointer"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="audio/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          setDraft((prev) => ({
                            ...prev,
                            anthemSlide: {
                              ...prev.anthemSlide,
                              audioUrl: reader.result as string,
                            },
                          }));
                          setStatusMsg('Lagu 2 (Khusus Piringan Hitam) berhasil dimuat!');
                        };
                        reader.readAsDataURL(f);
                      }}
                    />
                  </label>
                  {draft.anthemSlide.audioUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          anthemSlide: { ...draft.anthemSlide, audioUrl: '' },
                        })
                      }
                      title="Hapus Lagu 2"
                      className="flex shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 px-2.5 text-rose-300 hover:bg-rose-500/25 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: STATS, GENRES, QUIZ & AURA */}
      {tab === 'stats' && (
        <div className="space-y-4">
          {/* STATS */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2.5">
            <p className="text-xs font-bold text-[#CCFF00]">📊 Slide 2: Statistik Kita</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={draft.statsSlide.headline}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    statsSlide: { ...draft.statsSlide, headline: e.target.value },
                  })
                }
                placeholder="Judul Slide Statistik"
                className="rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
              />
              <input
                type="number"
                value={draft.statsSlide.totalDaysTogetherThisYear}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    statsSlide: {
                      ...draft.statsSlide,
                      totalDaysTogetherThisYear: Number(e.target.value) || 365,
                    },
                  })
                }
                placeholder="Total Hari Bersama"
                className="rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
              />
            </div>

            {draft.statsSlide.stats.map((st, idx) => (
              <div
                key={st.id}
                className="space-y-1.5 rounded-xl border border-white/10 bg-black/30 p-2.5"
              >
                <div className="grid grid-cols-4 gap-1.5">
                  <input
                    type="text"
                    value={st.emoji}
                    onChange={(e) => {
                      const next = [...draft.statsSlide.stats];
                      next[idx] = { ...st, emoji: e.target.value };
                      setDraft({ ...draft, statsSlide: { ...draft.statsSlide, stats: next } });
                    }}
                    placeholder="Emoji"
                    className="rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => {
                      const next = [...draft.statsSlide.stats];
                      next[idx] = { ...st, label: e.target.value };
                      setDraft({ ...draft, statsSlide: { ...draft.statsSlide, stats: next } });
                    }}
                    placeholder="Judul"
                    className="col-span-2 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                  />
                  <input
                    type="number"
                    value={st.value}
                    onChange={(e) => {
                      const next = [...draft.statsSlide.stats];
                      next[idx] = { ...st, value: Number(e.target.value) || 0 };
                      setDraft({ ...draft, statsSlide: { ...draft.statsSlide, stats: next } });
                    }}
                    placeholder="Angka"
                    className="rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={st.subtext}
                  onChange={(e) => {
                    const next = [...draft.statsSlide.stats];
                    next[idx] = { ...st, subtext: e.target.value };
                    setDraft({ ...draft, statsSlide: { ...draft.statsSlide, stats: next } });
                  }}
                  placeholder="Sub-keterangan"
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] text-white/85"
                />
                <input
                  type="text"
                  value={st.tapReveal}
                  onChange={(e) => {
                    const next = [...draft.statsSlide.stats];
                    next[idx] = { ...st, tapReveal: e.target.value };
                    setDraft({ ...draft, statsSlide: { ...draft.statsSlide, stats: next } });
                  }}
                  placeholder="Komentar rahasia saat kotak diklik"
                  className="w-full rounded-lg border border-[#FF2E93]/35 bg-black/50 px-2.5 py-1 text-[11px] text-[#FF90C8]"
                />
              </div>
            ))}
          </div>

          {/* TOP VIBES / GENRES */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2.5">
            <p className="text-xs font-bold text-[#FF2E93]">🎶 Slide 3: Top Vibes & Genre</p>
            {draft.genresSlide.genres.map((g, idx) => (
              <div
                key={idx}
                className="space-y-1.5 rounded-xl border border-white/10 bg-black/30 p-2.5"
              >
                <div className="grid grid-cols-4 gap-1.5">
                  <input
                    type="text"
                    value={g.name}
                    onChange={(e) => {
                      const next = [...draft.genresSlide.genres];
                      next[idx] = { ...g, name: e.target.value };
                      setDraft({ ...draft, genresSlide: { ...draft.genresSlide, genres: next } });
                    }}
                    placeholder="Nama Vibe"
                    className="col-span-2 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs text-white"
                  />
                  <input
                    type="number"
                    value={g.percentage}
                    onChange={(e) => {
                      const next = [...draft.genresSlide.genres];
                      next[idx] = { ...g, percentage: Number(e.target.value) || 0 };
                      setDraft({ ...draft, genresSlide: { ...draft.genresSlide, genres: next } });
                    }}
                    placeholder="%"
                    className="rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={g.badge}
                    onChange={(e) => {
                      const next = [...draft.genresSlide.genres];
                      next[idx] = { ...g, badge: e.target.value };
                      setDraft({ ...draft, genresSlide: { ...draft.genresSlide, genres: next } });
                    }}
                    placeholder="Badge"
                    className="rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  value={g.description}
                  onChange={(e) => {
                    const next = [...draft.genresSlide.genres];
                    next[idx] = { ...g, description: e.target.value };
                    setDraft({ ...draft, genresSlide: { ...draft.genresSlide, genres: next } });
                  }}
                  placeholder="Cerita deskripsi vibe ini"
                  className="w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] text-white/85"
                />
              </div>
            ))}
          </div>

          {/* POP QUIZ */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2">
            <p className="text-xs font-bold text-[#00F0FF]">❓ Slide 4: Pop Quiz</p>
            <input
              type="text"
              value={draft.quizSlide.question}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  quizSlide: { ...draft.quizSlide, question: e.target.value },
                })
              }
              placeholder="Pertanyaan Kuis"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            {draft.quizSlide.options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correctQuizOpt"
                  checked={draft.quizSlide.correctIndex === idx}
                  onChange={() =>
                    setDraft({
                      ...draft,
                      quizSlide: { ...draft.quizSlide, correctIndex: idx },
                    })
                  }
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const next = [...draft.quizSlide.options];
                    next[idx] = e.target.value;
                    setDraft({ ...draft, quizSlide: { ...draft.quizSlide, options: next } });
                  }}
                  className="flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1 text-xs text-white"
                />
              </div>
            ))}
            <textarea
              rows={2}
              value={draft.quizSlide.correctMessage}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  quizSlide: { ...draft.quizSlide, correctMessage: e.target.value },
                })
              }
              placeholder="Pesan saat memilih jawaban benar"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
          </div>

          {/* AUDIO AURA */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2">
            <p className="text-xs font-bold text-[#FFD166]">🔮 Slide 7: Audio Aura</p>
            <input
              type="text"
              value={draft.auraSlide.auraTitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  auraSlide: { ...draft.auraSlide, auraTitle: e.target.value },
                })
              }
              placeholder="Judul Aura"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            <div className="grid grid-cols-3 gap-1.5">
              {draft.auraSlide.auraKeywords.map((kw, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={kw}
                  onChange={(e) => {
                    const next: [string, string, string] = [...draft.auraSlide.auraKeywords];
                    next[idx] = e.target.value;
                    setDraft({
                      ...draft,
                      auraSlide: { ...draft.auraSlide, auraKeywords: next },
                    });
                  }}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                />
              ))}
            </div>
            <textarea
              rows={2}
              value={draft.auraSlide.auraDescription}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  auraSlide: { ...draft.auraSlide, auraDescription: e.target.value },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
          </div>
        </div>
      )}

      {/* TAB 5: LETTER, COUPONS, FINALE & LOVE REASONS */}
      {tab === 'letter' && (
        <div className="space-y-4">
          {/* SCRATCH & COUPONS */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2">
            <p className="text-xs font-bold text-[#FFD166]">🎁 Slide 8: Kartu Gosok & 3 Kupon</p>
            <input
              type="text"
              value={draft.scratchSlide.scratchPrizeTitle}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  scratchSlide: { ...draft.scratchSlide, scratchPrizeTitle: e.target.value },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            <textarea
              rows={2}
              value={draft.scratchSlide.scratchPrizeBody}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  scratchSlide: { ...draft.scratchSlide, scratchPrizeBody: e.target.value },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            {draft.scratchSlide.coupons.map((c, idx) => (
              <div key={c.id} className="grid grid-cols-5 gap-1.5">
                <input
                  type="text"
                  value={c.emoji}
                  onChange={(e) => {
                    const next = [...draft.scratchSlide.coupons];
                    next[idx] = { ...c, emoji: e.target.value };
                    setDraft({
                      ...draft,
                      scratchSlide: { ...draft.scratchSlide, coupons: next },
                    });
                  }}
                  className="rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                />
                <input
                  type="text"
                  value={c.title}
                  onChange={(e) => {
                    const next = [...draft.scratchSlide.coupons];
                    next[idx] = { ...c, title: e.target.value };
                    setDraft({
                      ...draft,
                      scratchSlide: { ...draft.scratchSlide, coupons: next },
                    });
                  }}
                  className="col-span-2 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                />
                <input
                  type="text"
                  value={c.subtitle}
                  onChange={(e) => {
                    const next = [...draft.scratchSlide.coupons];
                    next[idx] = { ...c, subtitle: e.target.value };
                    setDraft({
                      ...draft,
                      scratchSlide: { ...draft.scratchSlide, coupons: next },
                    });
                  }}
                  className="col-span-2 rounded-lg border border-white/15 bg-black/50 px-2 py-1 text-xs text-white"
                />
              </div>
            ))}
          </div>

          {/* LETTER & TIME CAPSULE */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2">
            <p className="text-xs font-bold text-[#FF90C8]">
              💌 Slide 9: Surat Terima Kasih (Apit kata rahasia pakai{' '}
              <code className="text-[#FFD166]">[[kata]]</code>)
            </p>
            <input
              type="text"
              value={draft.letterSlide.headline}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  letterSlide: { ...draft.letterSlide, headline: e.target.value },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            <textarea
              rows={6}
              value={draft.letterSlide.paragraphs.join('\n\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  letterSlide: {
                    ...draft.letterSlide,
                    paragraphs: e.target.value
                      .split(/\n\s*\n/)
                      .map((p) => p.trim())
                      .filter(Boolean),
                  },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs leading-relaxed text-white"
            />
            <label className="block text-[11px] font-semibold text-[#CCFF00]">
              Harapan Kapsul Waktu 2027 (1 baris per harapan):
            </label>
            <textarea
              rows={3}
              value={draft.letterSlide.secretTimeCapsuleWishes.join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  letterSlide: {
                    ...draft.letterSlide,
                    secretTimeCapsuleWishes: e.target.value.split('\n').filter(Boolean),
                  },
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
          </div>

          {/* FINALE & LOVE JAR */}
          <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-3 space-y-2">
            <p className="text-xs font-bold text-[#CCFF00]">🥂 Slide 10: Poster Summary & Toples Alasan Sayang</p>
            <input
              type="text"
              value={draft.finaleSlide.topPersona}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  finaleSlide: { ...draft.finaleSlide, topPersona: e.target.value },
                })
              }
              placeholder="Julukan Persona Kalian"
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
            <label className="block text-[11px] font-semibold text-[#FF90C8]">
              Daftar Alasan di Toples Alasan Sayang (1 baris per alasan):
            </label>
            <textarea
              rows={4}
              value={draft.loveReasons.join('\n')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  loveReasons: e.target.value.split('\n').filter(Boolean),
                })
              }
              className="w-full rounded-xl border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-white"
            />
          </div>
        </div>
      )}

      {statusMsg && (
        <p className="mt-3 rounded-xl bg-[#CCFF00]/15 px-3 py-2 text-xs font-semibold text-[#CCFF00]">
          {statusMsg}
        </p>
      )}

      {/* Footer Action Bar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleGiftMode(!isGiftMode);
              setStatusMsg(
                !isGiftMode
                  ? 'Mode Hadiah aktif: Tombol Edit disembunyikan! (Tekan Shift+E atau ketuk WRAPPED 5x untuk membuka kembali)'
                  : 'Tombol Edit ditampilkan kembali.'
              );
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-[11px] font-bold text-white hover:bg-white/20 cursor-pointer"
          >
            <EyeOff className="h-3.5 w-3.5 text-[#FFD166]" />
            <span>{isGiftMode ? 'Tampilkan Tombol Edit' : 'Sembunyikan Edit (Mode Hadiah)'}</span>
          </button>

          <button
            type="button"
            onClick={() => downloadCoupleConfigTs(draft)}
            title="Download file coupleConfig.ts untuk disimpan permanen ke folder src/data/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-[11px] font-bold text-[#00F0FF] hover:bg-white/20 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export coupleConfig.ts</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await onResetDefault();
              onClose();
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-2 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/20 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CCFF00] px-5 py-2.5 text-xs font-extrabold text-black shadow-lg hover:bg-[#d8ff38] cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>Simpan Perubahan</span>
        </button>
      </div>
    </NativeModal>
  );
};
