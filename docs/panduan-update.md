# Panduan Update Aplikasi

Salinan Spreadsheet milik guru tidak ter-update otomatis ketika versi baru diterbitkan. Ini disengaja agar data dan pengaturan guru tidak berubah tanpa persetujuan.

## Sebelum update

1. Buka Spreadsheet aplikasi.
2. Klik **File → Buat salinan** sebagai cadangan.
3. Catat versi lama yang tampil di footer aplikasi.
4. Baca changelog aplikasi untuk melihat apakah struktur sheet berubah.

## Update kode tanpa mengubah data

Gunakan cara ini bila changelog menyatakan struktur sheet tidak berubah.

1. Buka salinan Spreadsheet yang sedang dipakai.
2. Klik **Ekstensi → Apps Script**.
3. Ganti isi `Code.gs` dengan versi terbaru.
4. Ganti isi `Index.html` dengan versi terbaru.
5. Simpan.
6. Klik **Terapkan → Kelola deployment**.
7. Klik ikon pensil pada deployment aktif.
8. Pada bagian versi, pilih **Versi baru**.
9. Klik **Terapkan**.
10. Buka kembali URL aplikasi dan periksa nomor versinya.

URL aplikasi biasanya tetap sama bila deployment lama diperbarui, bukan membuat deployment baru.

## Update dengan template baru

Gunakan cara ini bila struktur sheet berubah besar.

1. Salin template versi terbaru.
2. Jangan langsung menghapus Spreadsheet lama.
3. Pindahkan data lama mengikuti petunjuk migrasi pada README aplikasi.
4. Uji jumlah data dan beberapa catatan penting.
5. Setelah yakin, gunakan tautan aplikasi baru.
6. Simpan Spreadsheet lama sebagai arsip sampai masa transisi selesai.

## Aturan untuk pengembang

- Perubahan struktur sheet wajib disertai petunjuk migrasi.
- Jangan menghapus kolom lama pada update minor.
- Tambahkan kolom baru di akhir bila memungkinkan.
- Naikkan nomor versi di `CONFIG.APP_VERSION`.
- Catat perubahan yang terlihat pengguna di changelog aplikasi.
