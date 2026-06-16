# Slide 2: Pendahuluan

## Latar Belakang

Aplikasi music streaming menjadi salah satu layanan digital yang banyak digunakan karena memungkinkan pengguna mengakses lagu secara cepat tanpa harus menyimpan seluruh file musik di perangkat. Layanan seperti Spotify menunjukkan bagaimana model client-server dapat digunakan untuk mengirim metadata lagu, mengelola akun pengguna, menangani pencarian, dan melakukan streaming audio melalui jaringan.

Kajian terhadap aplikasi music streaming penting karena layanan ini melibatkan banyak konsep utama client-server, seperti komunikasi HTTP, pengiriman data JSON, streaming file, autentikasi, konkurensi banyak pengguna, dan keamanan komunikasi.

## Rumusan Masalah

1. Bagaimana arsitektur client-server pada aplikasi music streaming seperti Spotify?
2. Protokol komunikasi apa yang digunakan untuk mengambil data lagu dan melakukan streaming audio?
3. Bagaimana server menangani banyak client secara bersamaan?
4. Ancaman keamanan apa yang relevan pada aplikasi music streaming?
5. Bagaimana membuat implementasi sederhana yang mereplikasi fitur inti aplikasi music streaming?

## Tujuan

1. Menganalisis model client-server pada aplikasi music streaming.
2. Menjelaskan protokol, arsitektur, konkurensi, dan keamanan yang relevan.
3. Merancang program sederhana berbasis Node.js, Express, dan WebSocket.
4. Mengimplementasikan fitur login sederhana, daftar lagu, pencarian lagu, streaming audio, dan status real-time.
5. Mengevaluasi hasil implementasi berdasarkan skenario pengujian.

## Batasan Masalah

1. Implementasi hanya berfokus pada streaming audio, bukan video.
2. Sistem tidak mencakup rekomendasi musik, pembayaran premium, atau manajemen lisensi.
3. Data lagu disimpan secara lokal, bukan pada database produksi.
4. Autentikasi dibuat sederhana menggunakan token dummy.
5. Keamanan hanya disimulasikan untuk kebutuhan pembelajaran.
