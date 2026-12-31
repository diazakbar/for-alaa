# Cara Memasukkan 2 Lagu MP3 ("Our 2026 Wrapped")

Kamu bisa memasukkan **2 lagu berbeda**:
1. **Lagu 1 (Musik Latar Utama)**: Berputar di seluruh slide cerita & Galeri Bubble.
2. **Lagu 2 (Khusus Slide Piringan Hitam / Slide 6)**: Otomatis berputar khusus waktu masuk ke Slide 6 (Piringan Hitam yang ada liriknya), lalu otomatis balik ke Lagu 1 saat pindah ke slide lain!

## Cara A: Upload Langsung lewat Tombol `Edit` di Web
1. Klik tombol **`Edit`** di pojok kanan atas → pilih tab **`💑 Intro & Lagu`**.
2. Scroll ke kotak hijau **`🎵 Musik Latar & Slide 6 (Top Anthem)`**:
   - Klik **`Upload`** pada **Lagu 1 — Musik Latar Utama**
   - Klik **`Upload`** pada **Lagu 2 — Khusus Slide Piringan Hitam & Lirik (Slide 6)**
3. Klik **`Simpan Perubahan`**.

## Cara B: Taruh File MP3 di Folder `public/audio/`
1. Masukkan 2 file MP3 ke folder `public/audio/` ini (misal: `lagu-utama.mp3` dan `lagu-piringan.mp3`).
2. Di `src/data/coupleConfig.ts` (atau di kotak teks dalam menu `Edit`):
   - Isi `customAudioUrl: '/audio/lagu-utama.mp3'`
   - Isi `anthemSlide.audioUrl: '/audio/lagu-piringan.mp3'`
