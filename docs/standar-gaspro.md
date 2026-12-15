# Standar GASPro — Adaptasi untuk Aplikasi Guru Gratis

Dokumen ini mengadaptasi skill **GASPro Web App Builder** milik Pak Husnul ke
proyek **Aplikasi Guru Gratis**. GASPro awalnya ditulis untuk
konsultan AI yang membangun aplikasi Apps Script lewat Canvas; proyek ini
membangun aplikasi sebagai berkas repo yang disalin guru lewat template
Spreadsheet. Aturan yang melindungi data dan memudahkan guru awam diterapkan
penuh; aturan yang terikat platform Canvas atau framework tertentu disesuaikan.

Prinsip yang tidak berubah: **keamanan data dan kebenaran logika kode adalah
prioritas tertinggi**, di atas tampilan dan kecepatan rilis.

## Tabel keputusan adaptasi

| Aturan GASPro asli | Keputusan | Alasan / bentuk di proyek ini |
|---|---|---|
| Keamanan data & logika kode prioritas tertinggi | **Terapkan** | Fondasi proyek ini: data siswa tinggal di Spreadsheet guru sendiri. |
| Revisi kode selalu utuh, tanpa placeholder, jangan menghapus blok yang jalan | **Terapkan** | Kode hidup sebagai berkas repo (`Code.gs`, `Index.html`); setiap revisi mengedit berkas utuh dan diuji ulang, bukan potongan tempel. |
| Kode hanya di Canvas/artifact, chat hanya konsultasi | **Adaptasi** | Canvas diganti berkas repo + ringkasan chat. Guru tidak pernah melihat kode mentah di chat; pengembang bekerja di repo. |
| UI Tailwind/Bootstrap CDN, terang modern, dark mode bila bisa | **Adaptasi** | CSS kustom **clean corporate/sekolah** (latar putih/abu sangat muda, aksen biru navy, border tipis halus, shadow lembut, sudut membulat wajar) agar terasa resmi dan dipercaya guru/sekolah, ringan, dan tidak bergantung CDN untuk tampilan. Keputusan desain 15 Desember 2026 menggantikan neobrutalism. CDN hanya untuk pustaka fungsional (mis. SheetJS untuk Excel) dan **wajib ada fallback** (CSV/tempel nama). Dark mode opsional fase berikutnya, bukan syarat rilis. |
| Dilarang `alert()`/`confirm()`/`prompt()` native; pakai SweetAlert2/toast kustom | **Terapkan** (tanpa dependensi baru) | Toast + modal konfirmasi/PIN kustom bawaan aplikasi. SweetAlert2 tidak ditambah agar tidak ada dependensi CDN baru hanya untuk dialog. |
| Jelaskan rencana revisi dulu sebelum mengubah kode | **Adaptasi** | Untuk perubahan besar/berisiko, rencana disampaikan dulu; perbaikan kecil yang sudah disetujui langsung dikerjakan sampai selesai. |
| `Code.gs` wajib punya `setupDatabase()` yang membuat tabel otomatis; tanpa data dummy statis setelah final | **Terapkan** | `setupDatabase()` adalah nama kanonis: membuat sheet + header + pengaturan awal secara **idempoten** (aman dijalankan berulang, tidak menimpa data pengguna, data contoh yang sudah dihapus tidak hidup lagi). Nama lama `setupSpreadsheet()` dipertahankan sebagai alias kompatibilitas. Data contoh fiktif hanya untuk mencoba dan bisa dihapus bersih; aplikasi selalu terhubung ke Spreadsheet sungguhan. |
| Arsitektur deploy: frontend statis + API Apps Script | **Keputusan proyek 15 Des 2026** | Aplikasi web Apps Script sering gagal dibuka di HP yang tertaut banyak akun Google. Standar sekarang: **frontend statis di Cloudflare Pages** (`apps/<folder>/frontend/index.html`, satu berkas tanpa build) memanggil **Apps Script sebagai API ber-PIN** (`doPost` JSON `{action, pin, payload}` via fetch `text/plain` tanpa preflight CORS; `doGet?action=ping` untuk cek koneksi). Deployment API: Jalankan sebagai pemilik salinan, akses **Siapa saja** (`ANYONE_ANONYMOUS`); Spreadsheet tidak dibagikan dan **semua action data wajib PIN yang benar**, PIN bawaan wajib diganti. UI Apps Script (`Index.html`) hanya jalur cadangan. Panduan: `docs/panduan-deploy.md`. |
| `doGet` wajib `.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` | **Terapkan** | UI cadangan Apps Script tetap bisa di-embed (Google Sites, pakhusnul.id) tanpa layar kosong. Keamanan endpoint dijaga PIN API, bukan login Google. |
| Diagnosis error: layar kosong → cek ALLOWALL; "Script error" → cek sheet/header, URL, otorisasi deploy | **Terapkan** | Masuk panduan pasang & troubleshooting tiap aplikasi dengan bahasa guru awam. |
| Meta viewport, mobile-first, tabel dalam wrapper `overflow-x-auto` | **Terapkan** | Guru membuka dari HP di depan kelas. |
| Desktop sidebar; mobile bottom navigation (≤5 menu) / hamburger (>5 menu) | **Adaptasi** | Menu aplikasi di proyek ini ≤5, jadi navigasi bawah tetap di HP. Sidebar desktop ditunda: aplikasi satu kolom maks. ±960px sudah terbaca baik; ditinjau lagi bila ada aplikasi ber-menu banyak. |
| Daftar data wajib Search, Filter, Pagination | **Adaptasi** | Pencarian + filter **wajib** pada daftar yang bisa panjang. Pagination wajib bila data berpotensi >50 baris; daftar kelas ±36 siswa cukup pencarian + filter status — pagination justru mengganggu tap presensi. |
| Dashboard admin wajib statistik/ringkasan | **Terapkan** | Tab **Dashboard** tersendiri: kartu ringkasan, grafik donat komposisi, grafik batang tren pertemuan terakhir, dan daftar perhatian — murni SVG/CSS tanpa library chart, data dari endpoint agregat ber-PIN (mis. `getDashboard`) yang menangani data kosong dengan anggun. Identitas/hero/penjelasan tinggal di Dashboard; tab kerja utama (mis. Presensi) bersih dan langsung ke antarmuka kerja, layar pembuka tetap tab kerja. Ikon inline SVG garis tipis gaya Lucide satu warna pada tab dan tombol aksi. |
| Data dua arah: input + tampil kembali (riwayat/dashboard) | **Terapkan** | Setiap aplikasi punya layar baca/rekap, bukan hanya formulir tulis. |
| Multi-role + halaman login bila butuh autentikasi | **Adaptasi** | Default proyek ini: satu pemilik + **PIN sebagai kunci API** (frontend menyimpan URL `/exec` + PIN di browser guru) — tanpa login Google di HP. Login multi-role hanya bila aplikasi memang butuh peran berbeda; formulir publik dirancang per kasus (validasi server, batasi data yang dikumpulkan). |
| Validasi input di server, jangan `eval()` input pengguna | **Terapkan** | Ditambah standar proyek: perlindungan formula injection (`= + - @`), `LockService` untuk penulisan, escape HTML saat render, PIN tidak pernah dikirim ke browser, izin OAuth seminimal mungkin (`spreadsheets.currentonly` bila cukup). |
| Komentar Bahasa Indonesia di baris penting + catatan versi di kepala berkas | **Terapkan** | Kepala `Code.gs`/`Index.html` memuat `Versi: x.y.z - ringkasan perubahan`; `CONFIG.APP_VERSION` dan CHANGELOG ikut naik. |
| Bahasa komunikasi bersih, ramah, sabar, minim jargon | **Terapkan** | Bahasa Indonesia untuk guru awam di UI, README, dan panduan. |
| Fase 1: klarifikasi + PRD sebelum membangun | **Adaptasi** | PRD singkat wajib sebelum aplikasi berikutnya: pengguna utama, masalah, maks. 5 fitur, yang sengaja tidak dibuat, skema sheet, hasil cetak/ekspor. Disimpan di repo/README aplikasi, bukan artifact Canvas. |
| Fase 2: preview UI sebelum final | **Adaptasi** | Mode pratinjau lokal di `Index.html` (data contoh sementara di browser) + screenshot hasil akhir untuk katalog. |
| Fase 3: `Code.gs` + Panduan Instalasi klik-per-klik | **Terapkan** | Panduan instalasi per aplikasi wajib: salin template → jalankan `setupDatabase()` → deploy → ganti PIN → uji. |
| Fase 3: Panduan Custom Domain (shortener, Google Sites, Blogger, Netlify, Cloudflare) | **Adaptasi** | Menjadi **deploy frontend ke Cloudflare Pages** per aplikasi (root directory folder `frontend/`, tanpa build) + domain sendiri opsional. Embed iframe hanya cadangan. |
| Fase 3: Dokumentasi aplikasi per peran | **Adaptasi** | README aplikasi: fitur, cara pakai, batasan jujur, privasi. Satu peran utama per aplikasi. |
| Fase 4: deskripsi produk + mockup + prompt Canva | **Adaptasi** | Menjadi paket rilis yang sudah ada (entri pakhusnul.id, teks share WA, checklist publik). Mockup/Canva bukan kewajiban tiap aplikasi. |

## Checklist wajib tiap aplikasi

Sebelum aplikasi dinyatakan siap rilis, semua ini harus terpenuhi:

- [ ] PRD singkat tertulis (pengguna, masalah, maks. 5 fitur, yang tidak dibuat, skema sheet).
- [ ] `setupDatabase()` membuat semua sheet + header + pengaturan awal secara idempoten; alias `setupSpreadsheet()` tetap ada.
- [ ] `doGet` memakai `.setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)` + meta viewport; `doGet?action=ping` membalas JSON info tanpa data.
- [ ] Mode API: `doPost` JSON `{action, pin, payload}` → `{ok, data}`/`{ok:false, error}`; semua action data wajib PIN benar; deployment API akses Siapa saja + Jalankan sebagai pemilik; PIN bawaan memicu peringatan ganti PIN.
- [ ] Frontend statis `frontend/index.html` siap Cloudflare Pages tanpa build: layar hubungkan URL `/exec` + PIN (localStorage, dukung `?api=`), tombol ganti koneksi, error Bahasa Indonesia jelas, UI sama dengan `Index.html`.
- [ ] Tidak ada `alert(`/`confirm(`/`prompt(` native — toast + modal kustom untuk konfirmasi dan input PIN.
- [ ] Tidak ada emoji/simbol sebagai ikon UI — ikon inline SVG garis tipis gaya Lucide satu warna pada tab dan tombol aksi (pastikan status sibuk tombol tidak menghapus ikon).
- [ ] Mobile-first dan terverifikasi responsif pada 360/390/412px: satu kolom di HP, tanpa overflow horizontal, header tidak kepotong (judul truncate, tombol utuh), target sentuh ≥44px, tabel dalam wrapper `overflow-x-auto`, navigasi bawah ikon + label dengan `safe-area-inset` untuk ≤5 menu, bilah aksi melayang (mis. Simpan) di atas navigasi dengan jarak jelas dan padding bawah konten cukup agar item terakhir tidak tertutup.
- [ ] Pencarian + filter pada daftar yang bisa panjang; pagination bila data berpotensi >50 baris.
- [ ] Tab Dashboard (kartu ringkasan + grafik SVG/CSS tanpa library + daftar perhatian dari endpoint agregat ber-PIN, data kosong anggun, mode contoh terisi data fiktif); hero/identitas di Dashboard, tab kerja bersih; data dua arah (input + tampil/rekap).
- [ ] Validasi server-side, anti formula injection, `LockService`, escape HTML, PIN tidak dikirim ke browser, izin OAuth minimal.
- [ ] Komentar Bahasa Indonesia di baris penting; catatan versi di kepala `Code.gs`/`Index.html`; CHANGELOG diperbarui.
- [ ] Data contoh fiktif bisa dihapus dan tidak hidup lagi; tidak ada data siswa asli di repo/template/demo.
- [ ] Uji mock logika server (setup idempoten, CRUD/upsert, PIN, hapus contoh, formula injection) + sintaks JS inline + `npm run validate` lulus.
- [ ] Panduan instalasi + deploy klik-per-klik (`docs/panduan-deploy.md`: guru deploy API, penerbit deploy Cloudflare Pages) + troubleshooting (HP banyak akun Google, layar kosong, Script error, otorisasi).
- [ ] Paket rilis siap (entri etalase, teks share, checklist publik) dan template Spreadsheet diuji dari akun Google lain sebelum status katalog diubah.

## Yang sengaja ditunda

- **Dark mode** — opsional fase berikutnya; palet clean corporate saat ini sudah terang dan kontrasnya cukup.
- **Sidebar desktop** — aplikasi satu kolom sudah cukup; ditinjau bila ada aplikasi ber-menu banyak.
- **Login multi-role bawaan** — hanya untuk aplikasi yang benar-benar butuh peran berbeda; default PIN API.
- **Pagination di daftar kelas** — pencarian + filter status lebih tepat untuk ±36 siswa.
