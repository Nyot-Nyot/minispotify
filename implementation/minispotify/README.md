# MiniSpotify

MiniSpotify adalah prototipe music streaming sederhana untuk kajian client-server. Sistem ini memakai Node.js, Express, dan WebSocket untuk menunjukkan login sederhana, pengambilan daftar lagu, pencarian, streaming audio, dan status real-time.

## Fitur

1. Login dummy berbasis username dan token.
2. HTTP API untuk daftar lagu dan pencarian.
3. HTTP stream untuk file audio WAV lokal.
4. WebSocket untuk broadcast status "now playing".
5. Client browser sederhana dengan audio player.

## Instalasi

```bash
npm install
npm run generate-audio
npm start
```

Server berjalan pada:

```text
http://localhost:3000
```

Jika `node` atau `npm` tidak tersedia pada PATH, project tetap dapat dijalankan dengan Node.js lokal yang tersedia di lingkungan pengembangan:

```powershell
& "C:\Users\dzaki\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server.js
```

## Pengujian Singkat

Setelah server berjalan, smoke test dapat dijalankan dari terminal lain:

```bash
npm run smoke-test
```

Atau menggunakan Node.js lokal:

```powershell
& "C:\Users\dzaki\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" scripts\smoke-test.js
```

Smoke test memeriksa login, validasi token, daftar lagu, pencarian, stream audio, dan broadcast WebSocket.

## Endpoint

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/login` | Login dengan username |
| GET | `/api/songs` | Mengambil daftar lagu |
| GET | `/api/search?q=...` | Mencari lagu |
| GET | `/stream/:id` | Streaming file audio |

Endpoint selain login memerlukan token:

```text
Authorization: Bearer <token>
```

Untuk audio player browser, token juga dapat dikirim melalui query string:

```text
/stream/song-1?token=<token>
```

## Skenario Demo

1. Jalankan server.
2. Buka `http://localhost:3000` pada browser.
3. Login dengan username sederhana.
4. Lihat daftar lagu.
5. Cari lagu berdasarkan judul, artis, atau genre.
6. Putar salah satu lagu.
7. Buka tab browser kedua, login, lalu amati aktivitas real-time ketika tab pertama memutar lagu.

## Catatan Keamanan

Sistem ini dibuat untuk pembelajaran. Token yang digunakan adalah token dummy dan tidak setara dengan keamanan produksi. Pada sistem produksi, komunikasi perlu menggunakan HTTPS/TLS, autentikasi yang lebih kuat, kontrol akses yang lengkap, rate limiting, dan monitoring.
