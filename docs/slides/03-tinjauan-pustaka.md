# Slide 3: Tinjauan Pustaka

## Pengantar

Tinjauan pustaka pada bagian ini digunakan untuk membangun dasar teoritis sebelum menganalisis dan mengimplementasikan MiniSpotify. Karena aplikasi yang dikaji adalah platform music streaming, teori yang relevan tidak hanya mencakup konsep client-server secara umum, tetapi juga protokol komunikasi, pengiriman data real-time, konkurensi server, dan keamanan aplikasi jaringan. Keempat aspek tersebut saling berkaitan: protokol menentukan bagaimana client dan server bertukar pesan, arsitektur menentukan pembagian tanggung jawab sistem, konkurensi menentukan kemampuan server melayani banyak pengguna, sedangkan keamanan memastikan komunikasi dan akses data tetap terkendali.

MiniSpotify tidak dimaksudkan sebagai tiruan penuh dari Spotify. Namun, implementasi sederhana ini tetap perlu mengikuti prinsip yang sama dengan aplikasi streaming modern: client meminta data, server memproses dan mengirim respons, file audio dikirim melalui jaringan, dan beberapa aktivitas pengguna dapat disampaikan secara real-time. Oleh karena itu, teori pada bagian ini dipilih dari sumber yang kredibel, yaitu buku jaringan komputer, standar resmi IETF, dokumentasi resmi Node.js, dan panduan keamanan OWASP.

## Konsep Client-Server dalam Aplikasi Streaming

Model client-server adalah pola komunikasi jaringan di mana client mengirim permintaan layanan kepada server, lalu server memberikan respons atau sumber daya yang diminta. Dalam konteks music streaming, client dapat berupa browser web, aplikasi desktop, atau aplikasi mobile. Server bertugas menyediakan layanan seperti autentikasi, daftar lagu, pencarian, playlist, metadata audio, serta pengiriman file audio.

Kurose dan Ross (2021) menjelaskan bahwa aplikasi jaringan modern umumnya berjalan di atas protokol transport, seperti TCP atau UDP, dan menggunakan protokol aplikasi untuk mendefinisikan format pesan, urutan komunikasi, serta tindakan yang harus dilakukan ketika pesan diterima. Konsep ini penting untuk MiniSpotify karena client dan server harus memiliki kesepakatan yang jelas tentang bentuk request, endpoint yang tersedia, format respons, serta status error yang mungkin terjadi.

Tanenbaum dan Wetherall (2010) menjelaskan bahwa komunikasi jaringan dibangun melalui lapisan protokol. Setiap lapisan memiliki fungsi tertentu dan menyediakan layanan bagi lapisan di atasnya. Pada aplikasi music streaming berbasis web, HTTP dan WebSocket berada pada lapisan aplikasi, TCP menyediakan komunikasi transport yang andal, IP menangani pengalamatan antarhost, sedangkan lapisan jaringan fisik dan data-link menangani pengiriman data melalui media jaringan.

Secara konseptual, posisi protokol pada MiniSpotify dapat digambarkan sebagai berikut:

```mermaid
flowchart TB
    subgraph Client["Client Browser"]
        UI["Antarmuka pengguna"]
        Audio["Audio player"]
        WSClient["WebSocket client"]
    end

    subgraph AppLayer["Lapisan Aplikasi"]
        HTTP["HTTP API\nlogin, daftar lagu, search, stream"]
        WS["WebSocket\nstatus now playing"]
        JSON["JSON\nformat pertukaran data"]
    end

    subgraph Transport["Lapisan Transport"]
        TCP["TCP\nkoneksi andal dan berurutan"]
    end

    subgraph Server["Server MiniSpotify"]
        Express["Express.js API server"]
        WSServer["WebSocket server"]
        Songs["Metadata lagu"]
        Files["File audio lokal"]
    end

    UI --> HTTP
    Audio --> HTTP
    WSClient --> WS
    HTTP --> TCP
    WS --> TCP
    TCP --> Express
    TCP --> WSServer
    Express --> Songs
    Express --> Files
    WSServer --> Express
```

Diagram tersebut menunjukkan bahwa client tidak langsung mengakses data internal server. Client hanya berkomunikasi melalui antarmuka jaringan yang telah ditentukan, yaitu HTTP API untuk request-response dan WebSocket untuk komunikasi real-time. Pemisahan ini merupakan prinsip penting dalam model client-server karena server menjadi pihak yang mengontrol validasi, otorisasi, dan akses terhadap sumber daya.

## HTTP sebagai Protokol Request-Response

HTTP merupakan protokol aplikasi yang banyak digunakan dalam sistem web. Fielding et al. (2022) mendefinisikan HTTP sebagai protokol stateless pada lapisan aplikasi untuk sistem informasi terdistribusi. Stateless berarti setiap request dapat diproses secara independen, sehingga server tidak wajib menyimpan konteks komunikasi dari request sebelumnya. Karakter ini membuat HTTP mudah diskalakan karena request dari banyak client dapat diproses secara terpisah.

Pada aplikasi music streaming, HTTP cocok digunakan untuk operasi yang bersifat request-response. Contohnya adalah login pengguna, pengambilan daftar lagu, pencarian lagu berdasarkan kata kunci, pengambilan detail metadata, dan permintaan file audio. Data non-audio umumnya dikirim dalam format terstruktur seperti JSON karena mudah dibaca oleh manusia dan mudah diproses oleh JavaScript pada sisi client.

Pada MiniSpotify, HTTP digunakan melalui Express.js untuk menyediakan beberapa endpoint utama:

1. `POST /api/login` untuk autentikasi sederhana dan pembuatan token dummy.
2. `GET /api/songs` untuk mengambil daftar lagu.
3. `GET /api/search?q=...` untuk mencari lagu berdasarkan judul atau artis.
4. `GET /stream/:id` untuk mengirim file audio kepada client.

Walaupun implementasi MiniSpotify sederhana, penggunaan HTTP tetap mencerminkan pola yang umum pada aplikasi web modern. Client mengirim request dengan method tertentu, server memvalidasi request, lalu server mengembalikan respons dalam bentuk JSON, status code, atau stream file audio. Dengan demikian, implementasi ini dapat digunakan untuk menjelaskan hubungan antara teori protokol HTTP dan praktik pemrograman client-server.

## WebSocket untuk Komunikasi Real-Time

HTTP sangat baik untuk komunikasi request-response, tetapi tidak selalu efisien untuk kebutuhan real-time. Jika client harus terus bertanya kepada server apakah ada pembaruan baru, pendekatan polling dapat menambah beban jaringan dan server. Untuk kebutuhan seperti status aktivitas pengguna, notifikasi, atau sesi mendengarkan bersama, komunikasi dua arah yang lebih langsung menjadi lebih sesuai.

WebSocket menyediakan komunikasi full-duplex di atas satu koneksi TCP. Fette dan Melnikov (2011) menjelaskan bahwa WebSocket diawali dengan handshake berbasis HTTP, lalu koneksi tersebut dapat digunakan untuk pertukaran pesan dua arah antara client dan server. Setelah koneksi terbentuk, server dapat mengirim pesan kepada client tanpa menunggu request HTTP baru dari client.

Dalam konteks music streaming, WebSocket dapat digunakan untuk mengirim status "now playing", memperbarui antrean lagu, menampilkan aktivitas teman, atau mendukung fitur mendengarkan bersama. Pada MiniSpotify, cakupannya dibuat lebih kecil: ketika seorang client memutar lagu, client mengirim pesan WebSocket ke server, lalu server dapat menyebarkan status tersebut kepada client lain yang sedang terhubung.

Alur sederhana HTTP dan WebSocket pada MiniSpotify adalah sebagai berikut:

```mermaid
sequenceDiagram
    participant C1 as Client A
    participant S as Server MiniSpotify
    participant C2 as Client B

    C1->>S: POST /api/login
    S-->>C1: Token dummy
    C1->>S: GET /api/songs
    S-->>C1: Daftar lagu JSON
    C1->>S: GET /stream/song-1
    S-->>C1: Stream audio
    C1->>S: WebSocket message: now playing song-1
    S-->>C2: Broadcast: Client A playing song-1
```

Diagram ini memperlihatkan perbedaan peran HTTP dan WebSocket. HTTP digunakan untuk permintaan yang jelas awal dan akhirnya, sedangkan WebSocket digunakan untuk pesan aktivitas yang dapat terjadi sewaktu-waktu selama koneksi masih terbuka.

## Konkurensi Server dan Event Loop

Konkurensi adalah kemampuan sistem menangani banyak pekerjaan dalam periode waktu yang sama. Dalam aplikasi client-server, konkurensi menjadi penting karena server tidak hanya melayani satu pengguna. Pada aplikasi music streaming, banyak client dapat melakukan login, mencari lagu, mengambil daftar lagu, atau memutar audio secara bersamaan. Jika server hanya mampu menangani satu request pada satu waktu, pengalaman pengguna akan terganggu ketika jumlah client bertambah.

Secara umum, pendekatan server dapat dibedakan menjadi tiga:

1. **Iterative server:** server menangani satu request atau satu client pada satu waktu. Pendekatan ini mudah dipahami, tetapi tidak ideal untuk banyak koneksi.
2. **Thread/process-based concurrent server:** server membuat thread atau proses terpisah untuk menangani banyak client secara paralel. Pendekatan ini umum digunakan, tetapi dapat meningkatkan penggunaan memori dan biaya context switching.
3. **Event-driven server:** server menggunakan event loop dan operasi I/O non-blocking untuk menangani banyak koneksi secara efisien. Model ini cocok untuk aplikasi yang banyak menunggu operasi jaringan atau file.

Node.js menggunakan event loop untuk menjalankan operasi I/O non-blocking. Dokumentasi resmi Node.js menjelaskan bahwa event loop memungkinkan Node.js melakukan operasi I/O tanpa memblokir eksekusi utama, meskipun JavaScript berjalan pada satu thread utama secara default (OpenJS Foundation, n.d.-a, n.d.-b). Artinya, ketika server sedang menunggu pembacaan file audio atau respons jaringan, thread utama tidak harus berhenti sepenuhnya. Server dapat tetap menerima dan memproses event lain.

Karakteristik tersebut relevan dengan MiniSpotify karena fitur streaming audio dan WebSocket merupakan aktivitas yang berhubungan erat dengan I/O. Server perlu membaca file audio, mengirim data ke client, menerima pesan WebSocket, dan melayani request API. Dengan Node.js, implementasi sederhana dapat menunjukkan bagaimana server event-driven menangani banyak request tanpa membuat thread manual untuk setiap client.

## Format Data dan Representasi Informasi

Protokol komunikasi tidak hanya menentukan jalur komunikasi, tetapi juga bentuk data yang dikirim. Pada aplikasi web modern, JSON banyak digunakan karena kompatibel dengan JavaScript dan cukup ringkas untuk merepresentasikan objek. Dalam MiniSpotify, metadata lagu dapat direpresentasikan sebagai JSON yang memuat `id`, `title`, `artist`, `duration`, dan `streamUrl`.

Contoh format data lagu:

```json
{
  "id": "song-1",
  "title": "Ocean Lights",
  "artist": "Demo Artist",
  "duration": 8,
  "genre": "Ambient",
  "streamUrl": "/stream/song-1"
}
```

Format seperti ini memisahkan metadata dari konten audio. Client cukup membaca metadata untuk menampilkan daftar lagu, lalu menggunakan `streamUrl` ketika pengguna memilih lagu. Pemisahan metadata dan file media penting karena ukuran metadata kecil, sedangkan file audio lebih besar dan dikirim dengan mekanisme stream.

## Keamanan Aplikasi Jaringan

Keamanan pada aplikasi music streaming mencakup perlindungan komunikasi, identitas pengguna, data aplikasi, dan akses terhadap file media. Karena client dan server berkomunikasi melalui jaringan, data yang dikirim berpotensi disadap, dimodifikasi, atau disalahgunakan jika tidak ada proteksi yang memadai.

Beberapa ancaman yang relevan adalah:

1. **Man-in-the-Middle (MITM):** penyerang menyisip di antara client dan server untuk membaca atau memodifikasi komunikasi.
2. **Sniffing:** penyerang menangkap paket jaringan untuk melihat token, kredensial, atau metadata pengguna.
3. **Injection:** input pengguna dimanipulasi untuk mengubah query, command, atau struktur data yang diproses server.
4. **Authentication failure:** sistem gagal memastikan identitas pengguna dengan benar.
5. **Unauthorized access:** pengguna mengakses file audio atau data yang tidak semestinya.

TLS digunakan untuk melindungi komunikasi di jaringan. Rescorla (2018) mendefinisikan TLS 1.3 sebagai protokol keamanan yang berjalan di atas transport stream yang andal dan berurutan, seperti TCP. Dalam aplikasi asli seperti Spotify, proteksi komunikasi umumnya dilakukan dengan HTTPS/TLS agar data tidak mudah disadap atau dimodifikasi oleh pihak ketiga.

OWASP Foundation (2021) menempatkan injection serta identification and authentication failures sebagai kategori risiko penting pada aplikasi web. Hal ini menunjukkan bahwa keamanan bukan hanya persoalan enkripsi komunikasi, tetapi juga mencakup validasi input, pengelolaan autentikasi, kontrol akses, dan penanganan error. Pada MiniSpotify, keamanan tidak dibuat setara sistem produksi, tetapi prinsip dasarnya tetap diterapkan melalui token sederhana, validasi parameter pencarian, pembatasan akses endpoint streaming, dan penghindaran eksekusi input pengguna sebagai command atau query mentah.

## Sintesis Teori untuk MiniSpotify

Berdasarkan literatur yang dikaji, MiniSpotify dirancang sebagai sistem client-server sederhana yang memadukan HTTP, WebSocket, JSON, dan event-driven server. HTTP digunakan untuk operasi utama yang bersifat request-response, seperti login, daftar lagu, pencarian, dan streaming. WebSocket digunakan untuk menunjukkan komunikasi real-time pada status pemutaran lagu. JSON digunakan sebagai format pertukaran metadata karena sederhana dan sesuai dengan ekosistem JavaScript. Node.js dipilih karena model event loop dan I/O non-blocking-nya relevan dengan aplikasi jaringan yang melayani banyak client.

Dari sisi keamanan, implementasi sederhana tidak bertujuan menggantikan praktik produksi seperti OAuth, database terenkripsi, DRM, atau infrastruktur TLS lengkap. Namun, MiniSpotify tetap dapat memperlihatkan konsep dasar keamanan aplikasi jaringan, yaitu autentikasi, validasi input, pembatasan akses, serta pemahaman terhadap ancaman seperti MITM, sniffing, injection, dan akses tidak sah.

Dengan demikian, teori client-server, protokol HTTP, WebSocket, konkurensi event-driven, format data JSON, dan keamanan aplikasi web menjadi dasar langsung bagi analisis serta implementasi MiniSpotify pada slide berikutnya.

## Ringkasan untuk Ditampilkan di Slide

Jika isi ini diringkas menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Aplikasi music streaming memakai model client-server untuk memisahkan antarmuka pengguna, logika server, data lagu, dan file audio.
2. HTTP cocok untuk login, daftar lagu, pencarian, dan streaming audio berbasis request-response.
3. WebSocket cocok untuk fitur real-time seperti status "now playing".
4. Node.js menggunakan event loop dan I/O non-blocking, sehingga relevan untuk simulasi server yang menangani banyak koneksi.
5. Keamanan perlu mencakup TLS, autentikasi, validasi input, dan kontrol akses.

## Referensi Utama untuk Slide Ini

Fielding, R., Nottingham, M., & Reschke, J. (2022). *HTTP semantics* (RFC 9110). Internet Engineering Task Force. https://doi.org/10.17487/RFC9110

Fette, I., & Melnikov, A. (2011). *The WebSocket protocol* (RFC 6455). Internet Engineering Task Force. https://doi.org/10.17487/RFC6455

Kurose, J. F., & Ross, K. W. (2021). *Computer networking: A top-down approach* (8th ed.). Pearson.

OpenJS Foundation. (n.d.-a). *The Node.js event loop*. Node.js. https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick

OpenJS Foundation. (n.d.-b). *Overview of blocking vs. non-blocking*. Node.js. https://nodejs.org/en/learn/asynchronous-work/overview-of-blocking-vs-non-blocking

OWASP Foundation. (2021). *OWASP Top 10:2021*. https://owasp.org/Top10/2021/

Rescorla, E. (2018). *The Transport Layer Security (TLS) protocol version 1.3* (RFC 8446). Internet Engineering Task Force. https://doi.org/10.17487/RFC8446

Tanenbaum, A. S., & Wetherall, D. J. (2010). *Computer networks* (5th ed.). Pearson.
