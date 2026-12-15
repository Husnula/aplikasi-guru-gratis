# Roadmap 8 Pekan — 2 Aplikasi Guru Tiap Pekan

**Konsep:** Satu repo publik berisi aplikasi Google Apps Script untuk guru dan sekolah, database Google Spreadsheet milik pengguna sendiri. Dua aplikasi dirilis setiap pekan dan dibagikan ke grup WhatsApp guru.

**Posisi:** Gerakan berbagi dari Pak Husnul, bukan mesin lead yang agresif. Tidak ada kewajiban daftar akun atau gabung grup untuk memakai aplikasi. Funnel ke ModulAjar Online, BuatSoal Online, dan pakhusnul.id berjalan halus lewat footer yang relevan, katalog, dan voting aplikasi berikutnya.

**Contoh pembanding:** https://github.com/pakhusnulid-gif/buku-nilai-digital

---

## 1. Keputusan strategis

### Nama seri

Rekomendasi: **2 Aplikasi Guru Tiap Pekan**

Alasan:

- Langsung dipahami guru tanpa istilah teknis.
- Menjadi janji ritme yang mudah diingat dan ditunggu.
- Tidak mengunci seri hanya untuk guru kelas; aplikasi TU, wali kelas, dan sekolah tetap masuk.
- Nama repo bisa tetap deskriptif, misalnya `aplikasi-guru-gratis`.

Tagline katalog:

> Aplikasi gratis untuk guru dan sekolah. Tinggal salin Spreadsheet-nya, data tersimpan di Google Drive Bapak/Ibu sendiri.

### Etalase dan gudang dipisah

- **Gudang:** satu repo publik GitHub berisi seluruh kode, README, screenshot, dan changelog.
- **Etalase:** satu halaman katalog sederhana, misalnya GitHub Pages dari repo yang sama.
- Yang dibagikan ke grup WA adalah **link katalog**, bukan link repo mentah.
- Setiap kartu aplikasi di katalog punya tiga tombol utama:
  1. **Lihat Demo**
  2. **Salin Spreadsheet**
  3. **Panduan Pasang 3 Menit**

### Rumus rilis

Setiap pekan selalu berisi pasangan yang berbeda peran:

- **Senin 19.30 WIB — Aplikasi Guru:** masalah personal guru kelas/mapel, mudah didemokan, mudah diteruskan ke sesama guru.
- **Kamis 19.30 WIB — Aplikasi Sekolah:** untuk wali kelas, piket, TU, perpustakaan, atau manajemen sekolah; lebih lengket karena dipakai bersama.

Jangan merilis dua aplikasi sejenis dalam satu pekan. Pasangan yang baik adalah **satu yang viral + satu yang lengket**.

### Rekomendasi tanggal mulai

**Mulai Senin, 4 Januari 2027**, bertepatan dengan awal semester genap di banyak sekolah. Masa 15 Desember 2026–3 Januari 2027 dipakai untuk membangun boilerplate, katalog, panduan pasang, dan stok empat aplikasi pertama.

Alasannya: presensi, jurnal, dan aplikasi kelas lain jauh lebih relevan saat guru baru masuk semester baru dibanding saat libur dan pembagian rapor. Meluncur dengan stok juga mencegah seri berhenti di pekan kedua karena kejar tayang.

| Pekan | Rilis Senin | Rilis Kamis |
|---|---|---|
| 1 | 4 Jan 2027 | 7 Jan 2027 |
| 2 | 11 Jan 2027 | 14 Jan 2027 |
| 3 | 18 Jan 2027 | 21 Jan 2027 |
| 4 | 25 Jan 2027 | 28 Jan 2027 |
| 5 | 1 Feb 2027 | 4 Feb 2027 |
| 6 | 8 Feb 2027 | 11 Feb 2027 |
| 7 | 15 Feb 2027 | 18 Feb 2027 |
| 8 | 22 Feb 2027 | 25 Feb 2027 |

Tanggal dapat digeser mengikuti kalender sekolah setempat, tetapi urutan aplikasi dipertahankan.

---

## 2. Standar semua aplikasi

Standar ini yang membuat target dua aplikasi per pekan realistis. Tanpa standar, seri ini akan berubah menjadi 16 proyek terpisah.

### Batasan MVP

Setiap aplikasi wajib memenuhi batas berikut:

- Maksimal **5 fitur utama**.
- Satu peran pengguna utama; PIN sederhana hanya bila memang perlu membedakan admin dan pengunjung.
- Maksimal 3 sheet inti:
  - `MULAI DI SINI` — panduan singkat, link video, versi aplikasi.
  - `DATA` — data utama; nama boleh disesuaikan, misalnya `SISWA`, `PRESENSI`, atau `BARANG`.
  - `PENGATURAN` — nama sekolah, kelas, tahun ajaran, PIN, dan pengaturan lain.
- Sudah terisi data contoh yang realistis.
- Ada tombol **Hapus Data Contoh**.
- Bisa dipakai dari HP, bukan hanya laptop.
- Ada hasil yang bisa dicetak, diunduh PDF, disalin, atau dibagikan.
- Footer kecil berisi nama seri, versi, dan satu link produk yang relevan.

### Boilerplate bersama

Bangun sekali, pakai untuk semua aplikasi:

- Shell UI mobile-first yang sama.
- Helper baca/tulis Spreadsheet secara batch, bukan sel per sel.
- `LockService` untuk penulisan yang berpotensi bersamaan.
- Komponen tabel, form, pencarian, filter, toast, modal konfirmasi, dan empty state.
- PIN admin sederhana.
- CSS cetak A4/F4 dan mode PDF.
- Format tanggal dan angka Indonesia.
- Penanganan error dengan bahasa manusia, bukan pesan error mentah Apps Script.
- Footer, nomor versi, dan link cek versi terbaru.

Targetnya sekitar 70% fondasi dipakai ulang. Aplikasi baru terutama mengganti skema data dan logika intinya.

### Paket rilis wajib

Satu aplikasi belum dianggap selesai hanya karena kodenya jalan. Paket rilisnya:

1. Template Spreadsheet siap salin.
2. Demo yang bisa dibuka tanpa login tambahan.
3. Screenshot hasil akhir, bukan hanya screenshot form kosong.
4. Video demo 45–60 detik.
5. Panduan pasang bergambar, termasuk melewati layar otorisasi Google.
6. Pesan WhatsApp siap forward.
7. Caption Threads/TikTok/Reels.
8. README di folder aplikasi.
9. Entri katalog dan changelog.
10. Voting dua kandidat aplikasi berikutnya.

### Keamanan dan privasi

- Data tetap berada di Spreadsheet dan Drive pengguna.
- Jangan mengumpulkan data siswa ke server atau Spreadsheet pusat.
- Jangan meminta NISN, NIK, alamat lengkap, atau data sensitif lain bila tidak benar-benar diperlukan.
- Jelaskan bahwa PIN sederhana adalah pengunci ringan, bukan sistem keamanan tingkat perbankan.
- Untuk aplikasi yang menampilkan data ke publik, beri peringatan sebelum pengguna membagikan link.
- Aplikasi kas kelas dan keuangan tidak boleh diposisikan sebagai sistem keuangan resmi sekolah.

### Versi dan update

Salinan Spreadsheet pengguna tidak ter-update otomatis. Karena itu:

- Setiap aplikasi memakai nomor versi, misalnya `v1.0.0`.
- Katalog menampilkan versi terbaru dan tanggal rilis.
- Perubahan kecil cukup dicatat di changelog.
- Perbaikan bug penting dibuatkan panduan update maksimal dua menit.
- Jangan mengubah struktur sheet secara diam-diam pada versi minor.

---

## 3. Roadmap per pekan

## Pekan 1 — Masuk semester baru

### Senin, 4 Januari 2027: Presensi Kelas Tap Nama

**Target:** Guru kelas dan guru mapel.  
**Masalah:** Presensi kertas lambat direkap; Spreadsheet manual tidak nyaman dibuka dari HP di depan kelas.  
**Hook demo:** “Presensi 36 siswa cukup tap nama, rekap bulanannya jadi sendiri.”

Fitur MVP:

- Pengaturan sekolah, kelas, mapel, dan nama guru.
- Daftar siswa dapat ditempel sekaligus dari daftar nama.
- Tap status Hadir, Izin, Sakit, atau Alpa untuk setiap pertemuan.
- Tombol “Semua Hadir” lalu ubah yang tidak hadir saja.
- Rekap per siswa dan per bulan, siap cetak.

Skema sheet:

- `SISWA`: id, nomor, nama, keterangan.
- `PRESENSI`: tanggal, pertemuan/mapel, id siswa, status, catatan.
- `PENGATURAN`: identitas guru, kelas, mapel, tahun ajaran.

**Funnel:** pakhusnul.id.  
**Estimasi build setelah boilerplate jadi:** 1–1,5 hari.  
**Risiko:** Guru mengajar banyak kelas. MVP sengaja satu salinan untuk satu kelas/mapel; jelaskan sejak awal agar tidak menjadi permintaan multi-kelas tanpa batas.

### Kamis, 7 Januari 2027: Buku Tamu & Izin Siswa

**Target:** Guru piket, TU, dan petugas keamanan sekolah.  
**Masalah:** Buku tamu dan izin keluar siswa masih kertas, sulit dicari saat ada kejadian.  
**Hook demo:** “Siapa saja yang izin keluar hari ini? Tinggal buka satu halaman.”

Fitur MVP:

- Catat tamu: nama, instansi, keperluan, bertemu siapa, jam masuk/keluar.
- Catat izin siswa: nama, kelas, alasan, jam keluar, jam kembali.
- Daftar “sedang di luar” yang belum kembali.
- Rekap harian dan pencarian nama.
- Cetak rekap harian untuk arsip piket.

Skema sheet:

- `TAMU`: waktu masuk, waktu keluar, nama, instansi, keperluan, tujuan.
- `IZIN_SISWA`: tanggal, nama, kelas, alasan, jam keluar, jam kembali, petugas.
- `PENGATURAN`: nama sekolah dan nama petugas.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1 hari.  
**Risiko:** Data tamu dan siswa jangan ditampilkan sebagai halaman publik tanpa PIN.

**Voting akhir pekan 1:** Generator Sertifikat atau Jurnal Mengajar lebih dulu? Keduanya tetap masuk roadmap; voting hanya menentukan urutan promosi bila jadwal perlu digeser.

---

## Pekan 2 — Hasil visual dan aset sekolah

### Senin, 11 Januari 2027: Generator Sertifikat Massal

**Target:** Guru, panitia lomba, pembina ekstrakurikuler, dan panitia pelatihan.  
**Masalah:** Membuat sertifikat satu per satu di Canva/Word memakan waktu.  
**Hook demo:** “Tempel 100 nama, sertifikatnya jadi PDF semua.”

Fitur MVP:

- Tempel daftar nama dan keterangan prestasi/peran.
- Dua template sertifikat: formal dan ceria untuk siswa.
- Pengaturan judul kegiatan, tanggal, nama sekolah, dan penandatangan.
- Pratinjau satu sertifikat sebelum membuat semua.
- Unduh PDF gabungan atau PDF per nama.

Skema sheet:

- `PESERTA`: nama, keterangan, nomor sertifikat.
- `PENGATURAN`: kegiatan, tanggal, sekolah, penandatangan, pilihan template.
- `RIWAYAT`: tanggal generate dan jumlah sertifikat.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1,5–2 hari.  
**Risiko:** PDF dan tata letak nama panjang. Uji nama sangat panjang, gelar, dan tanda tangan sebelum rilis. Jangan menjanjikan desain bebas seperti Canva.

### Kamis, 14 Januari 2027: Inventaris & Peminjaman Alat

**Target:** Laboran, guru TIK, perpustakaan, TU, dan pengelola sarana.  
**Masalah:** Alat berpindah tangan tanpa catatan; stok di kertas tidak sama dengan stok nyata.  
**Hook demo:** “Proyektor nomor 3 sedang dipinjam siapa? Kelihatan.”

Fitur MVP:

- Daftar barang, kode, jumlah, kondisi, dan lokasi.
- Catat peminjaman dan pengembalian.
- Status tersedia, dipinjam, rusak, atau perawatan.
- Daftar peminjaman yang belum kembali.
- Rekap barang rusak/perawatan untuk laporan sarana.

Skema sheet:

- `BARANG`: kode, nama, kategori, jumlah, kondisi, lokasi.
- `PEMINJAMAN`: kode barang, peminjam, kelas/unit, waktu pinjam, waktu kembali, kondisi kembali.
- `PENGATURAN`: nama sekolah dan penanggung jawab.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1–1,5 hari.  
**Risiko:** Jumlah barang lebih dari satu membuat stok harus dihitung dari transaksi aktif, bukan sekadar status barang.

---

## Pekan 3 — Administrasi guru dan TU

### Senin, 18 Januari 2027: Jurnal Mengajar Harian

**Target:** Guru kelas dan guru mapel.  
**Masalah:** Jurnal mengajar sering diisi belakangan dan formatnya berubah-ubah.  
**Hook demo:** “Selesai mengajar, jurnal hari ini beres sebelum keluar kelas.”

Fitur MVP:

- Input tanggal, kelas, mapel, materi, kegiatan, dan refleksi singkat.
- Tombol duplikat entri terakhir untuk kelas paralel.
- Daftar jurnal per minggu dan per kelas.
- Penanda tindak lanjut/remedial.
- Cetak rekap mingguan atau bulanan.

Skema sheet:

- `JURNAL`: tanggal, kelas, mapel, materi, kegiatan, refleksi, tindak lanjut.
- `PENGATURAN`: nama guru, sekolah, tahun ajaran, semester.
- `REFERENSI`: daftar kelas dan mapel yang sering dipakai.

**Funnel:** ModulAjar Online, dengan kalimat halus seperti “Butuh modul ajarnya sekalian? modulajar.online”.  
**Estimasi build:** 1 hari.  
**Risiko:** Jangan berubah menjadi generator modul ajar. Aplikasi ini hanya mencatat pelaksanaan pembelajaran.

### Kamis, 21 Januari 2027: Agenda & Penomoran Surat TU

**Target:** TU, operator sekolah, dan sekretaris yayasan.  
**Masalah:** Nomor surat bentrok, surat masuk sulit dilacak, disposisi hilang di grup WA.  
**Hook demo:** “Nomor surat berikutnya tidak perlu tanya siapa-siapa.”

Fitur MVP:

- Agenda surat masuk dan surat keluar.
- Nomor surat keluar dibuat mengikuti format pengaturan sekolah.
- Status disposisi: baru, diproses, selesai.
- Tautan arsip file di Google Drive.
- Pencarian berdasarkan nomor, pengirim/tujuan, dan perihal.

Skema sheet:

- `SURAT_MASUK`: tanggal terima, nomor surat, pengirim, perihal, disposisi, status, link arsip.
- `SURAT_KELUAR`: tanggal, nomor, tujuan, perihal, penandatangan, link arsip.
- `PENGATURAN`: format nomor, kode sekolah, nomor terakhir, tahun.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1,5 hari.  
**Risiko:** Penomoran harus memakai lock agar dua petugas tidak mendapat nomor sama. Format nomor tiap sekolah berbeda, jadi harus bisa diatur.

---

## Pekan 4 — Penilaian dan fasilitas

### Senin, 25 Januari 2027: Rubrik Penilaian Cepat

**Target:** Guru yang menilai proyek, presentasi, praktik, dan portofolio.  
**Masalah:** Rubrik bagus di kertas, tetapi menghitung skor 36 siswa tetap lama.  
**Hook demo:** “Tap levelnya, nilai akhirnya terhitung sendiri.”

Fitur MVP:

- Buat kriteria, bobot, dan level skor.
- Tiga preset rubrik: presentasi, proyek, dan praktik.
- Tap level untuk setiap siswa dan kriteria.
- Nilai akhir dan predikat terhitung otomatis.
- Rekap kelas siap cetak atau disalin ke Spreadsheet lain.

Skema sheet:

- `SISWA`: id, nomor, nama.
- `KRITERIA`: nama kriteria, bobot, skor maksimum, deskripsi level.
- `PENILAIAN`: tanggal/tugas, id siswa, kriteria, level, skor, catatan.
- `PENGATURAN`: kelas, mapel, nama tugas, skala nilai.

**Funnel:** BuatSoal Online, karena dekat dengan penilaian, tetapi tidak menabrak generator soal dan CBT.  
**Estimasi build:** 1,5 hari.  
**Risiko:** Bobot dan skala nilai harus divalidasi; tampilkan rumus hasil secara transparan.

### Kamis, 28 Januari 2027: Booking Ruangan & Lab

**Target:** Sekolah dengan lab, aula, perpustakaan, dan ruang multimedia terbatas.  
**Masalah:** Jadwal ruangan bentrok karena dicatat di papan atau grup WA.  
**Hook demo:** “Lab komputer jam 09.00 kosong atau sudah dipakai?”

Fitur MVP:

- Daftar ruangan dan fasilitas.
- Booking berdasarkan tanggal dan jam.
- Penolakan otomatis bila jadwal bentrok.
- Tampilan jadwal hari ini.
- Admin dapat membatalkan booking dengan PIN.

Skema sheet:

- `RUANGAN`: nama, kapasitas, fasilitas, penanggung jawab.
- `BOOKING`: ruangan, tanggal, jam mulai, jam selesai, pemesan, keperluan, status.
- `PENGATURAN`: jam operasional dan PIN admin.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1–1,5 hari.  
**Risiko:** Aturan bentrok harus jelas untuk booking yang berimpitan sebagian, bukan hanya jam yang sama persis.

---

## Pekan 5 — Wali kelas dan literasi

### Senin, 1 Februari 2027: Catatan Wali Kelas & Deskripsi Rapor

**Target:** Wali kelas.  
**Masalah:** Saat rapor tiba, wali kelas lupa kejadian penting selama satu semester.  
**Hook demo:** “Catat kejadiannya hari ini, kalimat rapornya tinggal pilih.”

Fitur MVP:

- Catatan singkat per siswa dengan kategori akademik, karakter, sosial, dan kehadiran.
- Linimasa catatan setiap siswa.
- Bank kalimat deskripsi yang bisa dipilih lalu diedit.
- Gabungkan kalimat terpilih menjadi paragraf deskripsi.
- Tombol salin hasil untuk ditempel ke aplikasi rapor sekolah.

Skema sheet:

- `SISWA`: id, nomor, nama.
- `CATATAN`: tanggal, id siswa, kategori, isi catatan, tindak lanjut.
- `BANK_KALIMAT`: kategori, tingkat capaian, kalimat.
- `PENGATURAN`: kelas, wali kelas, semester.

**Funnel:** ModulAjar Online secara halus, atau pakhusnul.id bila ingin menjaga jarak dari klaim rapor.  
**Estimasi build:** 1,5 hari.  
**Risiko:** Bank kalimat tidak boleh menghasilkan deskripsi yang tidak sesuai fakta siswa. Semua hasil wajib bisa diedit dan guru bertanggung jawab atas isi akhir.

### Kamis, 4 Februari 2027: Perpustakaan Mini

**Target:** Perpustakaan sekolah kecil, pojok baca kelas, dan guru literasi.  
**Masalah:** Buku dipinjam tanpa catatan dan sulit diketahui siapa yang belum mengembalikan.  
**Hook demo:** “Buku ini ada di rak atau sedang dibawa siapa?”

Fitur MVP:

- Katalog buku sederhana: kode, judul, penulis, jumlah eksemplar.
- Daftar anggota dari nama dan kelas.
- Transaksi pinjam dan kembali.
- Daftar terlambat dan buku paling sering dipinjam.
- Pencarian judul atau nama peminjam.

Skema sheet:

- `BUKU`: kode, judul, penulis, kategori, jumlah.
- `ANGGOTA`: id, nama, kelas/unit.
- `TRANSAKSI`: kode buku, anggota, tanggal pinjam, batas kembali, tanggal kembali, status.
- `PENGATURAN`: lama pinjam dan nama perpustakaan.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1,5 hari.  
**Risiko:** Jangan menambahkan denda otomatis pada versi pertama; kebijakan denda berbeda-beda dan sensitif.

---

## Pekan 6 — Kelas hidup dan komunitas guru

### Senin, 8 Februari 2027: Pembagi Kelompok & Undian Nama Adil

**Target:** Semua guru.  
**Masalah:** Membagi kelompok manual memakan waktu dan undian nama sering dianggap tidak adil.  
**Hook demo:** “36 siswa jadi 6 kelompok dalam tiga detik, hasilnya tersimpan.”

Fitur MVP:

- Tempel daftar nama siswa.
- Tentukan jumlah kelompok atau jumlah anggota per kelompok.
- Hasil kelompok dapat diacak ulang dan disimpan.
- Undian nama tanpa pengulangan sampai semua kebagian.
- Tampilan besar untuk proyektor dan tombol salin hasil.

Skema sheet:

- `SISWA`: nomor, nama, kelompok tetap bila ada.
- `RIWAYAT_KELOMPOK`: tanggal, kegiatan, hasil kelompok.
- `RIWAYAT_UNDIAN`: tanggal, kegiatan, nama terpilih.
- `PENGATURAN`: kelas dan mapel.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 0,5–1 hari.  
**Risiko:** Ini aplikasi paling ringan; nilai utamanya adalah demo visual dan kemudahan forward. Riwayat membuat hasil tidak hilang setelah halaman ditutup.

### Kamis, 11 Februari 2027: Daftar Hadir Pelatihan & MGMP

**Target:** Panitia pelatihan, MGMP/KKG, dan komunitas guru.  
**Masalah:** Daftar hadir kertas harus direkap lagi untuk laporan dan sertifikat.  
**Hook demo:** “Peserta isi form, daftar hadir dan data sertifikatnya langsung rapi.”

Fitur MVP:

- Form peserta: nama, instansi, jabatan, nomor WA, dan email bila diperlukan.
- Link/QR form untuk dibagikan di lokasi.
- Rekap peserta dan pencarian nama.
- Ekspor daftar peserta untuk generator sertifikat pekan kedua.
- Cetak daftar hadir bertanda tangan.

Skema sheet:

- `PESERTA`: waktu daftar, nama, instansi, jabatan, kontak, status hadir.
- `PENGATURAN`: nama kegiatan, tanggal, tempat, penyelenggara.
- `REKAP`: jumlah peserta per instansi.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1 hari, memakai ulang pola form dan sertifikat.  
**Risiko:** Nomor WA dan email peserta adalah data pribadi. Form hanya meminta data yang benar-benar dibutuhkan panitia dan tidak ditampilkan publik.

---

## Pekan 7 — Pembiasaan dan transparansi kelas

### Senin, 15 Februari 2027: Rekap Setoran Hafalan

**Target:** Guru PAI, tahfidz, madrasah, dan sekolah dengan program hafalan.  
**Masalah:** Antrean setoran dan capaian tiap siswa sulit dipantau dari buku catatan.  
**Hook demo:** “Hari ini siapa yang siap setor dan siapa yang perlu mengulang?”

Fitur MVP:

- Daftar siswa dan target hafalan.
- Catat setoran: materi/surah, ayat atau bagian, status lancar/perlu ulang.
- Antrean setoran hari ini.
- Rekap capaian per siswa.
- Daftar siswa yang belum setor dalam periode tertentu.

Skema sheet:

- `SISWA`: id, nomor, nama, target.
- `SETORAN`: tanggal, id siswa, materi, bagian, status, catatan guru.
- `PENGATURAN`: kelas, guru, program hafalan.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1 hari.  
**Risiko:** Istilah dan struktur target berbeda antarprogram. Gunakan kolom materi yang fleksibel, bukan hanya surah dan ayat.

### Kamis, 18 Februari 2027: Kas Kelas Transparan

**Target:** Wali kelas, bendahara kelas, dan OSIS.  
**Masalah:** Catatan kas kelas sering dipertanyakan karena hanya dipegang satu orang.  
**Hook demo:** “Saldo kas kelas bisa dilihat wali murid, catatannya tidak bisa diubah diam-diam.”

Fitur MVP:

- Catat pemasukan dan pengeluaran beserta kategori.
- Saldo terhitung otomatis.
- Tautan bukti transaksi di Drive.
- Laporan bulanan siap cetak.
- Halaman laporan baca-saja untuk dibagikan.

Skema sheet:

- `TRANSAKSI`: tanggal, jenis, kategori, keterangan, jumlah, pencatat, link bukti.
- `PENGATURAN`: kelas, wali kelas, bendahara, PIN admin.
- `REKAP`: pemasukan, pengeluaran, dan saldo per bulan.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1–1,5 hari.  
**Risiko:** Ini aplikasi paling sensitif. Beri disclaimer bahwa aplikasi membantu pencatatan kelas dan bukan sistem keuangan resmi sekolah. Perubahan dan penghapusan transaksi harus meninggalkan riwayat.

---

## Pekan 8 — Portofolio dan wajah sekolah

### Senin, 22 Februari 2027: Portofolio Siswa

**Target:** Guru kelas, guru seni/prakarya, dan wali kelas.  
**Masalah:** Karya siswa tersebar di HP guru, grup WA, dan folder yang tidak rapi.  
**Hook demo:** “Satu siswa, satu halaman karya selama satu semester.”

Fitur MVP:

- Daftar siswa dan kategori karya.
- Tambahkan karya berupa tautan foto/video/file Drive.
- Galeri per siswa dan per kategori.
- Catatan guru pada setiap karya.
- Ringkasan portofolio siap cetak.

Skema sheet:

- `SISWA`: id, nomor, nama.
- `KARYA`: tanggal, id siswa, judul, kategori, link file, catatan.
- `PENGATURAN`: kelas, guru, semester, status publikasi.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1,5 hari.  
**Risiko:** Tautan Drive bisa membuka akses lebih luas dari yang disadari guru. Beri peringatan privasi dan jangan mengunggah file siswa ke Drive Pak Husnul.

### Kamis, 25 Februari 2027: Papan Pengumuman Digital Sekolah

**Target:** Sekolah, TU, dan pengelola layar informasi.  
**Masalah:** Pengumuman penting tenggelam di grup WA dan papan fisik jarang diperbarui.  
**Hook demo:** “Update pengumuman dari HP, layar TV sekolah berubah.”

Fitur MVP:

- Admin membuat pengumuman dengan kategori dan tanggal berakhir.
- Pengumuman penting dapat disematkan.
- Tampilan layar besar untuk TV/proyektor.
- Pengumuman kedaluwarsa otomatis disembunyikan.
- Arsip pengumuman lama.

Skema sheet:

- `PENGUMUMAN`: judul, isi, kategori, tanggal mulai, tanggal berakhir, status semat.
- `PENGATURAN`: nama sekolah, logo/tautan gambar, PIN admin, durasi tampilan.

**Funnel:** pakhusnul.id.  
**Estimasi build:** 1 hari.  
**Risiko:** Tampilan TV harus tetap terbaca dari jauh; jangan memasukkan terlalu banyak teks dalam satu pengumuman.

**Penutup pekan 8:** Rilis katalog “16 Aplikasi Guru Gratis” sebagai satu paket. Minta pengguna memilih aplikasi favorit dan mengusulkan aplikasi pekan berikutnya. Ini menjadi bahan evaluasi sebelum memutuskan musim kedua.

---

## 4. Ritme produksi mingguan

Agar tidak kejar tayang, aplikasi harus selesai sebelum pekan rilisnya.

### Sebelum peluncuran

- **15–20 Desember 2026:** Boilerplate, katalog, panduan pasang, dan standar repo.
- **21–27 Desember 2026:** Presensi Kelas dan Buku Tamu & Izin Siswa.
- **28 Desember 2026–3 Januari 2027:** Generator Sertifikat dan Inventaris; uji dengan beberapa guru.
- **4 Januari 2027:** Peluncuran pekan pertama dengan stok pekan kedua sudah siap.

### Ritme setelah berjalan

- **Senin:** Rilis aplikasi guru; pantau pertanyaan support.
- **Selasa:** Perbaiki bug kecil, kumpulkan testimoni/screenshot pengguna, mulai aplikasi Kamis pekan berikutnya.
- **Rabu:** Selesaikan aplikasi Kamis pekan berikutnya dan paket kontennya.
- **Kamis:** Rilis aplikasi sekolah; voting kandidat berikutnya.
- **Jumat:** Bangun aplikasi Senin pekan berikutnya.
- **Sabtu:** Selesaikan paket rilis dan uji salinan template dari akun Google lain.
- **Minggu:** Buffer. Tidak ada fitur baru kecuali bug kritis.

Aturan keras: **selalu punya stok minimal dua aplikasi siap rilis**. Bila stok habis, turunkan ritme menjadi satu aplikasi per pekan daripada merilis aplikasi setengah jadi.

---

## 5. Struktur repo

```text
aplikasi-guru-gratis/
├── README.md
├── CHANGELOG.md
├── LICENSE
├── docs/
│   ├── panduan-pasang.md
│   ├── panduan-update.md
│   ├── privasi.md
│   └── screenshots/
├── katalog/
│   └── index.html
├── shared/
│   ├── boilerplate/
│   ├── ui/
│   └── spreadsheet-helper/
└── apps/
    ├── 01-presensi-kelas/
    ├── 02-buku-tamu-izin-siswa/
    ├── 03-generator-sertifikat/
    ├── 04-inventaris-peminjaman-alat/
    ├── 05-jurnal-mengajar/
    ├── 06-agenda-surat-tu/
    ├── 07-rubrik-penilaian-cepat/
    ├── 08-booking-ruangan-lab/
    ├── 09-catatan-wali-deskripsi-rapor/
    ├── 10-perpustakaan-mini/
    ├── 11-pembagi-kelompok-undian/
    ├── 12-daftar-hadir-pelatihan/
    ├── 13-rekap-setoran-hafalan/
    ├── 14-kas-kelas-transparan/
    ├── 15-portofolio-siswa/
    └── 16-papan-pengumuman-digital/
```

Setiap folder aplikasi berisi:

```text
README.md
Code.gs
Index.html
appsscript.json
template-spreadsheet.md
screenshots/
CHANGELOG.md
```

File `template-spreadsheet.md` menyimpan link salin template, link demo, versi, dan tanggal terakhir diuji.

---

## 6. Distribusi WhatsApp

Pesan rilis jangan terlihat seperti iklan. Formatnya:

1. Sapaan singkat.
2. Masalah yang diselesaikan.
3. Dua aplikasi pekan ini.
4. Penegasan data milik pengguna.
5. Satu link katalog.
6. Voting aplikasi berikutnya.

Contoh:

> Bapak/Ibu, pekan ini ada 2 aplikasi gratis lagi 🙏
>
> 1. **Presensi Kelas** — tap nama siswa, rekap bulanan jadi otomatis.
> 2. **Buku Tamu & Izin Siswa** — untuk guru piket dan TU, kelihatan siapa yang belum kembali.
>
> Datanya tersimpan di Google Drive Bapak/Ibu sendiri dan tidak perlu daftar akun. Tinggal salin templatenya di sini: [link katalog]
>
> Pekan depan Bapak/Ibu lebih butuh Generator Sertifikat atau Jurnal Mengajar?

Aturan distribusi:

- Satu pesan utama per rilis; jangan spam grup dengan pengingat berulang.
- Video demo dikirim bersama pesan pertama.
- Jawab pertanyaan umum di grup agar jawabannya membantu anggota lain.
- Pertanyaan yang berulang lebih dari tiga kali wajib masuk FAQ dan panduan.
- Minta izin sebelum memakai screenshot atau testimoni guru.

---

## 7. Funnel tanpa merusak kepercayaan

| Aplikasi | Link footer | Alasan |
|---|---|---|
| Jurnal Mengajar | modulajar.online | Dekat dengan perencanaan dan pelaksanaan pembelajaran |
| Catatan Wali Kelas | modulajar.online atau pakhusnul.id | Dekat dengan administrasi guru |
| Rubrik Penilaian Cepat | buatsoal.online | Dekat dengan penilaian |
| Aplikasi lain | pakhusnul.id | Membangun brand dan katalog utama |

Yang tidak dibuat dalam seri gratis ini:

- Generator modul ajar/RPM.
- Generator soal.
- CBT/ujian online.
- Aplikasi rapor lengkap.
- Sistem keuangan resmi sekolah.
- Aplikasi yang mengumpulkan data siswa secara terpusat.

Batas ini menjaga aplikasi gratis tetap menjadi pintu masuk, bukan pengganti produk berbayar.

---

## 8. Ukuran keberhasilan

Jangan hanya menghitung bintang GitHub. Ukuran yang lebih penting:

- Klik tombol **Salin Spreadsheet** per aplikasi.
- Klik panduan pasang dan penyelesaian video demo.
- Jumlah balasan voting di WA/Threads.
- Jumlah pertanyaan support per aplikasi.
- Pertanyaan berulang yang berhasil dihilangkan lewat perbaikan panduan.
- Klik footer ke ModulAjar, BuatSoal, dan pakhusnul.id.
- Screenshot/testimoni penggunaan nyata dari guru.
- Aplikasi yang masih dipakai setelah empat pekan.

Target uji internal delapan pekan:

- 16 aplikasi terbit sesuai jadwal.
- Stok dua aplikasi tidak pernah kosong.
- Tidak ada bug kritis yang belum diperbaiki lebih dari 48 jam.
- Setiap aplikasi punya minimal satu bukti penggunaan atau umpan balik nyata.
- Beban support cukup rendah untuk diteruskan satu orang.

Angka target pengguna tidak dikunci sebelum data pekan pertama masuk. Setelah dua pekan, tetapkan target berdasarkan data nyata, bukan tebakan.

---

## 9. Gerbang evaluasi

### Setelah pekan 2

Periksa:

- Apakah guru berhasil memasang tanpa dibantu satu per satu?
- Di langkah mana mereka berhenti?
- Aplikasi guru atau aplikasi sekolah yang lebih banyak disalin?
- Apakah panduan otorisasi Google sudah cukup jelas?

Keputusan: perbaiki boilerplate dan panduan sebelum menambah fitur.

### Setelah pekan 4

Periksa:

- Ritme dua aplikasi per pekan masih masuk akal?
- Support mulai mengganggu pekerjaan produk utama?
- Funnel footer menghasilkan klik yang relevan?
- Aplikasi mana yang paling sering diteruskan?

Keputusan: lanjutkan, turunkan menjadi satu per pekan, atau ganti kategori aplikasi.

### Setelah pekan 8

Periksa:

- 16 aplikasi mana yang layak dirawat jangka panjang?
- Mana yang sebaiknya diarsipkan?
- Apakah ada permintaan instalasi/kustomisasi dari sekolah?
- Apakah musim kedua perlu tema khusus, misalnya madrasah, PAUD, atau TU?

Keputusan: buat musim kedua, jadikan katalog permanen, atau berhenti dengan paket 16 aplikasi yang tetap bermanfaat.

---

## 10. Aplikasi cadangan

Bila satu aplikasi ternyata terlalu rumit, ganti dengan cadangan berikut tanpa mengubah ritme:

- **Agenda PR & Tugas Kelas** — daftar tugas, tenggat, dan status pengumpulan.
- **Jadwal Piket Kelas** — pembagian piket adil dan pengingat giliran.
- **Polling & Persetujuan Orang Tua** — form persetujuan kegiatan dan rekap jawaban.
- **Catatan Konseling Sederhana** — catatan tindak lanjut siswa dengan akses PIN.
- **Rekap Ekstrakurikuler** — anggota, kehadiran, dan catatan pembina.

Cadangan dipakai bila aplikasi utama melewati dua hari build atau risiko privasinya terlalu besar.

---

## 11. Langkah berikutnya

Urutan kerja yang disarankan:

1. Kunci nama seri dan nama repo.
2. Buat template repo dan boilerplate Apps Script.
3. Buat halaman katalog versi pertama.
4. Bangun Presensi Kelas sebagai aplikasi percontohan.
5. Uji proses salin template dari akun Google guru yang belum pernah memakai Apps Script.
6. Perbaiki panduan berdasarkan titik kebingungan penguji.
7. Bangun tiga aplikasi berikutnya sebagai stok.
8. Baru umumkan jadwal rilis ke grup WA.

Jangan mengumumkan janji “dua aplikasi setiap pekan” sebelum empat aplikasi pertama selesai dan teruji.
