# {{APP_NAME}}

Boilerplate aplikasi Google Apps Script untuk seri **2 Aplikasi Guru Tiap Pekan**.

Boilerplate ini menyediakan:

- Aplikasi web mobile-first dalam satu `Index.html`.
- CRUD sederhana pada sheet `DATA`.
- Sheet `MULAI DI SINI`, `DATA`, dan `PENGATURAN`.
- Data contoh yang dapat dihapus.
- Pengaturan sekolah, pengguna, kelas, dan tahun ajaran.
- PIN pengunci pengaturan.
- Pencarian, filter status, ringkasan, dan cetak.
- Perlindungan formula injection.
- Mode pratinjau lokal saat `Index.html` dibuka di luar Apps Script.

## Cara memakai

Cara yang disarankan adalah membuat aplikasi melalui generator repo:

```bash
npm run new-app -- 01-presensi-kelas "Presensi Kelas Tap Nama"
```

Generator menyalin boilerplate ini ke folder aplikasi dan mengganti placeholder nama aplikasi.

Untuk pemakaian manual:

1. Ganti `{{APP_NAME}}` di `Code.gs` dan `Index.html`.
2. Buat Spreadsheet template baru.
3. Buka **Ekstensi → Apps Script**.
4. Salin isi `Code.gs` dan `Index.html`.
5. Jalankan `setupSpreadsheet()` satu kali.
6. Terbitkan sebagai aplikasi web.

## Bagian yang harus disesuaikan

Di `Code.gs`:

- `CONFIG`
- `SHEETS`
- `HEADERS`
- `DEFAULT_SETTINGS`
- `DEMO_ROWS`
- Fungsi validasi dan logika khusus aplikasi

Di `Index.html`:

- Judul dan teks bantuan
- Field form
- Tampilan daftar
- Filter dan ringkasan
- Tampilan cetak

## Akses deployment

`appsscript.json` memakai akses bawaan paling terbatas:

```json
"webapp": {
  "executeAs": "USER_DEPLOYING",
  "access": "MYSELF"
}
```

Pengaturan ini cocok untuk aplikasi pribadi guru. Untuk form publik, ubah akses hanya setelah memahami risiko datanya dan tambahkan validasi serta pembatasan yang sesuai.

Deployment demo untuk katalog harus memakai Spreadsheet terpisah berisi data fiktif. Jangan membuka akses publik pada Spreadsheet berisi data asli.

## Izin OAuth

Boilerplate hanya meminta izin Spreadsheet saat ini:

```text
https://www.googleapis.com/auth/spreadsheets.currentonly
```

Jangan memperluas izin tanpa kebutuhan yang jelas. Bila aplikasi membutuhkan Drive, Gmail, atau layanan lain, jelaskan alasannya di README aplikasi.

## PIN

PIN bawaan adalah `1234`. Aplikasi menampilkan peringatan sampai PIN diganti.

PIN hanya pengunci ringan untuk pengaturan dan penghapusan data contoh. PIN bukan pengganti pembatasan akses deployment dan keamanan akun Google.
