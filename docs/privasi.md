# Catatan Privasi dan Keamanan

## Prinsip utama

Aplikasi dalam repo ini dirancang agar data tetap berada di Spreadsheet dan Google Drive pengguna. Pengembang tidak menyediakan database pusat untuk data siswa.

Prinsip itu tidak otomatis membuat setiap pemasangan aman. Keamanan tetap bergantung pada pengaturan akses yang dipilih pengguna.

## Tanggung jawab pengguna

- Gunakan akun Google yang dilindungi kata sandi kuat dan verifikasi dua langkah.
- Pilih akses deployment paling terbatas.
- Jangan membagikan tautan aplikasi berisi data siswa ke grup publik.
- Periksa daftar orang yang memiliki akses ke Spreadsheet.
- Hapus data contoh sebelum memasukkan data asli.
- Buat cadangan sebelum update atau mengubah struktur sheet.
- Jangan memasukkan data sensitif yang tidak dibutuhkan aplikasi.

## Tanggung jawab pengembang aplikasi

- Minta izin OAuth seminimal mungkin.
- Jangan mengirim data pengguna ke layanan pihak ketiga tanpa penjelasan dan persetujuan yang jelas.
- Jangan menaruh token, kata sandi, atau tautan Spreadsheet pribadi di repo.
- Escape teks pengguna sebelum ditampilkan.
- Cegah formula injection pada nilai Spreadsheet.
- Jelaskan bila sebuah halaman memang dirancang untuk publik.
- Beri peringatan khusus untuk data anak, kontak orang tua, keuangan, dan catatan konseling.

## Tentang PIN

PIN pada boilerplate adalah pengunci ringan untuk mencegah orang yang memegang tautan mengubah pengaturan secara tidak sengaja. PIN bukan sistem login dan tidak boleh dipromosikan sebagai keamanan tingkat tinggi.

Untuk data yang sangat sensitif, batasi akses deployment hanya kepada pemilik atau akun sekolah tertentu.

## Data contoh

Semua nama siswa, guru, sekolah, dan nomor kontak dalam repo serta template harus fiktif. Jangan memakai data asli untuk screenshot, demo, atau pengujian publik.
