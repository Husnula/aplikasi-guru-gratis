# Panduan Pasang Aplikasi

Panduan ini untuk guru dan petugas sekolah. Tidak perlu bisa coding.

> **Tidak perlu PowerShell, Terminal, Git, atau clone.** Memakai aplikasi cukup dari browser: klik **Salin Spreadsheet** dari katalog, lalu ikuti langkah di bawah. Aplikasi dibuka dari alamat frontend (Cloudflare Pages) tanpa login Google, jadi tidak error di HP yang tertaut banyak akun Google. Panduan lengkap beserta troubleshooting ada di [Panduan Deploy](panduan-deploy.md).

## Yang dibutuhkan

- Akun Google.
- Browser di HP atau laptop.
- Waktu sekitar 3–5 menit untuk aplikasi pertama.

## Langkah pemasangan

1. Buka tautan aplikasi yang dibagikan (folder aplikasi di repo, misalnya `apps/01-presensi-kelas`), atau pilih aplikasi dari katalog online.
2. Klik **Salin Spreadsheet** pada aplikasi tersebut.
3. Google akan meminta izin membuat salinan. Klik **Buat salinan**.
4. Setelah Spreadsheet terbuka, klik menu **Ekstensi → Apps Script**.
5. Di editor Apps Script, klik **Terapkan → Deployment baru**.
6. Klik ikon roda gigi, lalu pilih **Aplikasi web**.
7. Isi deskripsi, misalnya `Versi 1.0.0`.
8. Pada **Jalankan sebagai**, pilih **Saya**.
9. Pada **Siapa yang memiliki akses**, pilih **Siapa saja**. Ini membuat frontend bisa menghubungi API tanpa login Google; Spreadsheet Bapak/Ibu tidak ikut dibagikan dan API menolak permintaan tanpa PIN yang benar.
10. Klik **Terapkan**.
11. Google mungkin menampilkan layar otorisasi. Pilih akun yang sama dengan pemilik Spreadsheet.
12. Bila muncul peringatan aplikasi belum terverifikasi, klik **Lanjutan**, lalu lanjutkan hanya bila Spreadsheet ini memang berasal dari katalog resmi Aplikasi Guru Gratis.
13. Salin URL aplikasi web yang diberikan Google (berakhiran `/exec`).
14. Buka alamat frontend aplikasi dari katalog, tempel URL `/exec` tadi, isi PIN (bawaan `1234`), klik **Hubungkan**. Koneksi tersimpan di browser, jadi langkah ini hanya sekali per perangkat.

## Setelah aplikasi terbuka

1. Buka menu **Pengaturan**.
2. Isi nama sekolah, nama guru/petugas, kelas, dan tahun ajaran.
3. Ganti PIN bawaan bila aplikasi memakai PIN.
4. Coba data contoh terlebih dahulu.
5. Bila sudah paham, klik **Hapus Data Contoh**.
6. Mulai masukkan data asli.

## Peringatan penting

- Jangan membagikan URL `/exec` beserta PIN ke siapa pun; kombinasi itu adalah kunci data Bapak/Ibu.
- Jangan mengubah nama sheet atau urutan kolom pertama tanpa membaca README aplikasi.
- Jangan menghapus baris judul pada sheet data.
- Buat salinan cadangan Spreadsheet sebelum mengubah struktur data.
- PIN sederhana bukan pengganti keamanan akun Google. Aktifkan verifikasi dua langkah pada akun Google.

## Bila aplikasi tidak terbuka

Periksa hal berikut:

1. Apakah Bapak/Ibu membuka **alamat frontend**, bukan URL `script.google.com` langsung? URL Apps Script langsung sering error di HP yang tertaut banyak akun Google.
2. Apakah deployment sudah dibuat sebagai **Aplikasi web**, Jalankan sebagai **Saya**, akses **Siapa saja**?
3. Apakah URL yang ditempel di frontend berakhiran `/exec` dan PIN-nya benar?
4. Apakah fungsi `setupDatabase` sudah pernah dijalankan dari editor Apps Script?
5. Coba buat deployment baru dan hubungkan ulang URL terbarunya lewat tombol **Ganti Koneksi**.

Panduan lengkap: [Panduan Deploy](panduan-deploy.md).

Bila masih gagal, catat nama aplikasi, versi, langkah terakhir, dan pesan errornya. Jangan mengirim kata sandi atau tautan Spreadsheet pribadi saat meminta bantuan.
