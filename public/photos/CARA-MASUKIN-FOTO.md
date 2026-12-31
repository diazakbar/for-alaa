# Cara Memasukkan Foto & Mengubah Teks ("Our 2026 Wrapped")

Semua teks, angka, foto Polaroid, foto Galeri Bubble, dan lagu diatur langsung lewat kode di **1 file saja**:
👉 `src/data/coupleConfig.ts`

## Langkah Memasukkan Foto:
1. Taruh file foto-foto kalian di dalam folder `public/photos/` (misal: `foto1.jpg`, `foto2.jpg`, `bubble1.jpg`, dst).
2. Buka `src/data/coupleConfig.ts`:
   - Untuk **Foto Polaroid (Slide 5)**: ubah `imageUrl` di dalam `photosSlide.memories` menjadi `'/photos/foto1.jpg'`.
   - Untuk **Foto Galeri Bubble (Slide 11)**: ubah atau tambah item di dalam `bubbleGallery.photos` dengan `imageUrl: '/photos/bubble1.jpg'`.
3. (Opsional) Untuk memakai lagu MP3 sendiri: taruh file MP3 di `public/audio/lagu.mp3`, lalu isi `customAudioUrl: '/audio/lagu.mp3'` di bagian paling atas `defaultCoupleConfig`.
