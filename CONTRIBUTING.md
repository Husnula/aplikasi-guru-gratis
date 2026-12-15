# Panduan Kontribusi

Terima kasih sudah ingin membantu guru dan sekolah Indonesia.

## Jenis kontribusi yang diterima

- Laporan bug yang dapat direproduksi.
- Perbaikan panduan agar lebih mudah dipahami guru awam.
- Usulan aplikasi kecil dengan masalah yang jelas.
- Perbaikan aksesibilitas, keamanan, dan kinerja.
- Terjemahan istilah teknis menjadi bahasa sehari-hari.

## Sebelum membuat aplikasi baru

Aplikasi dalam seri ini dibatasi agar mudah dipasang dan dirawat:

- Maksimal 5 fitur utama.
- Satu peran pengguna utama.
- Database Spreadsheet milik pengguna.
- Tidak mengumpulkan data siswa secara terpusat.
- Tidak meminta NISN, NIK, alamat lengkap, atau data sensitif lain tanpa kebutuhan yang sangat jelas.
- Bisa dipakai dari HP.
- Punya data contoh dan cara menghapusnya.

Usulkan dulu melalui GitHub Issues sebelum menulis aplikasi lengkap, supaya tidak terjadi duplikasi.

## Alur pengembangan

```bash
npm run new-app -- 01-nama-aplikasi "Nama Aplikasi"
npm run validate
```

Setelah itu:

1. Ubah `CONFIG` dan skema sheet di `Code.gs`.
2. Sesuaikan form dan tampilan di `Index.html`.
3. Isi README aplikasi dengan bahasa untuk guru, bukan bahasa developer.
4. Tambahkan screenshot hasil akhir.
5. Uji salinan template dari akun Google lain.
6. Perbarui katalog dan changelog.

## Aturan keamanan

- Jangan memasukkan kata sandi, token, tautan Spreadsheet pribadi, atau data siswa asli ke repo.
- Gunakan nama siswa contoh yang jelas-jelas fiktif.
- Jangan memperluas izin OAuth Apps Script tanpa menjelaskan alasannya di pull request.
- Teks dari pengguna harus di-escape sebelum ditampilkan sebagai HTML.
- Nilai yang diawali `=`, `+`, `-`, atau `@` harus dicegah menjadi formula Spreadsheet.

## Gaya penulisan

- Gunakan Bahasa Indonesia yang sederhana.
- Jelaskan manfaat sebelum istilah teknis.
- Hindari janji berlebihan seperti “100% aman” atau “tanpa error”.
- Sebutkan batas aplikasi secara jujur.
