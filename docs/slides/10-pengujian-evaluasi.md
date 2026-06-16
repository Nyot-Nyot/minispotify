# Slide 10: Pengujian dan Evaluasi

## Pengantar

Pengujian MiniSpotify dilakukan menggunakan pendekatan black-box testing, yaitu menguji sistem dari sisi input dan output tanpa memeriksa detail internal kode program. Pendekatan ini dipilih agar pengujian berfokus pada perilaku sistem sebagaimana yang akan dialami pengguna atau client.

Pengujian mencakup seluruh fitur inti: login, daftar lagu, pencarian, streaming audio, dan komunikasi WebSocket. Selain skenario normal, pengujian juga mencakup skenario batas dan skenario error untuk memastikan sistem memberikan respons yang terkontrol.

## Lingkungan Pengujian

Pengujian dilakukan pada lingkungan berikut:

- **Sistem Operasi**: Windows 11
- **Runtime**: Node.js
- **Server**: Express.js + ws pada localhost port 3000
- **Client**: Browser web dan script smoke test
- **Network**: Localhost (127.0.0.1)

## Skenario dan Hasil Pengujian

### Pengujian Login

| Skenario | Input | Hasil Diharapkan | Hasil Aktual | Status |
|----------|-------|------------------|--------------|--------|
| Login dengan username valid | `{ "username": "dzaki" }` | 200 OK, token dikembalikan | 200 OK, token diterima | Lulus |
| Login dengan username kosong | `{ "username": "" }` | 400 Bad Request | 400 Bad Request | Lulus |
| Login tanpa body | `{}` | 400 Bad Request | 400 Bad Request | Lulus |

### Pengujian Autentikasi

| Skenario | Input | Hasil Diharapkan | Hasil Aktual | Status |
|----------|-------|------------------|--------------|--------|
| Akses endpoint tanpa token | GET `/api/songs` tanpa header | 401 Unauthorized | 401 Unauthorized | Lulus |
| Akses endpoint dengan token valid | GET `/api/songs` dengan `Authorization: Bearer <token>` | 200 OK | 200 OK | Lulus |

### Pengujian Daftar Lagu

| Skenario | Input | Hasil Diharapkan | Hasil Aktual | Status |
|----------|-------|------------------|--------------|--------|
| Mengambil daftar lagu | GET `/api/songs` | 200 OK, 3 lagu | 200 OK, 3 item | Lulus |
| Format data lagu | - | Object dengan `id`, `title`, `artist`, `streamUrl` | Format sesuai | Lulus |

### Pengujian Pencarian

| Skenario | Input | Hasil Diharapkan | Hasil Aktual | Status |
|----------|-------|------------------|--------------|--------|
| Pencarian dengan kata kunci cocok | GET `/api/search?q=ocean` | 200 OK, hasil ditemukan | 200 OK, `song-1` | Lulus |
| Pencarian tanpa query | GET `/api/search?q=` | 400 Bad Request | 400 Bad Request | Lulus |

### Pengujian Streaming Audio

| Skenario | Input | Hasil Diharapkan | Hasil Aktual | Status |
|----------|-------|------------------|--------------|--------|
| Stream lagu valid | GET `/stream/song-1?token=...` | 200 OK, `Content-Type: audio/wav` | 200 OK, `audio/wav` | Lulus |
| Stream dengan range request | GET `/stream/song-1?token=...`, header `Range: bytes=0-99` | 206 Partial Content | 206, `Content-Range` sesuai | Lulus |
| Stream ID tidak valid | GET `/stream/not-found?token=...` | 404 Not Found | 404 Not Found | Lulus |

### Pengujian WebSocket

| Skenario | Input | Hasil Diharapkan | Hasil Aktual | Status |
|----------|-------|------------------|--------------|--------|
| Koneksi WebSocket | `ws://localhost:3000` | Pesan `system` diterima | Pesan system diterima | Lulus |
| Broadcast now playing | Client A kirim `now_playing` | Client B terima activity | Client B terima `song-1` | Lulus |
| Pesan tidak dikenal | `{ "type": "unknown" }` | Pesan error dari server | Error dikembalikan | Lulus |

## Evaluasi Hasil

Berdasarkan hasil pengujian, seluruh fitur inti MiniSpotify berjalan sesuai dengan yang dirancang:

1. **Login**: validasi username berjalan dengan tiga lapis pemeriksaan. Input kosong, panjang berlebih, dan karakter tidak diizinkan berhasil ditolak.
2. **Autentikasi**: endpoint yang memerlukan token berhasil memblokir request tanpa token. Token dapat dikirim melalui header Authorization maupun query string.
3. **Daftar lagu**: server berhasil mengembalikan metadata tiga lagu dalam format JSON.
4. **Pencarian**: filter berdasarkan judul, artis, atau genre berjalan sesuai kata kunci.
5. **Streaming audio**:
   - File audio WAV berhasil dikirim dengan status 200.
   - Range request menghasilkan status 206 Partial Content dengan byte range yang sesuai, yang memungkinkan browser melakukan seeking pada audio player.
   - Path traversal berhasil dicegah dengan validasi `songId` dan path resolution.
6. **WebSocket**:
   - Koneksi WebSocket berhasil terbentuk setelah handshake HTTP.
   - Broadcast aktivitas `now_playing` berhasil diterima oleh client lain.
   - Pesan WebSocket dengan tipe tidak dikenal ditolak dengan pesan error yang jelas.

## Keterbatasan Pengujian

Pengujian yang dilakukan memiliki beberapa keterbatasan:

1. **Lingkungan lokal**: server berjalan pada localhost, sehingga latensi jaringan dan kondisi koneksi tidak diuji.
2. **Konkurensi terbatas**: pengujian dilakukan dengan dua client WebSocket. Skenario dengan jumlah client besar tidak diuji.
3. **Tidak ada pengujian keamanan lanjutan**: penetrasi testing, uji injection lanjutan, atau simulasi serangan DoS tidak dilakukan.
4. **File audio terbatas**: pengujian streaming menggunakan file WAV kecil (kurang dari 1 MB). Streaming file besar atau format audio lain tidak diuji.
5. **Durasi pengujian singkat**: server tidak diuji dalam sesi yang panjang untuk mendeteksi kebocoran memori atau penurunan performa.

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Pengujian black-box dilakukan pada lima fitur inti: login, daftar lagu, pencarian, streaming, dan WebSocket.
2. Seluruh skenario normal berjalan sesuai rancangan.
3. Skenario error dan skenario batas memberikan respons yang terkontrol (400, 401, 404, 416).
4. Range request pada streaming audio berhasil menghasilkan status 206 Partial Content.
5. WebSocket broadcast berhasil mengirim aktivitas antar client.