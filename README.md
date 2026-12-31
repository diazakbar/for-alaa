# 🎧 Our 2026 Wrapped — Couple Interactive Web Gift

Website kejutan akhir tahun bergaya **Spotify Wrapped** untuk pasangan — penuh animasi kinetik, musik ambient interaktif, *mini-games*, foto Polaroid 3D bolak-balik, kartu gosok hologram, **5 Hidden Easter Eggs**, dan **Galeri Gelembung Foto (Bubble)** di slide penutup.

## ✨ Cara Menjalankan
```bash
npm install
npm run dev
```

## ✏️ Cara Mengubah Semua Teks & Memasukkan Foto
Semua konfigurasi berpusat di **1 file**: `src/data/coupleConfig.ts`.
- Taruh foto-foto kalian di folder `public/photos/` (misal `foto1.jpg`), lalu panggil dengan `imageUrl: '/photos/foto1.jpg'` pada `photosSlide.memories` (Slide 5 Polaroid) dan `bubbleGallery.photos` (Slide 11 Galeri Bubble).
- Taruh lagu MP3 (opsional) di `public/audio/lagu.mp3` lalu isi `customAudioUrl: '/audio/lagu.mp3'`.

## 🔮 Daftar 5 Hidden Fitur (Easter Eggs)
1. **Behind The Scenes**: Ketuk badge `"OUR WRAPPED • 2026 EDITION"` di slide pembuka 3 kali.
2. **Catatan Tulisan Tangan di Balik Polaroid**: Klik `"Balik Foto"` atau *double-click* foto Polaroid di Slide 5.
3. **DJ Unreleased Bonus Track**: Geser & putar piringan hitam pakai jari/mouse di Slide 6 (Top Anthem).
4. **Kapsul Waktu Rahasia 2027**: Ketuk semua kata yang bercahaya (`[[kata]]`) di dalam Surat Terima Kasih (Slide 9).
5. **Love Bomb & Toples Alasan Sayang**: Ketik kata **`SAYANG`** atau **`LOVE`** di keyboard kapan saja, atau ketuk ikon **Hati** di pojok atas 3 kali!
