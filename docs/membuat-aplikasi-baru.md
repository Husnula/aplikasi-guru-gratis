# Membuat Aplikasi Baru

Panduan ini untuk pengembang seri **2 Aplikasi Guru Tiap Pekan**.

Standar wajib tiap aplikasi (adaptasi GASPro: `setupDatabase()`, ALLOWALL, tanpa dialog native/emoji, pencarian/filter, statistik, uji mock) ada di [Standar GASPro](standar-gaspro.md). Baca dan ikuti checklist-nya sebelum membangun.

## 1. Buat folder dari boilerplate

```bash
npm run new-app -- 01-presensi-kelas "Presensi Kelas Tap Nama"
```

Format nama folder:

```text
NN-nama-aplikasi-dengan-tanda-hubung
```

Contoh: `01-presensi-kelas`, `02-buku-tamu-izin-siswa`.

## 2. Tentukan batas MVP (PRD singkat)

Sebelum menulis kode, tulis PRD singkat di README aplikasi:

- Siapa pengguna utamanya?
- Masalah apa yang selesai dalam satu kali pakai?
- Apa lima fitur maksimumnya?
- Apa yang sengaja tidak dibuat?
- Hasil apa yang dapat dicetak, diunduh, disalin, atau dibagikan?

Bila daftar fitur terus bertambah, pecah menjadi aplikasi lain atau tunda ke versi berikutnya.

## 3. Rancang skema Spreadsheet

Gunakan sheet berikut sebagai titik awal:

- `MULAI DI SINI`
- Sheet data utama, misalnya `SISWA`, `PRESENSI`, atau `BARANG`
- `PENGATURAN`

Aturan skema:

- Baris pertama adalah judul kolom.
- Kolom pertama data utama adalah `id`.
- Nama kolom memakai huruf kecil dan garis bawah, misalnya `nama_siswa`.
- Simpan tanggal/waktu dalam format yang konsisten.
- Tambahkan `dibuat_pada` dan `diperbarui_pada` untuk data yang dapat diubah.
- Jangan memakai sel gabungan pada sheet data.
- Jangan mengandalkan warna sel sebagai satu-satunya penanda status.

## 4. Ubah boilerplate

Di `Code.gs`, ubah:

- `CONFIG.APP_NAME`
- `CONFIG.APP_VERSION`
- `CONFIG.APP_DESCRIPTION`
- `CONFIG.FOOTER_LABEL`
- `CONFIG.FOOTER_URL`
- `SHEETS`
- `HEADERS`
- `DEFAULT_SETTINGS`
- `DEMO_ROWS`
- Fungsi validasi dan logika khusus aplikasi

Di `Index.html`, ubah:

- Judul dan teks bantuan.
- Field form.
- Kolom yang ditampilkan pada daftar.
- Filter dan ringkasan.
- Tampilan cetak.

Boilerplate sengaja berupa satu `Code.gs` dan satu `Index.html` agar mudah disalin ke proyek Apps Script yang terikat pada Spreadsheet.

## 5. Buat template Spreadsheet

1. Buat Spreadsheet baru dari akun pengembang.
2. Buka **Ekstensi → Apps Script**.
3. Salin `Code.gs` dan `Index.html`.
4. Jalankan fungsi `setupDatabase` satu kali.
5. Periksa sheet, data contoh, dan pengaturan.
6. Terbitkan deployment demo dengan data fiktif.
7. Buat tautan salin template dari URL Spreadsheet.
8. Isi `template-spreadsheet.md` dengan tautan demo, tautan salin, versi, dan tanggal pengujian.

Jangan memakai Spreadsheet berisi data asli sebagai template.

## 6. Uji seperti guru awam

Pengujian wajib:

- Salin template dari akun Google lain.
- Ikuti panduan pasang tanpa membuka kode.
- Buka aplikasi dari HP.
- Tambah, ubah, cari, dan hapus data.
- Hapus data contoh.
- Cetak atau unduh hasil.
- Uji nama sangat panjang dan teks berisi tanda kutip.
- Uji nilai yang diawali `=`, `+`, `-`, dan `@`.
- Pastikan PIN bawaan tidak tampil ke pengguna lain.
- Pastikan pesan error dapat dipahami guru.

## 7. Siapkan paket rilis

Ikuti [Checklist Rilis](checklist-rilis.md), lalu jalankan:

```bash
npm run validate
```
