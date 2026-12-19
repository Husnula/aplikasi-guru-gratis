# Aplikasi Guru Gratis

Aplikasi gratis untuk guru dan sekolah berbasis **Google Apps Script** dengan database **Google Spreadsheet** milik pengguna sendiri.

> Tinggal salin Spreadsheet-nya, data tersimpan di Google Drive Bapak/Ibu sendiri. Tidak perlu daftar akun baru dan tidak perlu membayar server.

Repo ini adalah gudang kode **Aplikasi Guru Gratis** oleh [Pak Husnul](https://pakhusnul.id). **Kode setiap aplikasi ada di folder [`apps/`](apps/)** — satu folder per aplikasi, dan tautan folder itulah yang dibagikan per aplikasi (misalnya lewat [pakhusnul.id/github-repos](https://pakhusnul.id/github-repos)). Folder [`katalog/`](katalog/) hanya berisi halaman daftar aplikasi ([katalog online](https://husnula.github.io/aplikasi-guru-gratis/)), bukan kode aplikasinya.

## Cara memakai aplikasi

1. Buka tautan aplikasi yang dibagikan (folder aplikasi di `apps/`, misalnya [Presensi Kelas](apps/01-presensi-kelas/)), atau pilih dari [katalog online](https://husnula.github.io/aplikasi-guru-gratis/).
2. Klik **Salin Spreadsheet** pada aplikasi tersebut.
3. Di salinan Spreadsheet, buka **Ekstensi → Apps Script**, lalu deploy sebagai aplikasi web (Jalankan sebagai: Saya; akses: Siapa saja) mengikuti [Panduan Deploy](docs/panduan-deploy.md).
4. Buka alamat frontend aplikasi, tempel URL deployment (`/exec`) + PIN sekali, lalu ganti PIN bawaan. Frontend tidak butuh login Google, jadi aman dibuka dari HP yang tertaut banyak akun Google.

Setiap guru/sekolah memakai salinan Spreadsheet-nya sendiri. Data tidak dikirim ke server Pak Husnul.

### Bapak/Ibu tidak perlu PowerShell dan tidak perlu clone

Untuk memakai aplikasi, Bapak/Ibu **tidak perlu** membuka PowerShell/Terminal, tidak perlu menginstal Git, dan tidak perlu mengunduh kode dari GitHub. Cukup klik **Salin Spreadsheet** dari katalog, lalu ikuti [Panduan Deploy](docs/panduan-deploy.md) — semuanya dilakukan dari browser.

GitHub di sini hanya gudang kode sumbernya. Bagian di bawah ini hanya untuk yang ingin melihat atau mengubah kode.

### Mengunduh kode tanpa PowerShell (cara paling mudah)

1. Buka halaman utama repo ini di GitHub.
2. Klik tombol hijau **Code**.
3. Klik **Download ZIP**.
4. Ekstrak berkas ZIP yang terunduh. Folder aplikasi Presensi ada di `apps/01-presensi-kelas` di dalamnya.

### Clone dengan Git (untuk pengembang)

Clone selalu memakai alamat repo utuh, **bukan** alamat folder di dalam repo. Alamat seperti `.../tree/main/apps/01-presensi-kelas` adalah alamat halaman web folder, jadi akan gagal bila di-clone (`repository not found`).

```powershell
git clone https://github.com/Husnula/aplikasi-guru-gratis.git
cd aplikasi-guru-gratis\apps\01-presensi-kelas
```

Perintah pertama mengunduh seluruh repo; folder tiap aplikasi ikut terbawa di dalam folder `apps`.

## Daftar aplikasi

| No | Aplikasi | Kategori | Status |
|---|---|---|---|
| 1 | [Presensi Kelas](apps/01-presensi-kelas/) | Guru | Tersedia — [Salin Spreadsheet](https://docs.google.com/spreadsheets/d/1xRXAMNVBGvhTw9mpTtajtj5sebQi3EoHWCWWJEZwntI/copy) |
| 2 | [Generator Sertifikat Massal](apps/02-generator-sertifikat-massal/) | Guru | Segera — kode tersedia, [frontend](https://generator-sertifikat-massal.pages.dev/) sudah tayang, template Spreadsheet belum diterbitkan |
| 3 | Buku Tamu & Izin Siswa | Sekolah | Segera |
| 4 | Inventaris & Peminjaman Alat | Sekolah | Segera |
| 5 | Jurnal Mengajar Harian | Guru | Segera |
| 6 | Agenda & Penomoran Surat TU | Sekolah | Segera |
| 7 | Rubrik Penilaian Cepat | Guru | Segera |
| 8 | Booking Ruangan & Lab | Sekolah | Segera |
| 9 | Catatan Wali Kelas & Deskripsi Rapor | Guru | Segera |
| 10 | Perpustakaan Mini | Sekolah | Segera |
| 11 | Pembagi Kelompok & Undian Nama | Guru | Segera |
| 12 | Daftar Hadir Pelatihan & MGMP | Sekolah | Segera |
| 13 | Rekap Setoran Hafalan | Guru | Segera |
| 14 | Kas Kelas Transparan | Sekolah | Segera |
| 15 | Portofolio Siswa | Guru | Segera |
| 16 | Papan Pengumuman Digital Sekolah | Sekolah | Segera |

Status di tabel ini harus diperbarui bersamaan dengan data katalog di `katalog/index.html`.

## Struktur repo

```text
.
├── apps/                  # Satu folder untuk setiap aplikasi yang dirilis
├── docs/                  # Panduan deploy, pasang, update, privasi, dan rilis
├── katalog/               # Halaman daftar aplikasi saja, bukan kode aplikasi
├── scripts/               # Generator aplikasi baru dan validator repo
└── shared/
    └── boilerplate/       # Fondasi Apps Script yang disalin ke aplikasi baru
```

## Membuat aplikasi baru

Butuh Node.js 18 atau lebih baru hanya untuk alat bantu pengembangan. Guru pengguna aplikasi **tidak** membutuhkan Node.js.

```bash
npm run new-app -- 01-presensi-kelas "Presensi Kelas"
npm run validate
```

Generator akan menyalin boilerplate ke `apps/01-presensi-kelas/` dan membuat README, changelog, serta berkas tautan template.

Panduan lengkapnya ada di [Membuat Aplikasi Baru](docs/membuat-aplikasi-baru.md).

## Standar aplikasi

- Maksimal 5 fitur utama.
- Satu peran pengguna utama.
- Database Spreadsheet milik pengguna.
- Data contoh tersedia dan dapat dihapus.
- Nyaman dipakai dari HP: frontend statis (Cloudflare Pages) + API Apps Script ber-PIN, tanpa login Google di HP.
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
