# Slide 9: Hasil Implementasi dan Demonstrasi

## Pengantar

Bagian ini menampilkan hasil implementasi MiniSpotify setelah server dan client berhasil dijalankan. Demonstrasi dilakukan untuk membuktikan bahwa fitur inti aplikasi berjalan sesuai rancangan: server aktif pada port `3000`, client dapat login, daftar lagu dapat dimuat, pencarian berjalan, audio dapat diputar melalui endpoint streaming, dan pesan real-time dapat diterima melalui WebSocket.

## Server Berjalan dan Smoke Test

![Terminal server dan smoke test](<D:/Documents/kuliah/semester 6/client server programming/UAS/assets/screenshots/minispotify-00-terminal.svg>)

Gambar di atas menunjukkan server MiniSpotify berjalan pada `http://localhost:3000`. Output juga memperlihatkan hasil smoke test yang memeriksa beberapa skenario utama: endpoint tanpa token ditolak, login berhasil, daftar lagu berhasil dimuat, pencarian berhasil, stream audio mengembalikan `audio/wav`, range request menghasilkan status `206`, dan WebSocket berhasil menerima aktivitas `now_playing`.

## Halaman Login Client

![Halaman login MiniSpotify](<D:/Documents/kuliah/semester 6/client server programming/UAS/assets/screenshots/minispotify-01-login.png>)

Gambar ini menunjukkan halaman awal client MiniSpotify. Pada tahap ini, pengguna belum login sehingga dashboard masih terkunci. Client hanya menampilkan form username untuk mendapatkan token dummy dari server melalui endpoint `POST /api/login`.

## Dashboard Setelah Login

![Dashboard setelah login](<D:/Documents/kuliah/semester 6/client server programming/UAS/assets/screenshots/minispotify-02-dashboard.png>)

Setelah login berhasil, client menerima token dari server dan menggunakan token tersebut untuk mengambil daftar lagu melalui endpoint `GET /api/songs`. Dashboard menampilkan tiga lagu demo: **Ocean Lights**, **City Drive**, dan **Morning Signal**. Pada bagian atas juga terlihat status `Realtime: terhubung`, yang menunjukkan koneksi WebSocket aktif.

## Hasil Pencarian Lagu

![Hasil pencarian lagu](<D:/Documents/kuliah/semester 6/client server programming/UAS/assets/screenshots/minispotify-03-search.png>)

Gambar ini menunjukkan fitur pencarian lagu. Ketika pengguna memasukkan kata kunci `city`, client mengirim request ke endpoint `GET /api/search?q=city`. Server mencari metadata lagu berdasarkan judul, artis, atau genre, lalu mengembalikan hasil yang cocok. Pada contoh ini, hasil pencarian menampilkan lagu **City Drive**.

## Pemutaran Audio

![Audio player saat lagu diputar](<D:/Documents/kuliah/semester 6/client server programming/UAS/assets/screenshots/minispotify-04-playing.png>)

Gambar ini menunjukkan client ketika lagu **City Drive** dipilih. Audio player diarahkan ke endpoint streaming `/stream/song-2` dengan token akses. Jika browser memblokir autoplay, pengguna tetap dapat menekan tombol play pada audio player. Endpoint streaming mengirim file audio WAV dari folder lokal server dan mendukung HTTP range request.

## Aktivitas Real-Time WebSocket

![Aktivitas realtime WebSocket](<D:/Documents/kuliah/semester 6/client server programming/UAS/assets/screenshots/minispotify-05-realtime.png>)

Gambar ini menunjukkan panel aktivitas real-time pada client penerima. Ketika client lain mengirim pesan WebSocket bertipe `now_playing`, server melakukan broadcast pesan aktivitas ke client yang sedang terhubung. Pesan **"dzaki sedang memutar Ocean Lights"** membuktikan bahwa jalur komunikasi WebSocket berjalan dan client dapat menerima pembaruan secara asinkron.

## Ringkasan Hasil Demonstrasi

| Fitur | Bukti Demonstrasi | Status |
|---|---|---|
| Server berjalan | Server aktif di `localhost:3000` | Berhasil |
| Login client | Form login menerima username dan token dibuat | Berhasil |
| Daftar lagu | Tiga lagu demo tampil pada dashboard | Berhasil |
| Pencarian lagu | Query `city` menampilkan **City Drive** | Berhasil |
| Streaming audio | Audio player memakai endpoint `/stream/:id` | Berhasil |
| Range request | Smoke test menerima status `206` | Berhasil |
| WebSocket | Aktivitas `now_playing` tampil di client penerima | Berhasil |

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Server MiniSpotify berjalan pada port `3000`.
2. Client berhasil login dan mengambil daftar lagu dari server.
3. Fitur pencarian mengembalikan hasil sesuai kata kunci.
4. Audio player memutar file WAV melalui endpoint streaming.
5. WebSocket berhasil menampilkan aktivitas real-time dari client lain.
