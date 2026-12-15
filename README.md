# 2 Aplikasi Guru Tiap Pekan

Aplikasi gratis untuk guru dan sekolah berbasis **Google Apps Script** dengan database **Google Spreadsheet** milik pengguna sendiri.

> Tinggal salin Spreadsheet-nya, data tersimpan di Google Drive Bapak/Ibu sendiri. Tidak perlu daftar akun baru dan tidak perlu membayar server.

Repo ini adalah gudang kode untuk seri **2 Aplikasi Guru Tiap Pekan** oleh [Pak Husnul](https://pakhusnul.id). Etalase untuk guru berada di folder [`katalog/`](katalog/) dan dapat diterbitkan dengan GitHub Pages.

## Cara memakai aplikasi

1. Buka halaman katalog.
2. Pilih aplikasi, lalu klik **Salin Spreadsheet**.
3. Di salinan Spreadsheet, buka **Ekstensi → Apps Script**.
4. Ikuti [Panduan Pasang](docs/panduan-pasang.md) untuk menerbitkan aplikasi web.
5. Simpan tautan aplikasi web yang dihasilkan Google.

Setiap guru/sekolah memakai salinan Spreadsheet-nya sendiri. Data tidak dikirim ke server Pak Husnul.

## Roadmap 8 pekan pertama

| Pekan | Senin — Aplikasi Guru | Kamis — Aplikasi Sekolah | Status |
|---|---|---|---|
| 1 | Presensi Kelas Tap Nama | Buku Tamu & Izin Siswa | Direncanakan |
| 2 | Generator Sertifikat Massal | Inventaris & Peminjaman Alat | Direncanakan |
| 3 | Jurnal Mengajar Harian | Agenda & Penomoran Surat TU | Direncanakan |
| 4 | Rubrik Penilaian Cepat | Booking Ruangan & Lab | Direncanakan |
| 5 | Catatan Wali Kelas & Deskripsi Rapor | Perpustakaan Mini | Direncanakan |
| 6 | Pembagi Kelompok & Undian Nama | Daftar Hadir Pelatihan & MGMP | Direncanakan |
| 7 | Rekap Setoran Hafalan | Kas Kelas Transparan | Direncanakan |
| 8 | Portofolio Siswa | Papan Pengumuman Digital Sekolah | Direncanakan |

Status di tabel ini harus diperbarui bersamaan dengan data katalog di `katalog/index.html`. Rincian fitur, skema sheet, risiko, dan ritme produksinya ada di [Roadmap 8 Pekan](docs/roadmap-8-pekan.md).

## Struktur repo

```text
.
├── apps/                  # Satu folder untuk setiap aplikasi yang dirilis
├── docs/                  # Panduan pasang, update, privasi, dan rilis
├── katalog/               # Etalase statis untuk dibagikan ke grup WA
├── scripts/               # Generator aplikasi baru dan validator repo
└── shared/
    └── boilerplate/       # Fondasi Apps Script yang disalin ke aplikasi baru
```

## Membuat aplikasi baru

Butuh Node.js 18 atau lebih baru hanya untuk alat bantu pengembangan. Guru pengguna aplikasi **tidak** membutuhkan Node.js.

```bash
npm run new-app -- 01-presensi-kelas "Presensi Kelas Tap Nama"
npm run validate
```

Generator akan menyalin boilerplate ke `apps/01-presensi-kelas/` dan membuat README, changelog, serta berkas tautan template.

Panduan lengkapnya ada di [Membuat Aplikasi Baru](docs/membuat-aplikasi-baru.md).

## Standar aplikasi

- Maksimal 5 fitur utama.
- Satu peran pengguna utama.
- Database Spreadsheet milik pengguna.
- Data contoh tersedia dan dapat dihapus.
- Nyaman dipakai dari HP.
- Ada hasil yang dapat dicetak, diunduh, disalin, atau dibagikan.
- Tidak mengumpulkan data siswa ke Spreadsheet pusat.
- Tidak meminta data sensitif yang tidak diperlukan.

Standar teknis lengkapnya (adaptasi GASPro) ada di [docs/standar-gaspro.md](docs/standar-gaspro.md).

## Privasi

Aplikasi dalam repo ini dirancang agar data tetap berada di akun Google pengguna. Meski begitu, pengguna tetap bertanggung jawab atas siapa yang diberi akses ke Spreadsheet dan tautan aplikasi webnya. Baca [Catatan Privasi](docs/privasi.md) sebelum membagikan tautan yang berisi data siswa.

## Kontribusi

Usulan aplikasi, laporan bug, dan perbaikan panduan dapat diajukan melalui GitHub Issues. Baca [CONTRIBUTING.md](CONTRIBUTING.md) sebelum mengirim pull request.

## Lisensi

MIT. Silakan memakai, mengubah, dan membagikan kode ini dengan tetap mencantumkan atribusi lisensi aslinya.
