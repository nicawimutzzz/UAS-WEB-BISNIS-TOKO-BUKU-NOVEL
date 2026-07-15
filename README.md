# Mini Kasir - Toko Buku Novel

Website kasir mini yang modern, responsif, dan mudah digunakan untuk toko buku novel.

## Fitur
- **Kasir Cepat**: Input penjualan dengan keranjang belanja, +/- qty, hitung total otomatis
- **Metode Pembayaran**: Tunai, Transfer BCA, QRIS
- **Koleksi Buku**: Tambah, edit, hapus, cari buku by judul/penulis
- **Laporan Real-time**: Laporan pendapatan & keuntungan per rentang tanggal
- **Cetak Struk**: Struk pembayaran otomatis via browser print
- **Demo Data**: Data buku awal otomatis terisi untuk testing
- **PWA**: Bisa diinstall di HP/desktop, aman offline
- **Data Lokal**: Tersimpan di browser (localStorage)

## Tampilan
- Tema pink, putih, dan ungu dengan nuansa glassmorphism
- Ikon SVG di seluruh antarmuka
- Animasi halus, card modern
- Desktop: sidebar kiri + konten kanan
- Mobile: bottom navigation + layout full-width
- Font Inter dari Google Fonts

## Target Pengguna
Pelajar dan mahasiswa - sederhana, menarik, dan mudah dioperasikan.

## Cara Menjalankan
1. Buka `index.html` di browser (Chrome, Firefox, atau Safari), ATAU
2. Jalankan server lokal:
   - Python: `python -m http.server 8000`
   - Node.js: `npx serve .`
3. Buka http://localhost:8000

## Struktur
```
mini-kasir-buku/
├── index.html          # Halaman utama
├── manifest.json       # PWA manifest
├── sw.js              # Service Worker
├── css/
│   └── style.css      # Pink/purple glassmorphism theme
├── js/
│   ├── db.js          # Storage + utilities + demo data
│   ├── app.js         # Navigation + clock + modal handler
│   ├── pages.js       # Beranda, Buku, Laporan pages
│   ├── kasir.js       # Cart, checkout, receipt, payment methods
│   └── expose.js      # Expose functions to window
├── README.md          # Dokumentasi
└── start.bat          # Quick start script
```

## Teknologi
- HTML5 + CSS3 + Vanilla JavaScript
- localStorage untuk penyimpanan data
- PWA dengan Service Worker
- No external libraries, ringan dan cepat

## Cara Pakai
1. Buka menu **Buku** untuk menambah koleksi buku
2. Buka menu **Kasir**, pilih buku, klik **Tambah ke Keranjang**
3. Atur jumlah dengan tombol **+ / -**
4. Klik **Bayar Sekarang**, pilih metode pembayaran:
   - **Tunai**: masukkan uang diterima
   - **Transfer BCA**: bayar otomatis sesuai total
   - **QRIS**: bayar otomatis sesuai total
5. Klik **Bayar & Cetak Struk**, struk akan muncul dan siap dicetak
6. Lihat riwayat dan laba di menu **Laporan**
