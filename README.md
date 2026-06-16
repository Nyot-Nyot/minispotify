# MiniSpotify

**Analisis dan Implementasi Sederhana Aplikasi Music Streaming**

Sebuah proyek client-server programming yang mengkaji arsitektur client-server pada layanan music streaming, dilengkapi prototipe fungsional berbasis Node.js, Express, dan WebSocket.

---

## Daftar Isi

- [Struktur Proyek](#struktur-proyek)
- [Slide Akademik](#slide-akademik)
- [Prototipe MiniSpotify](#prototipe-minispotify)
- [Teknologi](#teknologi)

---

## Struktur Proyek

```
Minispotify/
  README.md                         <- (ini) dokumentasi utama proyek
  uas-clientserver.pdf              <- dokumen final UAS
  assets/screenshots/               <- tangkapan layar demo
  docs/
    project-plan.md                 <- rencana proyek
    slides/                         <- naskah slide presentasi (14 slide)
  implementation/
    minispotify/                    <- prototipe aplikasi yang dapat dijalankan
      server.js                     <- server utama (HTTP API + WebSocket)
      public/                       <- client browser (HTML, CSS, JS)
      data/songs.json               <- metadata lagu
      media/*.wav                   <- file audio demo
      scripts/
        generate-audio.js           <- generator audio sintetis
        smoke-test.js               <- pengujian integrasi otomatis
```

---

## Slide Akademik

Setiap slide membahas aspek spesifik dari arsitektur client-server dan implementasinya: konsep, analisis, hingga demonstrasi.

| # | Slide | Status |
|---|-------|--------|
| 1 | [Judul](docs/slides/01-judul.md) | Selesai |
| 2 | [Pendahuluan](docs/slides/02-pendahuluan.md) | Selesai |
| 3 | [Tinjauan Pustaka](docs/slides/03-tinjauan-pustaka.md) | Selesai |
| 4 | [Metodologi](docs/slides/04-metodologi.md) | Selesai |
| 5 | [Arsitektur Client-Server](docs/slides/05-arsitektur-client-server.md) | Selesai |
| 6 | [Konkurensi, Protokol, dan Data](docs/slides/06-konkurensi-protokol-data.md) | Selesai |
| 7 | [Aspek Keamanan](docs/slides/07-keamanan.md) | Selesai |
| 8 | [Desain Implementasi](docs/slides/08-desain-implementasi.md) | Selesai |
| 9 | [Hasil dan Demonstrasi](docs/slides/09-hasil-demonstrasi.md) | Selesai |
| 10 | [Pengujian dan Evaluasi](docs/slides/10-pengujian-evaluasi.md) | Belum |
| 11 | [Pembahasan](docs/slides/11-pembahasan.md) | Belum |
| 12 | [Kesimpulan dan Saran](docs/slides/12-kesimpulan-saran.md) | Belum |
| 13 | [Daftar Pustaka](docs/slides/13-daftar-pustaka.md) | Belum |
| 14 | [Lampiran](docs/slides/14-lampiran.md) | Belum |

Akumulasi nilai dari **project-plan.md** hingga slide **08-desain-implementasi.md** dan **09-hasil-demonstrasi.md** membentuk kerangka akademik proyek ini.

---

## Prototipe MiniSpotify

Prototipe dapat dijalankan dan diuji secara lokal. Masuk ke direktori implementasi untuk petunjuk lengkap:

```
cd implementation/minispotify/
```

### Memulai Cepat

```bash
npm install
npm run generate-audio
npm start
```

Buka `http://localhost:3000` pada browser, masukkan username, dan jelajahi fitur.

### Fitur

| Fitur | Endpoint | Cara Kerja |
|-------|----------|------------|
| Login | `POST /api/login` | Username dikirim, server mengembalikan token dummy |
| Daftar Lagu | `GET /api/songs` | Metadata dari `songs.json` dalam format JSON |
| Pencarian | `GET /api/search?q=...` | Filter berdasarkan judul, artis, atau genre |
| Streaming | `GET /stream/:id` | File WAV dikirim dengan dukungan HTTP range request |
| Real-time | WebSocket `ws://localhost:3000` | Broadcast aktivitas `now_playing` ke semua client |

Dokumentasi implementasi selengkapnya: [README implementasi](implementation/minispotify/README.md).

### Pengujian

```bash
npm run smoke-test
```

Smoke test memvalidasi seluruh endpoint dalam satu skenario: login, daftar lagu, pencarian, stream audio range request, dan WebSocket broadcast.

### Demonstrasi

Demo menampilkan server berjalan di `localhost:3000`, client login dan memuat daftar lagu, pencarian berdasarkan kata kunci, pemutaran audio, serta panel aktivitas real-time dari client lain. Tangkapan layar tersedia di `assets/screenshots/`.

---

## Teknologi

- **Runtime**: Node.js — event loop non-blocking untuk I/O jaringan.
- **HTTP**: Express.js — routing REST API.
- **Real-time**: ws — server dan client WebSocket.
- **Data**: JSON — format metadata dan pesan.
- **Client**: HTML, CSS, JavaScript vanila — tanpa framework.
- **Media**: Synthesized WAV — file audio lokal tanpa lisensi.

---

Proyek ini dibuat sebagai tugas UAS mata kuliah Client Server Programming.
