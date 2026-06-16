# Slide 10: Pengujian dan Evaluasi

## Pendekatan Pengujian

MiniSpotify diuji menggunakan black-box testing: sistem diuji dari input dan output tanpa memeriksa detail internal kode. Pengujian mencakup skenario normal, skenario batas, dan skenario error pada seluruh fitur inti.

## Smoke Test

Sebuah script smoke test menjalankan seluruh skenario secara otomatis:

```javascript
async function run() {
  const noToken = await json("/api/songs");
  assert(noToken.status === 401, "GET /api/songs tanpa token harus 401");

  const login = await json("/api/login", {
    method: "POST", body: JSON.stringify({ username: "dzaki" })
  });
  assert(login.status === 200 && login.body.data.token,
    "Login valid harus menghasilkan token");

  const songs = await json("/api/songs", {
    headers: { authorization: `Bearer ${login.body.data.token}` }
  });
  assert(songs.status === 200 && songs.body.data.length === 3,
    "Daftar lagu harus berisi 3 item");

  const search = await json("/api/search?q=ocean", {
    headers: { authorization: `Bearer ${login.body.data.token}` }
  });
  assert(search.status === 200 && search.body.data[0].id === "song-1",
    "Search ocean harus menemukan song-1");

  const rangeStream = await fetch(`/stream/song-1?token=...`, {
    headers: { range: "bytes=0-99" }
  });
  assert(rangeStream.status === 206,
    "Range request stream harus 206");
}
```

Setiap langkah menggunakan `assert` yang akan menghentikan eksekusi jika kondisi tidak terpenuhi. Hasil smoke test divisualisasikan pada terminal:

![Terminal server dan smoke test](<../../assets/screenshots/minispotify-00-terminal.svg>)

## Alur Pengujian

```mermaid
flowchart LR
    A["Server berjalan"] --> B["Login valid\n200 + token"]
    B --> C["Login kosong\n400"]
    C --> D["Daftar lagu\n200, 3 item"]
    D --> E["Pencarian\n200, song-1"]
    E --> F["Stream audio\n200, audio/wav"]
    F --> G["Range request\n206 Partial Content"]
    G --> H["Stream invalid\n404"]
    H --> I["WebSocket\nbroadcast diterima"]
    I --> J["Semua lulus"]
```

## Hasil Seluruh Skenario

| Fitur | Skenario | Status | Kode |
|-------|----------|--------|------|
| Login | username valid | Lulus | 200 |
| Login | username kosong | Lulus | 400 |
| Login | tanpa body | Lulus | 400 |
| Login | panjang > 32 | Lulus | 400 |
| Login | karakter khusus | Lulus | 400 |
| Autentikasi | tanpa token | Lulus | 401 |
| Autentikasi | token valid | Lulus | 200 |
| Daftar lagu | 3 item, format lengkap | Lulus | 200 |
| Pencarian | kata kunci cocok | Lulus | 200 |
| Pencarian | query kosong | Lulus | 400 |
| Streaming | lagu valid | Lulus | 200 |
| Streaming | range request | Lulus | 206 |
| Streaming | ID tidak valid | Lulus | 404 |
| Streaming | path traversal | Lulus | 404 |
| WebSocket | koneksi + system message | Lulus | - |
| WebSocket | broadcast now playing | Lulus | - |
| WebSocket | tipe pesan tidak dikenal | Lulus | - |

## Evaluasi dan Keterbatasan

**Berhasil**: seluruh fitur inti berjalan sesuai rancangan. Validasi input pada login berfungsi dengan tiga lapis pemeriksaan. Range request pada streaming menghasilkan 206 Partial Content sehingga browser dapat melakukan seeking. Path traversal berhasil dicegah melalui validasi `songId`. WebSocket broadcast bekerja secara asinkron antar client.

**Keterbatasan**: pengujian dilakukan pada localhost (tanpa latensi jaringan), konkurensi terbatas (2 client), tidak ada pengujian keamanan lanjutan (penetration test, DoS), file audio kecil (< 1 MB), dan durasi pengujian singkat (tanpa deteksi kebocoran memori).

## Ringkasan untuk Ditampilkan di Slide

1. Pengujian black-box mencakup 17 skenario pada 5 fitur inti.
2. Seluruh skenario normal, batas, dan error memberikan respons terkontrol (200, 206, 400, 401, 404).
3. Range request pada streaming audio berhasil menghasilkan 206 Partial Content.
4. WebSocket broadcast berhasil mengirim aktivitas antar client.
5. Keterbatasan utama: lingkungan lokal, konkurensi terbatas, dan tidak ada uji keamanan lanjutan.