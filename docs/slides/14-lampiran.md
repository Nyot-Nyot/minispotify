# Slide 14: Lampiran

## Pengantar

Lampiran ini berisi informasi tambahan yang mendukung pembahasan pada slide-slide sebelumnya, termasuk struktur file lengkap server, daftar lagu, dan skrip pengujian otomatis.

## A. Struktur File Implementasi

```
implementation/minispotify/
  server.js            -- Server utama: Express HTTP API + WebSocket
  package.json         -- Konfigurasi npm dan dependensi
  data/
    songs.json         -- Metadata tiga lagu demo
  media/
    ocean-lights.wav   -- Lagu demo 1 (Ambient, 8 detik)
    city-drive.wav     -- Lagu demo 2 (Electronic, 8 detik)
    morning-signal.wav -- Lagu demo 3 (Lo-fi, 8 detik)
  public/
    index.html         -- Halaman utama client browser
    styles.css         -- Gaya antarmuka dark theme
    app.js             -- Logika client (Fetch API + WebSocket)
  scripts/
    generate-audio.js  -- Generator file audio WAV sintetis
    smoke-test.js      -- Pengujian integrasi black-box otomatis
  node_modules/        -- Dependensi (express, ws)
  README.md            -- Dokumentasi implementasi
```

## B. Data Lagu

File `data/songs.json` berisi metadata tiga lagu demo:

```json
[
  {
    "id": "song-1",
    "title": "Ocean Lights",
    "artist": "Demo Artist",
    "duration": 8,
    "genre": "Ambient",
    "file": "ocean-lights.wav"
  },
  {
    "id": "song-2",
    "title": "City Drive",
    "artist": "Demo Artist",
    "duration": 8,
    "genre": "Electronic",
    "file": "city-drive.wav"
  },
  {
    "id": "song-3",
    "title": "Morning Signal",
    "artist": "Demo Artist",
    "duration": 8,
    "genre": "Lo-fi",
    "file": "morning-signal.wav"
  }
]
```

## C. Skrip Pengujian Otomatis (Smoke Test)

Skrip `smoke-test.js` menjalankan pengujian black-box secara otomatis terhadap seluruh fitur MiniSpotify. Skrip ini menguji:

1. Endpoint `/api/songs` tanpa token -- mengharapkan 401 Unauthorized.
2. Endpoint `/api/login` dengan username kosong -- mengharapkan 400 Bad Request.
3. Endpoint `/api/login` dengan username valid -- mengharapkan 200 OK dan token.
4. Endpoint `/api/songs` dengan token -- mengharapkan 200 OK dan 3 lagu.
5. Endpoint `/api/search?q=ocean` -- mengharapkan hasil `song-1`.
6. Endpoint `/api/search?q=` -- mengharapkan 400 Bad Request.
7. Endpoint `/stream/not-found` -- mengharapkan 404 Not Found.
8. Endpoint `/stream/song-1` -- mengharapkan 200 OK dan `Content-Type: audio/wav`.
9. Endpoint `/stream/song-1` dengan Range header -- mengharapkan 206 Partial Content.
10. WebSocket broadcast -- mengharapkan aktivitas `now_playing` diterima client lain.

Setiap pengujian menggunakan fungsi `assert` yang akan menghentikan eksekusi dan menampilkan error jika kondisi tidak terpenuhi. Skrip ini dapat dijalankan dengan:

```bash
node scripts/smoke-test.js
```

## D. Generator Audio

Skrip `generate-audio.js` membuat file WAV sintetis menggunakan gelombang sinus. Setiap file memiliki durasi 8 detik dengan frekuensi yang berbeda-beda untuk membedakan karakter suara antar lagu. File WAV yang dihasilkan disimpan di folder `media/` dengan format:

- 16-bit signed integer PCM
- Sample rate 44100 Hz
- 1 channel (mono)
- Durasi ~8 detik

## E. Konfigurasi Dependensi

File `package.json` mencantumkan dua dependensi utama:

```json
{
  "dependencies": {
    "express": "^4.19.2",
    "ws": "^8.18.0"
  },
  "scripts": {
    "start": "node server.js",
    "generate-audio": "node scripts/generate-audio.js",
    "smoke-test": "node scripts/smoke-test.js"
  }
}
```

## F. Panduan Memulai Cepat

```bash
# 1. Masuk ke direktori implementasi
cd implementation/minispotify

# 2. Instal dependensi
npm install

# 3. Generate file audio (jika belum ada)
npm run generate-audio

# 4. Jalankan server
npm start

# 5. Buka browser ke http://localhost:3000

# 6. (Opsional) Jalankan smoke test dari terminal lain
npm run smoke-test
```

## G. Catatan Tambahan

Server berjalan pada port 3000 secara default. Port dapat diubah dengan mengatur variabel lingkungan `PORT`:

```bash
PORT=5000 npm start
```

File audio WAV yang dihasilkan oleh generator sintetis bersifat dummy dan tidak mengandung materi musik berlisensi. Semua file audio dapat dihapus dan dibuat ulang menggunakan skrip `generate-audio.js`.