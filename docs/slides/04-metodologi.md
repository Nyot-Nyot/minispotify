# Slide 4: Metodologi Penelitian

## Pengantar Metodologi

Penelitian ini menggunakan pendekatan deskriptif-implementatif. Pendekatan deskriptif digunakan untuk menganalisis model client-server pada aplikasi music streaming, sedangkan pendekatan implementatif digunakan untuk membuat program sederhana yang mereplikasi fitur inti aplikasi tersebut. Dengan pendekatan ini, kajian tidak berhenti pada penjelasan teori, tetapi juga diuji melalui rancangan dan implementasi sistem sederhana bernama MiniSpotify.

Objek kajian pada penelitian ini adalah aplikasi music streaming sejenis Spotify, dengan fokus pada proses komunikasi antara client dan server. Fitur yang dianalisis meliputi autentikasi, pengambilan metadata lagu, pencarian lagu, streaming audio, komunikasi real-time, konkurensi server, dan keamanan dasar aplikasi jaringan.

## Metode Analisis

Metode analisis dilakukan melalui dua aktivitas utama, yaitu studi literatur dan observasi aplikasi sejenis.

Studi literatur digunakan untuk memahami konsep client-server, protokol HTTP, WebSocket, konkurensi server, dan keamanan aplikasi jaringan. Sumber yang digunakan meliputi buku jaringan komputer, standar resmi IETF, dokumentasi Node.js, dan panduan keamanan OWASP. Literatur tersebut menjadi dasar untuk menjelaskan bagaimana sistem music streaming bekerja secara konseptual.

Observasi aplikasi sejenis dilakukan dengan mengamati perilaku umum aplikasi music streaming dari sisi pengguna. Observasi difokuskan pada alur penggunaan, seperti login, melihat daftar lagu, mencari lagu, memilih lagu, memutar audio, dan melihat status aktivitas. Observasi ini tidak bertujuan membongkar sistem internal aplikasi asli, tetapi digunakan untuk memahami fitur inti yang dapat direplikasi secara sederhana.

## Metode Perancangan

Perancangan sistem dilakukan dengan membuat diagram arsitektur dan alur komunikasi. Diagram arsitektur digunakan untuk menunjukkan pembagian komponen client, server, data lagu, file audio, dan koneksi WebSocket. Alur komunikasi digunakan untuk menjelaskan urutan interaksi antara client dan server, mulai dari login hingga pemutaran lagu.

Pada tahap perancangan, sistem dibatasi menjadi empat komponen utama:

1. **Client browser:** menampilkan antarmuka pengguna, daftar lagu, form pencarian, audio player, dan status real-time.
2. **HTTP API server:** menangani login, daftar lagu, pencarian lagu, dan endpoint streaming audio.
3. **WebSocket server:** menangani pesan real-time seperti status lagu yang sedang diputar.
4. **Data lokal:** menyimpan metadata lagu dan file audio contoh.

Pembatasan komponen ini dilakukan agar implementasi tetap sederhana, tetapi masih mencerminkan prinsip utama aplikasi music streaming berbasis client-server.

## Metode Implementasi

Implementasi MiniSpotify menggunakan Node.js sebagai runtime utama. Express.js digunakan untuk membangun HTTP API karena menyediakan struktur routing yang sederhana dan mudah diuji. WebSocket digunakan untuk membuat komunikasi real-time antara server dan beberapa client. Client dibuat menggunakan HTML, CSS, dan JavaScript agar dapat langsung dijalankan melalui browser.

Teknologi yang digunakan adalah:

1. **Node.js:** menjalankan server berbasis event loop dan I/O non-blocking.
2. **Express.js:** menyediakan endpoint HTTP untuk fitur login, daftar lagu, pencarian, dan streaming.
3. **WebSocket:** mengirim status pemutaran lagu secara real-time.
4. **JSON:** format pertukaran data metadata lagu dan pesan client-server.
5. **HTML/CSS/JavaScript:** membangun antarmuka client sederhana.

Fitur yang diimplementasikan meliputi login dummy, daftar lagu, pencarian lagu, streaming audio dari file lokal, dan broadcast status "now playing" melalui WebSocket. Sistem tidak menggunakan database produksi; data lagu disimpan dalam file atau struktur data lokal agar fokus penelitian tetap pada komunikasi client-server.

## Metode Pengujian

Pengujian dilakukan menggunakan pendekatan black-box, yaitu menguji sistem dari sisi input dan output tanpa memeriksa detail internal kode pada saat pengujian. Pengujian difokuskan pada apakah fitur yang dirancang dapat berjalan sesuai skenario.

Parameter pengujian meliputi:

1. Keberhasilan login dengan input yang valid.
2. Kemampuan server mengirim daftar lagu.
3. Kemampuan fitur pencarian mengembalikan hasil yang sesuai.
4. Kemampuan client memutar audio melalui endpoint streaming.
5. Kemampuan WebSocket mengirim status "now playing" ke client lain.
6. Respons sistem terhadap input kosong atau tidak valid.
7. Kemampuan server menangani lebih dari satu client secara bersamaan.

Hasil pengujian akan disajikan dalam bentuk tabel pada Slide 10, berisi skenario, input, hasil yang diharapkan, hasil aktual, dan status pengujian.

## Alur Penelitian

```mermaid
flowchart TD
    A["Identifikasi objek kajian"] --> B["Studi literatur"]
    B --> C["Observasi fitur inti"]
    C --> D["Perancangan sistem"]
    D --> E["Implementasi prototipe"]
    E --> F["Pengujian black-box"]
    F --> G["Evaluasi hasil"]
    G --> H["Kesimpulan dan saran"]
```

## Luaran Penelitian

Luaran penelitian ini terdiri dari:

1. Analisis model client-server pada aplikasi music streaming.
2. Rancangan arsitektur MiniSpotify sebagai prototipe aplikasi streaming audio sederhana.
3. Implementasi program berbasis Node.js, Express, dan WebSocket.
4. Dokumentasi hasil demonstrasi server dan client.
5. Tabel pengujian dan evaluasi fitur inti.
6. Kesimpulan mengenai kesesuaian implementasi dengan konsep client-server.

## Ringkasan untuk Ditampilkan di Slide

Jika isi metodologi ini dipadatkan ke satu slide, poin utama yang dapat ditampilkan adalah:

1. Pendekatan: deskriptif-implementatif.
2. Analisis: studi literatur dan observasi aplikasi music streaming.
3. Perancangan: diagram arsitektur dan alur komunikasi client-server.
4. Implementasi: Node.js, Express.js, WebSocket, JSON, HTML/CSS/JavaScript.
5. Pengujian: black-box testing dengan skenario fitur inti dan konkurensi sederhana.
