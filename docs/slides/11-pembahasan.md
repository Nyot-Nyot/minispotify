# Slide 11: Pembahasan

## Pengantar

Bagian ini membahas kesesuaian antara hasil implementasi MiniSpotify dengan konsep client-server yang telah dijelaskan pada tinjauan pustaka. Pembahasan tidak hanya berfokus pada keberhasilan teknis, tetapi juga pada pemaknaan hasil implementasi dalam konteks arsitektur client-server, protokol komunikasi, konkurensi, dan keamanan.

## Kesesuaian dengan Konsep Client-Server

MiniSpotify menerapkan model client-server dengan pemisahan tanggung jawab yang jelas. Server mengelola data lagu, file audio, dan sesi pengguna, sedangkan client hanya menampilkan antarmuka dan mengirim request. Sepanjang implementasi, client tidak pernah mengakses file audio atau metadata secara langsung. Setiap akses terhadap sumber daya server harus melalui endpoint yang telah ditentukan.

Pemisahan ini sesuai dengan prinsip yang dijelaskan oleh Kurose dan Ross (2021), di mana server menyediakan layanan melalui antarmuka yang telah disepakati, dan client tidak perlu mengetahui detail implementasi internal server. Pada MiniSpotify, antarmuka tersebut berupa endpoint HTTP dan WebSocket dengan format pesan JSON.

## HTTP sebagai Protokol Request-Response

HTTP berhasil digunakan untuk empat dari lima fitur inti. Endpoint login, daftar lagu, pencarian, dan streaming audio semuanya menggunakan mekanisme request-response. Setiap request bersifat independen -- server tidak perlu menyimpan konteks komunikasi sebelumnya di luar token autentikasi. Sifat stateless ini sesuai dengan definisi Fielding et al. (2022) dan memudahkan pengujian karena setiap endpoint dapat diuji secara terpisah.

Satu temuan penting adalah penggunaan query string untuk membawa token pada endpoint streaming. Dalam praktik standar, token biasanya dikirim melalui header Authorization. Namun, browser tidak menyediakan cara mudah bagi elemen `<audio>` untuk menambahkan header kustom. Karena itu, token dikirim melalui query string pada URL stream. Pendekatan ini memang kurang aman dibandingkan header (URL berpotensi tercatat di log server atau riwayat browser), tetapi menunjukkan adanya kompromi teknis antara kemudahan implementasi dan keamanan dalam sistem sederhana.

## WebSocket untuk Komunikasi Real-Time

WebSocket pada MiniSpotify berhasil menunjukkan salah satu keunggulan utama protokol full-duplex, yaitu server dapat menyebarkan pesan ke client secara langsung tanpa perlu menunggu request dari client. Ketika client A mengirim pesan `now_playing`, server langsung memproses dan mengirim broadcast ke seluruh client lain yang terhubung.

Pola broadcast ini sederhana, tetapi mencerminkan dasar dari fitur real-time pada aplikasi music streaming. Fette dan Melnikov (2011) menjelaskan bahwa WebSocket memungkinkan komunikasi dua arah yang efisien. MiniSpotify memanfaatkan efisiensi tersebut meskipun dalam skala yang sangat terbatas.

Namun, perlu dicatat bahwa broadcast pada MiniSpotify tidak membedakan ruang atau sesi. Setiap pesan dikirim ke semua client yang terhubung. Dalam aplikasi produksi, broadcast biasanya dibatasi berdasarkan ruang, grup, atau hubungan pertemanan.

## Konkurensi pada Server Node.js

Meskipun MiniSpotify berjalan pada satu thread, server tetap mampu melayani banyak client secara bersamaan. Node.js menggunakan event loop untuk menangani operasi I/O secara non-blocking. Ketika server membaca file audio untuk streaming, thread utama tidak terblokir dan tetap dapat menerima request HTTP lain atau pesan WebSocket baru.

Dalam pengujian, server berhasil menangani request daftar lagu dari client A, stream audio untuk client B, dan pesan WebSocket dari client C dalam waktu yang hampir bersamaan. Hal ini sesuai dengan penjelasan OpenJS Foundation tentang cara kerja event loop dan I/O non-blocking pada Node.js.

Perlu dipahami bahwa konkurensi pada Node.js bukanlah paralelisme sejati (dalam arti mengeksekusi banyak instruksi bersamaan pada banyak core CPU). Namun, untuk aplikasi yang banyak melibatkan operasi jaringan dan file -- seperti MiniSpotify -- model event loop sudah cukup efektif.

## Keamanan dalam Implementasi Sederhana

Keamanan pada MiniSpotify tidak setara dengan aplikasi produksi, tetapi beberapa prinsip dasar telah diterapkan:

1. **Validasi input**: username diperiksa panjang dan karakternya. Query pencarian juga dibatasi panjangnya.
2. **Kontrol akses endpoint**: endpoint daftar lagu, pencarian, dan streaming memerlukan token.
3. **Path traversal prevention**: server tidak menerima path file dari client. File dipilih berdasarkan `songId` yang dicocokkan dengan metadata internal.
4. **Error handling**: pesan error tidak menampilkan path internal server atau stack trace.

Penerapan prinsip ini sesuai dengan sebagian rekomendasi OWASP Foundation (2021), meskipun dalam bentuk yang sangat sederhana. Token yang digunakan bersifat dummy dan tidak memiliki mekanisme kedaluwarsa, refresh, atau enkripsi. HTTPS juga tidak digunakan karena server berjalan secara lokal.

## Keterbatasan dan Catatan Kritis

Beberapa keterbatasan MiniSpotify perlu diakui untuk memberikan gambaran yang jujur tentang hasil implementasi:

1. **Token dummy**: token tidak dienkripsi dan tidak memiliki masa berlaku. Sistem ini tidak cocok untuk lingkungan produksi mana pun.
2. **Database lokal**: metadata lagu disimpan dalam file JSON. Operasi CRUD yang lebih kompleks tidak mungkin dilakukan tanpa sistem penyimpanan yang lebih baik.
3. **File audio sintetis**: audio WAV yang digunakan sangat pendek (8 detik). Mekanisme streaming untuk file besar belum diuji secara memadai.
4. **Manajemen sesi**: sesi hanya disimpan dalam Map di memori. Jika server dimatikan, seluruh sesi hilang.
5. **Tidak ada manajemen pengguna**: tidak ada registrasi, password, atau profil. Username dapat digunakan oleh siapa saja.
6. **Tidak ada rate limiting**: server tidak memiliki proteksi terhadap request berlebihan dari client.

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Implementasi MiniSpotify sesuai dengan prinsip client-server: pemisahan tanggung jawab, antarmuka endpoint, dan format data terstruktur.
2. HTTP dan WebSocket berjalan sesuai peran masing-masing: request-response untuk fitur utama, dan full-duplex untuk real-time.
3. Event loop Node.js memungkinkan server menangani banyak koneksi tanpa threading manual.
4. Keamanan dasar diterapkan melalui validasi input, token, dan kontrol akses, meskipun belum setara standar produksi.
5. Keterbatasan utama meliputi token dummy, penyimpanan di memori, dan tidak adanya fitur manajemen pengguna.

## Referensi

Fielding, R., Nottingham, M., & Reschke, J. (2022). *HTTP semantics* (RFC 9110). Internet Engineering Task Force. https://doi.org/10.17487/RFC9110

Fette, I., & Melnikov, A. (2011). *The WebSocket protocol* (RFC 6455). Internet Engineering Task Force. https://doi.org/10.17487/RFC6455

Kurose, J. F., & Ross, K. W. (2021). *Computer networking: A top-down approach* (8th ed.). Pearson.

OpenJS Foundation. (n.d.). *The Node.js event loop*. Node.js. https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick

OWASP Foundation. (2021). *OWASP Top 10:2021*. https://owasp.org/Top10/2021/