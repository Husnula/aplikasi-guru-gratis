# Changelog — Generator Sertifikat Massal

## 1.0.0 — 19 Desember 2026

- Rilis pertama: aplikasi kedua seri Aplikasi Guru Gratis (didahulukan dari
  Buku Tamu & Izin Siswa atas pilihan penerbit).
- Data penerima: import Excel/CSV dengan pratinjau + peringatan
  duplikat/sudah ada (mode tambah/ganti), unduh template Excel (fallback
  CSV), tempel daftar nama, tambah/ubah/hapus manual, pencarian + filter
  kategori.
- Pengaturan acara: sekolah/lembaga, judul sertifikat, nama kegiatan, teks
  isi ber-placeholder `{nama}`/`{kategori}`/`{kegiatan}`, tempat/tanggal,
  penandatangan + jabatan, nomor sertifikat otomatis berurutan opsional,
  PIN aplikasi.
- Tiga desain sertifikat A4 landscape clean corporate (navy, hijau, marun
  emas) dengan pratinjau langsung; cetak massal satu halaman per penerima
  (siap simpan PDF), per kategori, atau per penerima.
- Dashboard: total penerima, jumlah kategori, desain terpilih, grafik
  batang penerima per kategori, penerima terbaru.
- Arsitektur standar seri: frontend statis Cloudflare Pages + API Apps
  Script ber-PIN, `Index.html` cadangan ALLOWALL, `setupDatabase()`
  idempoten, data contoh fiktif bisa dihapus dan tidak hidup lagi, mode
  contoh tampilan, manifest + ikon layar utama.
- Status: template Spreadsheet belum diterbitkan/diuji dari akun Google
  lain, jadi katalog masih berstatus Segera.
