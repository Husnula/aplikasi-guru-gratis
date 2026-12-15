# Presensi Kelas

Aplikasi presensi kelas gratis untuk guru, bagian dari **Aplikasi Guru Gratis**. Presensi satu kelas cukup tap nama dari HP — tap **Semua Hadir**, ubah yang Izin/Sakit/Alpa, simpan. Rekap per siswa dan per bulan tersusun sendiri dan siap dicetak.

Database-nya adalah Spreadsheet di akun Google Bapak/Ibu sendiri. Tidak ada daftar akun baru, tidak ada server yang harus dibayar, dan data siswa tidak dikirim ke mana pun.

> Folder ini (`apps/01-presensi-kelas`) adalah rumah kode aplikasi Presensi — tautan folder inilah yang dibagikan untuk aplikasi ini. Folder `katalog/` di repo hanya halaman daftar aplikasi, bukan kode Presensi.

> **Satu salinan = satu kelas / satu mata pelajaran.** Mengajar beberapa kelas? Buat salinan template terpisah untuk setiap kelas atau mata pelajaran, supaya rekapnya tidak tercampur.

## Fitur

1. **Dashboard** — ringkasan bulan ini (total siswa, jumlah pertemuan, rata-rata kehadiran, alpa), grafik donat komposisi H/I/S/A, grafik batang persentase hadir 10 pertemuan terakhir, dan daftar siswa yang perlu perhatian (alpa terbanyak, izin+sakit terbanyak). Identitas sekolah/kelas dan status koneksi tampil di sini.
2. **Pengaturan identitas** — nama sekolah, nama guru, kelas, mata pelajaran, dan tahun ajaran. Tampil di Dashboard dan kop cetak rekap. Dilindungi PIN (bawaan `1234`, wajib diganti).
3. **Import data siswa dari Excel/CSV** — unduh template Excel dari dalam aplikasi, isi dari daftar hadir atau buku induk sekolah, lalu import kembali. Ada pratinjau sebelum disimpan, peringatan nama duplikat, dan pilihan *Tambahkan ke daftar* atau *Ganti seluruh daftar*.
4. **Tempel daftar nama** — jalur cadangan tanpa berkas: tempel daftar nama dari WhatsApp/dokumen, satu nama per baris.
5. **Presensi tap nama** — tab Presensi langsung ke antarmuka presensi tanpa keterangan panjang: tombol besar H/I/S/A per siswa, tombol **Semua Hadir**, catatan untuk yang Izin/Sakit/Alpa, dan ringkasan hitungan pertemuan itu. Menyimpan ulang pertemuan yang sama **memperbarui** data, bukan menggandakan. Presensi yang sudah tersimpan dimuat kembali saat tanggal/pertemuan dipilih.
6. **Rekap bulanan siap cetak** — jumlah Hadir/Izin/Sakit/Alpa per siswa, total pertemuan, persentase kehadiran, dan total kelas, lengkap dengan kop identitas.

## Cara memakai

### Untuk guru

1. Klik **[Salin Spreadsheet](https://docs.google.com/spreadsheets/d/1xRXAMNVBGvhTw9mpTtajtj5sebQi3EoHWCWWJEZwntI/copy)**, lalu simpan salinannya di Drive Bapak/Ibu.
2. Deploy API dari salinan itu mengikuti [Panduan Deploy](../../docs/panduan-deploy.md): **Ekstensi → Apps Script → Terapkan → Deployment baru → Aplikasi web**, Jalankan sebagai **Saya**, akses **Siapa saja**, salin URL `/exec`.
3. Buka alamat frontend Presensi Kelas di [https://presensi-kelas-3rf.pages.dev/](https://presensi-kelas-3rf.pages.dev/), tempel URL `/exec` + PIN (bawaan `1234`), klik **Hubungkan**. Tanpa login Google, jadi aman di HP yang tertaut banyak akun Google.
4. Isi **Pengaturan** dan ganti PIN bawaan `1234`.
5. Coba presensi data contoh, lalu hapus data contoh di tab **Siswa**.
6. Masukkan siswa asli: import dari Excel/CSV atau tempel daftar nama.
7. Setiap pertemuan: pilih tanggal dan pertemuan → **Semua Hadir** → ubah yang tidak hadir → **Simpan Presensi**. Pantau ringkasan dan grafiknya di tab **Dashboard**.

### Import siswa dari Excel (alur lengkap)

1. Di tab **Siswa**, klik **Unduh Template Excel**. Berkas `template-import-siswa.xlsx` terunduh dengan sheet *Data Siswa* (kolom **Nomor**, **Nama Siswa**, **Keterangan**) dan sheet *Petunjuk*.
2. Isi dari daftar hadir atau buku induk sekolah. Kolom Nomor dan Keterangan boleh dikosongkan. **Jangan** menambahkan NISN, NIK, atau data sensitif lain — aplikasi ini tidak membutuhkannya.
3. Simpan berkas, kembali ke aplikasi, klik **Import dari Excel/CSV**, pilih berkasnya. Berkas `.xlsx`, `.xls`, dan `.csv` diterima; isinya dibaca di browser Bapak/Ibu dan belum dikirim ke mana pun.
4. Periksa **pratinjau**: jumlah siswa terbaca, tanda nama yang sudah ada/duplikat, dan hilangkan centang pada baris yang tidak ingin ikut.
5. Pilih mode:
   - **Tambahkan ke daftar** — nama yang sudah ada dilewati. Cocok untuk siswa baru/pindahan.
   - **Ganti seluruh daftar** — daftar diganti isi berkas (membutuhkan PIN). Siswa yang tidak ada di berkas dihapus beserta presensinya; siswa bernama sama riwayat presensinya tetap aman. Cocok di awal tahun ajaran.
6. Klik **Simpan Hasil Import**. Nomor absen yang kosong atau bentrok dirapikan otomatis berurutan.

Berkas Excel dari sekolah yang formatnya berbeda tetap bisa dicoba: aplikasi mengenali variasi header seperti `No`, `Absen`, `Nama`, `Nama Siswa`, `Keterangan`, dan `Catatan`, melewati baris kosong dan baris judul sekolah. Bila header tidak dikenali, kolom pertama dianggap nomor (bila angka) dan kolom berikutnya nama. Contoh format CSV tersedia di [`template-import-siswa.csv`](template-import-siswa.csv).

Catatan teknis: template `.xlsx` dibuat langsung di browser memakai pustaka SheetJS (dimuat dari CDN), sehingga repo ini tidak menyimpan berkas biner. Bila pustaka tidak termuat karena koneksi, tombol unduh menghasilkan template `.csv` yang tetap terbuka rapi di Excel, dan import `.csv` serta tempel daftar nama tetap berjalan.

### Untuk pengembang / membuat template sendiri

Guru pengguna aplikasi tidak perlu bagian ini — cukup **Salin Spreadsheet** dari katalog, tanpa PowerShell/Git/clone. Untuk mengambil kode: di halaman utama repo klik **Code → Download ZIP** lalu ekstrak, atau clone repo utuhnya (alamat folder seperti `.../tree/main/apps/01-presensi-kelas` tidak bisa di-clone):

```powershell
git clone https://github.com/Husnula/aplikasi-guru-gratis.git
cd aplikasi-guru-gratis\apps\01-presensi-kelas
```

1. Buat Spreadsheet baru, buka **Ekstensi → Apps Script**.
2. Salin [`Code.gs`](Code.gs) dan [`Index.html`](Index.html) ke proyek tersebut.
3. Salin isi [`appsscript.json`](appsscript.json) ke manifest proyek (aktifkan tampilan berkas manifest di pengaturan editor bila belum terlihat).
4. Jalankan fungsi `setupDatabase()` satu kali dan setujui izinnya.
5. **Deploy → New deployment → Web app**, Jalankan sebagai *Saya*, akses *Siapa saja* (API ber-PIN untuk frontend; lihat [Panduan Deploy](../../docs/panduan-deploy.md)). Frontend statis ada di [`frontend/`](frontend/).
6. Langkah menerbitkan template siap salin dan demo ada di [`template-spreadsheet.md`](template-spreadsheet.md).

`Index.html` juga bisa dibuka langsung di browser untuk pratinjau lokal dengan data contoh sementara (tidak masuk Spreadsheet).

## Struktur data

| Sheet | Isi |
| --- | --- |
| `MULAI DI SINI` | Panduan singkat, versi, dan peringatan penting |
| `SISWA` | `id`, `nomor`, `nama`, `keterangan` |
| `PRESENSI` | `tanggal` (YYYY-MM-DD), `pertemuan`, `id_siswa`, `status` (Hadir/Izin/Sakit/Alpa), `catatan` |
| `PENGATURAN` | `kunci`, `nilai`, `keterangan` — identitas, PIN, dan penanda internal data contoh |

Jangan mengubah nama sheet atau baris judul kolom.

## Privasi dan keamanan

- Data presensi hanya berada di Spreadsheet dan Drive pemilik salinan. Aplikasi tidak mengumpulkan data siswa ke server atau Spreadsheet pusat.
- Izin OAuth yang diminta hanya `https://www.googleapis.com/auth/spreadsheets.currentonly` (Spreadsheet ini saja).
- Deployment API: `executeAs: USER_DEPLOYING`, akses `ANYONE_ANONYMOUS` (Siapa saja) agar frontend bisa terhubung tanpa login Google. Spreadsheet-nya sendiri tidak dibagikan; semua action API wajib PIN yang benar. Jangan membagikan URL `/exec` beserta PIN.
- PIN adalah kunci API sekaligus pengunci pengaturan, penghapusan siswa/data contoh, dan mode ganti seluruh daftar — bukan pengganti keamanan akun Google. Ganti PIN bawaan `1234` segera dan jangan memakai PIN yang mudah ditebak.
- Teks pengguna dilindungi dari formula injection Spreadsheet dan di-escape sebelum ditampilkan sebagai HTML.
- Demo katalog (bila diterbitkan) wajib memakai Spreadsheet terpisah berisi data fiktif.

## Batasan yang disengaja

- Satu salinan untuk satu kelas/mapel; tidak ada multi-kelas dalam satu salinan.
- Tidak meminta NISN, NIK, alamat, atau data sensitif lain.
- Bukan aplikasi rapor dan bukan pengganti buku induk resmi sekolah.
- Salinan Spreadsheet pengguna tidak ter-update otomatis; perbaikan penting diumumkan lewat changelog dan panduan update.

## Lisensi

MIT — bebas dipakai dan diubah untuk kebutuhan pendidikan. Lihat [`../../LICENSE`](../../LICENSE).

Bagian dari **Aplikasi Guru Gratis** · [pakhusnul.id](https://pakhusnul.id)
