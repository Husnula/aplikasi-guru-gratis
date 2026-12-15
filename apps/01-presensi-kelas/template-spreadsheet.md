# Tautan Template — Presensi Kelas

Template Spreadsheet sudah diterbitkan oleh pemilik repo (kode terpasang, `setupDatabase()` sudah dijalankan, berbagi Viewer untuk siapa saja yang memiliki link). Kode template masih versi sebelum 1.4.0 — perbarui `Code.gs` + `Index.html` template induk ke 1.4.0 agar salinan guru menerima mode API, nama Presensi Kelas, dan Dashboard (endpoint `getDashboard` ada di `Code.gs` 1.4.0; tanpa itu tab Dashboard frontend akan gagal dimuat). Pembaruan kode tidak mengubah data contoh/PIN/sharing dan tidak perlu setup ulang. Uji salin dari akun Google lain masih menunggu — perbarui bagian pengujian setelah dilakukan.

- **Versi:** 1.4.0
- **Status:** Diterbitkan (menunggu uji salin dari akun Google lain)
- **Tautan demo:** Belum tersedia
- **Tautan salin Spreadsheet:** https://docs.google.com/spreadsheets/d/1xRXAMNVBGvhTw9mpTtajtj5sebQi3EoHWCWWJEZwntI/copy
- **Terakhir diuji:** 15 Desember 2026 (setup oleh penerbit)
- **Diuji dari akun lain:** Belum

## Langkah membuat template Spreadsheet dari kode ini

1. Masuk ke akun Google penerbit, buat Spreadsheet baru bernama
   **Template Presensi Kelas — Aplikasi Guru Gratis**.
2. Buka **Ekstensi → Apps Script**, salin isi [`Code.gs`](Code.gs) dan
   [`Index.html`](Index.html), lalu salin [`appsscript.json`](appsscript.json)
   ke manifest proyek (runtime V8, zona waktu `Asia/Jakarta`,
   `executeAs: USER_DEPLOYING`, akses `ANYONE_ANONYMOUS` (Siapa saja, API ber-PIN),
   izin hanya `spreadsheets.currentonly`).
3. Jalankan `setupDatabase()` satu kali dari editor dan setujui izinnya.
   Pastikan sheet `MULAI DI SINI`, `SISWA`, `PRESENSI`, dan `PENGATURAN`
   terbentuk, berisi 8 siswa contoh dan 2 pertemuan contoh.
4. **Deploy → New deployment → Web app**: Jalankan sebagai *Saya*, akses *Siapa saja* (lihat `docs/panduan-deploy.md`). Uji alur lengkap lewat frontend (tempel URL `/exec` + PIN) dan/atau URL aplikasi web cadangan:
   - ganti PIN bawaan, lalu kembalikan ke `1234` sebelum diterbitkan
     (atau reset lewat sheet `PENGATURAN` pada template);
   - presensi hari ini tampil dari data contoh, ubah satu status, simpan,
     muat ulang — status berubah dan tidak ada baris ganda di `PRESENSI`;
   - tab **Siswa → Unduh Template Excel**, isi 3 nama dari contoh daftar
     hadir, import kembali, periksa pratinjau dan peringatan duplikat,
     simpan dengan mode *Tambahkan*, lalu ulangi dengan mode *Ganti*
     (PIN) dan pastikan riwayat presensi nama yang sama tidak hilang;
   - import berkas `.csv` contoh [`template-import-siswa.csv`](template-import-siswa.csv);
   - tempel daftar nama, tambah/ubah/hapus satu siswa;
   - tab **Dashboard** tampil: kartu ringkasan, donat komposisi, grafik batang pertemuan terakhir, dan daftar perhatian terisi dari data contoh; tab **Presensi** langsung menampilkan antarmuka presensi tanpa kartu hero;
   - rekap bulan ini tampil dan cetak rekap terbaca rapi;
   - hapus data contoh, jalankan `setupDatabase()` lagi, pastikan data
     contoh **tidak** muncul kembali — lalu buat ulang template dari awal
     agar salinan guru tetap menerima data contoh. (Template yang diterbitkan
     harus dalam keadaan baru: data contoh ada, PIN masih `1234`,
     identitas masih contoh.)
5. Atur berbagi Spreadsheet template: **Siapa saja yang memiliki link dapat melihat**
   (viewer). Guru menyalinnya lewat tautan salin:
   `https://docs.google.com/spreadsheets/d/<ID_TEMPLATE>/copy`
6. Buat **demo terpisah** dari salinan lain berisi data fiktif saja, deploy
   aplikasi web demo dengan akses yang sesuai untuk katalog, dan jangan
   pernah memakai Spreadsheet demo untuk data siswa asli.
7. Uji tautan salin dan demo dari **akun Google lain** (bukan akun penerbit):
   salin template, buka aplikasi web salinan, ganti PIN, import siswa dari
   template Excel, presensi satu pertemuan, dan cetak rekap. Catat langkah
   yang membingungkan dan perbaiki panduannya sebelum rilis.
8. Isi tautan demo + tautan salin di berkas ini dan di katalog
   (`katalog/index.html`: `status: 'tersedia'`, `demoUrl`, `copyUrl`),
   lalu jalankan `npm run validate`.

## Catatan pengujian

15 Desember 2026: penerbit memasang kode, menjalankan `setupDatabase()`, dan mengatur berbagi Viewer (siapa saja yang memiliki link). Uji salin + deploy dari akun Google lain belum dilakukan.
