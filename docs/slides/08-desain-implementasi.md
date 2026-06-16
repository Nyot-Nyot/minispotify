# Slide 8: Desain Implementasi Sederhana

## Pengantar

Implementasi sederhana yang dibuat diberi nama **MiniSpotify**. Program ini dirancang sebagai prototipe aplikasi music streaming berbasis client-server yang menjalankan fitur inti: login sederhana, pengambilan daftar lagu, pencarian lagu, streaming audio, dan pengiriman status "now playing" secara real-time.

MiniSpotify tidak bertujuan menggantikan kompleksitas aplikasi streaming skala produksi. Fokus implementasi adalah menunjukkan bagaimana konsep client-server, HTTP, WebSocket, JSON, event-driven server, dan keamanan dasar dapat diterapkan dalam program yang dapat dijalankan dan diuji.

## Teknologi yang Digunakan

Teknologi yang digunakan dalam implementasi adalah:

1. **Node.js:** runtime server berbasis event loop dan I/O non-blocking.
2. **Express.js:** framework HTTP untuk membuat endpoint API.
3. **ws:** library WebSocket untuk komunikasi real-time.
4. **HTML, CSS, dan JavaScript:** client browser.
5. **JSON:** format metadata lagu dan pesan WebSocket.
6. **File WAV lokal:** media audio demo yang dibuat secara sintetis.

Server berjalan pada port `3000`. HTTP API dan WebSocket menggunakan server yang sama sehingga demo dapat dijalankan melalui `http://localhost:3000`.

## Struktur Program

```text
implementation/minispotify/
|-- data/
|   `-- songs.json
|-- media/
|   |-- ocean-lights.wav
|   |-- city-drive.wav
|   `-- morning-signal.wav
|-- public/
|   |-- index.html
|   |-- styles.css
|   `-- app.js
|-- scripts/
|   |-- generate-audio.js
|   `-- smoke-test.js
|-- package.json
|-- package-lock.json
|-- README.md
`-- server.js
```

Pembagian file tersebut menunjukkan pemisahan tanggung jawab. File `server.js` menjadi pusat HTTP API dan WebSocket. Folder `public` berisi client browser. Folder `data` menyimpan metadata lagu, sedangkan folder `media` menyimpan file audio lokal.

## Diagram Arsitektur Implementasi

```mermaid
flowchart LR
    Browser["Browser Client"] --> Static["Static Files"]
    Browser --> API["Express HTTP API"]
    Browser --> WSClient["WebSocket Client"]
    API --> Auth["Token Middleware"]
    API --> Songs["songs.json"]
    API --> Stream["HTTP Audio Stream"]
    Stream --> Media["WAV Files"]
    WSClient --> WSServer["WebSocket Server"]
    WSServer --> Broadcast["Activity Broadcast"]
    Broadcast --> Browser
```

Diagram tersebut memperlihatkan bahwa client mengakses static files untuk memuat antarmuka. Setelah login, client menggunakan HTTP API untuk mengambil katalog dan mencari lagu. Ketika pengguna memutar lagu, client mengakses endpoint streaming. Untuk status real-time, client mengirim pesan WebSocket ke server.

## Alur Kerja Sistem

Alur kerja MiniSpotify dimulai ketika pengguna membuka halaman web pada browser. Server Express mengirim file statis berupa HTML, CSS, dan JavaScript. Setelah antarmuka tampil, pengguna melakukan login dengan username sederhana. Server memvalidasi username, membuat token dummy, lalu mengirim token tersebut kepada client.

Setelah login berhasil, client menggunakan token untuk meminta daftar lagu melalui endpoint `/api/songs`. Jika pengguna melakukan pencarian, client mengirim query ke endpoint `/api/search?q=...`. Ketika pengguna memilih lagu, audio player diarahkan ke endpoint `/stream/:id` dengan token akses. Pada saat yang sama, client mengirim pesan WebSocket bertipe `now_playing` agar server dapat menyebarkan aktivitas pemutaran lagu kepada client lain.

```mermaid
sequenceDiagram
    participant C as Browser Client
    participant H as Express HTTP API
    participant W as WebSocket Server
    participant D as songs.json
    participant M as WAV Files

    C->>H: GET /
    H-->>C: HTML, CSS, JavaScript
    C->>H: POST /api/login
    H-->>C: Token dummy
    C->>H: GET /api/songs
    H->>D: Baca metadata lagu
    D-->>H: Metadata lagu
    H-->>C: JSON daftar lagu
    C->>H: GET /stream/song-1
    H->>M: Baca file audio
    M-->>H: Data audio
    H-->>C: Stream audio
    C->>W: now_playing
    W-->>C: activity broadcast
```

## Pemetaan Fitur ke Modul

| Kebutuhan Implementasi | Modul Program | Bentuk Komunikasi | Keterangan |
|---|---|---|---|
| Login sederhana | `POST /api/login` pada `server.js` | HTTP + JSON | Menghasilkan token dummy |
| Daftar lagu | `GET /api/songs` pada `server.js` | HTTP + JSON | Mengambil metadata dari `songs.json` |
| Pencarian lagu | `GET /api/search` pada `server.js` | HTTP + JSON | Mencari berdasarkan judul, artis, atau genre |
| Streaming audio | `GET /stream/:id` pada `server.js` | HTTP stream | Mengirim file WAV lokal dan mendukung range request |
| Status real-time | WebSocket handler pada `server.js` | WebSocket + JSON | Broadcast pesan `now_playing` |
| Antarmuka pengguna | `public/index.html`, `styles.css`, `app.js` | Browser DOM + Fetch API | Login, katalog, search, player, dan aktivitas |

## Endpoint HTTP

Endpoint HTTP yang disediakan adalah:

| Method | Endpoint | Fungsi | Proteksi |
|---|---|---|---|
| `POST` | `/api/login` | Login sederhana dan pembuatan token dummy | Validasi username |
| `GET` | `/api/songs` | Mengambil daftar metadata lagu | Token |
| `GET` | `/api/search?q=...` | Mencari lagu berdasarkan judul, artis, atau genre | Token dan validasi query |
| `GET` | `/stream/:id` | Mengirim audio WAV dari server ke client | Token dan validasi songId |

Format respons API dibuat konsisten dengan field `status`, `data`, dan `message`. Jika request berhasil, server mengembalikan `status: "success"`. Jika terjadi kesalahan, server mengembalikan `status: "error"` dan pesan error yang terkontrol.

## Potongan Kode 1: Login

```javascript
app.post("/api/login", (req, res) => {
  const username = normalizeInput(req.body.username);

  if (!username) {
    return res.status(400).json({
      status: "error",
      message: "Username wajib diisi"
    });
  }

  if (username.length > MAX_USERNAME_LENGTH) {
    return res.status(400).json({
      status: "error",
      message: "Username maksimal 32 karakter"
    });
  }

  if (!/^[a-zA-Z0-9_. -]+$/.test(username)) {
    return res.status(400).json({
      status: "error",
      message: "Username hanya boleh berisi huruf, angka, spasi, titik, underscore, dan minus"
    });
  }

  const token = createToken(username);
  sessions.set(token, {
    username,
    createdAt: new Date().toISOString()
  });

  return res.json({
    status: "success",
    data: { username, token }
  });
});
```

Endpoint login menerima username melalui body request JSON. Server melakukan tiga lapis validasi: username tidak boleh kosong, tidak boleh melebihi 32 karakter, dan hanya boleh berisi karakter yang diizinkan. Jika valid, server membuat token menggunakan `createToken` dan menyimpan sesi ke dalam Map. Token inilah yang digunakan client untuk mengakses endpoint lain yang dilindungi.

## Potongan Kode 2: Middleware Autentikasi

```javascript
function extractToken(req) {
  const auth = req.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return normalizeInput(req.query.token);
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token || !sessions.has(token)) {
    return res.status(401).json({
      status: "error",
      message: "Token tidak valid atau belum login"
    });
  }

  req.user = sessions.get(token);
  req.token = token;
  return next();
}
```

Middleware `requireAuth` digunakan untuk membatasi endpoint yang membutuhkan login. Token dapat dikirim melalui header `Authorization: Bearer <token>`. Untuk kebutuhan audio player browser, token juga dapat dikirim melalui query string pada endpoint stream. Cara ini tidak setara dengan keamanan produksi, tetapi cukup untuk menunjukkan konsep dasar autentikasi berbasis token.

## Potongan Kode 3: Pencarian Lagu

```javascript
app.get("/api/search", requireAuth, (req, res) => {
  const query = normalizeInput(req.query.q).toLowerCase();

  if (!query) {
    return res.status(400).json({
      status: "error",
      message: "Query pencarian wajib diisi"
    });
  }

  if (query.length > MAX_SEARCH_LENGTH) {
    return res.status(400).json({
      status: "error",
      message: "Query pencarian maksimal 80 karakter"
    });
  }

  const data = songs
    .filter((song) => {
      return (
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        song.genre.toLowerCase().includes(query)
      );
    })
    .map(publicSong);

  return res.json({
    status: "success",
    data
  });
});
```

Endpoint pencarian menerima query melalui parameter `?q=...`. Server menormalisasi dan membatasi panjang query, lalu mencari metadata lagu yang cocok berdasarkan judul, artis, atau genre. Hasil pencarian dikembalikan dalam format JSON yang konsisten dengan endpoint lain.

## Potongan Kode 4: Streaming Audio dengan Range Request

```javascript
app.get("/stream/:id", requireAuth, (req, res) => {
  const song = findSongById(req.params.id);
  if (!song) {
    return res.status(404).json({
      status: "error",
      message: "Lagu tidak ditemukan"
    });
  }

  const filePath = path.join(MEDIA_DIR, song.file);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(MEDIA_DIR) + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({
      status: "error",
      message: "File audio tidak ditemukan"
    });
  }

  const stat = fs.statSync(resolved);
  const range = req.headers.range;
  const commonHeaders = {
    "Content-Type": "audio/wav",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store"
  };

  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match) {
      return res.status(416).set({
        ...commonHeaders,
        "Content-Range": `bytes */${stat.size}`
      }).end();
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Number(match[2]) : stat.size - 1;

    if (start >= stat.size || end >= stat.size || start > end) {
      return res.status(416).set({
        ...commonHeaders,
        "Content-Range": `bytes */${stat.size}`
      }).end();
    }

    res.writeHead(206, {
      ...commonHeaders,
      "Content-Length": end - start + 1,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`
    });

    return fs.createReadStream(resolved, { start, end }).pipe(res);
  }

  res.writeHead(200, {
    ...commonHeaders,
    "Content-Length": stat.size
  });

  return fs.createReadStream(resolved).pipe(res);
});
```

Endpoint `/stream/:id` tidak menerima path file langsung dari client. Client hanya mengirim `songId`, lalu server mencari file berdasarkan metadata internal. Pola ini mengurangi risiko path traversal. Endpoint ini juga mendukung HTTP range request sehingga audio player dapat meminta potongan byte tertentu dari file audio.

## Potongan Kode 5: WebSocket Now Playing

```javascript
if (data.type !== "now_playing") {
  ws.send(JSON.stringify({
    type: "error",
    message: "Tipe pesan WebSocket tidak dikenal"
  }));
  return;
}

const username = normalizeInput(data.username).slice(0, MAX_USERNAME_LENGTH);
const song = findSongById(normalizeInput(data.songId));

if (!username || !song) {
  ws.send(JSON.stringify({
    type: "error",
    message: "Data now playing tidak valid"
  }));
  return;
}

broadcastActivity({
  type: "activity",
  message: `${username} sedang memutar ${song.title}`,
  username,
  songId: song.id,
  title: song.title,
  artist: song.artist,
  timestamp: new Date().toISOString()
}, ws);
```

Kode tersebut menangani pesan WebSocket bertipe `now_playing`. Server memvalidasi tipe pesan, username, dan `songId`. Jika valid, server mengirim broadcast aktivitas kepada client lain yang sedang terhubung. Mekanisme ini merepresentasikan komunikasi asinkron real-time.

## Potongan Kode 6: Client Memutar Lagu

```javascript
function playSong(song) {
  els.nowPlayingTitle.textContent = song.title;
  els.nowPlayingMeta.textContent = `${song.artist} - ${song.genre}`;
  els.audioPlayer.src = `${song.streamUrl}?token=${encodeURIComponent(state.token)}`;
  els.audioPlayer.play().catch(() => {
    els.nowPlayingMeta.textContent =
      `${song.artist} - klik tombol play pada audio player jika autoplay diblokir browser`;
  });

  if (state.socket && state.socket.readyState === WebSocket.OPEN) {
    state.socket.send(JSON.stringify({
      type: "now_playing",
      username: state.username,
      songId: song.id,
      title: song.title
    }));
  }
}
```

Fungsi `playSong` pada client menghubungkan fitur streaming dan real-time. Pertama, audio player diarahkan ke endpoint `/stream/:id` dengan token akses. Kedua, client mengirim pesan WebSocket bertipe `now_playing` agar server dapat menyebarkan status pemutaran kepada client lain.

## Data Lagu

Metadata lagu disimpan dalam file `songs.json`. Contoh data:

```json
{
  "id": "song-1",
  "title": "Ocean Lights",
  "artist": "Demo Artist",
  "duration": 8,
  "genre": "Ambient",
  "file": "ocean-lights.wav"
}
```

File audio yang digunakan adalah WAV pendek hasil generator lokal. Dengan cara ini, demo tidak bergantung pada lagu komersial dan tidak menimbulkan masalah lisensi.

## Ringkasan untuk Ditampilkan di Slide

Jika dipadatkan menjadi satu slide presentasi, poin utama yang dapat ditampilkan adalah:

1. MiniSpotify dibuat dengan Node.js, Express.js, WebSocket, JSON, dan client HTML/CSS/JavaScript.
2. Server menyediakan endpoint login, daftar lagu, search, dan stream audio.
3. Streaming audio menggunakan file WAV lokal dan mendukung HTTP range request.
4. WebSocket digunakan untuk broadcast status "now playing".
5. Keamanan dasar diterapkan melalui token dummy, validasi input, validasi `songId`, dan pembatasan akses file berdasarkan metadata.
