# Changelog — Generator Sertifikat Massal

## 1.1.0 — 19 Desember 2026

- Galeri pilihan desain: 3 desain klasik (navy, hijau, marun emas) + 8 latar
  bergambar baru (Klasik Navy Emas, Hijau Islami Geometris, Marun Emas
  Kerajaan, Batik Cokelat, Biru Modern Minimalis, Ungu Pastel Anak, Hitam
  Emas Premium, Merah Putih Nasionalis) dengan thumbnail, ditambah slot
  Desain Sendiri. Pilihan desain tersimpan di sheet `PENGATURAN` dan
  divalidasi server. Gambar latar penuh (A4 landscape 1754 x 1240) ada di
  `frontend/desain/` dan hanya dimuat saat desain dipilih/dipakai cetak.
- Upload desain sendiri dari Canva: PNG/JPG A4 landscape (panduan syarat di
  aplikasi: tengah kosong tanpa teks nama, minimal 1754 x 1240, maksimal
  5 MB, berkas sangat besar diperkecil otomatis), pratinjau sebelum unggah,
  tersimpan di Google Drive pemilik salinan (scope baru `drive.file` —
  pemilik salinan lama perlu otorisasi ulang satu kali), diambil kembali
  lewat API ber-PIN tanpa membuka Drive ke publik, bisa diganti/dihapus.
- Pengaturan teks di atas latar: warna teks (preset + pilihan warna bebas),
  tampil/sembunyi judul, nomor, teks isi, dan penandatangan, serta geser
  blok teks naik/turun -10 sampai +10 persen. Tersimpan di `PENGATURAN`,
  divalidasi server, pratinjau sama dengan hasil cetak A4 landscape
  (semua penerima, per kategori, atau per penerima; gambar latar ikut
  tercetak).
- Mode contoh tampilan: galeri + pratinjau 8 desain bergambar jalan lokal,
  upload desain sendiri disimulasikan di browser tanpa server.
- Halaman cadangan Apps Script (`Index.html`) tetap menyediakan 3 desain
  klasik; 8 desain bergambar + upload desain sendiri diarahkan ke frontend
  dengan catatan jujur di aplikasi.
- Perbaikan: bilah tombol cetak tidak lagi ikut tercetak di PDF.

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
