# Tautan Template — Presensi Kelas Tap Nama

Isi berkas ini setelah template Spreadsheet diterbitkan dan diuji dari akun Google lain.
Selama status di bawah belum berubah, aplikasi **belum** boleh diklaim bisa disalin guru.

- **Versi:** 1.0.0
- **Status:** Belum diterbitkan
- **Tautan demo:** Belum tersedia
- **Tautan salin Spreadsheet:** Belum tersedia
- **Terakhir diuji:** Belum diuji
- **Diuji dari akun lain:** Belum

## Langkah membuat template Spreadsheet dari kode ini

1. Masuk ke akun Google penerbit, buat Spreadsheet baru bernama
   **Template Presensi Kelas Tap Nama — 2 Aplikasi Guru Tiap Pekan**.
2. Buka **Ekstensi → Apps Script**, salin isi [`Code.gs`](Code.gs) dan
   [`Index.html`](Index.html), lalu salin [`appsscript.json`](appsscript.json)
   ke manifest proyek (runtime V8, zona waktu `Asia/Jakarta`,
   `executeAs: USER_DEPLOYING`, akses `MYSELF`,
   izin hanya `spreadsheets.currentonly`).
3. Jalankan `setupSpreadsheet()` satu kali dari editor dan setujui izinnya.
   Pastikan sheet `MULAI DI SINI`, `SISWA`, `PRESENSI`, dan `PENGATURAN`
   terbentuk, berisi 8 siswa contoh dan 2 pertemuan contoh.
4. **Deploy → New deployment → Web app** dengan akses *Only myself*.
   Buka URL aplikasi web dan uji alur lengkap:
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
   - rekap bulan ini tampil dan cetak rekap terbaca rapi;
   - hapus data contoh, jalankan `setupSpreadsheet()` lagi, pastikan data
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

Tulis hasil pengujian salinan template di sini, termasuk tanggal, akun penguji,
dan perbaikan panduan yang dilakukan.
