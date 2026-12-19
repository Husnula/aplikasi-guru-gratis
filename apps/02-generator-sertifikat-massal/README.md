# Generator Sertifikat Massal

Aplikasi gratis untuk guru dan panitia sekolah membuat sertifikat kegiatan,
lomba, atau pelatihan untuk banyak penerima sekaligus — tanpa mengetik nama
satu-satu di dokumen terpisah. Datanya tersimpan di Spreadsheet milik
Bapak/Ibu sendiri.

Bagian dari seri **Aplikasi Guru Gratis** · [pakhusnul.id](https://pakhusnul.id)

## PRD singkat

- **Pengguna utama:** guru / panitia kegiatan sekolah yang harus menerbitkan
  puluhan sertifikat setelah lomba, pelatihan, atau kegiatan selesai.
- **Masalah:** sertifikat diketik satu-satu, nama mudah salah ketik, nomor
  sertifikat tidak urut, dan berkasnya tercecer.
- **Hasil:** satu daftar penerima menghasilkan sertifikat A4 landscape untuk
  semua penerima sekaligus, siap dicetak atau disimpan sebagai PDF dari
  browser.
- **Yang sengaja tidak dibuat:** editor desain bebas (drag-and-drop),
  tanda tangan digital/QR verifikasi, kirim sertifikat otomatis via
  WhatsApp/email, dan pengumpulan data penerima terpusat. Aplikasi ini tidak
  meminta NISN/NIK.

### Fitur (maks. 5)

1. **Data penerima** — import Excel/CSV dengan pratinjau dan peringatan
   duplikat/sudah ada, tempel daftar nama, tambah/ubah/hapus manual,
   pencarian + filter kategori. Template Excel bisa diunduh dari aplikasi.
2. **Pengaturan acara** — nama sekolah/lembaga, judul sertifikat
   (Penghargaan/Keikutsertaan/dll), nama kegiatan, teks isi dengan
   placeholder `{nama}`, `{kategori}`, `{kegiatan}`, tempat/tanggal, nama
   dan jabatan penandatangan, PIN aplikasi.
3. **Sebelas desain sertifikat** A4 landscape dengan pratinjau langsung per
   penerima: 3 desain klasik (navy, hijau, marun emas) + 8 latar bergambar
   (Klasik Navy Emas, Hijau Islami Geometris, Marun Emas Kerajaan, Batik
   Cokelat, Biru Modern Minimalis, Ungu Pastel Anak, Hitam Emas Premium,
   Merah Putih Nasionalis), ditambah **desain sendiri**: unggah latar
   PNG/JPG dari Canva (A4 landscape, minimal 1754 x 1240 piksel, tengah
   kosong tanpa teks nama, maksimal 5 MB) dan teks penerima tetap diisi
   otomatis. Berkas desain sendiri tersimpan di Google Drive pemilik
   salinan dan tidak dibuka publik. Warna teks, tampil/sembunyi
   judul/nomor/isi/penandatangan, geser blok teks naik/turun, dan geser
   tiap elemen satu-satu (sekolah/judul/nomor/penerima/isi/tanggal/
   penandatangan, ada reset per elemen + reset semua) bisa diatur agar
   pas di atas latar. Nomor sertifikat tampil rata tengah di bawah nama
   sekolah.
4. **Lima gaya huruf** dengan kartu contoh + keterangan kecocokan:
   Klasik Resmi (penghargaan resmi, lomba, wisuda), Modern Bersih
   (pelatihan, workshop, MGMP), Islami Anggun (madrasah, pesantren,
   PHBI, tahfidz), Ceria Anak (PAUD/TK, lomba anak, apresiasi kelas),
   Premium Mewah (narasumber, apresiasi guru, juara umum). Huruf dari
   Google Fonts, ada huruf cadangan lokal bila offline, dan cetak
   menunggu huruf termuat.
5. **Generate massal** — cetak semua penerima sekaligus (satu halaman per
   sertifikat, siap simpan PDF), cetak per kategori, atau cetak per
   penerima. Nomor sertifikat otomatis berurutan (opsional, awalan dan
   nomor mulai bisa diatur).
6. **Dashboard ringkasan** — total penerima, jumlah kategori, desain
   terpilih, grafik batang penerima per kategori/prestasi, penerima terbaru.

### Skema Spreadsheet

| Sheet | Isi |
|---|---|
| `MULAI DI SINI` | Panduan singkat untuk pemilik salinan |
| `PENERIMA` | `id`, `nomor`, `nama`, `kategori`, `keterangan` |
| `PENGATURAN` | `kunci`, `nilai`, `keterangan` (acara, penandatangan, desain, nomor, PIN) |

Satu salinan Spreadsheet = **satu acara/kegiatan**. Acara lain, buat salinan
template terpisah agar daftar penerima tidak tercampur.

## Cara memakai (guru)

1. [Salin template Spreadsheet aplikasi ini](https://docs.google.com/spreadsheets/d/1o7s-ezpPJlwbVse6Ef2YrSi3g8Zd05jpq3Xzdw6gbZk/copy) ke Google Drive
   Bapak/Ibu (klik tautan, lalu **Buat salinan**).
2. Deploy API dari salinan tersebut sekali saja mengikuti
   [panduan deploy](../../docs/panduan-deploy.md): Ekstensi → Apps Script →
   Terapkan → Deployment baru → Aplikasi web → Jalankan sebagai **Saya** →
   akses **Siapa saja** → salin URL `/exec`.
3. Buka alamat frontend aplikasi ini di [https://generator-sertifikat-massal.pages.dev/](https://generator-sertifikat-massal.pages.dev/), tempel URL `/exec` dan PIN
   (bawaan `1234`), klik **Hubungkan**, lalu **ganti PIN** di tab Acara.
4. Isi pengaturan acara, tambahkan penerima, pilih desain dari galeri
   (atau unggah desain sendiri dari Canva), atur warna/posisi teks bila
   perlu, periksa pratinjau, lalu **Cetak / Simpan PDF**. Aktifkan "Grafis
   latar belakang" pada dialog cetak agar warna desain ikut tercetak.

Catatan desain sendiri: siapkan gambar latar A4 landscape minimal
1754 x 1240 piksel dengan bagian tengah kosong tanpa teks nama — dari
Canva, kosongkan teks tengahnya lalu **Bagikan → Unduh → PNG** halaman
kosong tersebut. Unggah lewat kartu **Desain sendiri dari Canva** di tab
Buat Sertifikat (maksimal 5 MB, berkas sangat besar diperkecil otomatis).
Gambar tersimpan di Google Drive Bapak/Ibu sendiri; aplikasi hanya
meminta izin `drive.file` (berkas yang dibuat aplikasi ini saja) dan
gambar diambil kembali lewat API ber-PIN, tidak dibuka untuk publik.
Karena izin Drive ini baru di v1.1.0, pemilik salinan lama perlu
**menyetujui otorisasi ulang satu kali** setelah memperbarui kode dan
`appsscript.json` di salinannya (jalankan `setupDatabase()` atau deploy
ulang, lalu setujui layar izin Google yang muncul). Delapan desain
bergambar dan upload desain sendiri hanya tersedia lewat frontend;
halaman cadangan Apps Script (`Index.html`) tetap menyediakan 3 desain
klasik.

Tidak perlu PowerShell, Terminal, Git, atau clone. Bapak/Ibu cukup memakai
browser.

## Arsitektur

- `Code.gs` — API Apps Script ber-PIN (`doPost` JSON `{action, pin, payload}`,
  semua action data wajib PIN benar; `doGet?action=ping` tanpa data) dan
  `setupDatabase()` idempoten yang membuat sheet + header + pengaturan awal
  + data contoh fiktif yang bisa dihapus dan tidak hidup lagi.
- `frontend/index.html` — frontend statis siap Cloudflare Pages (tanpa
  build), layar hubungkan URL `/exec` + PIN, mode contoh tampilan,
  manifest + ikon layar utama, galeri desain dengan thumbnail. Delapan
  latar bergambar ada di `frontend/desain/desain-01.js` sampai
  `desain-08.js` (data URI JPEG A4) dan hanya dimuat saat desainnya
  dipilih/dipakai cetak. Tanpa login Google di HP, jadi tidak error
  meski banyak akun Google tertaut.
- `Index.html` — UI cadangan Apps Script (ALLOWALL), tampilan sama dengan
  frontend.
- Import Excel memakai SheetJS dari CDN; bila CDN gagal, template/import
  CSV dan tempel daftar nama tetap jalan.
- Keamanan: validasi server-side (termasuk tipe PNG/JPG dari isi berkas
  dan batas 5 MB untuk desain sendiri), anti formula injection,
  `LockService`, escape HTML, PIN tidak dikirim ke browser, izin OAuth
  minimal `spreadsheets.currentonly` + `drive.file` (hanya berkas desain
  sendiri yang dibuat aplikasi ini di Drive pemilik salinan).

## Untuk pengembang

Berkas aplikasi: `Code.gs`, `Index.html`, `appsscript.json`,
`frontend/index.html`, `frontend/desain/desain-01.js`–`desain-08.js`,
`frontend/manifest.webmanifest`, `template-import-penerima.csv`,
`template-spreadsheet.md`, `CHANGELOG.md`.

Guru tidak perlu bagian ini. Bila ingin melihat kode: tombol hijau
**Code → Download ZIP** di halaman repo, ekstrak, folder aplikasi ini ada di
`apps/02-generator-sertifikat-massal`. Clone hanya bisa untuk repo utuh:

```powershell
git clone https://github.com/Husnula/aplikasi-guru-gratis.git
cd aplikasi-guru-gratis\apps\02-generator-sertifikat-massal
```

Alamat folder (`.../tree/main/apps/...`) tidak bisa di-clone langsung karena
Git hanya meng-clone repo utuh, bukan subfolder.
