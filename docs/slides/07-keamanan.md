# Slide 7: Aspek Keamanan

## Pengantar

Keamanan merupakan aspek penting dalam aplikasi music streaming karena sistem memproses identitas pengguna, token akses, metadata aktivitas, dan file audio. Walaupun konten yang dikirim berupa musik, risiko keamanan tetap relevan karena komunikasi berlangsung melalui jaringan dan melibatkan akses terhadap sumber daya server. Jika mekanisme keamanan lemah, penyerang dapat menyadap komunikasi, mencuri token, memanipulasi input, atau mengakses file yang tidak seharusnya dapat diakses.

Pada aplikasi skala produksi, keamanan biasanya diterapkan pada beberapa lapisan: komunikasi jaringan, autentikasi pengguna, otorisasi akses, validasi input, proteksi file media, logging, monitoring, dan pembatasan request. MiniSpotify tidak menerapkan keamanan setara sistem produksi, tetapi tetap menggunakan prinsip dasar yang dapat menunjukkan bagaimana risiko tersebut dikurangi dalam implementasi sederhana.

## Ancaman Keamanan yang Relevan

Beberapa ancaman keamanan yang relevan pada aplikasi music streaming adalah sebagai berikut:

| Ancaman | Penjelasan | Dampak Potensial |
|---|---|---|
| Man-in-the-Middle | Penyerang berada di antara client dan server | Data dapat dibaca atau dimodifikasi |
| Sniffing | Penyerang menangkap paket jaringan | Token atau kredensial dapat diketahui |
| Injection | Input pengguna dimanipulasi untuk memengaruhi proses server | Query, command, atau logika aplikasi dapat terganggu |
| Authentication failure | Sistem gagal memverifikasi identitas pengguna | Akun dapat diakses oleh pihak tidak sah |
| Unauthorized access | Pengguna mengakses resource tanpa izin | File audio atau data pengguna dapat bocor |
| Denial of Service | Server dibanjiri request berlebihan | Layanan menjadi lambat atau tidak tersedia |

Ancaman tersebut tidak berdiri sendiri. Misalnya, sniffing dapat menyebabkan token bocor. Token yang bocor kemudian dapat digunakan untuk unauthorized access. Injection juga dapat menjadi jalan masuk untuk membaca data yang tidak seharusnya terekspos. Karena itu, keamanan perlu dilihat sebagai rangkaian kontrol, bukan satu fitur tunggal.

## MITM dan Sniffing

Man-in-the-Middle terjadi ketika penyerang dapat menyisipkan diri di antara client dan server. Dalam kondisi ini, penyerang berpotensi membaca atau mengubah data yang dikirim. Sniffing lebih berfokus pada tindakan menangkap paket jaringan untuk membaca informasi sensitif seperti token, username, atau metadata aktivitas.

Pada aplikasi produksi, risiko MITM dan sniffing dikurangi menggunakan HTTPS/TLS. TLS mengenkripsi komunikasi antara client dan server sehingga data tidak mudah dibaca oleh pihak ketiga. Selain itu, certificate validation memastikan client berkomunikasi dengan server yang benar, bukan server palsu.

Pada MiniSpotify, implementasi lokal dapat berjalan melalui HTTP untuk kemudahan pengujian. Namun, secara rancangan keamanan, versi produksi dari sistem ini seharusnya dijalankan menggunakan HTTPS. Untuk menjelaskan konsep proteksi, MiniSpotify tetap memisahkan token autentikasi dari data publik dan hanya mengizinkan endpoint tertentu diakses setelah token dikirim oleh client.

```mermaid
flowchart LR
    Client["Client"] --> Secure["HTTPS TLS"]
    Secure --> Server["Server"]
    Attacker["Penyadap jaringan"] -. sulit membaca .-> Secure
```

Diagram tersebut menggambarkan fungsi TLS sebagai lapisan perlindungan komunikasi. Penyerang mungkin tetap dapat melihat adanya koneksi jaringan, tetapi isi pesan lebih sulit dibaca karena sudah dienkripsi.

## Injection

Injection terjadi ketika input pengguna tidak divalidasi dengan baik, lalu input tersebut memengaruhi proses server secara tidak semestinya. Pada aplikasi yang menggunakan database, injection sering dikaitkan dengan SQL injection. Pada aplikasi Node.js, risiko juga dapat muncul jika input pengguna digunakan langsung sebagai path file, command sistem, query database, atau ekspresi yang dieksekusi.

Pada aplikasi music streaming, fitur pencarian lagu merupakan salah satu titik input yang perlu diperhatikan. Jika parameter pencarian tidak dibatasi, penyerang dapat mencoba memasukkan karakter atau pola tertentu untuk mengganggu query. Risiko lain muncul pada endpoint streaming jika `songId` dari client langsung digunakan untuk membaca path file tanpa validasi. Hal ini dapat membuka peluang path traversal, yaitu akses ke file di luar direktori yang seharusnya.

Proteksi yang digunakan pada aplikasi produksi meliputi prepared statement, ORM yang aman, validasi input, sanitasi parameter, pembatasan panjang input, dan kontrol akses berbasis identitas. Pada MiniSpotify, proteksi sederhana dapat diterapkan dengan cara:

1. Membatasi panjang keyword pencarian.
2. Mengabaikan karakter yang tidak diperlukan.
3. Mencari lagu berdasarkan data metadata, bukan membentuk query mentah.
4. Mengambil file audio berdasarkan `id` yang sudah terdaftar, bukan berdasarkan path dari user.
5. Mengembalikan error terkontrol jika input tidak valid.

Contoh prinsip validasi endpoint streaming:

```text
Client hanya mengirim songId
Server mencari songId pada daftar metadata
Server mengambil path file dari metadata internal
Server menolak request jika songId tidak ditemukan
```

Dengan pola tersebut, client tidak diberi kebebasan menentukan path file secara langsung. Server tetap menjadi pihak yang menentukan file mana yang boleh diakses.

## Authentication Failure

Authentication failure terjadi ketika sistem tidak mampu memastikan identitas pengguna dengan benar. Contohnya adalah password disimpan secara tidak aman, token mudah ditebak, sesi tidak kedaluwarsa, atau endpoint penting dapat diakses tanpa login. Pada aplikasi music streaming, autentikasi diperlukan untuk membedakan pengguna, mengatur hak akses, menyimpan playlist, dan membatasi akses terhadap konten tertentu.

Pada aplikasi produksi, autentikasi biasanya menggunakan mekanisme yang lebih kuat, seperti OAuth 2.0, token berbasis waktu, refresh token, hashing password, multi-factor authentication, dan session management. Token juga harus dikirim melalui koneksi aman agar tidak mudah dicuri.

Pada MiniSpotify, autentikasi dibuat sederhana karena tujuan sistem adalah pembelajaran client-server. Pengguna melakukan login dengan username, lalu server mengembalikan token dummy. Token tersebut dikirim pada request berikutnya untuk mengakses endpoint tertentu. Walaupun token dummy tidak aman untuk produksi, pola ini tetap memperlihatkan konsep dasar autentikasi berbasis token.

Alur autentikasi sederhana:

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server

    C->>S: Login dengan username
    S-->>C: Token dummy
    C->>S: Request dengan token
    S-->>C: Data jika token valid
    S-->>C: Error jika token tidak valid
```

## Unauthorized Access

Unauthorized access terjadi ketika pengguna dapat mengakses data atau file tanpa izin. Dalam aplikasi music streaming, risiko ini dapat muncul ketika endpoint streaming dapat diakses tanpa autentikasi, file audio dapat ditebak dari URL, atau server tidak memeriksa hak akses pengguna.

Pada aplikasi produksi, akses terhadap file media dapat dikendalikan menggunakan signed URL, token akses, pembatasan masa berlaku URL, validasi subscription, dan access control pada server atau CDN. Dengan cara ini, file audio tidak sekadar tersedia sebagai file publik yang dapat diunduh bebas.

Pada MiniSpotify, proteksi dibuat lebih sederhana:

1. Endpoint tertentu memerlukan token dummy.
2. `songId` harus cocok dengan metadata yang tersedia.
3. Server tidak mengekspos struktur folder audio kepada client.
4. Pesan error tidak menampilkan path internal server.

Kontrol ini tidak setara dengan sistem produksi, tetapi cukup untuk menunjukkan prinsip bahwa akses resource harus diperiksa oleh server.

## Denial of Service

Denial of Service terjadi ketika server menerima request dalam jumlah besar atau beban yang tidak wajar sehingga layanan menjadi lambat atau tidak tersedia. Pada aplikasi streaming, risiko ini cukup penting karena pengiriman audio dapat mengonsumsi bandwidth dan resource server.

Pada sistem produksi, mitigasi dapat dilakukan dengan load balancer, rate limiting, caching, CDN, autoscaling, dan monitoring trafik. Pada MiniSpotify, mitigasi yang dapat dijelaskan secara sederhana adalah pembatasan ukuran input, penolakan request tidak valid, dan kemungkinan penambahan rate limiting pada endpoint API.

Walaupun tidak semua mitigasi diimplementasikan dalam prototipe, ancaman Denial of Service tetap perlu dicantumkan sebagai keterbatasan keamanan. Hal ini menunjukkan bahwa sistem sederhana belum memiliki ketahanan yang sama dengan aplikasi skala produksi.

## Ringkasan Proteksi pada MiniSpotify

| Risiko | Proteksi pada Aplikasi Produksi | Proteksi Sederhana pada MiniSpotify |
|---|---|---|
| MITM dan sniffing | HTTPS/TLS dan validasi sertifikat | Rancangan mendukung HTTPS, demo lokal memakai HTTP |
| Injection | Prepared statement, sanitasi, ORM, validasi input | Validasi keyword dan songId |
| Authentication failure | OAuth, hashing password, token aman | Token dummy untuk simulasi |
| Unauthorized access | Signed URL, access control, subscription check | Endpoint tertentu memerlukan token |
| Denial of Service | Rate limiting, CDN, autoscaling, monitoring | Pembatasan input dan error handling |

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. Ancaman utama pada aplikasi music streaming meliputi MITM, sniffing, injection, authentication failure, unauthorized access, dan Denial of Service.
2. Aplikasi produksi mengandalkan HTTPS/TLS, autentikasi kuat, kontrol akses, validasi input, CDN, dan monitoring.
3. MiniSpotify menerapkan keamanan sederhana berupa token dummy, validasi input, pembatasan endpoint, dan kontrol akses berdasarkan metadata.
4. Implementasi lokal belum setara produksi, tetapi cukup untuk menunjukkan prinsip dasar keamanan client-server.
