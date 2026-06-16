# Rencana Project

## Judul Sementara

**Analisis dan Implementasi Sederhana Aplikasi Music Streaming**

Nama aplikasi simulasi: **MiniSpotify**

## Fokus Kajian

Project ini mengkaji model client-server pada aplikasi music streaming seperti Spotify, tetapi implementasi sederhana tidak mereplikasi seluruh fitur Spotify. Fokus utamanya adalah cara client meminta daftar lagu, mencari lagu, memutar audio dari server, dan menerima pembaruan aktivitas secara real-time.

## Fitur Inti yang Dianalisis

1. Autentikasi pengguna.
2. Pengambilan daftar lagu dan metadata lagu.
3. Pencarian lagu berdasarkan judul atau artis.
4. Streaming audio sederhana dari server ke client.
5. Aktivitas real-time sederhana, misalnya status pengguna sedang memutar lagu tertentu.

## Fitur Inti yang Diimplementasikan

1. Login sederhana menggunakan username dan token dummy.
2. Endpoint HTTP untuk melihat daftar lagu.
3. Endpoint HTTP untuk mencari lagu.
4. Endpoint HTTP untuk streaming file audio statis.
5. WebSocket untuk mengirim status "now playing" ke client lain.

## Teknologi

- **Runtime:** Node.js
- **Server:** Express.js
- **Real-time:** WebSocket
- **Format data:** JSON
- **Client:** HTML, CSS, dan JavaScript sederhana di browser
- **Database simulasi:** File JSON atau array data lokal
- **Media:** File audio contoh berukuran kecil

## Alasan Pemilihan Teknologi

Node.js cocok untuk simulasi aplikasi music streaming sederhana karena menggunakan model event loop non-blocking yang relevan dengan aplikasi jaringan yang melayani banyak koneksi. Express.js memudahkan pembuatan HTTP API, sedangkan WebSocket dapat digunakan untuk menunjukkan komunikasi asinkron real-time antara server dan beberapa client.

## Batasan Implementasi

1. Tidak menggunakan sistem rekomendasi musik.
2. Tidak menggunakan DRM atau proteksi hak cipta audio.
3. Tidak menggunakan database produksi seperti PostgreSQL atau MongoDB.
4. Tidak membuat aplikasi mobile native.
5. File audio hanya digunakan sebagai contoh lokal.
6. Keamanan dibuat sederhana untuk kebutuhan pembelajaran, bukan standar produksi.

## Struktur Output

```text
UAS/
|-- assets/
|   |-- diagrams/
|   `-- screenshots/
|-- docs/
|   |-- project-plan.md
|   `-- slides/
|       |-- 01-judul.md
|       |-- 02-pendahuluan.md
|       |-- 03-tinjauan-pustaka.md
|       |-- 04-metodologi.md
|       |-- 05-arsitektur-client-server.md
|       |-- 06-konkurensi-protokol-data.md
|       |-- 07-keamanan.md
|       |-- 08-desain-implementasi.md
|       |-- 09-hasil-demonstrasi.md
|       |-- 10-pengujian-evaluasi.md
|       |-- 11-pembahasan.md
|       |-- 12-kesimpulan-saran.md
|       |-- 13-daftar-pustaka.md
|       `-- 14-lampiran.md
`-- implementation/
    `-- minispotify/
```

## Urutan Kerja

1. Finalisasi nama aplikasi, fitur inti, dan batasan masalah.
2. Menulis Slide 1 sampai Slide 4 sebagai dasar proposal/kerangka.
3. Membuat diagram arsitektur untuk Slide 5.
4. Menulis analisis konkurensi, protokol data, dan keamanan untuk Slide 6 sampai Slide 7.
5. Membuat implementasi Node.js + Express + WebSocket.
6. Mengambil screenshot demo server dan client.
7. Menulis Slide 8 sampai Slide 14 berdasarkan hasil implementasi.
