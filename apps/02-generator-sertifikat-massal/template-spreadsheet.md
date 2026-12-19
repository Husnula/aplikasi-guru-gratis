# Template Spreadsheet — Generator Sertifikat Massal

Status: **Belum tersedia** — template induk belum dibuat penerbit.
Terakhir diuji: **Belum diuji** dari akun Google lain.
Tautan salin: _(diisi penerbit setelah template dibuat)_

## Panduan penerbit membuat template induk

Estimasi 15–20 menit. Prinsip utama: template induk jangan dipakai untuk
tes utak-atik; pengujian dilakukan di salinan.

1. Buat Spreadsheet baru bernama **Template Generator Sertifikat Massal —
   Aplikasi Guru Gratis**.
2. Buka **Ekstensi → Apps Script**. Salin isi `Code.gs` dari folder ini,
   buat berkas HTML bernama persis `Index` dan salin isi `Index.html`,
   tampilkan `appsscript.json` (Pengaturan proyek → tampilkan berkas
   manifest) lalu samakan isinya dengan `appsscript.json` di folder ini.
3. Jalankan `setupDatabase()` satu kali dan setujui otorisasi. Bila muncul
   peringatan aplikasi belum terverifikasi, klik **Lanjutan** lalu lanjutkan
   — script ini milik penerbit sendiri.
4. Pastikan sheet `MULAI DI SINI`, `PENERIMA`, dan `PENGATURAN` terbentuk,
   berisi 8 penerima contoh dan pengaturan acara contoh.
5. Template yang dibagikan harus tetap bersih: data contoh ada, PIN masih
   `1234`, identitas masih contoh. Setelah setup, jangan ubah template
   induk kecuali memperbarui kode.
6. Buat salinan untuk pengujian, misalnya "Uji Sertifikat". Di salinan,
   deploy web app/API: **Jalankan sebagai: Saya**, **Siapa yang memiliki
   akses: Siapa saja**. Salin URL `/exec`.
7. Uji alur lengkap di salinan lewat frontend: hubungkan URL + PIN, ganti
   PIN, ubah pengaturan acara, unduh template Excel lalu import 3 nama
   (cek pratinjau dan duplikat, mode Tambahkan lalu mode Ganti), tempel
   daftar nama, tambah/ubah/hapus satu penerima, ganti tiga desain, cetak
   semua (simpan PDF, periksa satu halaman per sertifikat dan warna latar
   ikut tercetak), hapus data contoh lalu jalankan `setupDatabase()` lagi
   dan pastikan data contoh tidak muncul kembali.
8. Bagikan template induk sebagai **Siapa saja yang memiliki link →
   Pelihat/Viewer**. Tautan salin guru berformat
   `https://docs.google.com/spreadsheets/d/<ID_TEMPLATE>/copy`.
9. Gerbang terakhir: uji tautan salin + deploy API + hubungkan frontend
   dari **akun Google lain** dan HP dengan banyak akun Google tertaut,
   sampai selesai tanpa bantuan penerbit. Baru setelah itu status katalog
   boleh diubah menjadi Tersedia dan tautan salin dipasang.
