# Checklist Rilis Aplikasi

Satu aplikasi belum siap dibagikan hanya karena kodenya berjalan.

## Produk

- [ ] Masalah dan pengguna utama jelas dalam satu kalimat.
- [ ] Fitur utama tidak lebih dari lima.
- [ ] Batas aplikasi ditulis secara jujur.
- [ ] Data contoh realistis tetapi sepenuhnya fiktif.
- [ ] Tombol hapus data contoh bekerja.
- [ ] Aplikasi nyaman dipakai dari HP.
- [ ] Ada hasil cetak, PDF, salinan teks, atau tautan yang dapat dibagikan.

## Spreadsheet dan Apps Script

- [ ] Fungsi `setupSpreadsheet` dapat dijalankan berulang tanpa merusak data.
- [ ] Nama sheet dan judul kolom sesuai kode.
- [ ] Izin OAuth seminimal mungkin.
- [ ] PIN bawaan tidak dikirim ke browser.
- [ ] Teks pengguna di-escape sebelum ditampilkan.
- [ ] Formula injection dicegah.
- [ ] Penulisan bersamaan memakai `LockService` bila diperlukan.
- [ ] Nomor versi di footer sama dengan changelog.

## Pengujian

- [ ] Template disalin dari akun Google lain.
- [ ] Panduan pasang diikuti tanpa bantuan pengembang.
- [ ] Tambah, ubah, cari, dan hapus data diuji.
- [ ] Nama panjang dan karakter khusus diuji.
- [ ] Tampilan cetak diperiksa.
- [ ] Pesan error memakai bahasa manusia.
- [ ] `npm run validate` berhasil.

## Paket publikasi

- [ ] README aplikasi selesai.
- [ ] Screenshot hasil akhir tersedia.
- [ ] Video demo 45–60 detik tersedia.
- [ ] Tautan demo memakai data fiktif.
- [ ] Tautan salin Spreadsheet benar.
- [ ] Katalog diperbarui.
- [ ] Changelog aplikasi dan repo diperbarui.
- [ ] Pesan WhatsApp siap forward.
- [ ] Caption Threads/TikTok/Reels siap.
- [ ] Voting aplikasi berikutnya disiapkan.

## Setelah rilis

- [ ] Pantau pertanyaan support pada hari rilis.
- [ ] Catat langkah pemasangan yang paling membingungkan.
- [ ] Pertanyaan yang berulang lebih dari tiga kali masuk FAQ.
- [ ] Bug kritis diperbaiki dan dicatat sebagai versi patch.
- [ ] Minta izin sebelum memakai testimoni atau screenshot pengguna.
