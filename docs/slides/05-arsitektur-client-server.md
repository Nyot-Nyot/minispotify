# Slide 5: Arsitektur Client-Server (Analisis)

## Pengantar

Arsitektur client-server pada aplikasi music streaming dirancang untuk memisahkan fungsi antarmuka pengguna, pemrosesan data, autentikasi, penyimpanan metadata, dan pengiriman file audio. Pemisahan ini penting karena aplikasi streaming melayani banyak pengguna secara bersamaan dan harus mengirimkan data dengan karakteristik yang berbeda. Metadata lagu berukuran kecil dan cocok dikirim sebagai JSON, sedangkan file audio berukuran lebih besar dan membutuhkan mekanisme transfer yang stabil.

Pada aplikasi music streaming seperti Spotify, client tidak menyimpan seluruh katalog lagu secara permanen. Client meminta metadata dan konten audio kepada server sesuai kebutuhan pengguna. Server kemudian menentukan apakah pengguna memiliki akses, mengambil metadata lagu, memilih sumber audio yang sesuai, dan mengirimkan data melalui jaringan.

## Arsitektur Umum Aplikasi Music Streaming

Secara konseptual, aplikasi music streaming modern dapat terdiri dari beberapa komponen utama: client, API gateway, authentication service, catalog service, streaming service, database, object storage, CDN, dan layanan real-time. Tidak semua komponen tersebut harus berada dalam satu server fisik. Pada sistem produksi, komponen biasanya dipisah agar lebih mudah diskalakan, diamankan, dan dipelihara.

```mermaid
flowchart LR
    Client["Client Web atau Mobile"] --> Gateway["API Gateway"]
    Gateway --> Auth["Authentication Service"]
    Gateway --> Catalog["Catalog Service"]
    Gateway --> Realtime["Realtime Service"]
    Catalog --> DB["Metadata Database"]
    Gateway --> Stream["Streaming Service"]
    Stream --> Storage["Audio Object Storage"]
    Storage --> CDN["CDN"]
    CDN --> Client
    Realtime --> Client
```

Diagram tersebut menunjukkan bahwa permintaan client tidak selalu langsung diarahkan ke satu server tunggal. Pada sistem besar, API gateway dapat menjadi pintu masuk untuk request client. Authentication service menangani identitas pengguna, catalog service menangani data lagu dan playlist, streaming service menangani akses audio, database menyimpan metadata, object storage menyimpan file audio, dan CDN membantu mendistribusikan audio dari lokasi yang lebih dekat ke pengguna.

## Komponen Client

Client adalah aplikasi yang digunakan pengguna untuk berinteraksi dengan layanan music streaming. Client dapat berupa aplikasi mobile, aplikasi desktop, atau web browser. Tanggung jawab client meliputi:

1. Menampilkan antarmuka pengguna.
2. Mengirim request login.
3. Menampilkan daftar lagu dan hasil pencarian.
4. Mengirim permintaan pemutaran audio.
5. Menjalankan audio player.
6. Menerima status real-time, misalnya aktivitas pemutaran lagu.

Client tidak seharusnya memiliki akses langsung ke database atau penyimpanan internal server. Semua akses dilakukan melalui endpoint yang disediakan oleh server. Pola ini membuat server tetap dapat mengontrol validasi input, autentikasi, otorisasi, dan format data yang dikirim.

## Komponen Server

Server merupakan pusat pemrosesan layanan. Pada aplikasi music streaming, server tidak hanya mengembalikan halaman atau data statis, tetapi juga menangani autentikasi, pencarian katalog, akses file audio, dan komunikasi real-time. Server dapat dibagi menjadi beberapa bagian logis:

1. **API server:** menerima request HTTP dari client dan mengembalikan respons JSON.
2. **Authentication service:** memverifikasi identitas pengguna dan menerbitkan token akses.
3. **Catalog service:** menyediakan data lagu, artis, album, dan playlist.
4. **Streaming service:** mengirim file audio atau potongan audio kepada client.
5. **Realtime service:** mengirim pesan asinkron seperti status "now playing".

Pada implementasi MiniSpotify, beberapa fungsi tersebut disatukan dalam satu server Node.js agar sistem tetap sederhana. Walaupun demikian, pembagian logisnya tetap digunakan dalam analisis agar hubungan dengan arsitektur aplikasi streaming asli tetap jelas.

## Database, Storage, dan CDN

Dalam aplikasi music streaming, metadata dan file audio biasanya disimpan pada tempat yang berbeda. Metadata seperti judul lagu, nama artis, durasi, genre, dan alamat file dapat disimpan dalam database. File audio berukuran besar lebih sesuai disimpan pada object storage. Untuk mempercepat distribusi, file audio dapat didistribusikan melalui CDN.

Pemisahan ini memiliki beberapa keuntungan:

1. Query metadata dapat dilakukan dengan cepat melalui database.
2. File audio tidak membebani database relasional.
3. CDN dapat mengurangi latensi pengiriman audio.
4. Server aplikasi tidak harus selalu mengirim seluruh file dari lokasi pusat.
5. Sistem lebih mudah diskalakan ketika jumlah pengguna meningkat.

Pada MiniSpotify, database produksi dan CDN tidak digunakan. Metadata lagu disimpan sebagai data lokal, sedangkan file audio contoh disimpan pada folder lokal server. Penyederhanaan ini dilakukan agar fokus implementasi tetap pada komunikasi client-server.

## Protokol Komunikasi

Arsitektur music streaming menggunakan beberapa pola komunikasi. HTTP digunakan untuk request-response, seperti login, daftar lagu, pencarian, dan pengambilan file audio. WebSocket digunakan untuk komunikasi real-time yang membutuhkan koneksi dua arah antara client dan server.

Pada sistem produksi, komunikasi umumnya berjalan melalui HTTPS pada port `443`. HTTPS menggunakan TLS untuk mengenkripsi komunikasi HTTP. WebSocket yang aman menggunakan skema `wss://` dan juga berjalan melalui TLS. Pada pengembangan lokal, MiniSpotify dapat berjalan menggunakan HTTP pada port `3000` dan WebSocket pada server yang sama.

Tabel berikut merangkum protokol yang digunakan:

| Kebutuhan | Protokol | Port Umum | Pola Komunikasi | Contoh pada MiniSpotify |
|---|---:|---:|---|---|
| Login | HTTPS/HTTP | 443/3000 | Sinkron request-response | `POST /api/login` |
| Daftar lagu | HTTPS/HTTP | 443/3000 | Sinkron request-response | `GET /api/songs` |
| Pencarian lagu | HTTPS/HTTP | 443/3000 | Sinkron request-response | `GET /api/search?q=...` |
| Streaming audio | HTTPS/HTTP | 443/3000 | Sinkron dengan transfer stream | `GET /stream/:id` |
| Status real-time | WSS/WS | 443/3000 | Asinkron full-duplex | pesan `now_playing` |

## Jenis Server dan Pola Komunikasi

Berdasarkan cara menangani client, server dapat bersifat iterative atau concurrent. Iterative server menangani satu request pada satu waktu, sehingga kurang cocok untuk aplikasi music streaming yang harus melayani banyak pengguna. Aplikasi music streaming lebih sesuai menggunakan server concurrent, baik melalui thread, proses, maupun event loop.

MiniSpotify menggunakan Node.js yang bersifat event-driven. Dengan model ini, server dapat menangani banyak operasi I/O seperti request HTTP, pembacaan file audio, dan pesan WebSocket tanpa membuat thread manual untuk setiap client. Pendekatan ini sesuai untuk prototipe streaming karena beban utamanya adalah operasi jaringan dan file.

Pola komunikasi pada MiniSpotify dibagi menjadi dua:

1. **Sinkron request-response:** client mengirim request HTTP, server memproses, lalu mengembalikan respons. Pola ini digunakan untuk login, daftar lagu, pencarian, dan permintaan stream audio.
2. **Asinkron real-time:** client dan server mempertahankan koneksi WebSocket. Server dapat mengirim pesan kepada client lain ketika ada aktivitas pemutaran lagu.

## Arsitektur MiniSpotify

Arsitektur MiniSpotify dibuat lebih sederhana daripada sistem produksi, tetapi tetap mempertahankan komponen utama client-server. Client berjalan di browser, server berjalan menggunakan Node.js dan Express, data lagu disimpan secara lokal, file audio disediakan melalui endpoint streaming, dan WebSocket digunakan untuk status real-time.

```mermaid
flowchart LR
    Browser["Browser Client"] --> API["Express HTTP API"]
    Browser --> Socket["WebSocket Connection"]
    API --> Songs["Local Song Metadata"]
    API --> Audio["Local Audio Files"]
    Socket --> WSS["WebSocket Server"]
    WSS --> Browser
```

Pada diagram tersebut, Express HTTP API menjadi jalur utama untuk request-response. WebSocket connection digunakan sebagai jalur pesan real-time. Local song metadata menggantikan database produksi, sedangkan local audio files menggantikan object storage atau CDN. Struktur ini cukup untuk memperlihatkan fitur inti aplikasi streaming audio tanpa kompleksitas infrastruktur produksi.

## Perbandingan Aplikasi Asli dan MiniSpotify

| Aspek | Aplikasi Music Streaming Skala Produksi | MiniSpotify |
|---|---|---|
| Client | Mobile, desktop, web | Browser web sederhana |
| API | Banyak service melalui API gateway | Satu server Express |
| Autentikasi | OAuth, session, token aman | Token dummy sederhana |
| Metadata | Database terkelola | Data lokal |
| Audio | Object storage dan CDN | File audio lokal |
| Real-time | Infrastruktur messaging terdistribusi | WebSocket server sederhana |
| Konkurensi | Load balancer, service cluster, CDN | Event loop Node.js |
| Keamanan | HTTPS/TLS, access control, monitoring | Validasi input dan token sederhana |

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Client berkomunikasi dengan server melalui HTTP untuk login, katalog lagu, pencarian, dan streaming audio.
2. WebSocket digunakan untuk komunikasi real-time seperti status "now playing".
3. Sistem produksi memisahkan API gateway, autentikasi, katalog, streaming, database, storage, dan CDN.
4. MiniSpotify menyederhanakan komponen tersebut menjadi browser client, Express server, data lokal, file audio lokal, dan WebSocket.
5. Server yang digunakan bersifat concurrent berbasis event loop, bukan iterative server.
