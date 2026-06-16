# Slide 6: Penanganan Konkurensi dan Protokol Data

## Pengantar

Penanganan konkurensi merupakan bagian penting dalam aplikasi music streaming karena server harus melayani banyak client secara bersamaan. Dalam satu waktu, pengguna dapat melakukan login, mencari lagu, membuka daftar playlist, memutar audio, atau mengirim status aktivitas. Jika server tidak dirancang untuk menangani banyak request, maka respons aplikasi menjadi lambat, stream audio terputus, atau koneksi client tidak stabil.

Selain konkurensi, protokol data juga menentukan keberhasilan komunikasi client-server. Client dan server harus menyepakati bentuk request, respons, struktur pesan, dan status error. Pada MiniSpotify, data utama dikirim menggunakan JSON, sedangkan file audio dikirim melalui endpoint HTTP streaming. Untuk pesan real-time, client dan server menggunakan WebSocket dengan payload JSON.

## Konkurensi pada Aplikasi Music Streaming

Pada aplikasi music streaming skala produksi, konkurensi biasanya tidak hanya ditangani oleh satu teknik. Sistem besar dapat menggunakan kombinasi load balancer, service cluster, caching, CDN, worker process, message queue, dan database replication. Tujuannya adalah membagi beban kerja agar permintaan dari banyak pengguna tidak menumpuk pada satu titik.

Contoh bentuk konkurensi pada aplikasi music streaming:

1. Banyak client mengambil daftar lagu secara bersamaan.
2. Banyak client melakukan pencarian dengan kata kunci berbeda.
3. Banyak client memutar audio dari server atau CDN.
4. Client mengirim dan menerima aktivitas real-time.
5. Server memvalidasi token dan hak akses pengguna pada banyak request.

Pada sistem produksi, file audio umumnya tidak selalu dikirim langsung oleh server aplikasi utama. Server dapat memberikan URL atau akses terkontrol ke CDN, sehingga pengiriman file besar tidak membebani API server. Dengan cara ini, API server dapat fokus pada logika aplikasi, sedangkan CDN menangani distribusi konten audio.

## Model Konkurensi Server

Secara umum, terdapat beberapa model server untuk menangani banyak client:

| Model | Cara Kerja | Kelebihan | Kekurangan |
|---|---|---|---|
| Iterative server | Menangani satu client atau satu request pada satu waktu | Sederhana dan mudah dipahami | Tidak cocok untuk banyak client |
| Thread-based server | Membuat thread untuk menangani beberapa client | Dapat memproses banyak client secara paralel | Memerlukan memori lebih besar dan sinkronisasi |
| Process-based server | Membuat proses terpisah untuk client atau worker | Isolasi lebih baik | Biaya proses lebih tinggi |
| Event-driven server | Menggunakan event loop dan I/O non-blocking | Efisien untuk operasi jaringan dan file | Perlu menghindari blocking task |

MiniSpotify menggunakan pendekatan event-driven melalui Node.js. Pada pendekatan ini, server tidak membuat thread manual untuk setiap client. Request HTTP, pembacaan file audio, dan pesan WebSocket diperlakukan sebagai event. Ketika operasi I/O sedang menunggu, server dapat menangani event lain. Hal ini membuat Node.js sesuai untuk prototipe aplikasi jaringan yang banyak melakukan operasi I/O.

## Event Loop pada MiniSpotify

Dalam MiniSpotify, event loop Node.js berperan dalam menangani beberapa aktivitas:

1. Menerima request HTTP dari client.
2. Membaca metadata lagu dari data lokal.
3. Mengirim respons JSON.
4. Membuka stream file audio.
5. Mengirim potongan data audio ke client.
6. Menerima pesan WebSocket.
7. Melakukan broadcast status "now playing".

Alur konkurensi sederhana pada MiniSpotify dapat digambarkan sebagai berikut:

```mermaid
flowchart TD
    A["Request client masuk"] --> B["Event loop menerima event"]
    B --> C{"Jenis event"}
    C --> D["HTTP API"]
    C --> E["Audio stream"]
    C --> F["WebSocket message"]
    D --> G["Kirim respons JSON"]
    E --> H["Baca file audio"]
    H --> I["Kirim stream ke client"]
    F --> J["Broadcast now playing"]
    G --> K["Event selesai"]
    I --> K
    J --> K
```

Diagram tersebut menunjukkan bahwa server menerima beberapa jenis event. Setiap event diarahkan ke handler yang sesuai. Jika event berupa request API, server mengembalikan JSON. Jika event berupa permintaan audio, server membaca dan mengirim file audio. Jika event berupa pesan WebSocket, server melakukan broadcast kepada client lain.

## Perbandingan Aplikasi Asli dan MiniSpotify

Pada aplikasi music streaming skala produksi, konkurensi ditangani dengan infrastruktur yang lebih kompleks. API server dapat berjalan dalam beberapa instance di belakang load balancer. Database dapat menggunakan indeks, cache, dan replikasi. File audio dapat dikirim melalui CDN. Layanan real-time dapat menggunakan message broker atau sistem pub/sub agar pesan dapat disebarkan ke banyak server.

MiniSpotify menggunakan pendekatan yang lebih sederhana. Semua fitur dijalankan pada satu server Node.js. Walaupun tidak setara dengan sistem produksi, pendekatan ini cukup untuk menunjukkan prinsip dasar concurrent server: server dapat menangani lebih dari satu client melalui event loop dan I/O non-blocking.

| Aspek | Aplikasi Skala Produksi | MiniSpotify |
|---|---|---|
| Distribusi beban | Load balancer dan banyak server | Satu server Node.js |
| Pengiriman audio | CDN dan object storage | File lokal melalui HTTP stream |
| Real-time | Pub/sub, message broker, service cluster | WebSocket server sederhana |
| Data katalog | Database terindeks dan cache | Array atau file JSON lokal |
| Konkurensi | Cluster, async I/O, cache, CDN | Event loop Node.js |
| Ketahanan sistem | Redundansi dan monitoring | Terbatas pada proses lokal |

## Protokol Data HTTP

Pada komunikasi HTTP, MiniSpotify menggunakan JSON untuk request dan response yang berisi data aplikasi. JSON dipilih karena mudah diproses oleh JavaScript pada browser dan Node.js. Struktur data dibuat sederhana agar client dapat langsung menampilkan informasi lagu.

Contoh respons daftar lagu:

```json
{
  "status": "success",
  "data": [
    {
      "id": "song-1",
      "title": "Ocean Lights",
      "artist": "Demo Artist",
      "duration": 8,
      "genre": "Ambient",
      "streamUrl": "/stream/song-1"
    },
    {
      "id": "song-2",
      "title": "City Drive",
      "artist": "Sample Band",
      "duration": 8,
      "genre": "Electronic",
      "streamUrl": "/stream/song-2"
    }
  ]
}
```

Contoh respons error:

```json
{
  "status": "error",
  "message": "Lagu tidak ditemukan"
}
```

Dengan format seperti ini, client dapat membedakan respons berhasil dan gagal melalui field `status`. Field `message` digunakan untuk memberikan penjelasan ketika request tidak dapat diproses. Untuk implementasi sederhana, format tersebut cukup jelas dan mudah diuji.

## Protokol Data WebSocket

Untuk komunikasi real-time, WebSocket juga menggunakan payload JSON. Setiap pesan memiliki field `type` agar server dan client dapat membedakan jenis pesan. Pada MiniSpotify, pesan utama yang digunakan adalah status "now playing".

Contoh pesan dari client ke server:

```json
{
  "type": "now_playing",
  "username": "dzaki",
  "songId": "song-1",
  "title": "Ocean Lights"
}
```

Contoh pesan broadcast dari server ke client lain:

```json
{
  "type": "activity",
  "message": "dzaki sedang memutar Ocean Lights",
  "songId": "song-1"
}
```

Penggunaan field `type` penting karena WebSocket mempertahankan satu koneksi untuk berbagai kemungkinan pesan. Jika di masa depan MiniSpotify menambahkan fitur antrean lagu, chat room, atau sinkronisasi playback, jenis pesan baru dapat ditambahkan tanpa mengubah struktur koneksi.

## Protokol Data Streaming Audio

Berbeda dari metadata, file audio tidak dikirim sebagai JSON. Audio dikirim sebagai data biner melalui endpoint HTTP. Ketika client memilih lagu, audio player pada browser akan mengakses URL stream, misalnya:

```text
GET /stream/song-1
```

Server kemudian mencari file audio yang sesuai dan mengirimkannya sebagai response stream. MiniSpotify juga mendukung HTTP range request secara sederhana agar client dapat meminta potongan byte tertentu dari file audio, misalnya ketika audio player melakukan buffering atau seek ke bagian tertentu dari lagu.

Pemisahan antara metadata JSON dan stream audio membuat desain komunikasi lebih jelas. JSON digunakan untuk informasi ringan yang perlu diproses UI, sedangkan endpoint stream digunakan untuk konten audio yang ukurannya lebih besar.

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Aplikasi music streaming membutuhkan concurrent server karena banyak client dapat mengakses lagu secara bersamaan.
2. Sistem produksi menggunakan load balancer, service cluster, cache, CDN, dan message broker.
3. MiniSpotify menggunakan event loop Node.js dan I/O non-blocking.
4. Metadata dikirim menggunakan JSON melalui HTTP API.
5. Status real-time dikirim menggunakan WebSocket dengan payload JSON.
6. File audio dikirim sebagai stream melalui endpoint HTTP.
