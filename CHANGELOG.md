# Changelog

Semua perubahan penting pada repo ini dicatat di berkas ini.

## [0.1.0] - Belum dirilis

### Diubah

- Nama publik repo menjadi **Aplikasi Guru Gratis**.

### Ditambahkan

- Generator Sertifikat Massal v1.2.0: nomor sertifikat rata tengah di
  bawah nama sekolah, 5 gaya huruf (Klasik Resmi, Modern Bersih, Islami
  Anggun, Ceria Anak, Premium Mewah) dari Google Fonts dengan fallback
  lokal, reposisi teks per elemen (slider kiri-kanan/naik-turun + reset)
  tersimpan JSON di `PENGATURAN` dan divalidasi server.

- Generator Sertifikat Massal v1.1.0: galeri 11 desain (3 klasik + 8 latar
  bergambar di `frontend/desain/`), upload desain sendiri dari Canva ke
  Drive pemilik salinan (scope `drive.file`, otorisasi ulang satu kali
  untuk salinan lama), pengaturan warna/tampil/geser teks di atas latar.
- Aplikasi kedua **Generator Sertifikat Massal**
  (`apps/02-generator-sertifikat-massal/`, v1.0.0): import penerima
  Excel/CSV + tempel nama, pengaturan acara/penandatangan, tiga desain
  sertifikat A4 landscape, cetak massal siap simpan PDF, nomor sertifikat
  otomatis, dashboard per kategori. Status katalog tetap Segera sampai
  template Spreadsheet diterbitkan dan teruji dari akun Google lain.
- Struktur awal repo Aplikasi Guru Gratis.
- Boilerplate Google Apps Script dengan database Spreadsheet.
- Halaman katalog statis untuk GitHub Pages.
- Generator folder aplikasi baru.
- Validator struktur repo.
- Panduan pasang, update, privasi, pembuatan aplikasi, dan checklist rilis.
