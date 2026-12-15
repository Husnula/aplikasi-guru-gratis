# Changelog — Presensi Kelas

## [1.4.0] - 15 Desember 2026

### Ditambahkan

- **Tab Dashboard** (menu kini Dashboard, Presensi, Rekap, Siswa; layar pembuka tetap Presensi): kartu ringkasan total siswa, pertemuan bulan ini, rata-rata kehadiran, dan alpa bulan ini; grafik donat komposisi H/I/S/A bulan berjalan; grafik batang persentase hadir 10 pertemuan terakhir; daftar perhatian siswa alpa terbanyak dan izin+sakit terbanyak. Grafik murni SVG/CSS tanpa library, data dari endpoint API baru `getDashboard` (wajib PIN, data kosong tampil anggun). Mode contoh tampilan menampilkan dashboard data fiktif.
- **Ikon clean** garis tipis gaya Lucide (inline SVG satu warna) pada tab, Pengaturan, Semua Hadir, Muat Ulang, Simpan, Cari, Import, Cetak, dan tombol status H/I/S/A.

### Diubah

- **Tab Presensi bersih**: kartu hero, deskripsi, dan identitas panjang pindah ke Dashboard (beserta status koneksi); tab Presensi langsung menampilkan konteks kelas/mapel satu baris, tanggal + pertemuan, ringkasan, pencarian/filter, daftar nama, dan Simpan.
- **Responsif mobile diperbaiki akar masalahnya** (temuan screenshot Pixel 9 412px): header tidak lagi kepotong (nama seri truncate, hilang di layar ≤420px, tombol Pengaturan/Ganti Koneksi utuh), navigasi bawah 4 tab ikon + label dengan `safe-area-inset`, bilah Simpan melayang sebagai kartu 10px di atas navigasi, dan padding bawah konten cukup agar siswa terakhir tidak tertutup. Diaudit pada lebar 360/390/412px.

### Catatan template

- Template Spreadsheet yang sudah diterbitkan **perlu diperbarui kodenya** ke 1.4.0: ganti isi `Code.gs` dan `Index.html` di Apps Script template induk, simpan (data contoh/PIN/sharing tidak berubah, tidak perlu setup ulang). Frontend Cloudflare Pages ter-update otomatis dari repo, tetapi dashboard hanya berfungsi bila `Code.gs` salinan guru sudah 1.4.0 (endpoint `getDashboard`). Salinan guru yang sudah terlanjur dibuat tidak berubah otomatis.

## [1.3.0] - 15 Desember 2026

### Diubah

- Nama aplikasi menjadi **Presensi Kelas** (sebelumnya Presensi Kelas Tap Nama); tap nama tetap cara pakainya.
- Arsitektur deploy baru: **frontend statis di Cloudflare Pages** (`frontend/index.html`) + **Apps Script sebagai API ber-PIN** (`doPost` JSON, `doGet?action=ping`). Guru membuka aplikasi tanpa login Google, menghindari error di HP yang tertaut banyak akun Google. UI Apps Script (`Index.html`) menjadi jalur cadangan.
- Deployment API: Jalankan sebagai pemilik salinan, akses **Siapa saja**; semua action data wajib PIN yang benar. Panduan klik-per-klik guru + penerbit ada di `docs/panduan-deploy.md`.

### Catatan template

- Template Spreadsheet yang sudah diterbitkan **perlu diperbarui kodenya** ke 1.3.0: ganti isi `Code.gs` dan `Index.html` di Apps Script template induk, simpan. Deployment API dibuat guru dari salinan masing-masing mengikuti Panduan Deploy; salinan guru yang sudah terlanjur dibuat tidak berubah otomatis.

## [1.2.0] - 15 Desember 2026

### Diubah

- UI diganti dari neobrutalism menjadi **clean corporate/sekolah**: latar terang bersih, aksen biru navy, border tipis, shadow lembut, header resmi, kartu statistik bersih, tombol status H/I/S/A hijau/biru/kuning/merah versi corporate dengan status terpilih terisi penuh.
- Responsif mobile diperkuat: satu kolom di HP, navigasi bawah tetap, target sentuh minimal 44px, tombol status tetap lebar, tabel rekap dalam wrapper geser horizontal, tanpa overflow horizontal pada lebar 360/390px.

### Catatan template

- Template Spreadsheet yang sudah diterbitkan (v1.1.1) **perlu diperbarui kodenya** agar guru menerima UI baru: buka template induk, Ekstensi → Apps Script, ganti isi `Index.html` dengan versi 1.2.0 (dan `Code.gs` bila ingin nomor versi ikut naik), simpan. Salinan guru yang sudah terlanjur dibuat tidak berubah otomatis.

## [1.1.1] - Belum dirilis

### Diubah

- Nama publik menjadi **Aplikasi Guru Gratis** pada tampilan aplikasi dan dokumen.

## [1.1.0] - Belum dirilis

### Diubah

- Standar GASPro diterapkan: `setupDatabase()` menjadi fungsi setup kanonis (alias `setupSpreadsheet()` tetap ada), `doGet` memakai `ALLOWALL` agar bisa di-embed, dialog native diganti modal kustom + toast, simbol panah/centang di UI dihilangkan, navigasi bawah tetap di HP.
- Pencarian siswa di tab Presensi dan Siswa, plus filter status presensi (termasuk Belum ditandai).

## [1.0.0] - Belum dirilis

### Ditambahkan

- Pengaturan identitas sekolah, guru, kelas, mata pelajaran, dan tahun ajaran dengan PIN pengunci (bawaan `1234` + peringatan sampai diganti).
- Import data siswa dari Excel/CSV: unduh template Excel dari dalam aplikasi, baca berkas `.xlsx`/`.xls`/`.csv` di browser, pratinjau dengan peringatan duplikat, mode *Tambahkan ke daftar* dan *Ganti seluruh daftar* (PIN), pemetaan header fleksibel (Nomor/No/Absen, Nama/Nama Siswa, Keterangan/Catatan).
- Tempel daftar nama sekaligus sebagai jalur cadangan tanpa berkas.
- Presensi tap nama per pertemuan: tombol besar H/I/S/A, tombol **Semua Hadir**, catatan per siswa, ringkasan hitungan, simpan upsert per tanggal + pertemuan + siswa (simpan ulang memperbarui, tidak menduplikasi), dan memuat presensi tersimpan saat tanggal/pertemuan dipilih.
- Rekap bulanan per siswa (H/I/S/A, total, persentase hadir, total kelas) siap cetak dengan kop identitas.
- Data contoh fiktif (8 siswa + 2 pertemuan) yang dapat dihapus dan tidak muncul lagi setelah dihapus.
- Perlindungan formula injection, `LockService` untuk penulisan, escape HTML, izin OAuth minimal `spreadsheets.currentonly`, dan mode pratinjau lokal di luar Apps Script.
