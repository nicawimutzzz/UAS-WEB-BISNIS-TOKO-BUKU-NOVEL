# Product Requirements Document: Mini Kasir Toko Buku Novel

## 1. Executive Summary
Mini Kasir adalah aplikasi web-based point-of-sale (POS) yang dirancang untuk toko buku novel skala kecil. Aplikasi ini menyediakan solusi manajemen penjualan yang lengkap, modern, dan mudah digunakan dengan nuansa pink-purple yang menarik.

## 2. Product Vision
Menjadi solusi kasir digital yang sederhana, estetik, dan terjangkau untuk pemilik toko buku novel skala kecil, pelajar, dan mahasiswa.

## 3. Target Users
- **Primary**: Pemilik toko buku novel skala kecil
- **Secondary**: Pelajar dan mahasiswa yang berwirausaha
- **User Profile**: 
  - Umur 18-45 tahun
  - Teknis dasar hingga menengah
  -ebutuhan: simple, cepat, mobile-friendly
  - Lokasi: area dengan koneksi internet terbatas

## 4. User Needs & Pain Points
- Butuh pencatatan penjualan yang cepat dan akurat
- Sulit mengelola stok buku secara manual
- Tidak ada sistem pembayaran yang terintegrasi
- Sulit melacak pendapatan dan keuntungan
- Tidak ada backup data yang aman

## 5. Product Goals
- Memudahkan proses penjualan di kasir
- Mengelola stok buku secara otomatis
- Mencatat transaksi dengan lengkap
- Melihat laporan pendapatan dan keuntungan
- Menyimpan data secara lokal dan aman

## 6. Feature Requirements

### 6.1 Core Features (Fitur Utama)

#### 6.1.1 Kasir (Point of Sale)
- **F004**: Keranjang belanja dengan tambah/hapus item
- **F005**: Pilih metode pembayaran: Tunai, Transfer BCA, QRIS
- **F006**: Input diskon (Rp) per transaksi
- **F007**: Toggle PPN 11%
- **F008**: Hitung total otomatis (subtotal - diskon + PPN)
- **F009**: Validasi uang diterima untuk tunai
- **F010**: Cetak struk pembayaran

#### 6.1.2 Manajemen Buku
- **F011**: Tambah buku baru (judul, penulis, harga beli/jual, stok)
- **F012**: Edit data buku
- **F013**: Hapus buku
- **F014**: Cari buku by judul/penulis
- **F015**: Upload cover buku (resize otomatis)
- **F016**: Detail buku dengan cover besar
- **F017**: Indikator stok (hijau/kuning/merah)

#### 6.1.3 Manajemen Pelanggan
- **F018**: Tambah data pelanggan (nama, telepon, alamat)
- **F019**: Cari pelanggan
- **F020**: Hapus pelanggan
- **F021**: Pilih pelanggan saat checkout (opsional)

#### 6.1.4 Transaksi & Riwayat
- **F022**: Simpan transaksi penjualan
- **F023**: Filter transaksi by tanggal
- **F024**: Void transaksi (batalkan)
- **F025**: Restore stok otomatis saat void
- **F026**: Reset semua transaksi

#### 6.1.5 Laporan
- **F027**: Laporan pendapatan harian/mingguan/bulanan
- **F028**: Laporan keuntungan
- **F029**: Filter by rentang tanggal
- **F030**: Ringkasan: total transaksi, pendapatan, laba

#### 6.1.6 Pengaturan Toko
- **F031**: Nama toko
- **F032**: Alamat toko
- **F033**: Nomor telepon
- **F034**: Header struk custom
- **F035**: Setting PPN default
- **F036**: Nama operator/kasir

#### 6.1.7 Data Management
- **F037**: Export data JSON (backup)
- **F038**: Import data JSON (restore)
- **F039**: Demo data otomatis saat pertama buka

### 6.2 Non-Functional Requirements

#### 6.2.1 Performance
- **NFR001**: Loading time < 2 detik di HP mid-low
- **NFR002**: Responsif di layar 320px - 1920px
- **NFR003**: Tidak perlu install aplikasi, langsung buka browser
- **NFR004**: Offline-first (bisa bekerja tanpa internet)

#### 6.2.2 Security & Privacy
- **NFR005**: Data disimpan lokal di browser (localStorage)
- **NFR006**: Tidak ada data yang dikirim ke server
- **NFR007**: Validasi input dasar

#### 6.2.3 Usability
- **NFR008**: Interface mobile-first
- **NFR009**: Tombol besar untuk mudah diklik
- **NFR010**: Animasi halus dan transisi
- **NFR011**: Dark mode support
- **NFR012**: Keyboard shortcuts (F2, F4, F7, Esc)

### 6.3 Technical Requirements
- **TR001**: HTML5 + CSS3 + Vanilla JavaScript
- **TR002**: localStorage untuk penyimpanan
- **TR003**: PWA dengan Service Worker
- **TR004**: No external libraries (ringan)
- **TR005**: Responsive design (desktop sidebar + mobile bottom nav)

### 6.4 Design Requirements
- **DR001**: Tema pink, putih, ungu dengan glassmorphism
- **DR002**: Font Inter dari Google Fonts
- **DR003**: Icon SVG di seluruh antarmuka
- **DR004**: Animasi fadeIn, slideUp, hover effects
- **DR005**: Card-based layout dengan shadow

## 7. User Flow

### Flow 1: Penjualan Baru
1. Buka aplikasi → redirect ke Beranda
2. Klik "Buka Kasir" atau menu Kasir
3. Pilih buku dari dropdown
4. Klik "Tambah ke Keranjang"
5. Ulangi untuk buku lain
6. Input diskon (opsional)
7. Toggle PPN (opsional)
8. Pilih pelanggan (opsional)
9. Klik "Bayar Sekarang"
10. Pilih metode pembayaran
11. Input uang diterima (jika tunai)
12. Klik "Bayar & Cetak Struk"
13. Struk muncul dan siap dicetak
14. Stok otomatis berkurang

### Flow 2: Manajemen Buku
1. Buka menu Buku
2. Klik "Tambah" untuk buku baru
3. Isi form: judul, penulis, harga, stok
4. Upload cover (opsional)
5. Klik "Simpan"
6. Buku muncul di grid koleksi
7. Klik card buku untuk detail/edit/hapus

### Flow 3: Lihat Laporan
1. Buka menu Laporan
2. Pilih rentang tanggal
3. Lihat ringkasan: pendapatan, keuntungan, jumlah transaksi
4. Lihat daftar transaksi

## 8. Success Metrics
- Transaksi berhasil tanpa error
- Data tersimpan dengan benar
- Stok terupdate otomatis
- Struk tercetak dengan benar
- Aplikasi bisa dijalankan di desktop dan mobile
- Tidak ada data yang hilang saat refresh

## 9. Constraints
- **C001**: Tidak ada backend/server, semua data lokal
- **C002**: Kapasitas localStorage ~5-10MB
- **C003**: Cover buku di-resize max 200px, JPEG 70%
- **C004**: Tidak ada multi-user/authentication
- **C005**: Browser modern (Chrome, Firefox, Safari)

## 10. Future Enhancements
- Fitur kasbon/piutang terpisah
- Export laporan ke PDF/Excel
- Multi-language support
- Cloud sync (opsional)
- Barcode scanner
- Notifikasi stok habis
- Dashboard dengan charts

## 11. Timeline
- **v1.0**: Core kasir + buku + laporan
- **v2.0**: Metode pembayaran + diskon + PPN + pelanggan
- **v2.1**: Cover buku + void transaksi + dark mode
- **v2.2**: Settings + backup/restore + keyboard shortcuts
- **Current**: Feature complete untuk toko skala kecil

## 12. Stakeholders
- **Product Owner**: Pemilik toko buku novel
- **Developers**: Tim pengembang
- **End Users**: Kasir/pemilik toko
- **Designers**: UI/UX designer

---

**Document Version**: v2.0  
**Last Updated**: 2026-07-11  
**Status**: Approved for Development
