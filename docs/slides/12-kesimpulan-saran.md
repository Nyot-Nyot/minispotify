# Slide 12: Kesimpulan dan Saran

## Pengantar

Bab ini menyajikan kesimpulan dari analisis dan implementasi MiniSpotify, serta saran untuk pengembangan selanjutnya. Kesimpulan disusun berdasarkan rumusan masalah yang diajukan pada awal kajian, sedangkan saran diarahkan untuk pengembangan sistem yang lebih lengkap di masa mendatang.

## Kesimpulan

Berdasarkan analisis, implementasi, dan pengujian yang telah dilakukan, dapat disimpulkan beberapa hal berikut:

### 1. Arsitektur Client-Server pada Aplikasi Music Streaming

Aplikasi music streaming seperti Spotify menerapkan model client-server dua lapis yang diperluas dengan infrastruktur pendukung seperti CDN, load balancer, dan microservices. Client bertanggung jawab menampilkan antarmuka dan mengelola pemutaran audio, sedangkan server menangani autentikasi, data lagu, pencarian, streaming file audio, serta komunikasi real-time. Komunikasi antara client dan server terjadi melalui protokol HTTP untuk operasi request-response dan WebSocket untuk pertukaran data real-time.

### 2. Protokol Komunikasi

HTTP dan WebSocket memiliki peran yang berbeda dan saling melengkapi. HTTP digunakan secara efektif untuk login, pengambilan metadata lagu, pencarian, dan streaming file audio dengan dukungan range request. WebSocket menyediakan jalur komunikasi full-duplex yang memungkinkan server menyebarkan aktivitas pengguna secara langsung ke client lain tanpa polling. Pada MiniSpotify, pemisahan peran ini terbukti berjalan sesuai rancangan.

### 3. Konkurensi Server

Node.js dengan model event loop dan I/O non-blocking mampu menangani banyak koneksi secara bersamaan tanpa perlu membuat thread terpisah untuk setiap client. Meskipun berjalan pada satu thread utama, server tetap responsif karena operasi I/O -- termasuk pembacaan file audio dan komunikasi WebSocket -- tidak memblokir event loop. Pengujian menunjukkan bahwa server dapat melayani request HTTP dan WebSocket dari beberapa client dalam waktu yang hampir bersamaan.

### 4. Keamanan Aplikasi Music Streaming

Ancaman keamanan utama pada aplikasi music streaming meliputi MITM, sniffing, injection, authentication failure, dan unauthorized access. Pada sistem produksi, ancaman ini dimitigasi melalui HTTPS/TLS, autentikasi yang kuat, validasi input, kontrol akses, dan rate limiting. MiniSpotify menerapkan prinsip dasar keamanan dalam bentuk token autentikasi, validasi input username dan query pencarian, pembatasan akses endpoint, serta pencegahan path traversal pada akses file audio.

### 5. Implementasi Sederhana

MiniSpotify berhasil diimplementasikan sebagai prototipe music streaming sederhana dengan lima fitur inti. Seluruh fitur telah diuji melalui skenario black-box testing dan menunjukkan hasil yang sesuai dengan rancangan. Implementasi ini membuktikan bahwa konsep client-server, HTTP, WebSocket, dan event-driven server dapat diterapkan dalam program sederhana yang fungsional dan dapat diuji.

## Saran

Beberapa saran untuk pengembangan selanjutnya adalah sebagai berikut:

1. **Penambahan database**: metadata lagu dan sesi pengguna sebaiknya disimpan dalam database seperti PostgreSQL atau SQLite agar data lebih persisten dan mendukung operasi CRUD yang lebih kompleks.

2. **Sistem autentikasi yang lebih kuat**: token dummy dapat diganti dengan JWT (JSON Web Token) yang memiliki masa berlaku dan mekanisme refresh token. Password pengguna sebaiknya di-hash menggunakan algoritma yang aman seperti bcrypt.

3. **HTTPS/TLS**: server sebaiknya dijalankan dengan sertifikat TLS untuk mengenkripsi komunikasi antara client dan server, terutama jika sistem diakses melalui jaringan publik.

4. **Manajemen pengguna**: sistem dapat dikembangkan dengan fitur registrasi, profil pengguna, dan playlist pribadi.

5. **Upload lagu**: pengguna dapat diberi kemampuan untuk mengunggah file audio mereka sendiri, yang kemudian diproses dan disimpan oleh server.

6. **Rate limiting**: server perlu dilengkapi dengan pembatasan jumlah request dari satu client dalam periode waktu tertentu untuk mencegah penyalahgunaan sumber daya.

7. **Pengujian konkurensi skala besar**: server perlu diuji dengan jumlah client yang lebih besar untuk mengevaluasi performa event loop Node.js dalam kondisi beban tinggi.

8. **Dukungan format audio tambahan**: selain WAV, server dapat dikembangkan untuk mendukung format audio yang lebih umum seperti MP3, AAC, atau OGG, serta mendukung streaming adaptif.

9. **Antarmuka pengguna yang lebih baik**: client dapat dikembangkan menggunakan framework modern seperti React atau Vue.js untuk pengalaman pengguna yang lebih interaktif.

10. **Kontainerisasi**: aplikasi dapat dikemas menggunakan Docker untuk memudahkan distribusi dan deployment.

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Arsitektur client-server pada music streaming memisahkan antarmuka pengguna, logika server, dan data secara jelas.
2. HTTP dan WebSocket berperan saling melengkapi dalam komunikasi client-server.
3. Event loop Node.js memungkinkan penanganan banyak koneksi secara bersamaan.
4. Keamanan dasar perlu diterapkan meskipun dalam implementasi sederhana.
5. MiniSpotify berhasil diimplementasikan dan diuji dengan hasil sesuai rancangan.
6. Pengembangan selanjutnya dapat mencakup database, autentikasi kuat, HTTPS, dan fitur pengguna yang lebih lengkap.